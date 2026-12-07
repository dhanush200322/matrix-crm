import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { withUserContext } from '@matrix-crm/database';
import { PrismaService } from '../prisma/prisma.service';
import { verifyAccessToken } from '../auth/crypto.util';
import type { AuthenticatedRequest } from './rbac.types';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing or invalid Authorization header');
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new UnauthorizedException('Empty bearer token');
    }

    let claims;
    try {
      claims = verifyAccessToken(token);
    } catch {
      throw new UnauthorizedException('Invalid or expired access token');
    }

    const sessionRecord = await withUserContext(this.prisma, claims.sub, async (tx) => {
      return tx.userSession.findUnique({
        where: { id: claims.sid },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              isActive: true,
              deletedAt: true,
            },
          },
        },
      });
    });

    if (
      !sessionRecord ||
      sessionRecord.userId !== claims.sub ||
      sessionRecord.revokedAt !== null ||
      sessionRecord.expiresAt <= new Date() ||
      !sessionRecord.user.isActive ||
      sessionRecord.user.deletedAt !== null
    ) {
      throw new UnauthorizedException('Session has expired or been revoked');
    }

    // Use the session's authoritative activeTenantId from the database (never browser headers)
    request.auth = {
      userId: sessionRecord.user.id,
      sessionId: sessionRecord.id,
      activeTenantId: sessionRecord.activeTenantId,
      email: sessionRecord.user.email,
    };

    return true;
  }
}
