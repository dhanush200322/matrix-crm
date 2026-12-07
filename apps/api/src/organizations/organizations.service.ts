import * as crypto from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, withTenantContext, withUserContext } from '@matrix-crm/database';
import {
  SYSTEM_ROLE_DEFINITIONS,
  SYSTEM_ROLE_SLUGS,
  type MembershipSummary,
  type OrganizationDetail,
  type OrganizationSummary,
} from '@matrix-crm/types';
import { AuditService } from '../audit/audit.service';
import { ACCESS_TOKEN_TTL_SECONDS, signAccessToken } from '../auth/crypto.util';
import type { RequestMetadata } from '../common/zod-validation.pipe';
import { PrismaService } from '../prisma/prisma.service';
import { QueueSubmissionService } from '../queues/queue-submission.service';
import type { VerifiedTenantContext } from '../rbac/rbac.types';

function slugifyName(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return base || 'org';
}

@Injectable()
export class OrganizationsService {
  private readonly logger = new Logger(OrganizationsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
    private readonly queueService: QueueSubmissionService,
  ) {}

  async listForUser(userId: string): Promise<OrganizationSummary[]> {
    return withUserContext(this.prisma, userId, async (tx) => {
      const memberships = await tx.membership.findMany({
        where: { userId, deletedAt: null },
        include: { tenant: true, role: true },
        orderBy: { createdAt: 'asc' },
      });

      return memberships
        .filter((m) => m.tenant.deletedAt === null)
        .map((m) => ({
          id: m.tenant.id,
          name: m.tenant.name,
          slug: m.tenant.slug,
          status: m.tenant.status,
          roleSlug: m.role.slug,
          roleName: m.role.name,
          membershipStatus: m.status,
        }));
    });
  }

