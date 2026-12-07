import * as crypto from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import type { Queue } from 'bullmq';
import {
  QUEUE_NAMES,
  type ApiHealthChecks,
  type DatabaseHealthCheck,
  type DependencyCheckStatus,
  type HealthCheckResponse,
  type ServiceStatus,
  type StorageHealthCheck,
  type WorkersHealthCheck,
} from '@matrix-crm/types';
import { env } from '../config/env';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class HealthService {
  private readonly queues: Queue[];

  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue(QUEUE_NAMES.AI_PROCESSING) aiQueue: Queue,
    @InjectQueue(QUEUE_NAMES.DOCUMENT_PROCESSING) documentQueue: Queue,
    @InjectQueue(QUEUE_NAMES.EMAIL_DELIVERY) emailQueue: Queue,
    @InjectQueue(QUEUE_NAMES.SCHEDULED_TASKS) scheduledQueue: Queue,
  ) {
    this.queues = [aiQueue, documentQueue, emailQueue, scheduledQueue];
  }

  async getHealth(): Promise<HealthCheckResponse> {
    const [database, redis, storage, workers] = await Promise.all([
      this.checkDatabase(),
      this.checkRedis(),
      this.checkStorage(),
      this.checkWorkers(),
    ]);

    const checks: ApiHealthChecks = {
      database,
      redis,
      storage,
      workers,
    };

    const overallStatus: ServiceStatus =
      database.status === 'down' || redis.status === 'down'
        ? 'degraded'
        : storage.status === 'down' || workers.status === 'degraded'
          ? 'degraded'
          : 'ok';

    return {
      status: overallStatus,
      service: 'matrix-crm-api',
      version: '0.1.0',
      environment: env.NODE_ENV,
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      checks,
    };
  }

  private async checkDatabase(): Promise<DatabaseHealthCheck> {
    const started = Date.now();
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      const extRows = await this.prisma.$queryRaw<Array<{ extname: string }>>`
        SELECT extname FROM pg_extension WHERE extname = 'vector'
      `;
      return {
        status: 'ok',
        pgvector: extRows.length > 0,
        latencyMs: Date.now() - started,
      };
    } catch {
      return {
        status: 'down',
        pgvector: false,
        latencyMs: Date.now() - started,
      };
    }
  }

  private async checkRedis(): Promise<DependencyCheckStatus> {
    const started = Date.now();
    try {
      const client = (await this.queues[0]!.client) as unknown as { ping: () => Promise<string> };
      const pong = await client.ping();
      return {
        status: pong === 'PONG' ? 'ok' : 'degraded',
        latencyMs: Date.now() - started,
      };
    } catch {
      return {
        status: 'down',
        latencyMs: Date.now() - started,
      };
    }
  }

  private async checkStorage(): Promise<StorageHealthCheck> {
    const started = Date.now();
    if (!env.S3_ACCESS_KEY || !env.S3_SECRET_KEY) {
      return {
        status: 'degraded',
        configured: false,
        latencyMs: Date.now() - started,
      };
    }

    try {
      const endpoint = new URL(env.S3_ENDPOINT);
      const path = `/${env.S3_BUCKET}`;
      const now = new Date();
      const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
      const dateStamp = amzDate.slice(0, 8);
      const region = env.S3_REGION;
      const payloadHash = sha256Hex('');
      const canonicalHeaders =
        `host:${endpoint.host}\n` +
        `x-amz-content-sha256:${payloadHash}\n` +
        `x-amz-date:${amzDate}\n`;
      const signedHeaders = 'host;x-amz-content-sha256;x-amz-date';
      const canonicalRequest = ['HEAD', path, '', canonicalHeaders, signedHeaders, payloadHash].join(
        '\n',
      );
      const scope = `${dateStamp}/${region}/s3/aws4_request`;
      const stringToSign = ['AWS4-HMAC-SHA256', amzDate, scope, sha256Hex(canonicalRequest)].join(
        '\n',
      );
      const kDate = hmacSha256(`AWS4${env.S3_SECRET_KEY}`, dateStamp);
      const kRegion = hmacSha256(kDate, region);
      const kService = hmacSha256(kRegion, 's3');
      const kSigning = hmacSha256(kService, 'aws4_request');
      const signature = crypto
        .createHmac('sha256', kSigning)
        .update(stringToSign)
        .digest('hex');
      const authHeader = `AWS4-HMAC-SHA256 Credential=${env.S3_ACCESS_KEY}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 2000);
      try {
        const res = await fetch(`${endpoint.origin}${path}`, {
          method: 'HEAD',
          headers: {
            'x-amz-date': amzDate,
            'x-amz-content-sha256': payloadHash,
            Authorization: authHeader,
          },
          signal: controller.signal,
        });
        return {
          status: res.ok ? 'ok' : 'degraded',
          configured: true,
          latencyMs: Date.now() - started,
        };
      } finally {
        clearTimeout(timer);
      }
    } catch {
      return {
        status: 'down',
        configured: true,
        latencyMs: Date.now() - started,
      };
    }
  }

  private async checkWorkers(): Promise<WorkersHealthCheck> {
    try {
      const workerLists = await Promise.all(this.queues.map((q) => q.getWorkers()));
      const uniqueClientIds = new Set<string>();
      let queuesReady = 0;

      for (const workers of workerLists) {
        if (workers.length > 0) {
          queuesReady += 1;
        }
        for (const w of workers) {
          if (w.id) {
            uniqueClientIds.add(w.id);
          }
        }
      }

      return {
        status: queuesReady === this.queues.length ? 'ok' : 'degraded',
        activeWorkerCount: uniqueClientIds.size,
        queuesReady,
        totalQueues: this.queues.length,
      };
    } catch {
      return {
        status: 'down',
        activeWorkerCount: 0,
        queuesReady: 0,
        totalQueues: this.queues.length,
      };
    }
  }
}

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

function hmacSha256(key: string | Buffer, value: string): Buffer {
  return crypto.createHmac('sha256', key).update(value, 'utf8').digest();
}
