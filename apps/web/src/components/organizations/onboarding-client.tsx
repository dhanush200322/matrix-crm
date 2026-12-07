'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createOrganizationSchema } from '@matrix-crm/validation';
import { Button, FormField, Input } from '@matrix-crm/ui';
import { AuthShell } from '@/components/auth/auth-shell';

export function OnboardingClient(): React.JSX.Element {
  const router = useRouter();
  const [name, setName] = React.useState('');
  const [slug, setSlug] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError(null);

    const parsed = createOrganizationSchema.safeParse({
      name,
      slug: slug.trim() ? slug.trim() : undefined,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please check organization details');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/session/organizations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });
      const payload = (await response.json().catch(() => ({}))) as { message?: string };
      if (!response.ok) {
        if (response.status === 401) {
          router.push('/login');
          return;
        }
        setError(payload.message ?? 'Unable to create organization');
        return;
      }

      router.push('/organizations');
      router.refresh();
    } catch {
      setError('Failed to create organization. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Create your organization"
      subtitle="Establish a tenant-isolated workspace for your team."
    >
      {error && (
        <div
          role="alert"
          className="mb-4 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
        >
          {error}
        </div>
      )}

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <FormField id="orgName" label="Organization Name">
          <Input
            id="orgName"
            type="text"
            required
            disabled={loading}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Acme Enterprise"
          />
        </FormField>

        <FormField
          id="orgSlug"
          label="Workspace Slug (optional)"
          hint="Lowercase letters, numbers, and hyphens only."
        >
          <Input
            id="orgSlug"
            type="text"
            disabled={loading}
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="acme-enterprise"
            className="font-mono text-[13px]"
          />
        </FormField>

        <Button type="submit" disabled={loading} className="w-full">
          {loading ? 'Provisioning workspace...' : 'Create organization'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-content-secondary">
        <Link
          href="/organizations"
          className="font-medium text-brand-primary transition-colors hover:text-brand-accent"
        >
          View existing organizations
        </Link>
      </p>
    </AuthShell>
  );
}
