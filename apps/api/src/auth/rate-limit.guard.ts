import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  type OnModuleDestroy,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import IORedis from 'ioredis';
import { env } from '../config/env';

@Injectable()
export class AuthRateLimitGuard implements CanActivate, OnModuleDestroy {
  private readonly redis: IORedis;
  private readonly windowSeconds = Math.min(env.RATE_LIMIT_TTL, 60);
  private readonly maxRequests = Math.min(env.RATE_LIMIT_MAX, 20);
  private readonly fallbackHits = new Map<string, { count: number; resetAt: number }>();

  constructor() {
    this.redis = new IORedis(env.REDIS_URL, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
    });
    this.redis.on('error', () => {
      // Fallback map handles rate limiting if Redis is temporarily unavailable
    });
  }

  async onModuleDestroy(): Promise<void> {
    if (this.redis.status !== 'end') {
      await this.redis.quit().catch(() => {
        this.redis.disconnect();
      });
    }
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request>();
    const res = context.switchToHttp().getResponse<Response>();
    const clientIp = req.ip || 'unknown';
    const routeKey = `${req.method}:${req.path}`;
    const key = `matrix:ratelimit:auth:${routeKey}:${clientIp}`;

    const count = await this.incrementCounter(key);
    res.setHeader('X-RateLimit-Limit', String(this.maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, this.maxRequests - count)));

    if (count > this.maxRequests) {
      throw new HttpException(
        'Too many authentication requests. Please try again shortly.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    return true;
  }

  private async incrementCounter(key: string): Promise<number> {
    try {
      if (this.redis.status === 'wait') {
        await this.redis.connect();
      }
      const count = await this.redis.incr(key);
      if (count === 1) {
        await this.redis.expire(key, this.windowSeconds);
      }
      return count;
    } catch {
      const now = Date.now();
      const existing = this.fallbackHits.get(key);
      if (!existing || existing.resetAt <= now) {
        this.fallbackHits.set(key, { count: 1, resetAt: now + this.windowSeconds * 1000 });
        return 1;
      }
      existing.count += 1;
      return existing.count;
    }
  }
}
