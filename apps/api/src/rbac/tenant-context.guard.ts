import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { withTenantContext } from '@matrix-crm/database';
import { PrismaService } from '../prisma/prisma.service';
import type { AuthenticatedRequest } from './rbac.types';

@Injectable()
export class TenantContextGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!request.auth) {
      throw new UnauthorizedException('Authentication required');
    }

    const tenantId = request.auth.activeTenantId;
    if (!tenantId) {
      throw new ForbiddenException('No active organization selected');
    }

    const verified = await withTenantContext(
      this.prisma,
      tenantId,
      async (tx) => {
        const tenant = await tx.tenant.findUnique({
          where: { id: tenantId },
          select: { id: true, status: true, deletedAt: true },
        });
        if (!tenant || tenant.deletedAt !== null || tenant.status !== 'ACTIVE') {
          return { error: 'Organization is suspended or unavailable' as const };
        }

        const membership = await tx.membership.findUnique({
          where: {
            tenantId_userId: {
              tenantId,
              userId: request.auth!.userId,
            },
          },
          include: {
            role: {
              include: {
                rolePermissions: {
                  include: {
                    permission: {
                      select: { key: true },
                    },
                  },
                },
              },
            },
          },
        });

        if (
          !membership ||
          membership.deletedAt !== null ||
          membership.status !== 'ACTIVE' ||
          membership.role.deletedAt !== null
        ) {
          return { error: 'Active organization membership required' as const };
        }

        return {
          tenantId,
          membershipId: membership.id,
          roleSlug: membership.role.slug,
          roleName: membership.role.name,
          permissions: new Set(
            membership.role.rolePermissions.map((rp) => rp.permission.key),
          ),
        };
      },
      request.auth.userId,
    );

    if ('error' in verified) {
      throw new ForbiddenException(verified.error);
    }

    request.tenantContext = verified;
    return true;
  }
}
