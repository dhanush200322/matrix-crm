import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { PERMISSION_KEYS } from '@matrix-crm/types';
import { createInvitationSchema, invitationTokenSchema } from '@matrix-crm/validation';
import { extractRequestMetadata, ZodValidationPipe } from '../common/zod-validation.pipe';
import { JwtAuthGuard } from '../rbac/jwt-auth.guard';
import { CurrentAuth, CurrentTenant, RequirePermissions } from '../rbac/permissions.decorator';
import { PermissionsGuard } from '../rbac/permissions.guard';
import type { AuthenticatedSessionContext, VerifiedTenantContext } from '../rbac/rbac.types';
import { TenantContextGuard } from '../rbac/tenant-context.guard';
import { InvitationsService } from './invitations.service';

@Controller()
export class InvitationsController {
  constructor(private readonly invitationsService: InvitationsService) {}

  @Post('organizations/current/invitations')
  @UseGuards(JwtAuthGuard, TenantContextGuard, PermissionsGuard)
  @RequirePermissions(PERMISSION_KEYS.INVITATIONS_CREATE)
  async create(
    @CurrentAuth() auth: AuthenticatedSessionContext,
    @CurrentTenant() tenant: VerifiedTenantContext,
    @Body(new ZodValidationPipe(createInvitationSchema))
    body: { email: string; roleSlug: string },
    @Req() req: Request,
  ) {
    return this.invitationsService.createInvitation(
      auth.userId,
      tenant.tenantId,
      body,
      extractRequestMetadata(req),
    );
  }

  @Get('organizations/current/invitations')
  @UseGuards(JwtAuthGuard, TenantContextGuard, PermissionsGuard)
  @RequirePermissions(PERMISSION_KEYS.INVITATIONS_READ)
  async list(@CurrentTenant() tenant: VerifiedTenantContext) {
    return this.invitationsService.listInvitations(tenant.tenantId);
  }

  @Delete('organizations/current/invitations/:invitationId')
  @UseGuards(JwtAuthGuard, TenantContextGuard, PermissionsGuard)
  @RequirePermissions(PERMISSION_KEYS.INVITATIONS_REVOKE)
  async revoke(
    @CurrentAuth() auth: AuthenticatedSessionContext,
    @CurrentTenant() tenant: VerifiedTenantContext,
    @Param('invitationId', ParseUUIDPipe) invitationId: string,
    @Req() req: Request,
  ) {
    return this.invitationsService.revokeInvitation(
      auth.userId,
      tenant.tenantId,
      invitationId,
      extractRequestMetadata(req),
    );
  }

  @Get('invitations/preview')
  async preview(@Query('token') token: string) {
    if (!token || token.length < 20) {
      throw new BadRequestException('A valid invitation token is required');
    }
    return this.invitationsService.previewInvitation(token);
  }

  @Post('invitations/accept')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  async accept(
    @CurrentAuth() auth: AuthenticatedSessionContext,
    @Body(new ZodValidationPipe(invitationTokenSchema)) body: { token: string },
    @Req() req: Request,
  ) {
    return this.invitationsService.acceptInvitation(
      auth.userId,
      auth.sessionId,
      auth.email,
      body.token,
      extractRequestMetadata(req),
    );
  }

  @Post('invitations/reject')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  async reject(
    @CurrentAuth() auth: AuthenticatedSessionContext,
    @Body(new ZodValidationPipe(invitationTokenSchema)) body: { token: string },
    @Req() req: Request,
  ) {
    return this.invitationsService.rejectInvitation(
      auth.userId,
      auth.email,
      body.token,
      extractRequestMetadata(req),
    );
  }
}
