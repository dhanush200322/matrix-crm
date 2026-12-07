import test from 'node:test';
import assert from 'node:assert/strict';
import { Prisma } from '@prisma/client';
import {
  TenantContextError,
  isValidUuid,
  withTenantContext,
  type TransactionRunner,
} from './tenant-context';

test('isValidUuid validates UUIDs strictly', () => {
  assert.equal(isValidUuid('550e8400-e29b-41d4-a716-446655440000'), true);
  assert.equal(isValidUuid(''), false);
  assert.equal(isValidUuid('not-a-uuid'), false);
  assert.equal(isValidUuid("550e8400-e29b-41d4-a716-446655440000'; DROP TABLE tenants;--"), false);
});

test('withTenantContext rejects invalid or empty tenantId before starting transaction', async () => {
  let transactionCalled = false;
  const mockDb: TransactionRunner = {
    async $transaction() {
      transactionCalled = true;
      throw new Error('Should not be called');
    },
  };

  await assert.rejects(() => withTenantContext(mockDb, '', async () => 'ok'), TenantContextError);
  await assert.rejects(
    () => withTenantContext(mockDb, 'invalid-tenant', async () => 'ok'),
    TenantContextError,
  );
  assert.equal(transactionCalled, false);
});

test('withTenantContext sets transaction-local app.current_tenant_id via parameterized query', async () => {
  const tenantId = '550e8400-e29b-41d4-a716-446655440000';
  const executedCalls: Array<{ strings: readonly string[]; values: unknown[] }> = [];

  const mockTx = {
    $executeRaw: async (query: TemplateStringsArray, ...values: unknown[]) => {
      executedCalls.push({ strings: [...query], values });
      return 1;
    },
  } as unknown as Prisma.TransactionClient;

  const mockDb: TransactionRunner = {
    async $transaction<T>(fn: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T> {
      return fn(mockTx);
    },
  };

  const result = await withTenantContext(mockDb, tenantId, async () => 'scoped-result');
  assert.equal(result, 'scoped-result');
  assert.equal(executedCalls.length, 1);
  assert.deepEqual(executedCalls[0]?.values, [tenantId]);
});
