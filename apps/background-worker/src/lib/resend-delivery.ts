import { UnrecoverableError } from 'bullmq';
import type { EmailDeliveryJobPayload } from '@matrix-crm/types';
import { optionalFromEmail } from '@matrix-crm/validation';
import { Resend } from 'resend';
import { env } from '../config/env';
import { renderEmailTemplate } from '../templates/render-email';

export interface ResendSendArgs {
  from: string;
  to: string;
  subject: string;
  html: string;
  text: string;
}

export interface ResendSendOptions {
  idempotencyKey?: string;
}

export interface ResendClientLike {
  emails: {
    send(
      payload: ResendSendArgs,
      options?: ResendSendOptions,
    ): Promise<{
      data: { id: string } | null;
      error: { message: string; name?: string; statusCode?: number | null } | null;
    }>;
  };
}

export interface DeliverEmailResult {
  delivered: boolean;
  provider: 'resend' | 'stub';
  providerMessageId?: string;
}

export function validateSenderAddress(fromEmail: string | undefined): string {
  const parsed = optionalFromEmail.safeParse(fromEmail);
  if (!fromEmail || !parsed.success || !parsed.data) {
    throw new UnrecoverableError(
      'RESEND_FROM_EMAIL is missing or invalid; cannot dispatch email',
    );
  }
  return parsed.data;
}

export async function deliverEmailViaResend(
  payload: EmailDeliveryJobPayload,
  deps: {
    resendClient: ResendClientLike | null;
    fromEmail?: string;
    webBaseUrl?: string;
    nodeEnv?: string;
    jobId?: string;
  },
): Promise<DeliverEmailResult> {
  const rendered = await renderEmailTemplate(payload, deps.webBaseUrl ?? env.WEB_URL);

  if (!deps.resendClient) {
    if ((deps.nodeEnv ?? env.NODE_ENV) === 'production') {
      throw new UnrecoverableError('RESEND_API_KEY is not configured in production');
    }
    return {
      delivered: false,
      provider: 'stub',
    };
  }

  const from = validateSenderAddress(deps.fromEmail ?? env.RESEND_FROM_EMAIL);
  const idempotencyKey = payload.idempotencyKey ?? deps.jobId;

  const response = await deps.resendClient.emails.send(
    {
      from,
      to: payload.recipientEmail,
      subject: payload.subject,
      html: rendered.html,
      text: rendered.text,
    },
    idempotencyKey ? { idempotencyKey } : undefined,
  );

  if (response.error) {
    const statusCode = response.error.statusCode ?? 500;
    const errorCode = response.error.name ?? 'resend_error';
    if (statusCode >= 400 && statusCode < 500 && statusCode !== 429) {
      throw new UnrecoverableError(
        `Resend rejected email delivery (${errorCode}, status=${statusCode})`,
      );
    }
    throw new Error(
      `Resend transient delivery failure (${errorCode}, status=${statusCode})`,
    );
  }

  return {
    delivered: true,
    provider: 'resend',
    providerMessageId: response.data?.id,
  };
}

export function createConfiguredResendClient(): Resend | null {
  if (!env.RESEND_API_KEY) {
    return null;
  }
  return new Resend(env.RESEND_API_KEY);
}
