import { z } from 'zod';

const optionalString = z
  .string()
  .optional()
  .transform((v) => (v === '' ? undefined : v));

const optionalUrl = z
  .string()
  .optional()
  .transform((v) => (v === '' ? undefined : v))
  .pipe(z.string().url().optional());

const optionalEmail = z
  .string()
  .optional()
  .transform((v) => (v === '' ? undefined : v))
  .pipe(z.string().email().optional());

const apiEnvSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    API_PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    WEB_URL: z.string().url('WEB_URL must be a valid URL').default('http://localhost:3000'),

    // Database
    DATABASE_URL: optionalUrl,
    DIRECT_URL: optionalUrl,
    DATABASE_POOL_SIZE: z.coerce.number().int().min(1).max(100).default(10),

    // Redis
    REDIS_URL: z.string().url('REDIS_URL must be a valid URL').default('redis://localhost:6379'),

    // Google Auth
    GOOGLE_CLIENT_ID: optionalString,
    GOOGLE_CLIENT_SECRET: optionalString,
    AUTH_SECRET: optionalString,
    AUTH_URL: z.string().url('AUTH_URL must be a valid URL').default('http://localhost:3000'),

    // Resend Email
    RESEND_API_KEY: optionalString,
    RESEND_FROM_EMAIL: optionalEmail,
    RESEND_WEBHOOK_SECRET: optionalString,

    // Object Storage (S3 / MinIO)
    S3_ENDPOINT: z.string().url('S3_ENDPOINT must be a valid URL').default('http://localhost:9000'),
    S3_REGION: z.string().min(1).default('us-east-1'),
    S3_ACCESS_KEY: optionalString,
    S3_SECRET_KEY: optionalString,
    S3_BUCKET: z.string().min(1).default('matrix-crm'),

    // Security & Application Settings
    CORS_ORIGINS: z.string().min(1).default('http://localhost:3000'),
    RATE_LIMIT_TTL: z.coerce.number().int().min(1).default(60),
    RATE_LIMIT_MAX: z.coerce.number().int().min(1).default(100),
    LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('debug'),
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV === 'production') {
      const requiredInProd: Array<keyof typeof env> = [
        'DATABASE_URL',
        'DIRECT_URL',
        'AUTH_SECRET',
        'GOOGLE_CLIENT_ID',
        'GOOGLE_CLIENT_SECRET',
        'RESEND_API_KEY',
        'RESEND_FROM_EMAIL',
        'RESEND_WEBHOOK_SECRET',
        'S3_ACCESS_KEY',
        'S3_SECRET_KEY',
      ];
      for (const key of requiredInProd) {
        if (!env[key]) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [key],
            message: `${key} is required in production`,
          });
        }
      }
    }
  });

export type ApiEnv = z.infer<typeof apiEnvSchema>;

export function validateApiEnv(rawEnv: Record<string, string | undefined> = process.env): ApiEnv {
  const parsed = apiEnvSchema.safeParse(rawEnv);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `  - ${issue.path.join('.') || 'env'}: ${issue.message}`)
      .join('\n');
    throw new Error(`Invalid API environment configuration:\n${details}`);
  }
  return parsed.data;
}

export const env = validateApiEnv();
