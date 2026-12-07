import * as React from 'react';
import { render } from '@react-email/render';
import type { EmailDeliveryJobPayload } from '@matrix-crm/types';
import { MatrixEmailLayout, type MatrixEmailProps } from './email-layout';

export interface RenderedEmailContent {
  html: string;
  text: string;
}

export const EMAIL_TEMPLATE_KEYS = {
  WELCOME: 'auth.welcome',
  EMAIL_VERIFICATION: 'auth.email-verification',
  PASSWORD_RESET: 'auth.password-reset',
  ORG_INVITATION: 'team.invitation',
  INVITATION_ACCEPTED: 'team.invitation-accepted',
  MEMBERSHIP_NOTIFICATION: 'team.membership-notification',
} as const;

function buildSafeWebUrl(webBaseUrl: string, relativePath: unknown, fallbackPath: string): string {
  const base = webBaseUrl.replace(/\/+$/, '');
  const candidate = typeof relativePath === 'string' ? relativePath : fallbackPath;
  if (!candidate.startsWith('/') || candidate.startsWith('//')) {
    return `${base}${fallbackPath}`;
  }
  return `${base}${candidate}`;
}

function getStringVar(
  vars: Record<string, string | number | boolean> | undefined,
  key: string,
  fallback: string,
): string {
  const val = vars?.[key];
  return typeof val === 'string' && val.trim().length > 0 ? val : fallback;
}

function getNumberVar(
  vars: Record<string, string | number | boolean> | undefined,
  key: string,
  fallback: number,
): number {
  const val = vars?.[key];
  return typeof val === 'number' && Number.isFinite(val) ? val : fallback;
}

type TemplateBuilder = (
  payload: EmailDeliveryJobPayload,
  webBaseUrl: string,
) => MatrixEmailProps;

