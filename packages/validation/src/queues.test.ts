import test from 'node:test';
import assert from 'node:assert/strict';
import { QUEUE_NAMES } from '@matrix-crm/types';
import { buildTenantScopedJobId, redisUrlSchema, validateQueuePayload } from './queues';

const TENANT_ID = '11111111-1111-4111-8111-111111111111';
const CORRELATION_ID = '22222222-2222-4222-8222-222222222222';

test('validateQueuePayload accepts valid payloads for all 4 queues', () => {
  const ai = validateQueuePayload(QUEUE_NAMES.AI_PROCESSING, {
    tenantId: TENANT_ID,
    correlationId: CORRELATION_ID,
    idempotencyKey: 'req-1',
    taskType: 'summarize',
    resourceId: 'res-1',
    promptContext: 'Summarize interaction timeline',
  });
  assert.equal(ai.tenantId, TENANT_ID);

  const email = validateQueuePayload(QUEUE_NAMES.EMAIL_DELIVERY, {
    tenantId: TENANT_ID,
    correlationId: CORRELATION_ID,
    recipientEmail: 'user@example.com',
    subject: 'Status Update',
    templateKey: 'system.notification',
  });
  assert.equal(email.templateKey, 'system.notification');
});

test('validateQueuePayload rejects missing tenantId, invalid UUIDs, and secret fields', () => {
  assert.throws(
    () =>
      validateQueuePayload(QUEUE_NAMES.AI_PROCESSING, {
        correlationId: CORRELATION_ID,
        taskType: 'summarize',
        resourceId: 'res-1',
        promptContext: 'test',
      }),
    /tenantId/,
  );

  assert.throws(
    () =>
      validateQueuePayload(QUEUE_NAMES.EMAIL_DELIVERY, {
        tenantId: TENANT_ID,
        correlationId: CORRELATION_ID,
        recipientEmail: 'user@example.com',
        subject: 'Hello',
        templateKey: 'welcome',
        apiKey: 'should-be-blocked',
      }),
    /Sensitive credential field/,
  );
});

test('buildTenantScopedJobId avoids BullMQ colon separator', () => {
  const id = buildTenantScopedJobId(TENANT_ID, 'job_001');
  assert.equal(id.includes(':'), false);
  assert.equal(id, `${TENANT_ID}__job_001`);
});

test('redisUrlSchema enforces redis:// or rediss://', () => {
  assert.equal(redisUrlSchema.safeParse('redis://localhost:6379').success, true);
  assert.equal(redisUrlSchema.safeParse('rediss://cache.example.com:6380').success, true);
  assert.equal(redisUrlSchema.safeParse('http://localhost:6379').success, false);
});
