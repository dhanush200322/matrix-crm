'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Building2, PlusCircle, ShieldCheck } from 'lucide-react';
import type { OrganizationSummary } from '@matrix-crm/types';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  ErrorState,
  LoadingState,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@matrix-crm/ui';
import { PageHeader } from './page-header';

export interface WorkspaceOverviewClientProps {
  userName?: string | null;
  userEmail: string;
  activeTenantId: string | null;
}

export function WorkspaceOverviewClient({
  userName,
  userEmail,
  activeTenantId,
}: WorkspaceOverviewClientProps): React.JSX.Element {
  const router = useRouter();
  const [organizations, setOrganizations] = React.useState<OrganizationSummary[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [switchingId, setSwitchingId] = React.useState<string | null>(null);

  const loadOrganizations = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/session/organizations', { cache: 'no-store' });
      if (res.status === 401) {
        router.push('/login');
        return;
      }
      if (!res.ok) {
        throw new Error('Failed to load workspace organizations');
      }
      const data = (await res.json()) as OrganizationSummary[];
      setOrganizations(data);
    } catch {
      setError('Unable to load authorized organizations from the API.');
    } finally {
      setLoading(false);
    }
  }, [router]);

  React.useEffect(() => {
    void loadOrganizations();
  }, [loadOrganizations]);

  async function handleSwitch(tenantId: string): Promise<void> {
    setSwitchingId(tenantId);
    try {
      const res = await fetch('/api/session/organizations/switch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tenantId }),
      });
      if (res.ok) {
        router.refresh();
      } else {
        setError('Unable to switch organization context.');
      }
    } catch {
      setError('Failed to switch organization context.');
    } finally {
      setSwitchingId(null);
    }
  }

  const activeOrg = organizations.find((org) => org.id === activeTenantId) ?? null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Workspace Overview"
        description={`Signed in as ${userName?.trim() || userEmail}`}
        breadcrumbs={[{ label: 'MATRIX CRM' }, { label: 'Overview' }]}
        actions={
          <>
            <Link href="/organizations">
              <Button variant="secondary" size="sm">
                <Building2 className="h-4 w-4" aria-hidden="true" />
                <span>Manage Organizations</span>
              </Button>
            </Link>
            <Link href="/onboarding">
              <Button size="sm">
                <PlusCircle className="h-4 w-4" aria-hidden="true" />
                <span>New Organization</span>
              </Button>
            </Link>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-content-secondary">
            Active Organization
          </p>
          <p className="mt-2 truncate text-lg font-semibold text-content-primary">
            {activeOrg ? activeOrg.name : 'No workspace selected'}
          </p>
          <p className="mt-1 text-xs text-content-secondary">
            {activeOrg ? `Role: ${activeOrg.roleName}` : 'Select an organization below'}
          </p>
        </Card>

        <Card className="p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-content-secondary">
            Authorized Workspaces
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold text-content-primary">
            {loading ? '—' : organizations.length}
          </p>
          <p className="mt-1 text-xs text-content-secondary">Verified tenant memberships</p>
        </Card>

        <Card className="p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-content-secondary">
            Tenant Isolation
          </p>
          <div className="mt-2 flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-brand-primary" aria-hidden="true" />
            <span className="text-sm font-semibold text-content-primary">RLS & RBAC Enforced</span>
          </div>
          <p className="mt-1 text-xs text-content-secondary">
            Server-side session & database scoping
          </p>
        </Card>
      </div>

      {error ? (
        <ErrorState
          title="Could not load organizations"
          description={error}
          action={
            <Button type="button" size="sm" onClick={() => void loadOrganizations()}>
              Retry
            </Button>
          }
        />
      ) : loading ? (
        <LoadingState title="Loading workspace memberships..." />
      ) : organizations.length === 0 ? (
        <EmptyState
          title="No organizations provisioned yet"
          description="Create your first organization workspace to unlock multi-tenant CRM capabilities."
          action={
            <Link href="/onboarding">
              <Button>Create Organization</Button>
            </Link>
          }
        />
      ) : (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-line pb-4">
            <div>
              <CardTitle>Your Organizations</CardTitle>
              <CardDescription className="mt-1">
                Authorized tenant workspaces linked to your account.
              </CardDescription>
            </div>
            <Badge>{organizations.length} total</Badge>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Organization</TableHead>
                  <TableHead>Slug</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {organizations.map((org) => {
                  const isCurrent = org.id === activeTenantId;
                  return (
                    <TableRow key={org.id}>
                      <TableCell className="font-medium">{org.name}</TableCell>
                      <TableCell className="font-mono text-xs text-content-secondary">
                        {org.slug}
                      </TableCell>
                      <TableCell>{org.roleName}</TableCell>
                      <TableCell>
                        <Badge variant={org.status === 'ACTIVE' ? 'success' : 'neutral'}>
                          {org.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {isCurrent ? (
                          <Badge>Current</Badge>
                        ) : (
                          <Button
                            type="button"
                            variant="soft"
                            size="sm"
                            disabled={
                              org.status !== 'ACTIVE' ||
                              org.membershipStatus !== 'ACTIVE' ||
                              switchingId === org.id
                            }
                            onClick={() => void handleSwitch(org.id)}
                          >
                            {switchingId === org.id ? 'Switching...' : 'Switch'}
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
