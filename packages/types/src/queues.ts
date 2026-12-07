export const QUEUE_NAMES = {
  AI_PROCESSING: 'matrix-ai-processing',
  EMAIL_DELIVERY: 'matrix-email-delivery',
  DOCUMENT_PROCESSING: 'matrix-document-processing',
  SCHEDULED_TASKS: 'matrix-scheduled-tasks',
} as const;

export type QueueName = (typeof QUEUE_NAMES)[keyof typeof QUEUE_NAMES];

export const JOB_NAMES = {
  AI_GENERATE_ANALYSIS: 'ai.generate-analysis',
  DOCUMENT_INGEST: 'document.ingest',
  EMAIL_SEND: 'email.send',
  SCHEDULED_EXECUTE: 'scheduled.execute',
} as const;

export type JobName = (typeof JOB_NAMES)[keyof typeof JOB_NAMES];

export interface BaseQueueJobPayload {
  tenantId: string;
  correlationId: string;
  idempotencyKey?: string;
  requestedByUserId?: string;
}

export interface AiProcessingJobPayload extends BaseQueueJobPayload {
  taskType: 'summarize' | 'classify' | 'embed';
  resourceId: string;
  promptContext: string;
}

export interface DocumentProcessingJobPayload extends BaseQueueJobPayload {
  documentId: string;
  storageKey: string;
  mimeType: string;
  chunkSize?: number;
}

export interface EmailDeliveryJobPayload {
  tenantId: string | null;
  correlationId: string;
  idempotencyKey?: string;
  requestedByUserId?: string;
  recipientEmail: string;
  subject: string;
  templateKey: string;
  templateVariables?: Record<string, string | number | boolean>;
}

export interface ScheduledTaskJobPayload extends BaseQueueJobPayload {
  taskKey: 'cleanup' | 'digest' | 'sync-check';
  scheduledFor: string;
}

export interface QueuePayloadMap {
  [QUEUE_NAMES.AI_PROCESSING]: AiProcessingJobPayload;
  [QUEUE_NAMES.DOCUMENT_PROCESSING]: DocumentProcessingJobPayload;
  [QUEUE_NAMES.EMAIL_DELIVERY]: EmailDeliveryJobPayload;
  [QUEUE_NAMES.SCHEDULED_TASKS]: ScheduledTaskJobPayload;
}

export interface QueueJobResult {
  ok: boolean;
  queue: QueueName;
  jobId?: string;
  tenantId: string | null;
  processedAt: string;
  summary?: string;
}

export interface QueueSubmissionReceipt<Q extends QueueName = QueueName> {
  queue: Q;
  jobId: string;
  tenantId: string | null;
  correlationId: string;
  deduplicated: boolean;
}

export const DEFAULT_BULLMQ_JOB_OPTIONS = {
  attempts: 3,
  backoff: {
    type: 'exponential' as const,
    delay: 1000,
  },
  removeOnComplete: {
    count: 500,
    age: 86400,
  },
  removeOnFail: {
    count: 1000,
    age: 604800,
  },
} as const;
