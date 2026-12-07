export type ServiceStatus = 'ok' | 'degraded' | 'down';

export interface DependencyCheckStatus {
  status: ServiceStatus;
  latencyMs: number;
}

export interface DatabaseHealthCheck extends DependencyCheckStatus {
  pgvector: boolean;
}

export interface StorageHealthCheck extends DependencyCheckStatus {
  configured: boolean;
}

export interface WorkersHealthCheck {
  status: ServiceStatus;
  activeWorkerCount: number;
  queuesReady: number;
  totalQueues: number;
}

export interface ApiHealthChecks {
  database: DatabaseHealthCheck;
  redis: DependencyCheckStatus;
  storage: StorageHealthCheck;
  workers: WorkersHealthCheck;
}

export interface HealthCheckResponse {
  status: ServiceStatus;
  service: string;
  version: string;
  environment: string;
  timestamp: string;
  uptimeSeconds: number;
  checks?: ApiHealthChecks;
}

export interface ApiResponse<TData> {
  success: boolean;
  data: TData;
  timestamp: string;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
  };
  timestamp: string;
}

export * from './queues';
export * from './auth';
