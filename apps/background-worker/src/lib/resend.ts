import { Resend } from 'resend';
import { env } from '../config/env';

export interface ResendConfigStatus {
  configured: boolean;
  fromEmailSet: boolean;
}

export function createResendClient(): Resend | null {
  if (!env.RESEND_API_KEY) {
    return null;
  }
  return new Resend(env.RESEND_API_KEY);
}

export function getResendConfigStatus(): ResendConfigStatus {
  return {
    configured: Boolean(env.RESEND_API_KEY),
    fromEmailSet: Boolean(env.RESEND_FROM_EMAIL),
  };
}
