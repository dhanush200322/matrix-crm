import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { PermissionKey } from '@matrix-crm/types';
import { REQUIRED_PERMISSIONS_KEY } from './permissions.decorator';
import type { AuthenticatedRequest } from './rbac.types';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<PermissionKey[] | undefined>(
      REQUIRED_PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!required || required.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const tenantContext = request.tenantContext;
    if (!tenantContext) {
      throw new ForbiddenException('Organization context is required for permission checks');
    }

    const missing = required.filter((perm) => !tenantContext.permissions.has(perm));
    if (missing.length > 0) {
      throw new ForbiddenException(`Missing required permission: ${missing.join(', ')}`);
    }

    return true;
  }
}