const TEMPLATE_BUILDERS: Record<string, TemplateBuilder> = {
  [EMAIL_TEMPLATE_KEYS.WELCOME]: (payload, webBaseUrl) => {
    const fullName = getStringVar(payload.templateVariables, 'fullName', 'there');
    return {
      previewText: 'Welcome to MATRIX CRM — complete your workspace setup',
      heading: 'Welcome to MATRIX CRM',
      greeting: `Hello ${fullName},`,
      paragraphs: [
        'Your MATRIX CRM account has been created and is ready for organization setup.',
        'Create a new organization workspace or accept an existing team invitation to begin collaborating with your team.',
      ],
      ctaLabel: 'Set Up Organization',
      ctaUrl: buildSafeWebUrl(webBaseUrl, payload.templateVariables?.onboardingPath, '/onboarding'),
      footerNote: 'Your identity is protected by Argon2id credential hashing and tenant-isolated access controls.',
    };
  },

  [EMAIL_TEMPLATE_KEYS.EMAIL_VERIFICATION]: (payload, webBaseUrl) => {
    const fullName = getStringVar(payload.templateVariables, 'fullName', 'there');
    const expiresHours = getNumberVar(payload.templateVariables, 'expiresInHours', 24);
    return {
      previewText: 'Verify your MATRIX CRM email address',
      heading: 'Verify your email address',
      greeting: `Hello ${fullName},`,
      paragraphs: [
        'Please confirm ownership of this email address to complete your MATRIX CRM identity verification.',
        `This verification link expires in ${expiresHours} hours.`,
      ],
      ctaLabel: 'Verify Email Address',
      ctaUrl: buildSafeWebUrl(webBaseUrl, payload.templateVariables?.verifyPath, '/verify-email'),
      footerNote: 'Do not share this verification link with anyone.',
    };
  },

  [EMAIL_TEMPLATE_KEYS.PASSWORD_RESET]: (payload, webBaseUrl) => {
    const expiresMinutes = getNumberVar(payload.templateVariables, 'expiresInMinutes', 30);
    return {
      previewText: 'Reset your MATRIX CRM password',
      heading: 'Password reset requested',
      greeting: 'Hello,',
      paragraphs: [
        'We received a request to reset the password associated with your MATRIX CRM account.',
        `Use the button below within ${expiresMinutes} minutes to set a new password. Completing a reset automatically revokes all existing active sessions.`,
      ],
      ctaLabel: 'Reset Password',
      ctaUrl: buildSafeWebUrl(webBaseUrl, payload.templateVariables?.resetPath, '/reset-password'),
      footerNote: 'If you did not request a password reset, no changes have been made to your account.',
    };
  },

  [EMAIL_TEMPLATE_KEYS.ORG_INVITATION]: (payload, webBaseUrl) => {
    const organizationName = getStringVar(
      payload.templateVariables,
      'organizationName',
      'a MATRIX CRM organization',
    );
    const roleName = getStringVar(payload.templateVariables, 'roleName', 'Member');
    return {
      previewText: `Invitation to join ${organizationName} on MATRIX CRM`,
      heading: `You are invited to ${organizationName}`,
      greeting: 'Hello,',
      paragraphs: [
        `You have been invited to join ${organizationName} on MATRIX CRM with the role of ${roleName}.`,
        'Review the invitation details and accept or decline using the button below.',
      ],
      ctaLabel: 'Review Invitation',
      ctaUrl: buildSafeWebUrl(
        webBaseUrl,
        payload.templateVariables?.acceptPath,
        '/invitations/accept',
      ),
      footerNote: 'For security, you must sign in using the exact email address that received this invitation.',
    };
  },

  [EMAIL_TEMPLATE_KEYS.INVITATION_ACCEPTED]: (payload, webBaseUrl) => {
    const organizationName = getStringVar(
      payload.templateVariables,
      'organizationName',
      'your organization',
    );
    const roleName = getStringVar(payload.templateVariables, 'roleName', 'Member');
    return {
      previewText: `Membership confirmed for ${organizationName}`,
      heading: `Welcome to ${organizationName}`,
      greeting: 'Hello,',
      paragraphs: [
        `Your invitation to join ${organizationName} as ${roleName} has been accepted.`,
        'You can now switch into this workspace from your Organizations dashboard.',
      ],
      ctaLabel: 'Open Organizations',
      ctaUrl: buildSafeWebUrl(webBaseUrl, payload.templateVariables?.organizationsPath, '/organizations'),
    };
  },

  [EMAIL_TEMPLATE_KEYS.MEMBERSHIP_NOTIFICATION]: (payload, webBaseUrl) => {
    const organizationName = getStringVar(
      payload.templateVariables,
      'organizationName',
      'your organization',
    );
    const eventLabel = getStringVar(
      payload.templateVariables,
      'eventLabel',
      'Membership update',
    );
    const details = getStringVar(
      payload.templateVariables,
      'details',
      'Your organization membership status or role was updated by an administrator.',
    );
    return {
      previewText: `${organizationName}: ${eventLabel}`,
      heading: eventLabel,
      greeting: 'Hello,',
      paragraphs: [`Organization: ${organizationName}`, details],
      ctaLabel: 'View Organizations',
      ctaUrl: buildSafeWebUrl(webBaseUrl, payload.templateVariables?.organizationsPath, '/organizations'),
    };
  },
};

export function isSupportedEmailTemplate(templateKey: string): boolean {
  return Object.prototype.hasOwnProperty.call(TEMPLATE_BUILDERS, templateKey);
}

export async function renderEmailTemplate(
  payload: EmailDeliveryJobPayload,
  webBaseUrl: string,
): Promise<RenderedEmailContent> {
  const builder = TEMPLATE_BUILDERS[payload.templateKey];
  if (!builder) {
    throw new Error(`Unsupported email templateKey: ${payload.templateKey}`);
  }

  const props = builder(payload, webBaseUrl);
  const element = React.createElement(MatrixEmailLayout, props);
  const [html, text] = await Promise.all([
    render(element),
    render(element, { plainText: true }),
  ]);

  return { html, text };
}
