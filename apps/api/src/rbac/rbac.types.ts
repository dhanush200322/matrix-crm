import type { Request } from 'express';

export interface AuthenticatedSessionContext {
  userId: string;
  sessionId: string;
  activeTenantId: string | null;
  email: string;
}

export interface VerifiedTenantContext {
  tenantId: string;
  membershipId: string;
  roleSlug: string;
  roleName: string;
  permissions: Set<string>;
}

export interface AuthenticatedRequest extends Request {
  auth?: AuthenticatedSessionContext;
  tenantContext?: VerifiedTenantContext;
}
