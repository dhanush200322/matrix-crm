import { UnrecoverableError, Worker, type Job } from 'bullmq';
import IORedis from 'ioredis';
import {
  QUEUE_NAMES,
  type AiProcessingJobPayload,
  type DocumentProcessingJobPayload,
  type QueueJobResult,
  type QueueName,
} from '@matrix-crm/types';
import { validateQueuePayload } from '@matrix-crm/validation';
import { env } from '../config/env';
import { createGeminiClient, getGeminiConfig } from '../lib/gemini';
import { logger } from '../lib/logger';

export interface AiWorkerRuntime {
  connection: IORedis;
  workers: Worker[];
  close: () => Promise<void>;
}

export function validateOrUnrecoverable<Q extends QueueName>(queueName: Q, data: unknown) {
  try {
    return validateQueuePayload(queueName, data);
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'Invalid job payload';
    throw new UnrecoverableError(reason);
  }
}

function attachWorkerEvents<TData extends { tenantId?: string; correlationId?: string }>(
  worker: Worker<TData, QueueJobResult>,
  queueName: QueueName,
): void {
  worker.on('completed', (job) => {
    logger.info({
      event: 'job.completed',
      queue: queueName,
      jobId: job.id,
      tenantId: job.data?.tenantId,
      correlationId: job.data?.correlationId,
      attempt: job.attemptsMade || 1,
    });
  });

  worker.on('failed', (job, error) => {
    const maxAttempts = job?.opts.attempts ?? 1;
    const attempt = job?.attemptsMade ?? 0;
    logger.error({
      event: attempt >= maxAttempts ? 'job.exhausted' : 'job.failed',
      queue: queueName,
      jobId: job?.id,
      tenantId: job?.data?.tenantId,
      correlationId: job?.data?.correlationId,
      attempt,
      maxAttempts,
      message: error.message,
    });
  });

  worker.on('error', (error) => {
    logger.error({
      event: 'worker.error',
      queue: queueName,
      message: error.message,
    });
  });
}

export async function startAiWorkers(
  redisUrl: string = env.REDIS_URL,
): Promise<AiWorkerRuntime> {
  const geminiConfig = getGeminiConfig();
  const geminiClient = createGeminiClient();

  const connection = new IORedis(redisUrl, {
    maxRetriesPerRequest: null,
    enableReadyCheck: true,
  });

  const aiWorker = new Worker<AiProcessingJobPayload, QueueJobResult>(
    QUEUE_NAMES.AI_PROCESSING,
    async (job: Job<AiProcessingJobPayload>) => {
      const payload = validateOrUnrecoverable(QUEUE_NAMES.AI_PROCESSING, job.data);
      return {
        ok: true,
        queue: QUEUE_NAMES.AI_PROCESSING,
        jobId: job.id,
        tenantId: payload.tenantId,
        processedAt: new Date().toISOString(),
        summary: geminiClient
          ? `Prepared Gemini (${geminiConfig.model}) ${payload.taskType} task`
          : `Validated ${payload.taskType} task (Gemini key not configured in ${env.NODE_ENV})`,
      };
    },
    {
      connection,
      concurrency: 5,
    },
  );

  const documentWorker = new Worker<DocumentProcessingJobPayload, QueueJobResult>(
    QUEUE_NAMES.DOCUMENT_PROCESSING,
    async (job: Job<DocumentProcessingJobPayload>) => {
      const payload = validateOrUnrecoverable(QUEUE_NAMES.DOCUMENT_PROCESSING, job.data);
      return {
        ok: true,
        queue: QUEUE_NAMES.DOCUMENT_PROCESSING,
        jobId: job.id,
        tenantId: payload.tenantId,
        processedAt: new Date().toISOString(),
        summary: `Validated document ${payload.documentId} (${payload.mimeType})`,
      };
    },
    {
      connection,
      concurrency: 3,
    },
  );

  attachWorkerEvents(aiWorker, QUEUE_NAMES.AI_PROCESSING);
  attachWorkerEvents(documentWorker, QUEUE_NAMES.DOCUMENT_PROCESSING);

  await Promise.all([aiWorker.waitUntilReady(), documentWorker.waitUntilReady()]);

  logger.info({
    event: 'worker.started',
    environment: env.NODE_ENV,
    model: geminiConfig.model,
    geminiConfigured: Boolean(geminiClient),
    queues: [QUEUE_NAMES.AI_PROCESSING, QUEUE_NAMES.DOCUMENT_PROCESSING],
  });

  const workers = [aiWorker, documentWorker];
  let closed = false;

  const close = async (): Promise<void> => {
    if (closed) {
      return;
    }
    closed = true;
    await Promise.all(workers.map((w) => w.close()));
    await connection.quit();
  };

  return { connection, workers, close };
}
