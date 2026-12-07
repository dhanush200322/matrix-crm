import * as crypto from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { withTenantContext, withTokenLookupContext } from '@matrix-crm/database';
import type { InvitationPreview, InvitationSummary } from '@matrix-crm/types';
import { AuditService } from '../audit/audit.service';
import {
  ACCESS_TOKEN_TTL_SECONDS,
  generateOpaqueToken,
  INVITATION_TTL_MS,
  sha256Hex,
  signAccessToken,
} from '../auth/crypto.util';
import type { RequestMetadata } from '../common/zod-validation.pipe';
import { PrismaService } from '../prisma/prisma.service';
import { QueueSubmissionService } from '../queues/queue-submission.service';

function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) {
    return '***';
  }
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}***@${domain}`;
}

@Injectable()
export class InvitationsService {
  private readonly logger = new Logger(InvitationsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
    private readonly queueService: QueueSubmissionService,
  ) {}

  async createInvitation(
    actorUserId: string,
    tenantId: string,
    input: { email: string; roleSlug: string },
    meta: RequestMetadata,
  ): Promise<InvitationSummary> {
    const email = input.email.toLowerCase();
    const rawToken = generateOpaqueToken(32);
    const tokenHash = sha256Hex(rawToken);
    const expiresAt = new Date(Date.now() + INVITATION_TTL_MS);

    const { summary, organizationName } = await withTenantContext(
      this.prisma,
      tenantId,
      async (tx) => {
        const tenant = await tx.tenant.findUnique({
          where: { id: tenantId },
          select: { name: true, status: true },
        });
        if (!tenant || tenant.status !== 'ACTIVE') {
          throw new ForbiddenException('Organization must be active to send invitations');
        }

        const role = await tx.role.findUnique({
          where: { tenantId_slug: { tenantId, slug: input.roleSlug } },
        });
        if (!role || role.deletedAt !== null) {
          throw new NotFoundException('Target role not found in organization');
        }

        const existingUser = await tx.user.findUnique({
          where: { email },
          select: { id: true },
        });
        if (existingUser) {
          const existingMembership = await tx.membership.findUnique({
            where: {
              tenantId_userId: { tenantId, userId: existingUser.id },
            },
          });
          if (
            existingMembership &&
            existingMembership.deletedAt === null &&
            existingMembership.status === 'ACTIVE'
          ) {
            throw new ConflictException('User is already an active member of this organization');
          }
        }

        const existingPending = await tx.invitation.findFirst({
          where: {
            tenantId,
            email,
            status: 'PENDING',
            expiresAt: { gt: new Date() },
          },
        });
        if (existingPending) {
          throw new ConflictException('A pending invitation already exists for this email');
        }

        const invitation = await tx.invitation.create({
          data: {
            tenantId,
            email,
            roleId: role.id,
            invitedById: actorUserId,
            tokenHash,
            status: 'PENDING',
            expiresAt,
          },
        });

        await this.auditService.record(
          {
            tenantId,
            actorUserId,
            action: 'invitation.created',
            entityType: 'Invitation',
            entityId: invitation.id,
            metadata: { roleSlug: role.slug },
            ipAddress: meta.ipAddress,
            userAgent: meta.userAgent,
          },
          tx,
        );

        return {
          organizationName: tenant.name,
          summary: {
            id: invitation.id,
            email: invitation.email,
            roleSlug: role.slug,
            roleName: role.name,
            status: invitation.status,
            expiresAt: invitation.expiresAt.toISOString(),
            createdAt: invitation.createdAt.toISOString(),
          } satisfies InvitationSummary,
        };
      },
      actorUserId,
    );

    await this.queueService
      .submitEmailJob({
        tenantId,
        correlationId: crypto.randomUUID(),
        idempotencyKey: `invite_${summary.id}`,
        requestedByUserId: actorUserId,
        recipientEmail: summary.email,
        subject: `You have been invited to join ${organizationName} on MATRIX CRM`,
        templateKey: 'team.invitation',
        templateVariables: {
          organizationName,
          roleName: summary.roleName,
          acceptPath: `/invitations/accept?token=${rawToken}`,
        },
      })
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message : 'Queue unavailable';
        this.logger.warn(`Failed to enqueue invitation email: ${message}`);
      });

    return summary;
  }

  async listInvitations(tenantId: string): Promise<InvitationSummary[]> {
    return withTenantContext(this.prisma, tenantId, async (tx) => {
      const rows = await tx.invitation.findMany({
        where: { tenantId },
        include: { role: { select: { slug: true, name: true } } },
        orderBy: { createdAt: 'desc' },
      });

      return rows.map((row) => ({
        id: row.id,
        email: row.email,
        roleSlug: row.role.slug,
        roleName: row.role.name,
        status: row.status,
        expiresAt: row.expiresAt.toISOString(),
        createdAt: row.createdAt.toISOString(),
      }));
    });
  }

  async revokeInvitation(
    actorUserId: string,
    tenantId: string,
    invitationId: string,
    meta: RequestMetadata,
  ): Promise<{ id: string; status: string }> {
    return withTenantContext(
      this.prisma,
      tenantId,
      async (tx) => {
        const invitation = await tx.invitation.findFirst({
          where: { id: invitationId, tenantId },
        });
        if (!invitation) {
          throw new NotFoundException('Invitation not found');
        }
        if (invitation.status !== 'PENDING') {
          throw new BadRequestException('Only pending invitations can be revoked');
        }

        const updated = await tx.invitation.update({
          where: { id: invitation.id },
          data: {
            status: 'REVOKED',
            respondedAt: new Date(),
          },
        });

        await this.auditService.record(
          {
            tenantId,
            actorUserId,
            action: 'invitation.revoked',
            entityType: 'Invitation',
            entityId: updated.id,
            ipAddress: meta.ipAddress,
            userAgent: meta.userAgent,
          },
          tx,
        );

        return { id: updated.id, status: updated.status };
      },
      actorUserId,
    );
  }

  async previewInvitation(rawToken: string): Promise<InvitationPreview> {
    const tokenHash = sha256Hex(rawToken);
    const invitation = await withTokenLookupContext(
      this.prisma,
      'invitation_token_hash',
      tokenHash,
      async (tx) => {
        return tx.invitation.findUnique({
          where: { tokenHash },
          include: {
            tenant: { select: { name: true } },
            role: { select: { name: true } },
          },
        });
      },
    );

    if (!invitation) {
      throw new NotFoundException('Invitation not found or invalid');
    }

    const effectiveStatus =
      invitation.status === 'PENDING' && invitation.expiresAt <= new Date()
        ? 'EXPIRED'
        : invitation.status;

    return {
      organizationName: invitation.tenant.name,
      roleName: invitation.role.name,
      status: effectiveStatus,
      expiresAt: invitation.expiresAt.toISOString(),
      maskedEmail: maskEmail(invitation.email),
    };
  }

  async acceptInvitation(
    userId: string,
    sessionId: string,
    userEmail: string,
    rawToken: string,
    meta: RequestMetadata,
  ): Promise<{
    tenantId: string;
    roleSlug: string;
    accessToken: string;
    expiresInSeconds: number;
  }> {
    const tokenHash = sha256Hex(rawToken);
    const lookup = await withTokenLookupContext(
      this.prisma,
      'invitation_token_hash',
      tokenHash,
      async (tx) => {
        return tx.invitation.findUnique({
          where: { tokenHash },
          include: {
            tenant: { select: { id: true, name: true, status: true, deletedAt: true } },
            role: { select: { id: true, slug: true, name: true } },
          },
        });
      },
    );

    if (!lookup) {
      throw new NotFoundException('Invitation not found');
    }

    if (lookup.email.toLowerCase() !== userEmail.toLowerCase()) {
      throw new ForbiddenException('This invitation was issued for a different email address');
    }

    if (lookup.tenant.deletedAt !== null || lookup.tenant.status !== 'ACTIVE') {
      throw new ForbiddenException('Target organization is unavailable');
    }

    const result = await withTenantContext(
      this.prisma,
      lookup.tenantId,
      async (tx) => {
        const invitation = await tx.invitation.findUnique({
          where: { id: lookup.id },
        });
        if (!invitation || invitation.status !== 'PENDING') {
          throw new BadRequestException('Invitation has already been processed or revoked');
        }
        if (invitation.expiresAt <= new Date()) {
          await tx.invitation.update({
            where: { id: invitation.id },
            data: { status: 'EXPIRED' },
          });
          throw new BadRequestException('Invitation has expired');
        }

        const existingMembership = await tx.membership.findUnique({
          where: {
            tenantId_userId: {
              tenantId: invitation.tenantId,
              userId,
            },
          },
        });

        if (
          existingMembership &&
          existingMembership.deletedAt === null &&
          existingMembership.status === 'ACTIVE'
        ) {
          throw new ConflictException('You are already an active member of this organization');
        }

        if (existingMembership) {
          await tx.membership.update({
            where: { id: existingMembership.id },
            data: {
              roleId: invitation.roleId,
              status: 'ACTIVE',
              deletedAt: null,
              joinedAt: new Date(),
            },
          });
        } else {
          await tx.membership.create({
            data: {
              tenantId: invitation.tenantId,
              userId,
              roleId: invitation.roleId,
              status: 'ACTIVE',
              invitedById: invitation.invitedById,
              joinedAt: new Date(),
            },
          });
        }

        await tx.invitation.update({
          where: { id: invitation.id },
          data: {
            status: 'ACCEPTED',
            respondedAt: new Date(),
          },
        });

        await tx.userSession.updateMany({
          where: { id: sessionId, userId },
          data: { activeTenantId: invitation.tenantId },
        });

        await this.auditService.record(
          {
            tenantId: invitation.tenantId,
            actorUserId: userId,
            action: 'invitation.accepted',
            entityType: 'Invitation',
            entityId: invitation.id,
            metadata: { roleSlug: lookup.role.slug },
            ipAddress: meta.ipAddress,
            userAgent: meta.userAgent,
          },
          tx,
        );

        return {
          tenantId: invitation.tenantId,
          roleSlug: lookup.role.slug,
          organizationName: lookup.tenant.name,
          roleName: lookup.role.name,
        };
      },
      userId,
    );

    await this.queueService
      .submitEmailJob({
        tenantId: result.tenantId,
        correlationId: crypto.randomUUID(),
        idempotencyKey: `invite_accepted_${lookup.id}`,
        requestedByUserId: userId,
        recipientEmail: userEmail,
        subject: `Welcome to ${result.organizationName} on MATRIX CRM`,
        templateKey: 'team.invitation-accepted',
        templateVariables: {
          organizationName: result.organizationName,
          roleName: result.roleName,
          organizationsPath: '/organizations',
        },
      })
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message : 'Queue unavailable';
        this.logger.warn(`Failed to enqueue invitation acceptance email: ${message}`);
      });

    const accessToken = signAccessToken({
      sub: userId,
      sid: sessionId,
      tid: result.tenantId,
    });

    return {
      tenantId: result.tenantId,
      roleSlug: result.roleSlug,
      accessToken,
      expiresInSeconds: ACCESS_TOKEN_TTL_SECONDS,
    };
  }

  async rejectInvitation(
    userId: string,
    userEmail: string,
    rawToken: string,
    meta: RequestMetadata,
  ): Promise<{ status: string }> {
    const tokenHash = sha256Hex(rawToken);
    const lookup = await withTokenLookupContext(
      this.prisma,
      'invitation_token_hash',
      tokenHash,
      async (tx) => tx.invitation.findUnique({ where: { tokenHash } }),
    );

    if (!lookup) {
      throw new NotFoundException('Invitation not found');
    }
    if (lookup.email.toLowerCase() !== userEmail.toLowerCase()) {
      throw new ForbiddenException('This invitation was issued for a different email address');
    }

    return withTenantContext(
      this.prisma,
      lookup.tenantId,
      async (tx) => {
        const invitation = await tx.invitation.findUnique({ where: { id: lookup.id } });
        if (!invitation || invitation.status !== 'PENDING') {
          throw new BadRequestException('Invitation is no longer pending');
        }

        const updated = await tx.invitation.update({
          where: { id: invitation.id },
          data: {
            status: 'REJECTED',
            respondedAt: new Date(),
          },
        });

        await this.auditService.record(
          {
            tenantId: invitation.tenantId,
            actorUserId: userId,
            action: 'invitation.rejected',
            entityType: 'Invitation',
            entityId: updated.id,
            ipAddress: meta.ipAddress,
            userAgent: meta.userAgent,
          },
          tx,
        );

        return { status: updated.status };
      },
      userId,
    );
  }
}
