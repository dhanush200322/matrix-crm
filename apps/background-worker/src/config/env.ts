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

const backgroundWorkerEnvSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('debug'),

    // Database & Redis (BullMQ)
    DATABASE_URL: optionalUrl,
    REDIS_URL: z.string().url('REDIS_URL must be a valid URL').default('redis://localhost:6379'),

    // Resend Email
    RESEND_API_KEY: optionalString,
    RESEND_FROM_EMAIL: optionalEmail,

    // Object Storage (S3 / MinIO)
    S3_ENDPOINT: z.string().url('S3_ENDPOINT must be a valid URL').default('http://localhost:9000'),
    S3_REGION: z.string().min(1).default('us-east-1'),
    S3_ACCESS_KEY: optionalString,
    S3_SECRET_KEY: optionalString,
    S3_BUCKET: z.string().min(1).default('matrix-crm'),
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV === 'production') {
      const requiredInProd: Array<keyof typeof env> = [
        'DATABASE_URL',
        'RESEND_API_KEY',
        'RESEND_FROM_EMAIL',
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

export type BackgroundWorkerEnv = z.infer<typeof backgroundWorkerEnvSchema>;

export function validateBackgroundWorkerEnv(
  rawEnv: Record<string, string | undefined> = process.env,
): BackgroundWorkerEnv {
  const parsed = backgroundWorkerEnvSchema.safeParse(rawEnv);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `  - ${issue.path.join('.') || 'env'}: ${issue.message}`)
      .join('\n');
    throw new Error(`Invalid Background Worker environment configuration:\n${details}`);
  }
  return parsed.data;
}

export const env = validateBackgroundWorkerEnv();
