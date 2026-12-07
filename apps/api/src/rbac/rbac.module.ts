import { Global, Module } from '@nestjs/common';
import { JwtAuthGuard } from './jwt-auth.guard';
import { PermissionsGuard } from './permissions.guard';
import { TenantContextGuard } from './tenant-context.guard';

@Global()
@Module({
  providers: [JwtAuthGuard, TenantContextGuard, PermissionsGuard],
  exports: [JwtAuthGuard, TenantContextGuard, PermissionsGuard],
})
export class RbacModule {}
