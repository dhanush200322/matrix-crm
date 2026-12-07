'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import type { InvitationPreview } from '@matrix-crm/types';
import { Badge, Button } from '@matrix-crm/ui';
import { AuthShell } from '@/components/auth/auth-shell';

function InvitationAcceptContent(): React.JSX.Element {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') ?? '';

  const [preview, setPreview] = React.useState<InvitationPreview | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [statusMessage, setStatusMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;
    async function loadPreview(): Promise<void> {
      if (!token) {
        setError('Invitation token is missing.');
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(
          `/api/session/invitations/preview?token=${encodeURIComponent(token)}`,
          { cache: 'no-store' },
        );
        const payload = (await res.json().catch(() => ({}))) as InvitationPreview & {
          message?: string;
        };
        if (!res.ok) {
          if (active) {
            setError(payload.message ?? 'Invitation could not be loaded.');
          }
          return;
        }
        if (active) {
          setPreview(payload);
        }
      } catch {
        if (active) {
          setError('Unable to verify invitation.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }
    void loadPreview();
    return () => {
      active = false;
    };
  }, [token]);

  async function handleAction(action: 'accept' | 'reject'): Promise<void> {
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch(`/api/session/invitations/${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });
      const payload = (await res.json().catch(() => ({}))) as { message?: string };

      if (res.status === 401) {
        router.push('/login');
        return;
      }
      if (!res.ok) {
        setError(payload.message ?? `Unable to ${action} invitation`);
        return;
      }

      if (action === 'accept') {
        router.push('/organizations');
        router.refresh();
      } else {
        setStatusMessage('Invitation declined.');
      }
    } catch {
      setError(`Failed to ${action} invitation.`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      title="Organization Invitation"
      subtitle="Review the invitation details before joining the workspace."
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

      {loading ? (
        <p className="text-sm text-content-secondary">Loading invitation details...</p>
      ) : preview ? (
        <div className="space-y-5">
          <div className="space-y-2 rounded-md border border-line bg-surface-canvas p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-content-secondary">
                Organization
              </span>
              <Badge variant={preview.status === 'PENDING' ? 'default' : 'neutral'}>
                {preview.status}
              </Badge>
            </div>
            <p className="text-base font-semibold text-content-primary">
              {preview.organizationName}
            </p>
            <p className="text-xs text-content-secondary">
              Role: <span className="font-medium text-content-primary">{preview.roleName}</span>
            </p>
            <p className="text-xs text-content-secondary">
              Invited Email:{' '}
              <span className="font-medium text-content-primary">{preview.maskedEmail}</span>
            </p>
          </div>

          {preview.status === 'PENDING' && !statusMessage && (
            <div className="flex gap-3">
              <Button
                type="button"
                disabled={submitting}
                onClick={() => void handleAction('accept')}
                className="flex-1"
              >
                {submitting ? 'Processing...' : 'Accept Invitation'}
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={submitting}
                onClick={() => void handleAction('reject')}
              >
                Decline
              </Button>
            </div>
          )}
        </div>
      ) : null}

      <p className="mt-6 text-center text-sm text-content-secondary">
        <Link
          href="/login"
          className="font-medium text-brand-primary transition-colors hover:text-brand-accent"
        >
          Sign in with an invited account
        </Link>
      </p>
    </AuthShell>
  );
}

export default function InvitationAcceptPage(): React.JSX.Element {
  return (
    <React.Suspense
      fallback={
        <AuthShell title="Organization Invitation" subtitle="Loading invitation...">
          <p className="text-sm text-content-secondary">Please wait...</p>
        </AuthShell>
      }
    >
      <InvitationAcceptContent />
    </React.Suspense>
  );
}
