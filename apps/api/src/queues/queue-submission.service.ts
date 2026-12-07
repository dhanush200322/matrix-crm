import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { JobsOptions, Queue } from 'bullmq';
import {
  DEFAULT_BULLMQ_JOB_OPTIONS,
  JOB_NAMES,
  QUEUE_NAMES,
  type AiProcessingJobPayload,
  type DocumentProcessingJobPayload,
  type EmailDeliveryJobPayload,
  type JobName,
  type QueueName,
  type QueuePayloadMap,
  type QueueSubmissionReceipt,
  type ScheduledTaskJobPayload,
} from '@matrix-crm/types';
import { buildTenantScopedJobId, validateQueuePayload } from '@matrix-crm/validation';

@Injectable()
export class QueueSubmissionService {
  private readonly logger = new Logger(QueueSubmissionService.name);
  private readonly queues: { [K in QueueName]: Queue };

  constructor(
    @InjectQueue(QUEUE_NAMES.AI_PROCESSING) aiQueue: Queue,
    @InjectQueue(QUEUE_NAMES.DOCUMENT_PROCESSING) documentQueue: Queue,
    @InjectQueue(QUEUE_NAMES.EMAIL_DELIVERY) emailQueue: Queue,
    @InjectQueue(QUEUE_NAMES.SCHEDULED_TASKS) scheduledQueue: Queue,
  ) {
    this.queues = {
      [QUEUE_NAMES.AI_PROCESSING]: aiQueue,
      [QUEUE_NAMES.DOCUMENT_PROCESSING]: documentQueue,
      [QUEUE_NAMES.EMAIL_DELIVERY]: emailQueue,
      [QUEUE_NAMES.SCHEDULED_TASKS]: scheduledQueue,
    };
  }

  async submitAiJob(
    payload: AiProcessingJobPayload,
    options?: Partial<JobsOptions>,
  ): Promise<QueueSubmissionReceipt<typeof QUEUE_NAMES.AI_PROCESSING>> {
    return this.enqueue(
      QUEUE_NAMES.AI_PROCESSING,
      JOB_NAMES.AI_GENERATE_ANALYSIS,
      payload,
      options,
    );
  }

  async submitDocumentJob(
    payload: DocumentProcessingJobPayload,
    options?: Partial<JobsOptions>,
  ): Promise<QueueSubmissionReceipt<typeof QUEUE_NAMES.DOCUMENT_PROCESSING>> {
    return this.enqueue(
      QUEUE_NAMES.DOCUMENT_PROCESSING,
      JOB_NAMES.DOCUMENT_INGEST,
      payload,
      options,
    );
  }

  async submitEmailJob(
    payload: EmailDeliveryJobPayload,
    options?: Partial<JobsOptions>,
  ): Promise<QueueSubmissionReceipt<typeof QUEUE_NAMES.EMAIL_DELIVERY>> {
    return this.enqueue(QUEUE_NAMES.EMAIL_DELIVERY, JOB_NAMES.EMAIL_SEND, payload, options);
  }

  async submitScheduledTask(
    payload: ScheduledTaskJobPayload,
    options?: Partial<JobsOptions>,
  ): Promise<QueueSubmissionReceipt<typeof QUEUE_NAMES.SCHEDULED_TASKS>> {
    return this.enqueue(
      QUEUE_NAMES.SCHEDULED_TASKS,
      JOB_NAMES.SCHEDULED_EXECUTE,
      payload,
      options,
    );
  }

  private async enqueue<Q extends QueueName>(
    queueName: Q,
    jobName: JobName,
    rawPayload: unknown,
    options?: Partial<JobsOptions>,
  ): Promise<QueueSubmissionReceipt<Q>> {
    let validated: QueuePayloadMap[Q];
    try {
      validated = validateQueuePayload(queueName, rawPayload);
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'Invalid job payload';
      this.logger.warn(`Rejected invalid payload for queue=${queueName}: ${reason}`);
      throw new BadRequestException(reason);
    }

    const queue = this.queues[queueName];
    const scopedJobId = validated.idempotencyKey
      ? buildTenantScopedJobId(validated.tenantId, validated.idempotencyKey)
      : undefined;

    try {
      const existing = scopedJobId ? await queue.getJob(scopedJobId) : undefined;
      if (existing) {
        this.logger.log(
          `Deduplicated job queue=${queueName} jobId=${scopedJobId} tenantId=${validated.tenantId} correlationId=${validated.correlationId}`,
        );
        return {
          queue: queueName,
          jobId: existing.id ?? scopedJobId ?? '',
          tenantId: validated.tenantId,
          correlationId: validated.correlationId,
          deduplicated: true,
        };
      }

      const job = await queue.add(jobName, validated, {
        ...DEFAULT_BULLMQ_JOB_OPTIONS,
        ...options,
        ...(scopedJobId ? { jobId: scopedJobId } : {}),
      });

      this.logger.log(
        `Enqueued job queue=${queueName} jobName=${jobName} jobId=${job.id} tenantId=${validated.tenantId} correlationId=${validated.correlationId}`,
      );

      return {
        queue: queueName,
        jobId: String(job.id ?? ''),
        tenantId: validated.tenantId,
        correlationId: validated.correlationId,
        deduplicated: false,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown queue error';
      this.logger.error(
        `Failed to enqueue job queue=${queueName} tenantId=${validated.tenantId} correlationId=${validated.correlationId}: ${message}`,
      );
      throw new InternalServerErrorException('Unable to enqueue background job');
    }
  }
}
