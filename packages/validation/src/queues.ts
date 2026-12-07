import { z } from 'zod';
import {
  QUEUE_NAMES,
  type QueueName,
  type QueuePayloadMap,
} from '@matrix-crm/types';

const FORBIDDEN_SECRET_KEYS = new Set([
  'password',
  'secret',
  'apikey',
  'api_key',
  'accesstoken',
  'access_token',
  'refreshtoken',
  'refresh_token',
  'privatekey',
  'private_key',
  'databaseurl',
  'database_url',
  'authsecret',
  'auth_secret',
]);

function findForbiddenSecretKey(value: unknown, pathPrefix = ''): string | null {
  if (!value || typeof value !== 'object') {
    return null;
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      const found = findForbiddenSecretKey(value[i], `${pathPrefix}[${i}]`);
      if (found) {
        return found;
      }
    }
    return null;
  }
  for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
    const normalized = key.toLowerCase();
    const currentPath = pathPrefix ? `${pathPrefix}.${key}` : key;
    if (FORBIDDEN_SECRET_KEYS.has(normalized)) {
      return currentPath;
    }
    const nestedFound = findForbiddenSecretKey(nested, currentPath);
    if (nestedFound) {
      return nestedFound;
    }
  }
  return null;
}

function rejectSecretFields<T extends z.ZodTypeAny>(schema: T): z.ZodEffects<T> {
  return schema.superRefine((val, ctx) => {
    const forbiddenPath = findForbiddenSecretKey(val);
    if (forbiddenPath) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: forbiddenPath.split('.'),
        message: `Sensitive credential field "${forbiddenPath}" is not permitted in job payloads`,
      });
    }
  });
}

const baseQueuePayloadSchema = z.object({
  tenantId: z.string().uuid('tenantId must be a valid UUID'),
  correlationId: z.string().uuid('correlationId must be a valid UUID'),
  idempotencyKey: z
    .string()
    .min(1)
    .max(128)
    .regex(/^[a-zA-Z0-9_-]+$/, 'idempotencyKey may only contain alphanumeric, _ or - characters')
    .optional(),
  requestedByUserId: z.string().uuid('requestedByUserId must be a valid UUID').optional(),
});

export const aiProcessingJobSchema = rejectSecretFields(
  baseQueuePayloadSchema.extend({
    taskType: z.enum(['summarize', 'classify', 'embed']),
    resourceId: z.string().min(1).max(128),
    promptContext: z.string().min(1).max(16000),
  }),
);

export const documentProcessingJobSchema = rejectSecretFields(
  baseQueuePayloadSchema.extend({
    documentId: z.string().uuid('documentId must be a valid UUID'),
    storageKey: z
      .string()
      .min(1)
      .max(512)
      .refine((key) => !key.includes('..'), 'storageKey must not contain path traversal'),
    mimeType: z.string().min(3).max(128),
    chunkSize: z.number().int().min(100).max(8000).optional(),
  }),
);

export const emailDeliveryJobSchema = rejectSecretFields(
  baseQueuePayloadSchema
    .omit({ tenantId: true })
    .extend({
      tenantId: z.string().uuid('tenantId must be a valid UUID').nullable(),
      recipientEmail: z.string().email('recipientEmail must be a valid email address'),
      subject: z.string().min(1).max(200),
      templateKey: z
        .string()
        .min(1)
        .max(100)
        .regex(/^[a-zA-Z0-9._-]+$/, 'templateKey contains invalid characters'),
      templateVariables: z.record(z.union([z.string(), z.number(), z.boolean()])).optional(),
    }),
);

export const scheduledTaskJobSchema = rejectSecretFields(
  baseQueuePayloadSchema.extend({
    taskKey: z.enum(['cleanup', 'digest', 'sync-check']),
    scheduledFor: z.string().datetime('scheduledFor must be an ISO-8601 timestamp'),
  }),
);

export const queuePayloadSchemas: { [K in QueueName]: z.ZodType<QueuePayloadMap[K]> } = {
  [QUEUE_NAMES.AI_PROCESSING]: aiProcessingJobSchema,
  [QUEUE_NAMES.DOCUMENT_PROCESSING]: documentProcessingJobSchema,
  [QUEUE_NAMES.EMAIL_DELIVERY]: emailDeliveryJobSchema,
  [QUEUE_NAMES.SCHEDULED_TASKS]: scheduledTaskJobSchema,
};

export function validateQueuePayload<Q extends QueueName>(
  queueName: Q,
  payload: unknown,
): QueuePayloadMap[Q] {
  const forbiddenPath = findForbiddenSecretKey(payload);
  if (forbiddenPath) {
    throw new Error(
      `Invalid payload for queue "${queueName}": Sensitive credential field "${forbiddenPath}" is not permitted in job payloads`,
    );
  }

  const schema = queuePayloadSchemas[queueName];
  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || 'payload'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid payload for queue "${queueName}": ${details}`);
  }
  return parsed.data;
}

/**
 * Builds a tenant-scoped BullMQ-safe jobId (BullMQ forbids ":" in custom job IDs).
 */
export function buildTenantScopedJobId(
  tenantId: string | null,
  idempotencyKey: string,
): string {
  return `${tenantId ?? 'system'}__${idempotencyKey}`;
}

export const redisUrlSchema = z
  .string()
  .url('REDIS_URL must be a valid URL')
  .refine(
    (value) => value.startsWith('redis://') || value.startsWith('rediss://'),
    'REDIS_URL must use redis:// or rediss:// protocol',
  );
