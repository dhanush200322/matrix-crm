'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { resetPasswordSchema } from '@matrix-crm/validation';
import { Button, FormField, Input } from '@matrix-crm/ui';
import { AuthShell } from '@/components/auth/auth-shell';

function ResetPasswordForm(): React.JSX.Element {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialToken = searchParams.get('token') ?? '';

  const [token, setToken] = React.useState(initialToken);
  const [newPassword, setNewPassword] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const parsed = resetPasswordSchema.safeParse({ token, newPassword });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please enter a valid token and password');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/session/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });
      const payload = (await response.json().catch(() => ({}))) as { message?: string };
      if (!response.ok) {
        setError(payload.message ?? 'Invalid or expired reset token');
        return;
      }

      setSuccess(payload.message ?? 'Password reset successfully.');
      setTimeout(() => router.push('/login'), 1500);
    } catch {
      setError('Unable to reset password right now.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Set a new password"
      subtitle="Choose a strong password for your MATRIX CRM account."
    >
      {error && (
        <div
          role="alert"
          className="mb-4 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mb-4 rounded-md border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300"
        >
          {success}
        </div>
      )}

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        {!initialToken && (
          <FormField id="token" label="Reset Token">
            <Input
              id="token"
              type="text"
              required
              disabled={loading}
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
          </FormField>
        )}

        <FormField
          id="newPassword"
          label="New Password"
          hint="Minimum 12 characters with uppercase, lowercase, and a number."
        >
          <Input
            id="newPassword"
            type="password"
            autoComplete="new-password"
            required
            disabled={loading}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </FormField>

        <Button type="submit" disabled={loading} className="w-full">
          {loading ? 'Updating password...' : 'Update password'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-content-secondary">
        <Link
          href="/login"
          className="font-medium text-brand-primary transition-colors hover:text-brand-accent"
        >
          Return to sign in
        </Link>
      </p>
    </AuthShell>
  );
}

export default function ResetPasswordPage(): React.JSX.Element {
  return (
    <React.Suspense
      fallback={
        <AuthShell title="Set a new password" subtitle="Loading reset form...">
          <p className="text-sm text-content-secondary">Please wait...</p>
        </AuthShell>
      }
    >
      <ResetPasswordForm />
    </React.Suspense>
  );
}
