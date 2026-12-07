import { Prisma } from '@prisma/client';

const UUID_V4_OR_V7_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const SHA256_HEX_REGEX = /^[0-9a-f]{64}$/i;

export class TenantContextError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TenantContextError';
  }
}

export function isValidUuid(value: string): boolean {
  return UUID_V4_OR_V7_REGEX.test(value);
}

export interface TransactionRunner {
  $transaction<T>(fn: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T>;
}

/**
 * Executes a callback inside a Prisma transaction with PostgreSQL's
 * transaction-local `app.current_tenant_id` GUC set via `set_config(..., true)`.
 * Optionally also sets `app.current_user_id` for audit/actor attribution.
 */
export async function withTenantContext<T>(
  db: TransactionRunner,
  tenantId: string,
  fn: (tx: Prisma.TransactionClient) => Promise<T>,
  actorUserId?: string,
): Promise<T> {
  if (!tenantId || !isValidUuid(tenantId)) {
    throw new TenantContextError('A valid tenant UUID is required for tenant-scoped execution.');
  }
  if (actorUserId !== undefined && !isValidUuid(actorUserId)) {
    throw new TenantContextError('actorUserId must be a valid UUID when provided.');
  }

  return db.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT set_config('app.current_tenant_id', ${tenantId}, true)`;
    if (actorUserId) {
      await tx.$executeRaw`SELECT set_config('app.current_user_id', ${actorUserId}, true)`;
    }
    return fn(tx);
  });
}

/**
 * Executes a callback inside a Prisma transaction scoped to an authenticated user
 * (without setting a tenant context) for organization discovery, onboarding, and session management.
 */
export async function withUserContext<T>(
  db: TransactionRunner,
  userId: string,
  fn: (tx: Prisma.TransactionClient) => Promise<T>,
): Promise<T> {
  if (!userId || !isValidUuid(userId)) {
    throw new TenantContextError('A valid user UUID is required for user-scoped execution.');
  }

  return db.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT set_config('app.current_user_id', ${userId}, true)`;
    return fn(tx);
  });
}

/**
 * Executes a callback inside a Prisma transaction scoped to a hashed token lookup
 * (refresh token, password reset token, or invitation token).
 */
export async function withTokenLookupContext<T>(
  db: TransactionRunner,
  kind: 'refresh_token_hash' | 'reset_token_hash' | 'invitation_token_hash',
  tokenHash: string,
  fn: (tx: Prisma.TransactionClient) => Promise<T>,
): Promise<T> {
  if (!tokenHash || !SHA256_HEX_REGEX.test(tokenHash)) {
    throw new TenantContextError('A valid SHA-256 hex token hash is required.');
  }

  const settingName = `app.${kind}`;
  return db.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT set_config(${settingName}, ${tokenHash}, true)`;
    return fn(tx);
  });
}
