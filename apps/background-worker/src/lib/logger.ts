export interface StructuredLogFields {
  event: string;
  queue?: string;
  jobId?: string;
  tenantId?: string;
  correlationId?: string;
  attempt?: number;
  maxAttempts?: number;
  message?: string;
  [key: string]: unknown;
}

function writeLog(level: 'info' | 'warn' | 'error', fields: StructuredLogFields): void {
  const payload = {
    timestamp: new Date().toISOString(),
    level,
    service: 'matrix-background-worker',
    ...fields,
  };
  const serialized = JSON.stringify(payload);
  if (level === 'error') {
    console.error(serialized);
  } else if (level === 'warn') {
    console.warn(serialized);
  } else {
    console.info(serialized);
  }
}

export const logger = {
  info: (fields: StructuredLogFields): void => writeLog('info', fields),
  warn: (fields: StructuredLogFields): void => writeLog('warn', fields),
  error: (fields: StructuredLogFields): void => writeLog('error', fields),
};
