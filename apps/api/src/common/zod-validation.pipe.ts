import { BadRequestException, Injectable, type PipeTransform } from '@nestjs/common';
import type { Request } from 'express';
import type { ZodType } from 'zod';

@Injectable()
export class ZodValidationPipe<TOutput> implements PipeTransform<unknown, TOutput> {
  constructor(private readonly schema: ZodType<TOutput>) {}

  transform(value: unknown): TOutput {
    const parsed = this.schema.safeParse(value);
    if (!parsed.success) {
      const message = parsed.error.issues
        .map((issue) => `${issue.path.join('.') || 'body'}: ${issue.message}`)
        .join('; ');
      throw new BadRequestException(message);
    }
    return parsed.data;
  }
}

export interface RequestMetadata {
  ipAddress?: string;
  userAgent?: string;
}

export function extractRequestMetadata(req: Request): RequestMetadata {
  const forwarded = req.headers['x-forwarded-for'];
  const rawIp = Array.isArray(forwarded)
    ? forwarded[0]
    : typeof forwarded === 'string'
      ? forwarded.split(',')[0]?.trim()
      : req.ip;
  const userAgent = typeof req.headers['user-agent'] === 'string' ? req.headers['user-agent'] : undefined;

  return {
    ipAddress: rawIp ? rawIp.slice(0, 64) : undefined,
    userAgent: userAgent ? userAgent.slice(0, 512) : undefined,
  };
}
