import { Injectable } from '@nestjs/common';
import { Prisma } from '@matrix-crm/database';
import { PrismaService } from '../prisma/prisma.service';

export interface AuditEventInput {
  tenantId?: string | null;
  actorUserId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
}

const SENSITIVE_KEY_PATTERN = /(password|secret|token|hash|apikey|api_key|authorization)/i;

function sanitizeMetadata(value: unknown): unknown {
  if (value === null || value === undefined) {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeMetadata(item));
  }
  if (typeof value === 'object') {
    const clean: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
      if (SENSITIVE_KEY_PATTERN.test(key)) {
        clean[key] = '[REDACTED]';
      } else {
        clean[key] = sanitizeMetadata(entry);
      }
    }
    return clean;
  }
  return value;
}

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async record(
    input: AuditEventInput,
    tx?: Prisma.TransactionClient,
  ): Promise<void> {
    const client = tx ?? this.prisma;
    const sanitizedMetadata = input.metadata
      ? (sanitizeMetadata(input.metadata) as Prisma.InputJsonValue)
      : undefined;

    if (!input.tenantId && !input.actorUserId) {
      const metadataJson = sanitizedMetadata ? JSON.stringify(sanitizedMetadata) : null;
      await client.$executeRaw`
        INSERT INTO public.audit_logs (action, entity_type, entity_id, metadata, ip_address, user_agent)
        VALUES (
          ${input.action},
          ${input.entityType},
          ${input.entityId ?? null}::uuid,
          ${metadataJson}::jsonb,
          ${input.ipAddress ?? null},
          ${input.userAgent ?? null}
        )
      `;
      return;
    }

    await client.auditLog.create({
      data: {
        tenantId: input.tenantId ?? null,
        actorUserId: input.actorUserId ?? null,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId ?? null,
        metadata: sanitizedMetadata,
        ipAddress: input.ipAddress ?? null,
        userAgent: input.userAgent ?? null,
      },
    });
  }
}
