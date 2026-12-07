import * as crypto from 'node:crypto';
import {
  ConflictException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { OAuth2Client } from 'google-auth-library';
import {
  withTenantContext,
  withTokenLookupContext,
  withUserContext,
  type Prisma,
} from '@matrix-crm/database';
import type {
  AuthenticatedUserProfile,
  AuthSessionResponse,
  AuthTokensResponse,
  OrganizationSummary,
} from '@matrix-crm/types';
import { AuditService } from '../audit/audit.service';
import { env } from '../config/env';
import type { RequestMetadata } from '../common/zod-validation.pipe';
import { PrismaService } from '../prisma/prisma.service';
import { QueueSubmissionService } from '../queues/queue-submission.service';
import {
  ACCESS_TOKEN_TTL_SECONDS,
  generateOpaqueToken,
  hashPassword,
  PASSWORD_RESET_TTL_MS,
  REFRESH_TOKEN_TTL_MS,
  sha256Hex,
  signAccessToken,
  signEmailVerificationToken,
  verifyDummyPassword,
  verifyEmailVerificationToken,
  verifyPassword,
} from './crypto.util';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly googleClient = env.GOOGLE_CLIENT_ID
    ? new OAuth2Client(env.GOOGLE_CLIENT_ID)
    : null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
    private readonly queueService: QueueSubmissionService,
  ) {}

  async register(
    input: { email: string; password: string; fullName: string },
    meta: RequestMetadata,
  ): Promise<AuthSessionResponse> {
    const email = input.email.toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException('An account with this email already exists');
    }

    const passwordHash = await hashPassword(input.password);
    const user = await this.prisma.user.create({
      data: {
        email,
        passwordHash,
        fullName: input.fullName,
        emailVerified: false,
        isActive: true,
        lastLoginAt: new Date(),
      },
    });

    const sessionResult = await this.createSessionForUser(user.id, [], meta);
    await withUserContext(this.prisma, user.id, async (tx) => {
      await this.auditService.record(
        {
          tenantId: null,
          actorUserId: user.id,
          action: 'auth.register',
          entityType: 'User',
          entityId: user.id,
          ipAddress: meta.ipAddress,
          userAgent: meta.userAgent,
        },
        tx,
      );
    });

    await this.enqueueWelcomeAndVerificationEmails(user.id, user.email, user.fullName);

    return {
      user: this.mapUserProfile(user),
      activeTenantId: sessionResult.activeTenantId,
      organizations: [],
      tokens: sessionResult.tokens,
    };
  }

  async login(
    input: { email: string; password: string },
    meta: RequestMetadata,
  ): Promise<AuthSessionResponse> {
    const email = input.email.toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });

    if (!user || !user.passwordHash) {
      await verifyDummyPassword(input.password);
      if (user) {
        await withUserContext(this.prisma, user.id, async (tx) => {
          await this.auditService.record(
            {
              tenantId: null,
              actorUserId: user.id,
              action: 'auth.login.failed',
              entityType: 'User',
              entityId: user.id,
              metadata: { reason: 'invalid_credentials' },
              ipAddress: meta.ipAddress,
              userAgent: meta.userAgent,
            },
            tx,
          );
        });
      } else {
        await this.auditService.record({
          tenantId: null,
          actorUserId: null,
          action: 'auth.login.failed',
          entityType: 'User',
          entityId: null,
          metadata: { reason: 'invalid_credentials' },
          ipAddress: meta.ipAddress,
          userAgent: meta.userAgent,
        });
      }
      throw new UnauthorizedException('Invalid email or password');
    }

    if (!user.isActive || user.deletedAt !== null) {
      await withUserContext(this.prisma, user.id, async (tx) => {
        await this.auditService.record(
          {
            tenantId: null,
            actorUserId: user.id,
            action: 'auth.login.failed',
            entityType: 'User',
            entityId: user.id,
            metadata: { reason: 'account_inactive' },
            ipAddress: meta.ipAddress,
            userAgent: meta.userAgent,
          },
          tx,
        );
      });
      throw new UnauthorizedException('Account is inactive or suspended');
    }

    const valid = await verifyPassword(user.passwordHash, input.password);
    if (!valid) {
      await withUserContext(this.prisma, user.id, async (tx) => {
        await this.auditService.record(
          {
            tenantId: null,
            actorUserId: user.id,
            action: 'auth.login.failed',
            entityType: 'User',
            entityId: user.id,
            metadata: { reason: 'invalid_credentials' },
            ipAddress: meta.ipAddress,
            userAgent: meta.userAgent,
          },
          tx,
        );
      });
      throw new UnauthorizedException('Invalid email or password');
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const organizations = await this.getUserOrganizations(user.id);
    const sessionResult = await this.createSessionForUser(user.id, organizations, meta);

    await this.recordAuthAudit(user.id, sessionResult.activeTenantId, 'auth.login.success', meta);

    return {
      user: this.mapUserProfile(updatedUser),
      activeTenantId: sessionResult.activeTenantId,
      organizations,
      tokens: sessionResult.tokens,
    };
  }

  async exchangeGoogleIdToken(
    idToken: string,
    meta: RequestMetadata,
  ): Promise<AuthSessionResponse> {
    if (!this.googleClient || !env.GOOGLE_CLIENT_ID) {
      throw new UnauthorizedException('Google OAuth is not configured on the API server');
    }

    let googlePayload;
    try {
      const ticket = await this.googleClient.verifyIdToken({
        idToken,
        audience: env.GOOGLE_CLIENT_ID,
      });
      googlePayload = ticket.getPayload();
    } catch {
      throw new UnauthorizedException('Invalid Google ID token');
    }

    if (
      !googlePayload ||
      !googlePayload.sub ||
      !googlePayload.email ||
      googlePayload.email_verified !== true
    ) {
      throw new UnauthorizedException('Google account email must be verified');
    }

    const email = googlePayload.email.toLowerCase();
    const googleId = googlePayload.sub;

    let user = await this.prisma.user.findUnique({ where: { googleId } });

    if (!user) {
      const byEmail = await this.prisma.user.findUnique({ where: { email } });
      if (byEmail) {
        if (!byEmail.emailVerified) {
          throw new ConflictException(
            'An unverified local account exists for this email. Sign in with your password before linking Google.',
          );
        }
        if (byEmail.googleId && byEmail.googleId !== googleId) {
          throw new ConflictException('Email is already linked to a different Google identity');
        }
        user = await this.prisma.user.update({
          where: { id: byEmail.id },
          data: {
            googleId,
            fullName: byEmail.fullName ?? googlePayload.name ?? null,
            avatarUrl: byEmail.avatarUrl ?? googlePayload.picture ?? null,
            lastLoginAt: new Date(),
          },
        });
      } else {
        user = await this.prisma.user.create({
          data: {
            email,
            googleId,
            emailVerified: true,
            fullName: googlePayload.name ?? null,
            avatarUrl: googlePayload.picture ?? null,
            isActive: true,
            lastLoginAt: new Date(),
          },
        });
      }
    } else {
      if (!user.isActive || user.deletedAt !== null) {
        throw new UnauthorizedException('Account is inactive or suspended');
      }
      user = await this.prisma.user.update({
        where: { id: user.id },
        data: {
          fullName: user.fullName ?? googlePayload.name ?? null,
          avatarUrl: googlePayload.picture ?? user.avatarUrl ?? null,
          lastLoginAt: new Date(),
        },
      });
    }

    const organizations = await this.getUserOrganizations(user.id);
    const sessionResult = await this.createSessionForUser(user.id, organizations, meta);

    await this.recordAuthAudit(user.id, sessionResult.activeTenantId, 'auth.google.login', meta);

    return {
      user: this.mapUserProfile(user),
      activeTenantId: sessionResult.activeTenantId,
      organizations,
      tokens: sessionResult.tokens,
    };
  }

  async refresh(refreshToken: string): Promise<AuthTokensResponse> {
    const tokenHash = sha256Hex(refreshToken);

    const session = await withTokenLookupContext(
      this.prisma,
      'refresh_token_hash',
      tokenHash,
      async (tx) => {
        return tx.userSession.findUnique({
          where: { refreshTokenHash: tokenHash },
          include: {
            user: { select: { id: true, isActive: true, deletedAt: true } },
          },
        });
      },
    );

    if (!session) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (session.revokedAt !== null) {
      // Refresh token reuse detected — revoke all active sessions for this user
      await withUserContext(this.prisma, session.userId, async (tx) => {
        await tx.userSession.updateMany({
          where: { userId: session.userId, revokedAt: null },
          data: { revokedAt: new Date() },
        });
      });
      throw new UnauthorizedException('Session has been revoked');
    }

    if (session.expiresAt <= new Date() || !session.user.isActive || session.user.deletedAt !== null) {
      throw new UnauthorizedException('Refresh token has expired');
    }

    const nextRefreshToken = generateOpaqueToken(32);
    const nextRefreshHash = sha256Hex(nextRefreshToken);
    const nextExpiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);

    await withUserContext(this.prisma, session.userId, async (tx) => {
      await tx.userSession.update({
        where: { id: session.id },
        data: {
          refreshTokenHash: nextRefreshHash,
          expiresAt: nextExpiresAt,
        },
      });
    });

    const accessToken = signAccessToken({
      sub: session.userId,
      sid: session.id,
      tid: session.activeTenantId,
    });

    return {
      accessToken,
      refreshToken: nextRefreshToken,
      expiresInSeconds: ACCESS_TOKEN_TTL_SECONDS,
    };
  }

  async logout(userId: string, sessionId: string, activeTenantId: string | null, meta: RequestMetadata): Promise<void> {
    await withUserContext(this.prisma, userId, async (tx) => {
      await tx.userSession.updateMany({
        where: { id: sessionId, userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    });

    await this.recordAuthAudit(userId, activeTenantId, 'auth.logout', meta);
  }

  async requestPasswordReset(emailInput: string, meta: RequestMetadata): Promise<{ message: string }> {
    const genericResponse = {
      message: 'If an account exists for that email, password reset instructions have been queued.',
    };

    const email = emailInput.toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive || user.deletedAt !== null) {
      return genericResponse;
    }

    const rawToken = generateOpaqueToken(32);
    const tokenHash = sha256Hex(rawToken);
    const expiresAt = new Date(Date.now() + PASSWORD_RESET_TTL_MS);

    await withUserContext(this.prisma, user.id, async (tx) => {
      await tx.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash,
          expiresAt,
        },
      });
      await this.auditService.record(
        {
          tenantId: null,
          actorUserId: user.id,
          action: 'auth.password_reset.requested',
          entityType: 'User',
          entityId: user.id,
          ipAddress: meta.ipAddress,
          userAgent: meta.userAgent,
        },
        tx,
      );
    });

    const orgs = await this.getUserOrganizations(user.id);
    const tenantForQueue = orgs[0]?.id ?? null;
    await this.queueService
      .submitEmailJob({
        tenantId: tenantForQueue,
        correlationId: crypto.randomUUID(),
        recipientEmail: user.email,
        subject: 'Reset your MATRIX CRM password',
        templateKey: 'auth.password-reset',
        templateVariables: {
          resetPath: `/reset-password?token=${rawToken}`,
          expiresInMinutes: 30,
        },
      })
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message : 'Queue unavailable';
        this.logger.warn(`Failed to enqueue password reset email: ${message}`);
      });

    return genericResponse;
  }

  async verifyEmail(token: string, meta: RequestMetadata): Promise<{ message: string }> {
    let claims;
    try {
      claims = verifyEmailVerificationToken(token);
    } catch {
      throw new UnauthorizedException('Invalid or expired email verification token');
    }

    const user = await this.prisma.user.findUnique({ where: { id: claims.sub } });
    if (
      !user ||
      !user.isActive ||
      user.deletedAt !== null ||
      user.email.toLowerCase() !== claims.email
    ) {
      throw new UnauthorizedException('Invalid email verification request');
    }

    if (!user.emailVerified) {
      await this.prisma.user.update({
        where: { id: user.id },
        data: { emailVerified: true },
      });
      await withUserContext(this.prisma, user.id, async (tx) => {
        await this.auditService.record(
          {
            tenantId: null,
            actorUserId: user.id,
            action: 'auth.email.verified',
            entityType: 'User',
            entityId: user.id,
            ipAddress: meta.ipAddress,
            userAgent: meta.userAgent,
          },
          tx,
        );
      });
    }

    return { message: 'Email address verified successfully.' };
  }

  private async enqueueWelcomeAndVerificationEmails(
    userId: string,
    email: string,
    fullName: string | null,
  ): Promise<void> {
    const verificationToken = signEmailVerificationToken(userId, email);
    await Promise.all([
      this.queueService
        .submitEmailJob({
          tenantId: null,
          correlationId: crypto.randomUUID(),
          idempotencyKey: `welcome_${userId}`,
          requestedByUserId: userId,
          recipientEmail: email,
          subject: 'Welcome to MATRIX CRM',
          templateKey: 'auth.welcome',
          templateVariables: {
            fullName: fullName ?? 'there',
            onboardingPath: '/onboarding',
          },
        })
        .catch((err: unknown) => {
          const message = err instanceof Error ? err.message : 'Queue unavailable';
          this.logger.warn(`Failed to enqueue welcome email: ${message}`);
        }),
      this.queueService
        .submitEmailJob({
          tenantId: null,
          correlationId: crypto.randomUUID(),
          requestedByUserId: userId,
          recipientEmail: email,
          subject: 'Verify your MATRIX CRM email address',
          templateKey: 'auth.email-verification',
          templateVariables: {
            fullName: fullName ?? 'there',
            verifyPath: `/verify-email?token=${verificationToken}`,
            expiresInHours: 24,
          },
        })
        .catch((err: unknown) => {
          const message = err instanceof Error ? err.message : 'Queue unavailable';
          this.logger.warn(`Failed to enqueue verification email: ${message}`);
        }),
    ]);
  }

  async resetPassword(
    input: { token: string; newPassword: string },
    meta: RequestMetadata,
  ): Promise<{ message: string }> {
    const tokenHash = sha256Hex(input.token);

    const record = await withTokenLookupContext(
      this.prisma,
      'reset_token_hash',
      tokenHash,
      async (tx) => {
        return tx.passwordResetToken.findUnique({
          where: { tokenHash },
          include: {
            user: { select: { id: true, isActive: true, deletedAt: true } },
          },
        });
      },
    );

    if (
      !record ||
      record.usedAt !== null ||
      record.expiresAt <= new Date() ||
      !record.user.isActive ||
      record.user.deletedAt !== null
    ) {
      throw new UnauthorizedException('Invalid or expired password reset token');
    }

    const newPasswordHash = await hashPassword(input.newPassword);

    await withUserContext(this.prisma, record.userId, async (tx) => {
      await tx.passwordResetToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      });
      await tx.user.update({
        where: { id: record.userId },
        data: {
          passwordHash: newPasswordHash,
          emailVerified: true,
        },
      });
      await tx.userSession.updateMany({
        where: { userId: record.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      await this.auditService.record(
        {
          tenantId: null,
          actorUserId: record.userId,
          action: 'auth.password_reset.completed',
          entityType: 'User',
          entityId: record.userId,
          ipAddress: meta.ipAddress,
          userAgent: meta.userAgent,
        },
        tx,
      );
    });

    return { message: 'Password has been reset successfully. Please sign in.' };
  }

  async getProfile(userId: string): Promise<{
    user: AuthenticatedUserProfile;
    organizations: OrganizationSummary[];
  }> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.isActive || user.deletedAt !== null) {
      throw new UnauthorizedException('User account is unavailable');
    }
    const organizations = await this.getUserOrganizations(userId);
    return {
      user: this.mapUserProfile(user),
      organizations,
    };
  }

  async getUserOrganizations(userId: string): Promise<OrganizationSummary[]> {
    return withUserContext(this.prisma, userId, async (tx) => {
      const memberships = await tx.membership.findMany({
        where: {
          userId,
          deletedAt: null,
        },
        include: {
          tenant: true,
          role: true,
        },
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

  private async createSessionForUser(
    userId: string,
    organizations: OrganizationSummary[],
    meta: RequestMetadata,
  ): Promise<{ activeTenantId: string | null; tokens: AuthTokensResponse }> {
    const activeOrgs = organizations.filter(
      (org) => org.status === 'ACTIVE' && org.membershipStatus === 'ACTIVE',
    );
    const activeTenantId = activeOrgs.length === 1 ? activeOrgs[0]!.id : null;

    const refreshToken = generateOpaqueToken(32);
    const refreshTokenHash = sha256Hex(refreshToken);
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);

    const session = await withUserContext(this.prisma, userId, async (tx) => {
      return tx.userSession.create({
        data: {
          userId,
          activeTenantId,
          refreshTokenHash,
          expiresAt,
          ipAddress: meta.ipAddress ?? null,
          userAgent: meta.userAgent ?? null,
        },
      });
    });

    const accessToken = signAccessToken({
      sub: userId,
      sid: session.id,
      tid: activeTenantId,
    });

    return {
      activeTenantId,
      tokens: {
        accessToken,
        refreshToken,
        expiresInSeconds: ACCESS_TOKEN_TTL_SECONDS,
      },
    };
  }

  private async recordAuthAudit(
    userId: string,
    tenantId: string | null,
    action: string,
    meta: RequestMetadata,
  ): Promise<void> {
    if (tenantId) {
      await withTenantContext(
        this.prisma,
        tenantId,
        async (tx: Prisma.TransactionClient) => {
          await this.auditService.record(
            {
              tenantId,
              actorUserId: userId,
              action,
              entityType: 'User',
              entityId: userId,
              ipAddress: meta.ipAddress,
              userAgent: meta.userAgent,
            },
            tx,
          );
        },
        userId,
      );
      return;
    }

    await withUserContext(this.prisma, userId, async (tx) => {
      await this.auditService.record(
        {
          tenantId: null,
          actorUserId: userId,
          action,
          entityType: 'User',
          entityId: userId,
          ipAddress: meta.ipAddress,
          userAgent: meta.userAgent,
        },
        tx,
      );
    });
  }

  private mapUserProfile(user: {
    id: string;
    email: string;
    fullName: string | null;
    avatarUrl: string | null;
    emailVerified: boolean;
    isActive: boolean;
    lastLoginAt: Date | null;
  }): AuthenticatedUserProfile {
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      avatarUrl: user.avatarUrl,
      emailVerified: user.emailVerified,
      isActive: user.isActive,
      lastLoginAt: user.lastLoginAt ? user.lastLoginAt.toISOString() : null,
    };
  }
}
