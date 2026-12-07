import { createParamDecorator, SetMetadata, type ExecutionContext } from '@nestjs/common';
import type { PermissionKey } from '@matrix-crm/types';
import type {
  AuthenticatedRequest,
  AuthenticatedSessionContext,
  VerifiedTenantContext,
} from './rbac.types';

export const REQUIRED_PERMISSIONS_KEY = 'matrix_crm:required_permissions';

export const RequirePermissions = (...permissions: PermissionKey[]) =>
  SetMetadata(REQUIRED_PERMISSIONS_KEY, permissions);

export const CurrentAuth = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthenticatedSessionContext => {
    const request = ctx.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!request.auth) {
      throw new Error('Authenticated session context missing on request');
    }
    return request.auth;
  },
);

export const CurrentTenant = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): VerifiedTenantContext => {
    const request = ctx.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!request.tenantContext) {
      throw new Error('Verified tenant context missing on request');
    }
    return request.tenantContext;
  },
);
