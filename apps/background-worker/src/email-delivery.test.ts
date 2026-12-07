import test from 'node:test';
import assert from 'node:assert/strict';
import { UnrecoverableError } from 'bullmq';
import type { EmailDeliveryJobPayload } from '@matrix-crm/types';
import {
  deliverEmailViaResend,
  validateSenderAddress,
  type ResendClientLike,
} from './lib/resend-delivery';
import { EMAIL_TEMPLATE_KEYS, renderEmailTemplate } from './templates/render-email';

const TENANT_ID = '11111111-1111-4111-8111-111111111111';
const CORR_ID = '22222222-2222-4222-8222-222222222222';

test('renderEmailTemplate renders all 6 MATRIX CRM templates with brand tokens and safe CTA URLs', async () => {
  const cases: Array<{ key: string; vars: Record<string, string | number>; expectedPath: string }> = [
    {
      key: EMAIL_TEMPLATE_KEYS.WELCOME,
      vars: { fullName: 'Alex', onboardingPath: '/onboarding' },
      expectedPath: 'http://localhost:3000/onboarding',
    },
    {
      key: EMAIL_TEMPLATE_KEYS.EMAIL_VERIFICATION,
      vars: { fullName: 'Alex', verifyPath: '/verify-email?token=verify_tok_123', expiresInHours: 24 },
      expectedPath: 'http://localhost:3000/verify-email?token=verify_tok_123',
    },
    {
      key: EMAIL_TEMPLATE_KEYS.PASSWORD_RESET,
      vars: { resetPath: '/reset-password?token=reset_tok_123', expiresInMinutes: 30 },
      expectedPath: 'http://localhost:3000/reset-password?token=reset_tok_123',
    },
    {
      key: EMAIL_TEMPLATE_KEYS.ORG_INVITATION,
      vars: {
        organizationName: 'Acme Corp',
        roleName: 'Manager',
        acceptPath: '/invitations/accept?token=inv_tok_123',
      },
      expectedPath: 'http://localhost:3000/invitations/accept?token=inv_tok_123',
    },
    {
      key: EMAIL_TEMPLATE_KEYS.INVITATION_ACCEPTED,
      vars: { organizationName: 'Acme Corp', roleName: 'Manager', organizationsPath: '/organizations' },
      expectedPath: 'http://localhost:3000/organizations',
    },
    {
      key: EMAIL_TEMPLATE_KEYS.MEMBERSHIP_NOTIFICATION,
      vars: {
        organizationName: 'Acme Corp',
        eventLabel: 'Role updated',
        details: 'Role updated to Manager',
        organizationsPath: '//evil.example.com',
      },
      expectedPath: 'http://localhost:3000/organizations',
    },
  ];

  for (const item of cases) {
    const rendered = await renderEmailTemplate(
      {
        tenantId: TENANT_ID,
        correlationId: CORR_ID,
        recipientEmail: 'delivered@resend.dev',
        subject: 'MATRIX CRM Test',
        templateKey: item.key,
        templateVariables: item.vars,
      },
      'http://localhost:3000',
    );
    assert.ok(rendered.html.includes('#14243A'), `${item.key} must use Deep Navy #14243A`);
    assert.ok(rendered.html.includes('#2563EB'), `${item.key} must use Primary Blue #2563EB`);
    assert.ok(rendered.html.includes(item.expectedPath), `${item.key} must contain safe CTA URL`);
    assert.ok(!rendered.html.includes('evil.example.com'), 'Must block open-redirect paths');
    assert.ok(rendered.text.length > 20, `${item.key} must include plain-text output`);
  }
});

test('validateSenderAddress accepts valid RFC email and Display Name formats and rejects invalid ones', () => {
  assert.equal(validateSenderAddress('noreply@example.com'), 'noreply@example.com');
  assert.equal(
    validateSenderAddress('MATRIX CRM <onboarding@resend.dev>'),
    'MATRIX CRM <onboarding@resend.dev>',
  );
  assert.throws(() => validateSenderAddress(''), UnrecoverableError);
  assert.throws(() => validateSenderAddress('not-an-email'), UnrecoverableError);
});

test('deliverEmailViaResend sends with idempotencyKey and handles 4xx vs 5xx errors', async () => {
  const payload: EmailDeliveryJobPayload = {
    tenantId: TENANT_ID,
    correlationId: CORR_ID,
    idempotencyKey: 'idem_test_1',
    recipientEmail: 'delivered@resend.dev',
    subject: 'Password reset',
    templateKey: EMAIL_TEMPLATE_KEYS.PASSWORD_RESET,
    templateVariables: { resetPath: '/reset-password?token=secret_tok', expiresInMinutes: 30 },
  };

  let capturedIdempotency: string | undefined;
  const okClient: ResendClientLike = {
    emails: {
      async send(_args, options) {
        capturedIdempotency = options?.idempotencyKey;
        return { data: { id: 'msg_123' }, error: null };
      },
    },
  };

  const success = await deliverEmailViaResend(payload, {
    resendClient: okClient,
    fromEmail: 'MATRIX CRM <onboarding@resend.dev>',
    webBaseUrl: 'http://localhost:3000',
  });
  assert.equal(success.delivered, true);
  assert.equal(success.providerMessageId, 'msg_123');
  assert.equal(capturedIdempotency, 'idem_test_1');

  const clientErrorResend: ResendClientLike = {
    emails: {
      async send() {
        return {
          data: null,
          error: { message: 'Invalid from domain', name: 'validation_error', statusCode: 403 },
        };
      },
    },
  };

  await assert.rejects(
    () =>
      deliverEmailViaResend(payload, {
        resendClient: clientErrorResend,
        fromEmail: 'MATRIX CRM <onboarding@resend.dev>',
      }),
    UnrecoverableError,
  );

  const transientErrorResend: ResendClientLike = {
    emails: {
      async send() {
        return {
          data: null,
          error: { message: 'Upstream timeout', name: 'internal_server_error', statusCode: 503 },
        };
      },
    },
  };

  await assert.rejects(
    () =>
      deliverEmailViaResend(payload, {
        resendClient: transientErrorResend,
        fromEmail: 'MATRIX CRM <onboarding@resend.dev>',
      }),
    (err: unknown) => err instanceof Error && !(err instanceof UnrecoverableError),
  );
});
