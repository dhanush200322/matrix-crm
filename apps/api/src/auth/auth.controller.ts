import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import {
  forgotPasswordSchema,
  googleExchangeSchema,
  loginSchema,
  refreshTokenSchema,
  registerSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from '@matrix-crm/validation';
import { extractRequestMetadata, ZodValidationPipe } from '../common/zod-validation.pipe';
import { JwtAuthGuard } from '../rbac/jwt-auth.guard';
import { CurrentAuth } from '../rbac/permissions.decorator';
import type { AuthenticatedSessionContext } from '../rbac/rbac.types';
import { AuthService } from './auth.service';
import { AuthRateLimitGuard } from './rate-limit.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @UseGuards(AuthRateLimitGuard)
  async register(
    @Body(new ZodValidationPipe(registerSchema))
    body: { email: string; password: string; fullName: string },
    @Req() req: Request,
  ) {
    return this.authService.register(body, extractRequestMetadata(req));
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthRateLimitGuard)
  async login(
    @Body(new ZodValidationPipe(loginSchema))
    body: { email: string; password: string },
    @Req() req: Request,
  ) {
    return this.authService.login(body, extractRequestMetadata(req));
  }

  @Post('google/exchange')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthRateLimitGuard)
  async exchangeGoogle(
    @Body(new ZodValidationPipe(googleExchangeSchema)) body: { idToken: string },
    @Req() req: Request,
  ) {
    return this.authService.exchangeGoogleIdToken(body.idToken, extractRequestMetadata(req));
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthRateLimitGuard)
  async refresh(
    @Body(new ZodValidationPipe(refreshTokenSchema)) body: { refreshToken: string },
  ) {
    return this.authService.refresh(body.refreshToken);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  async logout(@CurrentAuth() auth: AuthenticatedSessionContext, @Req() req: Request) {
    await this.authService.logout(
      auth.userId,
      auth.sessionId,
      auth.activeTenantId,
      extractRequestMetadata(req),
    );
    return { ok: true };
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthRateLimitGuard)
  async forgotPassword(
    @Body(new ZodValidationPipe(forgotPasswordSchema)) body: { email: string },
    @Req() req: Request,
  ) {
    return this.authService.requestPasswordReset(body.email, extractRequestMetadata(req));
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthRateLimitGuard)
  async resetPassword(
    @Body(new ZodValidationPipe(resetPasswordSchema))
    body: { token: string; newPassword: string },
    @Req() req: Request,
  ) {
    return this.authService.resetPassword(body, extractRequestMetadata(req));
  }

  @Post('verify-email')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthRateLimitGuard)
  async verifyEmail(
    @Body(new ZodValidationPipe(verifyEmailSchema)) body: { token: string },
    @Req() req: Request,
  ) {
    return this.authService.verifyEmail(body.token, extractRequestMetadata(req));
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async me(@CurrentAuth() auth: AuthenticatedSessionContext) {
    const profile = await this.authService.getProfile(auth.userId);
    return {
      ...profile,
      activeTenantId: auth.activeTenantId,
    };
  }
}
