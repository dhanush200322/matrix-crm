import { UnrecoverableError, Worker, type Job } from 'bullmq';
import IORedis from 'ioredis';
import {
  QUEUE_NAMES,
  type EmailDeliveryJobPayload,
  type QueueJobResult,
  type QueueName,
  type ScheduledTaskJobPayload,
} from '@matrix-crm/types';
import { validateQueuePayload } from '@matrix-crm/validation';
import { env } from '../config/env';
import { getResendConfigStatus } from '../lib/resend';
import {
  createConfiguredResendClient,
  deliverEmailViaResend,
  type ResendClientLike,
} from '../lib/resend-delivery';
import { logger } from '../lib/logger';
import { isSupportedEmailTemplate } from '../templates/render-email';

export interface BackgroundWorkerRuntime {
  connection: IORedis;
  workers: Worker[];
  close: () => Promise<void>;
}

export interface StartBackgroundWorkerOptions {
  redisUrl?: string;
  resendClient?: ResendClientLike | null;
  fromEmail?: string;
  webBaseUrl?: string;
}

function validateOrUnrecoverable<Q extends QueueName>(queueName: Q, data: unknown) {
  try {
    return validateQueuePayload(queueName, data);
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'Invalid job payload';
    throw new UnrecoverableError(reason);
  }
}

function attachWorkerEvents<TData extends { tenantId?: string | null; correlationId?: string }>(
  worker: Worker<TData, QueueJobResult>,
  queueName: QueueName,
): void {
  worker.on('completed', (job) => {
    logger.info({
      event: 'job.completed',
      queue: queueName,
      jobId: job.id,
      tenantId: job.data?.tenantId ?? undefined,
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
      tenantId: job?.data?.tenantId ?? undefined,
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

export async function startBackgroundWorkers(
  optionsOrUrl: string | StartBackgroundWorkerOptions = env.REDIS_URL,
): Promise<BackgroundWorkerRuntime> {
  const options: StartBackgroundWorkerOptions =
    typeof optionsOrUrl === 'string' ? { redisUrl: optionsOrUrl } : optionsOrUrl;

  const redisUrl = options.redisUrl ?? env.REDIS_URL;
  const resendStatus = getResendConfigStatus();
  const resendClient =
    options.resendClient !== undefined ? options.resendClient : createConfiguredResendClient();
  const fromEmail = options.fromEmail ?? env.RESEND_FROM_EMAIL;
  const webBaseUrl = options.webBaseUrl ?? env.WEB_URL;

  const connection = new IORedis(redisUrl, {
    maxRetriesPerRequest: null,
    enableReadyCheck: true,
  });

  const emailWorker = new Worker<EmailDeliveryJobPayload, QueueJobResult>(
    QUEUE_NAMES.EMAIL_DELIVERY,
    async (job: Job<EmailDeliveryJobPayload>) => {
      const payload = validateOrUnrecoverable(QUEUE_NAMES.EMAIL_DELIVERY, job.data);
      if (!isSupportedEmailTemplate(payload.templateKey)) {
        throw new UnrecoverableError(`Unsupported email template: ${payload.templateKey}`);
      }

      const result = await deliverEmailViaResend(payload, {
        resendClient,
        fromEmail,
        webBaseUrl,
        nodeEnv: env.NODE_ENV,
        jobId: job.id,
      });

      return {
        ok: true,
        queue: QUEUE_NAMES.EMAIL_DELIVERY,
        jobId: job.id,
        tenantId: payload.tenantId,
        processedAt: new Date().toISOString(),
        summary: result.delivered
          ? `Delivered template=${payload.templateKey} via Resend`
          : `Rendered template=${payload.templateKey} (${result.provider})`,
      };
    },
    {
      connection,
      concurrency: 10,
    },
  );

  const scheduledWorker = new Worker<ScheduledTaskJobPayload, QueueJobResult>(
    QUEUE_NAMES.SCHEDULED_TASKS,
    async (job: Job<ScheduledTaskJobPayload>) => {
      const payload = validateOrUnrecoverable(QUEUE_NAMES.SCHEDULED_TASKS, job.data);
      return {
        ok: true,
        queue: QUEUE_NAMES.SCHEDULED_TASKS,
        jobId: job.id,
        tenantId: payload.tenantId,
        processedAt: new Date().toISOString(),
        summary: `Executed scheduled taskKey=${payload.taskKey}`,
      };
    },
    {
      connection,
      concurrency: 3,
    },
  );

  attachWorkerEvents(emailWorker, QUEUE_NAMES.EMAIL_DELIVERY);
  attachWorkerEvents(scheduledWorker, QUEUE_NAMES.SCHEDULED_TASKS);

  await Promise.all([emailWorker.waitUntilReady(), scheduledWorker.waitUntilReady()]);

  logger.info({
    event: 'worker.started',
    environment: env.NODE_ENV,
    resendConfigured: Boolean(resendClient),
    fromEmailSet: Boolean(fromEmail) || resendStatus.fromEmailSet,
    queues: [QUEUE_NAMES.EMAIL_DELIVERY, QUEUE_NAMES.SCHEDULED_TASKS],
  });

  const workers = [emailWorker, scheduledWorker];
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
