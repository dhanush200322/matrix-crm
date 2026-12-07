'use client';

import * as React from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Button } from '@matrix-crm/ui';
import { AuthShell } from '@/components/auth/auth-shell';

function VerifyEmailContent(): React.JSX.Element {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const [status, setStatus] = React.useState<'verifying' | 'success' | 'error'>('verifying');
  const [message, setMessage] = React.useState('Verifying your email address...');

  React.useEffect(() => {
    let active = true;
    async function verify(): Promise<void> {
      if (!token) {
        if (active) {
          setStatus('error');
          setMessage('Verification token is missing.');
        }
        return;
      }
      try {
        const res = await fetch('/api/session/verify-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token }),
        });
        const data = (await res.json().catch(() => ({}))) as { message?: string };
        if (!active) return;
        if (res.ok) {
          setStatus('success');
          setMessage(data.message ?? 'Email address verified successfully.');
        } else {
          setStatus('error');
          setMessage(data.message ?? 'Invalid or expired verification link.');
        }
      } catch {
        if (active) {
          setStatus('error');
          setMessage('Unable to verify email address.');
        }
      }
    }
    void verify();
    return () => {
      active = false;
    };
  }, [token]);

  return (
    <AuthShell
      title="Email Verification"
      subtitle="Confirming your MATRIX CRM account email ownership."
    >
      <div
        role={status === 'error' ? 'alert' : 'status'}
        className={`rounded-md border px-3.5 py-3 text-sm ${
          status === 'error'
            ? 'border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300'
            : status === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300'
              : 'border-line bg-surface-canvas text-content-secondary'
        }`}
      >
        {message}
      </div>
      <div className="mt-6 text-center">
        <Link href="/organizations">
          <Button>Continue to Organizations</Button>
        </Link>
      </div>
    </AuthShell>
  );
}

export default function VerifyEmailPage(): React.JSX.Element {
  return (
    <React.Suspense
      fallback={
        <AuthShell title="Email Verification" subtitle="Loading...">
          <p className="text-sm text-content-secondary">Please wait...</p>
        </AuthShell>
      }
    >
      <VerifyEmailContent />
    </React.Suspense>
  );
}
