'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PlusCircle } from 'lucide-react';
import type { OrganizationSummary } from '@matrix-crm/types';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
} from '@matrix-crm/ui';
import { PageHeader } from '@/components/shell/page-header';

export interface OrganizationsClientProps {
  activeTenantId?: string | null;
}

export function OrganizationsClient({
  activeTenantId = null,
}: OrganizationsClientProps): React.JSX.Element {
  const router = useRouter();
  const [organizations, setOrganizations] = React.useState<OrganizationSummary[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [switchingId, setSwitchingId] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/session/organizations', { cache: 'no-store' });
      if (res.status === 401) {
        router.push('/login');
        return;
      }
      if (!res.ok) {
        throw new Error('Failed to load organizations');
      }
      const data = (await res.json()) as OrganizationSummary[];
      setOrganizations(data);
    } catch {
      setError('Unable to load your organizations.');
    } finally {
      setLoading(false);
    }
  }, [router]);

  React.useEffect(() => {
    void load();
  }, [load]);

  async function handleSelect(tenantId: string): Promise<void> {
    setError(null);
    setSwitchingId(tenantId);
    try {
      const res = await fetch('/api/session/organizations/switch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tenantId }),
      });
      const payload = (await res.json().catch(() => ({}))) as { message?: string };
      if (!res.ok) {
        setError(payload.message ?? 'Unable to switch organization');
        return;
      }
      router.push('/');
      router.refresh();
    } catch {
      setError('Failed to switch organization.');
    } finally {
      setSwitchingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Organizations"
        description="Select an authorized organization workspace or provision a new one."
        breadcrumbs={[{ label: 'MATRIX CRM', href: '/' }, { label: 'Organizations' }]}
        actions={
          <Link href="/onboarding">
            <Button size="sm">
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              <span>New Organization</span>
            </Button>
          </Link>
        }
      />

      {error && (
        <ErrorState
          title="Organization error"
          description={error}
          action={
            <Button type="button" size="sm" onClick={() => void load()}>
              Retry
            </Button>
          }
        />
      )}

      {loading ? (
        <LoadingState title="Loading organizations..." />
      ) : organizations.length === 0 ? (
        <EmptyState
          title="No organizations yet"
          description="Create your first organization workspace to begin using MATRIX CRM."
          action={
            <Link href="/onboarding">
              <Button>Create Organization</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {organizations.map((org) => {
            const disabled =
              org.status !== 'ACTIVE' ||
              org.membershipStatus !== 'ACTIVE' ||
              switchingId === org.id;
            const isCurrent = org.id === activeTenantId;

            return (
              <Card key={org.id} className="flex flex-col justify-between p-6">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-base font-semibold text-content-primary">{org.name}</h2>
                      <p className="mt-0.5 font-mono text-xs text-content-secondary">
                        {org.slug}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {isCurrent && <Badge>Active</Badge>}
                      <Badge variant={org.status === 'ACTIVE' ? 'success' : 'neutral'}>
                        {org.status}
                      </Badge>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2 text-xs text-content-secondary">
                    <span>Role: {org.roleName}</span>
                    <span>•</span>
                    <span>Membership: {org.membershipStatus}</span>
                  </div>
                </div>

                <div className="mt-5">
                  <Button
                    type="button"
                    variant={isCurrent ? 'soft' : 'primary'}
                    disabled={disabled}
                    onClick={() => void handleSelect(org.id)}
                    className="w-full"
                  >
                    {switchingId === org.id
                      ? 'Switching...'
                      : isCurrent
                        ? 'Open Active Workspace'
                        : 'Enter Workspace'}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
