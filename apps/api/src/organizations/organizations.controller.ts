import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { PERMISSION_KEYS } from '@matrix-crm/types';
import {
  createOrganizationSchema,
  switchOrganizationSchema,
  updateMembershipRoleSchema,
  updateOrganizationSchema,
} from '@matrix-crm/validation';
import { extractRequestMetadata, ZodValidationPipe } from '../common/zod-validation.pipe';
import { JwtAuthGuard } from '../rbac/jwt-auth.guard';
import { CurrentAuth, CurrentTenant, RequirePermissions } from '../rbac/permissions.decorator';
import { PermissionsGuard } from '../rbac/permissions.guard';
import type { AuthenticatedSessionContext, VerifiedTenantContext } from '../rbac/rbac.types';
import { TenantContextGuard } from '../rbac/tenant-context.guard';
import { OrganizationsService } from './organizations.service';

@Controller('organizations')
@UseGuards(JwtAuthGuard)
export class OrganizationsController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  @Get()
  async list(@CurrentAuth() auth: AuthenticatedSessionContext) {
    return this.organizationsService.listForUser(auth.userId);
  }

  @Post()
  async create(
    @CurrentAuth() auth: AuthenticatedSessionContext,
    @Body(new ZodValidationPipe(createOrganizationSchema))
    body: { name: string; slug?: string },
    @Req() req: Request,
  ) {
    return this.organizationsService.createOrganization(
      auth.userId,
      auth.sessionId,
      body,
      extractRequestMetadata(req),
    );
  }

  @Post('switch')
  @HttpCode(HttpStatus.OK)
  async switchOrg(
    @CurrentAuth() auth: AuthenticatedSessionContext,
    @Body(new ZodValidationPipe(switchOrganizationSchema)) body: { tenantId: string },
  ) {
    return this.organizationsService.switchOrganization(
      auth.userId,
      auth.sessionId,
      body.tenantId,
    );
  }

  @Get('current')
  @UseGuards(TenantContextGuard, PermissionsGuard)
  @RequirePermissions(PERMISSION_KEYS.ORGANIZATION_READ)
  async getCurrent(@CurrentTenant() tenant: VerifiedTenantContext) {
    return this.organizationsService.getCurrentOrganization(tenant);
  }

  @Patch('current')
  @UseGuards(TenantContextGuard, PermissionsGuard)
  @RequirePermissions(PERMISSION_KEYS.ORGANIZATION_UPDATE)
  async updateCurrent(
    @CurrentAuth() auth: AuthenticatedSessionContext,
    @CurrentTenant() tenant: VerifiedTenantContext,
    @Body(new ZodValidationPipe(updateOrganizationSchema))
    body: { name?: string; settings?: Record<string, unknown> },
    @Req() req: Request,
  ) {
    return this.organizationsService.updateCurrentOrganization(
      auth.userId,
      tenant.tenantId,
      body,
      extractRequestMetadata(req),
    );
  }

  @Post('current/suspend')
  @HttpCode(HttpStatus.OK)
  @UseGuards(TenantContextGuard, PermissionsGuard)
  @RequirePermissions(PERMISSION_KEYS.ORGANIZATION_SUSPEND)
  async suspendCurrent(
    @CurrentAuth() auth: AuthenticatedSessionContext,
    @CurrentTenant() tenant: VerifiedTenantContext,
    @Req() req: Request,
  ) {
    return this.organizationsService.suspendCurrentOrganization(
      auth.userId,
      tenant.tenantId,
      extractRequestMetadata(req),
    );
  }

  @Get('current/members')
  @UseGuards(TenantContextGuard, PermissionsGuard)
  @RequirePermissions(PERMISSION_KEYS.MEMBERSHIPS_READ)
  async listMembers(@CurrentTenant() tenant: VerifiedTenantContext) {
    return this.organizationsService.listMembers(tenant.tenantId);
  }

  @Patch('current/members/:membershipId/role')
  @UseGuards(TenantContextGuard, PermissionsGuard)
  @RequirePermissions(PERMISSION_KEYS.MEMBERSHIPS_UPDATE_ROLE)
  async updateMemberRole(
    @CurrentAuth() auth: AuthenticatedSessionContext,
    @CurrentTenant() tenant: VerifiedTenantContext,
    @Param('membershipId', ParseUUIDPipe) membershipId: string,
    @Body(new ZodValidationPipe(updateMembershipRoleSchema)) body: { roleSlug: string },
    @Req() req: Request,
  ) {
    return this.organizationsService.updateMemberRole(
      auth.userId,
      tenant.tenantId,
      membershipId,
      body.roleSlug,
      extractRequestMetadata(req),
    );
  }

  @Post('current/members/:membershipId/suspend')
  @HttpCode(HttpStatus.OK)
  @UseGuards(TenantContextGuard, PermissionsGuard)
  @RequirePermissions(PERMISSION_KEYS.MEMBERSHIPS_SUSPEND)
  async suspendMember(
    @CurrentAuth() auth: AuthenticatedSessionContext,
    @CurrentTenant() tenant: VerifiedTenantContext,
    @Param('membershipId', ParseUUIDPipe) membershipId: string,
    @Req() req: Request,
  ) {
    return this.organizationsService.suspendMember(
      auth.userId,
      tenant.tenantId,
      membershipId,
      extractRequestMetadata(req),
    );
  }
}
