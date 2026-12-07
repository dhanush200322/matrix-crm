import test from 'node:test';
import assert from 'node:assert/strict';
import { BadRequestException, ForbiddenException, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSION_KEYS, QUEUE_NAMES } from '@matrix-crm/types';
import { loginSchema } from '@matrix-crm/validation';
import { AuditService } from './audit/audit.service';
import {
  hashPassword,
  signAccessToken,
  signEmailVerificationToken,
  verifyAccessToken,
  verifyEmailVerificationToken,
  verifyPassword,
} from './auth/crypto.util';
import { ZodValidationPipe } from './common/zod-validation.pipe';
import { validateApiEnv } from './config/env';
import { HealthService } from './health/health.service';
import { QueueSubmissionService } from './queues/queue-submission.service';
import { PermissionsGuard } from './rbac/permissions.guard';

const TENANT_ID = '11111111-1111-4111-8111-111111111111';
const USER_ID = '22222222-2222-4222-8222-222222222222';
const SESSION_ID = '33333333-3333-4333-8333-333333333333';
const CORR_ID = '44444444-4444-4444-8444-444444444444';

test('validateApiEnv rejects postgres superuser and invalid URLs', () => {
  assert.throws(
    () =>
      validateApiEnv({
        NODE_ENV: 'development',
        DATABASE_URL: 'postgresql://postgres:pass@localhost:5433/matrix_crm',
      }),
    /postgres superuser/,
  );

  assert.throws(
    () =>
      validateApiEnv({
        NODE_ENV: 'development',
        REDIS_URL: 'http://localhost:6379',
      }),
    /REDIS_URL/,
  );

  const valid = validateApiEnv({
    NODE_ENV: 'test',
    DATABASE_URL: 'postgresql://matrix_crm_app:pass@localhost:5433/matrix_crm',
    DIRECT_URL: 'postgresql://matrix_crm_migrator:pass@localhost:5433/matrix_crm',
    RESEND_FROM_EMAIL: 'MATRIX CRM <onboarding@resend.dev>',
  });
  assert.equal(valid.NODE_ENV, 'test');
});

test('crypto helpers use Argon2id and isolate access vs verification JWTs', async () => {
  const hash = await hashPassword('MatrixCrm!TestPass2026');
  assert.ok(hash.startsWith('$argon2id$'));
  assert.equal(await verifyPassword(hash, 'MatrixCrm!TestPass2026'), true);
  assert.equal(await verifyPassword(hash, 'WrongPassword!2026'), false);

  process.env.AUTH_SECRET = 'test-auth-secret-at-least-32-chars-long';
  const accessToken = signAccessToken({ sub: USER_ID, sid: SESSION_ID, tid: TENANT_ID });
  const claims = verifyAccessToken(accessToken);
  assert.equal(claims.sub, USER_ID);
  assert.equal(claims.tid, TENANT_ID);

  // Access token must not pass email verification check and vice versa
  assert.throws(() => verifyEmailVerificationToken(accessToken));
  const verifyToken = signEmailVerificationToken(USER_ID, 'user@example.com');
  const verifyClaims = verifyEmailVerificationToken(verifyToken);
  assert.equal(verifyClaims.purpose, 'email_verification');
  assert.throws(() => verifyAccessToken(verifyToken));
});

test('ZodValidationPipe rejects invalid request payloads with BadRequestException', () => {
  const pipe = new ZodValidationPipe(loginSchema);
  assert.throws(() => pipe.transform({ email: 'not-an-email', password: '' }), BadRequestException);
});

test('PermissionsGuard enforces server-side tenant permissions', () => {
  const reflector = {
    getAllAndOverride: () => [PERMISSION_KEYS.INVITATIONS_CREATE],
  } as unknown as Reflector;
  const guard = new PermissionsGuard(reflector);

  const missingCtx = {
    getHandler: () => () => undefined,
    getClass: () => class {},
    switchToHttp: () => ({ getRequest: () => ({}) }),
  } as unknown as ExecutionContext;
  assert.throws(() => guard.canActivate(missingCtx), ForbiddenException);

  const memberCtx = {
    getHandler: () => () => undefined,
    getClass: () => class {},
    switchToHttp: () => ({
      getRequest: () => ({
        tenantContext: {
          tenantId: TENANT_ID,
          membershipId: 'm1',
          roleSlug: 'member',
          roleName: 'Member',
          permissions: new Set([PERMISSION_KEYS.ORGANIZATION_READ]),
        },
      }),
    }),
  } as unknown as ExecutionContext;
  assert.throws(() => guard.canActivate(memberCtx), ForbiddenException);

  const adminCtx = {
    getHandler: () => () => undefined,
    getClass: () => class {},
    switchToHttp: () => ({
      getRequest: () => ({
        tenantContext: {
          tenantId: TENANT_ID,
          membershipId: 'm2',
          roleSlug: 'super_admin',
          roleName: 'Super Admin',
          permissions: new Set([PERMISSION_KEYS.INVITATIONS_CREATE]),
        },
      }),
    }),
  } as unknown as ExecutionContext;
  assert.equal(guard.canActivate(adminCtx), true);
});

