'use client';

import * as React from 'react';
import Link from 'next/link';
import { forgotPasswordSchema } from '@matrix-crm/validation';
import { Button, FormField, Input } from '@matrix-crm/ui';
import { AuthShell } from '@/components/auth/auth-shell';

export default function ForgotPasswordPage(): React.JSX.Element {
  const [email, setEmail] = React.useState('');
  const [statusMessage, setStatusMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError(null);
    setStatusMessage(null);

    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please enter a valid email address');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/session/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });
      const payload = (await response.json().catch(() => ({}))) as { message?: string };
      setStatusMessage(
        payload.message ??
          'If an account exists for that email, password reset instructions have been queued.',
      );
    } catch {
      setError('Unable to submit password reset request. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter your work email and we will queue reset instructions if an account exists."
    >
      {error && (
        <div
          role="alert"
          className="mb-4 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
        >
          {error}
        </div>
      )}

      {statusMessage && (
        <div
          role="status"
          className="mb-4 rounded-md border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300"
        >
          {statusMessage}
        </div>
      )}

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <FormField id="email" label="Work Email">
          <Input
            id="email"
            type="email"
            required
            disabled={loading}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
          />
        </FormField>

        <Button type="submit" disabled={loading} className="w-full">
          {loading ? 'Submitting...' : 'Send reset instructions'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-content-secondary">
        <Link
          href="/login"
          className="font-medium text-brand-primary transition-colors hover:text-brand-accent"
        >
          Back to sign in
        </Link>
      </p>
    </AuthShell>
  );
}