  async createOrganization(
    userId: string,
    sessionId: string,
    input: { name: string; slug?: string },
    meta: RequestMetadata,
  ): Promise<{
    organization: OrganizationSummary;
    accessToken: string;
    expiresInSeconds: number;
  }> {
    const newTenantId = crypto.randomUUID();
    const baseSlug = input.slug ?? `${slugifyName(input.name)}-${crypto.randomBytes(2).toString('hex')}`;

    try {
      const result = await withTenantContext(
        this.prisma,
        newTenantId,
        async (tx) => {
          const tenant = await tx.tenant.create({
            data: {
              id: newTenantId,
              name: input.name,
              slug: baseSlug,
              status: 'ACTIVE',
            },
          });

          const permissions = await tx.permission.findMany();
          const permissionByKey = new Map(permissions.map((p) => [p.key, p.id]));

          let superAdminRole: { id: string; slug: string; name: string } | null = null;

          for (const def of SYSTEM_ROLE_DEFINITIONS) {
            const role = await tx.role.create({
              data: {
                tenantId: tenant.id,
                name: def.name,
                slug: def.slug,
                description: def.description,
                isSystem: true,
              },
            });

            if (def.slug === SYSTEM_ROLE_SLUGS.SUPER_ADMIN) {
              superAdminRole = role;
            }

            const rolePermRows = def.permissions
              .map((key) => permissionByKey.get(key))
              .filter((pid): pid is string => Boolean(pid))
              .map((permissionId) => ({
                tenantId: tenant.id,
                roleId: role.id,
                permissionId,
              }));

            if (rolePermRows.length > 0) {
              await tx.rolePermission.createMany({ data: rolePermRows });
            }
          }

          if (!superAdminRole) {
            throw new Error('Failed to seed Super Admin system role');
          }

          const membership = await tx.membership.create({
            data: {
              tenantId: tenant.id,
              userId,
              roleId: superAdminRole.id,
              status: 'ACTIVE',
              joinedAt: new Date(),
            },
          });

          await tx.userSession.updateMany({
            where: { id: sessionId, userId },
            data: { activeTenantId: tenant.id },
          });

          await this.auditService.record(
            {
              tenantId: tenant.id,
              actorUserId: userId,
              action: 'organization.created',
              entityType: 'Tenant',
              entityId: tenant.id,
              metadata: { slug: tenant.slug },
              ipAddress: meta.ipAddress,
              userAgent: meta.userAgent,
            },
            tx,
          );

          return {
            organization: {
              id: tenant.id,
              name: tenant.name,
              slug: tenant.slug,
              status: tenant.status,
              roleSlug: superAdminRole.slug,
              roleName: superAdminRole.name,
              membershipStatus: membership.status,
            } satisfies OrganizationSummary,
          };
        },
        userId,
      );

      const accessToken = signAccessToken({
        sub: userId,
        sid: sessionId,
        tid: newTenantId,
      });

      return {
        ...result,
        accessToken,
        expiresInSeconds: ACCESS_TOKEN_TTL_SECONDS,
      };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('An organization with this slug already exists');
      }
      throw error;
    }
  }

  async switchOrganization(
    userId: string,
    sessionId: string,
    tenantId: string,
  ): Promise<{
    organization: OrganizationSummary;
    accessToken: string;
    expiresInSeconds: number;
  }> {
    const organization = await withUserContext(this.prisma, userId, async (tx) => {
      const membership = await tx.membership.findUnique({
        where: { tenantId_userId: { tenantId, userId } },
        include: { tenant: true, role: true },
      });

      if (
        !membership ||
        membership.deletedAt !== null ||
        membership.status !== 'ACTIVE' ||
        membership.tenant.deletedAt !== null ||
        membership.tenant.status !== 'ACTIVE'
      ) {
        throw new ForbiddenException('You do not have active access to this organization');
      }

      await tx.userSession.updateMany({
        where: { id: sessionId, userId },
        data: { activeTenantId: tenantId },
      });

      return {
        id: membership.tenant.id,
        name: membership.tenant.name,
        slug: membership.tenant.slug,
        status: membership.tenant.status,
        roleSlug: membership.role.slug,
        roleName: membership.role.name,
        membershipStatus: membership.status,
      } satisfies OrganizationSummary;
    });

    const accessToken = signAccessToken({
      sub: userId,
      sid: sessionId,
      tid: tenantId,
    });

    return {
      organization,
      accessToken,
      expiresInSeconds: ACCESS_TOKEN_TTL_SECONDS,
    };
  }

  async getCurrentOrganization(tenantCtx: VerifiedTenantContext): Promise<OrganizationDetail> {
    return withTenantContext(this.prisma, tenantCtx.tenantId, async (tx) => {
      const tenant = await tx.tenant.findUnique({ where: { id: tenantCtx.tenantId } });
      if (!tenant) {
        throw new NotFoundException('Organization not found');
      }
      return {
        id: tenant.id,
        name: tenant.name,
        slug: tenant.slug,
        status: tenant.status,
        settings: (tenant.settings as Record<string, unknown> | null) ?? null,
        roleSlug: tenantCtx.roleSlug,
        permissions: [...tenantCtx.permissions],
        createdAt: tenant.createdAt.toISOString(),
        updatedAt: tenant.updatedAt.toISOString(),
      };
    });
  }

  async updateCurrentOrganization(
    userId: string,
    tenantId: string,
    input: { name?: string; settings?: Record<string, unknown> },
    meta: RequestMetadata,
  ) {
    return withTenantContext(
      this.prisma,
      tenantId,
      async (tx) => {
        const updated = await tx.tenant.update({
          where: { id: tenantId },
          data: {
            ...(input.name !== undefined ? { name: input.name } : {}),
            ...(input.settings !== undefined
              ? { settings: input.settings as Prisma.InputJsonValue }
              : {}),
          },
        });

        await this.auditService.record(
          {
            tenantId,
            actorUserId: userId,
            action: 'organization.updated',
            entityType: 'Tenant',
            entityId: tenantId,
            ipAddress: meta.ipAddress,
            userAgent: meta.userAgent,
          },
          tx,
        );

        return {
          id: updated.id,
          name: updated.name,
          slug: updated.slug,
          status: updated.status,
          settings: (updated.settings as Record<string, unknown> | null) ?? null,
        };
      },
      userId,
    );
  }

  async suspendCurrentOrganization(userId: string, tenantId: string, meta: RequestMetadata) {
    return withTenantContext(
      this.prisma,
      tenantId,
      async (tx) => {
        const updated = await tx.tenant.update({
          where: { id: tenantId },
          data: { status: 'SUSPENDED' },
        });
        await this.auditService.record(
          {
            tenantId,
            actorUserId: userId,
            action: 'organization.suspended',
            entityType: 'Tenant',
            entityId: tenantId,
            ipAddress: meta.ipAddress,
            userAgent: meta.userAgent,
          },
          tx,
        );
        return { id: updated.id, status: updated.status };
      },
      userId,
    );
  }

  async listMembers(tenantId: string): Promise<MembershipSummary[]> {
    return withTenantContext(this.prisma, tenantId, async (tx) => {
      const members = await tx.membership.findMany({
        where: { tenantId, deletedAt: null },
        include: {
          user: { select: { id: true, email: true, fullName: true } },
          role: { select: { slug: true, name: true } },
        },
        orderBy: { createdAt: 'asc' },
      });

      return members.map((m) => ({
        id: m.id,
        userId: m.user.id,
        email: m.user.email,
        fullName: m.user.fullName,
        roleSlug: m.role.slug,
        roleName: m.role.name,
        status: m.status,
        joinedAt: m.joinedAt ? m.joinedAt.toISOString() : null,
      }));
    });
  }

  async updateMemberRole(
    actorUserId: string,
    tenantId: string,
    membershipId: string,
    roleSlug: string,
    meta: RequestMetadata,
  ) {
    const result = await withTenantContext(
      this.prisma,
      tenantId,
      async (tx) => {
        const target = await tx.membership.findFirst({
          where: { id: membershipId, tenantId, deletedAt: null },
          include: {
            role: true,
            user: { select: { email: true } },
            tenant: { select: { name: true } },
          },
        });
        if (!target) {
          throw new NotFoundException('Membership not found');
        }

        const nextRole = await tx.role.findUnique({
          where: { tenantId_slug: { tenantId, slug: roleSlug } },
        });
        if (!nextRole || nextRole.deletedAt !== null) {
          throw new NotFoundException('Target role not found');
        }

        if (
          target.role.slug === SYSTEM_ROLE_SLUGS.SUPER_ADMIN &&
          roleSlug !== SYSTEM_ROLE_SLUGS.SUPER_ADMIN
        ) {
          const superAdminCount = await tx.membership.count({
            where: {
              tenantId,
              deletedAt: null,
              status: 'ACTIVE',
              role: { slug: SYSTEM_ROLE_SLUGS.SUPER_ADMIN },
            },
          });
          if (superAdminCount <= 1) {
            throw new BadRequestException('Cannot demote the last active Super Admin');
          }
        }

        const updated = await tx.membership.update({
          where: { id: target.id },
          data: { roleId: nextRole.id },
        });

        await this.auditService.record(
          {
            tenantId,
            actorUserId,
            action: 'membership.role_updated',
            entityType: 'Membership',
            entityId: updated.id,
            metadata: {
              previousRole: target.role.slug,
              nextRole: nextRole.slug,
            },
            ipAddress: meta.ipAddress,
            userAgent: meta.userAgent,
          },
          tx,
        );

        return {
          id: updated.id,
          roleSlug: nextRole.slug,
          roleName: nextRole.name,
          memberEmail: target.user.email,
          organizationName: target.tenant.name,
        };
      },
      actorUserId,
    );

    await this.queueService
      .submitEmailJob({
        tenantId,
        correlationId: crypto.randomUUID(),
        requestedByUserId: actorUserId,
        recipientEmail: result.memberEmail,
        subject: `Role updated in ${result.organizationName}`,
        templateKey: 'team.membership-notification',
        templateVariables: {
          organizationName: result.organizationName,
          eventLabel: 'Your role has been updated',
          details: `Your organization role was updated to ${result.roleName}.`,
          organizationsPath: '/organizations',
        },
      })
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message : 'Queue unavailable';
        this.logger.warn(`Failed to enqueue role-update notification: ${message}`);
      });

    return { id: result.id, roleSlug: result.roleSlug, roleName: result.roleName };
  }

  async suspendMember(
    actorUserId: string,
    tenantId: string,
    membershipId: string,
    meta: RequestMetadata,
  ) {
    const result = await withTenantContext(
      this.prisma,
      tenantId,
      async (tx) => {
        const target = await tx.membership.findFirst({
          where: { id: membershipId, tenantId, deletedAt: null },
          include: {
            user: { select: { email: true } },
            tenant: { select: { name: true } },
          },
        });
        if (!target) {
          throw new NotFoundException('Membership not found');
        }
        if (target.userId === actorUserId) {
          throw new BadRequestException('You cannot suspend your own membership');
        }

        const updated = await tx.membership.update({
          where: { id: target.id },
          data: { status: 'SUSPENDED' },
        });

        await this.auditService.record(
          {
            tenantId,
            actorUserId,
            action: 'membership.suspended',
            entityType: 'Membership',
            entityId: updated.id,
            ipAddress: meta.ipAddress,
            userAgent: meta.userAgent,
          },
          tx,
        );

        return {
          id: updated.id,
          status: updated.status,
          memberEmail: target.user.email,
          organizationName: target.tenant.name,
        };
      },
      actorUserId,
    );

    await this.queueService
      .submitEmailJob({
        tenantId,
        correlationId: crypto.randomUUID(),
        requestedByUserId: actorUserId,
        recipientEmail: result.memberEmail,
        subject: `Membership suspended in ${result.organizationName}`,
        templateKey: 'team.membership-notification',
        templateVariables: {
          organizationName: result.organizationName,
          eventLabel: 'Membership suspended',
          details: 'Your membership in this organization has been suspended by an administrator.',
          organizationsPath: '/organizations',
        },
      })
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message : 'Queue unavailable';
        this.logger.warn(`Failed to enqueue suspension notification: ${message}`);
      });

    return { id: result.id, status: result.status };
  }
}