test('AuditService recursively redacts sensitive metadata keys', async () => {
  let capturedData: Record<string, unknown> | undefined;
  const mockPrisma = {
    auditLog: {
      create: async (args: { data: Record<string, unknown> }) => {
        capturedData = args.data;
        return args.data;
      },
    },
  };
  const service = new AuditService(mockPrisma as never);

  await service.record({
    tenantId: TENANT_ID,
    actorUserId: USER_ID,
    action: 'security.test',
    entityType: 'User',
    entityId: USER_ID,
    metadata: {
      roleSlug: 'manager',
      password: 'plaintext-secret-password',
      nested: {
        apiKey: 'secret-api-key',
        resetToken: 'secret-token',
      },
    },
  });

  const meta = capturedData?.metadata as {
    roleSlug: string;
    password: string;
    nested: { apiKey: string; resetToken: string };
  };
  assert.equal(meta.roleSlug, 'manager');
  assert.equal(meta.password, '[REDACTED]');
  assert.equal(meta.nested.apiKey, '[REDACTED]');
  assert.equal(meta.nested.resetToken, '[REDACTED]');
});

test('QueueSubmissionService validates payloads, blocks secrets, and deduplicates by tenant-scoped jobId', async () => {
  const addedJobs: Array<{ name: string; data: unknown; opts: Record<string, unknown> }> = [];
  const storedJobs = new Map<string, { id: string }>();

  const makeMockQueue = () => ({
    client: Promise.resolve({ ping: async () => 'PONG' }),
    getWorkers: async () => [{ id: 'w1' }],
    getJob: async (id: string) => storedJobs.get(id),
    add: async (name: string, data: unknown, opts: Record<string, unknown>) => {
      const id = String(opts.jobId ?? `auto_${addedJobs.length + 1}`);
      storedJobs.set(id, { id });
      addedJobs.push({ name, data, opts });
      return { id };
    },
  });

  const service = new QueueSubmissionService(
    makeMockQueue() as never,
    makeMockQueue() as never,
    makeMockQueue() as never,
    makeMockQueue() as never,
  );

  await assert.rejects(
    () =>
      service.submitEmailJob({
        tenantId: TENANT_ID,
        correlationId: CORR_ID,
        recipientEmail: 'test@example.com',
        subject: 'Hello',
        templateKey: 'auth.welcome',
        apiKey: 'leaked-key',
      } as never),
    BadRequestException,
  );

  const first = await service.submitAiJob({
    tenantId: TENANT_ID,
    correlationId: CORR_ID,
    idempotencyKey: 'idem_1',
    taskType: 'summarize',
    resourceId: 'res-1',
    promptContext: 'Summarize test context',
  });
  assert.equal(first.deduplicated, false);
  assert.equal(first.jobId, `${TENANT_ID}__idem_1`);

  const second = await service.submitAiJob({
    tenantId: TENANT_ID,
    correlationId: CORR_ID,
    idempotencyKey: 'idem_1',
    taskType: 'summarize',
    resourceId: 'res-1',
    promptContext: 'Summarize test context',
  });
  assert.equal(second.deduplicated, true);
  assert.equal(addedJobs.length, 1);
});

test('HealthService reports dependency statuses without exposing secrets', async () => {
  const mockPrisma = {
    $queryRaw: async (strings: TemplateStringsArray) => {
      const sql = strings.join('');
      if (sql.includes('pg_extension')) {
        return [{ extname: 'vector' }];
      }
      return [{ '?column?': 1 }];
    },
  };
  const makeQueue = () => ({
    client: Promise.resolve({ ping: async () => 'PONG' }),
    getWorkers: async () => [{ id: 'w1' }],
  });

  const healthService = new HealthService(
    mockPrisma as never,
    makeQueue() as never,
    makeQueue() as never,
    makeQueue() as never,
    makeQueue() as never,
  );

  const report = await healthService.getHealth();
  assert.equal(report.service, 'matrix-crm-api');
  assert.equal(report.checks?.database.status, 'ok');
  assert.equal(report.checks?.database.pgvector, true);
  assert.equal(report.checks?.redis.status, 'ok');
  assert.equal(report.checks?.workers.queuesReady, 4);
  assert.equal(JSON.stringify(report).includes('DATABASE_URL'), false);
  assert.equal(JSON.stringify(report).includes('S3_SECRET_KEY'), false);

  // Degraded status when DB is down
  const failingPrisma = {
    $queryRaw: async () => {
      throw new Error('connection refused');
    },
  };
  const degradedService = new HealthService(
    failingPrisma as never,
    makeQueue() as never,
    makeQueue() as never,
    makeQueue() as never,
    makeQueue() as never,
  );
  const degraded = await degradedService.getHealth();
  assert.equal(degraded.status, 'degraded');
  assert.equal(degraded.checks?.database.status, 'down');
  assert.equal(QUEUE_NAMES.AI_PROCESSING, 'matrix-ai-processing');
});
