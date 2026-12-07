import test from 'node:test';
import assert from 'node:assert/strict';
import { UnrecoverableError } from 'bullmq';
import { QUEUE_NAMES } from '@matrix-crm/types';
import { validateQueuePayload } from '@matrix-crm/validation';
import { validateAiWorkerEnv } from './config/env';
import { createGeminiClient, getGeminiConfig } from './lib/gemini';
import { validateOrUnrecoverable } from './workers/ai-worker';

const TENANT_ID = '11111111-1111-4111-8111-111111111111';
const CORR_ID = '22222222-2222-4222-8222-222222222222';
const DOC_ID = '33333333-3333-4333-8333-333333333333';

test('validateAiWorkerEnv enforces non-superuser Postgres URL and production secrets', () => {
  assert.throws(
    () =>
      validateAiWorkerEnv({
        NODE_ENV: 'development',
        DATABASE_URL: 'postgresql://postgres:secret@localhost:5433/matrix_crm',
      }),
    /postgres superuser/,
  );

  assert.throws(
    () =>
      validateAiWorkerEnv({
        NODE_ENV: 'production',
        REDIS_URL: 'redis://localhost:6379',
      }),
    /GEMINI_API_KEY is required in production/,
  );

  const dev = validateAiWorkerEnv({
    NODE_ENV: 'test',
    DATABASE_URL: 'postgresql://matrix_crm_app:pass@localhost:5433/matrix_crm',
    REDIS_URL: 'redis://localhost:6379',
  });
  assert.equal(dev.GEMINI_MODEL, 'gemini-2.5-flash');
});

test('validateOrUnrecoverable rejects invalid AI and document payloads with UnrecoverableError', () => {
  const validAi = validateOrUnrecoverable(QUEUE_NAMES.AI_PROCESSING, {
    tenantId: TENANT_ID,
    correlationId: CORR_ID,
    taskType: 'classify',
    resourceId: 'res-1',
    promptContext: 'Classify non-sensitive test record',
  });
  assert.equal(validAi.tenantId, TENANT_ID);

  // Missing tenantId must fail immediately without retry
  assert.throws(
    () =>
      validateOrUnrecoverable(QUEUE_NAMES.AI_PROCESSING, {
        correlationId: CORR_ID,
        taskType: 'summarize',
        resourceId: 'res-1',
        promptContext: 'test',
      }),
    UnrecoverableError,
  );

  // Path traversal in storageKey must be rejected
  assert.throws(
    () =>
      validateOrUnrecoverable(QUEUE_NAMES.DOCUMENT_PROCESSING, {
        tenantId: TENANT_ID,
        correlationId: CORR_ID,
        documentId: DOC_ID,
        storageKey: '../../etc/passwd',
        mimeType: 'application/pdf',
      }),
    UnrecoverableError,
  );

  // Sensitive secret keys in payload must be rejected
  assert.throws(
    () =>
      validateQueuePayload(QUEUE_NAMES.AI_PROCESSING, {
        tenantId: TENANT_ID,
        correlationId: CORR_ID,
        taskType: 'embed',
        resourceId: 'res-1',
        promptContext: 'test',
        apiKey: 'should-never-enter-queue',
      }),
    /Sensitive credential field/,
  );
});

test('Gemini configuration never leaks API keys and handles unconfigured dev state', () => {
  const config = getGeminiConfig();
  assert.equal(typeof config.model, 'string');
  assert.equal(typeof config.configured, 'boolean');
  assert.equal('apiKey' in config, false);

  const client = createGeminiClient();
  if (config.configured) {
    assert.ok(client !== null);
  } else {
    assert.equal(client, null);
  }
});
