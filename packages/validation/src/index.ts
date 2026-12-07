import { z } from 'zod';

export const optionalString = z
  .string()
  .optional()
  .transform((v) => (v === '' ? undefined : v));

export const optionalUrl = z
  .string()
  .optional()
  .transform((v) => (v === '' ? undefined : v))
  .pipe(z.string().url().optional());

export const optionalEmail = z
  .string()
  .optional()
  .transform((v) => (v === '' ? undefined : v))
  .pipe(z.string().email().optional());

const DISPLAY_EMAIL_REGEX = /^.+<([^<>@\s]+@[^<>@\s]+\.[^<>@\s]+)>$/;

export const optionalFromEmail = z
  .string()
  .optional()
  .transform((v) => (v === '' ? undefined : v))
  .superRefine((value, ctx) => {
    if (!value) {
      return;
    }
    const match = DISPLAY_EMAIL_REGEX.exec(value);
    const emailPart = match ? match[1] : value;
    if (!z.string().email().safeParse(emailPart).success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Must be a valid email address or "Name <email@domain>"',
      });
    }
  });

export const optionalNonSuperuserPostgresUrl = z
  .string()
  .optional()
  .transform((v) => (v === '' ? undefined : v))
  .superRefine((value, ctx) => {
    if (!value) {
      return;
    }
    let parsed: URL;
    try {
      parsed = new URL(value);
    } catch {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Must be a valid PostgreSQL connection URL',
      });
      return;
    }

    if (parsed.protocol !== 'postgresql:' && parsed.protocol !== 'postgres:') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Must use postgresql:// or postgres:// protocol',
      });
      return;
    }

    if (decodeURIComponent(parsed.username).toLowerCase() === 'postgres') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Must not use the postgres superuser role',
      });
    }
  });

export const healthCheckSchema = z.object({
  status: z.enum(['ok', 'degraded', 'down']),
  service: z.string().min(1),
  version: z.string().min(1),
  environment: z.string().min(1),
  timestamp: z.string().datetime(),
  uptimeSeconds: z.number().nonnegative(),
});

export type HealthCheckSchema = z.infer<typeof healthCheckSchema>;

export * from './queues';
export * from './auth';
