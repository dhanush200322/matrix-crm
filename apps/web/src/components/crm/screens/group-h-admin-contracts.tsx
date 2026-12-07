'use client';

import * as React from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  FormField,
  Input,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  cn,
} from '@matrix-crm/ui';
import { PageHeader } from '@/components/shell/page-header';
import {
  KpiGrid,
  PreviewStateGate,
  SelectControl,
  StatusBadge,
  TabBar,
  TimelineFeed,
  ViewStatePreviewBar,
  type PreviewViewState,
} from '@/components/crm/crm-primitives';

/* -------------------------------------------------------------------------- */
/* 50. Contracts & Governance Dashboard (Frame 27:1442)                       */
/* -------------------------------------------------------------------------- */

const CONTRACTS = [
  { id: 'CNT-2026-041', title: 'Enterprise MSA & EU-Central Subscription', type: 'Subscription Agreement · Restricted', account: 'Acme Technologies', owner: 'Elena Rostova', value: '$142,000', renewal: 'Jan 15, 2027', status: 'Legal Approved' },
  { id: 'CNT-2026-038', title: 'Global Support SLA & Customer Agreement', type: 'Customer Agreement', account: 'Northstar Logistics', owner: 'Marcus Chen', value: '$96,400', renewal: 'Jan 18, 2027', status: 'Expiring Soon' },
  { id: 'CNT-2026-029', title: 'Data Migration Professional Services SOW', type: 'Service Agreement', account: 'Meridian Health', owner: 'Priya Nair', value: '$48,000', renewal: 'Aug 01, 2027', status: 'Active' },
] as const;

export function ContractsDashboardScreen(): React.JSX.Element {
  const [viewState, setViewState] = React.useState<PreviewViewState>('ready');
  const [tab, setTab] = React.useState('All');
  const [statusFilter, setStatusFilter] = React.useState('Status: All');

  return (
    <div className="space-y-5">
      <PageHeader
        title="Contracts & Governance Dashboard"
        description="Manage customer agreements, legal approval redlines, and tenant access policies."
        breadcrumbs={[{ label: 'Contracts', href: '/contracts' }, { label: 'Governance' }]}
        actions={
          <>
            <ViewStatePreviewBar state={viewState} onChange={setViewState} />
            <Link href="/renewals"><Button variant="secondary" size="sm">Renewal Management</Button></Link>
            <Link href="/contracts/CNT-2026-041"><Button size="sm">Open CNT-2026-041</Button></Link>
          </>
        }
      />

      <PreviewStateGate state={viewState} screenName="Contracts Dashboard" onReset={() => setViewState('ready')}>
        <div className="space-y-5">
          <KpiGrid
            columns={5}
            items={[
              { label: 'TOTAL CONTRACTS', value: '148' },
              { label: 'ACTIVE CONTRACTS', value: '112', valueTone: 'success' },
              { label: 'EXPIRING SOON', value: '14', valueTone: 'danger' },
              { label: 'RENEWALS PENDING', value: '9', valueTone: 'brand' },
              { label: 'EXPIRED CONTRACTS', value: '13' },
            ]}
          />

          <Card className="space-y-4 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <TabBar
                active={tab}
                onChange={setTab}
                ariaLabel="Contract categories"
                tabs={[
                  { id: 'All', label: 'All (148)' },
                  { id: 'Subscription', label: 'Subscription MSA' },
                  { id: 'Service', label: 'Professional SOW' },
                  { id: 'DPA', label: 'DPA & Security' },
                ]}
              />
              <SelectControl ariaLabel="Filter contract status" value={statusFilter} onChange={setStatusFilter} options={['Status: All', 'Status: Active', 'Status: Legal Approved', 'Status: Expiring Soon']} />
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Contract ID</TableHead>
                  <TableHead>Agreement</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Annual Value</TableHead>
                  <TableHead>Renewal Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {CONTRACTS.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-mono text-xs font-semibold">{c.id}</TableCell>
                    <TableCell>
                      <Link href={`/contracts/${c.id}`} className="font-medium text-brand-primary hover:underline dark:text-brand-accent">
                        {c.title}
                      </Link>
                      <p className="text-xs text-content-secondary">{c.type}</p>
                    </TableCell>
                    <TableCell>{c.account}</TableCell>
                    <TableCell className="text-xs text-content-secondary">{c.owner}</TableCell>
                    <TableCell className="font-mono text-xs font-semibold">{c.value}</TableCell>
                    <TableCell className="font-mono text-xs">{c.renewal}</TableCell>
                    <TableCell><StatusBadge status={c.status} /></TableCell>
                    <TableCell className="text-right">
                      <Link href={`/contracts/${c.id}`}><Button size="sm" variant="secondary">Inspect</Button></Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-2">
            <Card className="space-y-3 p-5 text-xs">
              <h2 className="text-[15px] font-semibold text-content-primary">Renewal Activity Timeline</h2>
              <p className="text-content-secondary">Renewal Owner: Elena Rostova · Status: Legal Approved, Renewal Pending</p>
              <ul className="space-y-2 border-t border-line pt-3">
                <li>Dec 03 · 30-day renewal reminder sent to Elena Rostova</li>
                <li>Dec 02 · Legal approved v3.2 redlines for Acme_Technologies_MSA_2027.pdf</li>
                <li>Nov 28 · Renewal review initiated with Claire Vance (Acme Technologies)</li>
              </ul>
            </Card>
            <Card className="space-y-3 p-5 text-xs">
              <h2 className="text-[15px] font-semibold text-content-primary">Governance &amp; Version Control</h2>
              <div className="flex justify-between"><span>Access Permissions</span><Badge variant="warning">Restricted · Legal &amp; Owners</Badge></div>
              <div className="flex justify-between"><span>Approval Status</span><Badge variant="success">Legal Approved · Finance Pending</Badge></div>
              <p className="border-t border-line pt-2 font-mono text-content-secondary">
                v3.2 · Dec 02, 2026 · Approved by Legal Counsel (Restricted)
              </p>
            </Card>
          </div>
        </div>
      </PreviewStateGate>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 56. Organization & Teams (Frame 27:3511)                                   */
/* -------------------------------------------------------------------------- */

export function OrganizationTeamsScreen(): React.JSX.Element {
  const [viewState, setViewState] = React.useState<PreviewViewState>('ready');
  const [createTeamOpen, setCreateTeamOpen] = React.useState(false);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Organization & Teams"
        description="Enterprise Administration · Org ID: ORG-MTX-001 (Figma 27:3511)"
        breadcrumbs={[{ label: 'Administration', href: '/admin/teams' }, { label: 'Organization & Teams' }]}
        actions={
          <>
            <ViewStatePreviewBar state={viewState} onChange={setViewState} />
            <Link href="/admin/roles"><Button variant="secondary" size="sm">Roles &amp; Permissions</Button></Link>
            <Button size="sm" onClick={() => setCreateTeamOpen(true)}>Create Team</Button>
          </>
        }
      />

      <PreviewStateGate state={viewState} screenName="Organization & Teams" onReset={() => setViewState('ready')}>
        <div className="space-y-5">
          <KpiGrid
            columns={4}
            items={[
              { label: 'ORGANIZATION', value: 'MATRIX Technologies', badge: 'Active', badgeVariant: 'success' },
              { label: 'ORGANIZATION ID', value: 'ORG-MTX-001', subtext: 'Created Jan 10, 2024' },
              { label: 'ACTIVE USERS', value: '86', valueTone: 'brand' },
              { label: 'TOTAL TEAMS', value: '8' },
            ]}
          />

          <Card className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-line px-5 py-4">
              <CardTitle className="text-[15px] font-semibold">Team Directory</CardTitle>
              <Link href="/admin/audit-logs"><Button variant="secondary" size="sm">View Team Activity</Button></Link>
            </CardHeader>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Team Name</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Team Lead</TableHead>
                  <TableHead className="text-right">Members</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-medium">Enterprise Customer Success</TableCell>
                  <TableCell className="text-xs">Customer Success</TableCell>
                  <TableCell className="text-xs">Elena Rostova</TableCell>
                  <TableCell className="text-right font-mono text-xs">18</TableCell>
                  <TableCell><StatusBadge status="Active" /></TableCell>
                  <TableCell className="font-mono text-xs">Feb 12, 2024</TableCell>
                  <TableCell className="text-right"><Button size="sm" variant="secondary" onClick={() => setCreateTeamOpen(true)}>Edit Team</Button></TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">EU-Central Enterprise Support</TableCell>
                  <TableCell className="text-xs">Support</TableCell>
                  <TableCell className="text-xs">Priya Nair</TableCell>
                  <TableCell className="text-right font-mono text-xs">24</TableCell>
                  <TableCell><StatusBadge status="Active" /></TableCell>
                  <TableCell className="font-mono text-xs">May 03, 2024</TableCell>
                  <TableCell className="text-right"><Button size="sm" variant="secondary" onClick={() => setCreateTeamOpen(true)}>Edit Team</Button></TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </Card>

          <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
            <Card className="min-w-0 overflow-hidden lg:col-span-8">
              <CardHeader className="border-b border-line px-5 py-4">
                <CardTitle className="text-[15px] font-semibold">Member Directory</CardTitle>
              </CardHeader>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Team</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Last Active</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="text-xs">Elena Rostova · <span className="font-mono text-content-secondary">e.rostova@matrix.io</span></TableCell>
                    <TableCell className="text-xs">Enterprise CS</TableCell>
                    <TableCell className="text-xs">Organization Admin</TableCell>
                    <TableCell><StatusBadge status="Active" /></TableCell>
                    <TableCell className="text-right font-mono text-xs">Just now</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-xs">Priya Nair · <span className="font-mono text-content-secondary">p.nair@matrix.io</span></TableCell>
                    <TableCell className="text-xs">Enterprise Support</TableCell>
                    <TableCell className="text-xs">Support Manager</TableCell>
                    <TableCell><StatusBadge status="Active" /></TableCell>
                    <TableCell className="text-right font-mono text-xs">12m ago</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-xs">Marcus Chen · <span className="font-mono text-content-secondary">m.chen@matrix.io</span></TableCell>
                    <TableCell className="text-xs">Enterprise Sales</TableCell>
                    <TableCell className="text-xs">Account Executive</TableCell>
                    <TableCell><StatusBadge status="Active" /></TableCell>
                    <TableCell className="text-right font-mono text-xs">1h ago</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Card>

            <Card className="min-w-0 self-start space-y-2.5 p-5 text-xs lg:col-span-4">
              <h2 className="text-[15px] font-semibold text-content-primary">Organization Profile</h2>
              <p className="text-content-secondary">Business: MATRIX Technologies Inc.</p>
              <p className="text-content-secondary">Timezone: UTC / America/Los_Angeles</p>
              <p className="text-content-secondary">Locale: en-US · Currency: USD</p>
              <p className="text-content-secondary">Contact: ops@matrixtechnologies.io</p>
              <Link href="/settings/organization" className="block pt-2">
                <Button size="sm" variant="secondary" className="w-full">Open Organization Settings</Button>
              </Link>
            </Card>
          </div>
        </div>
      </PreviewStateGate>

      <Dialog open={createTeamOpen} onOpenChange={setCreateTeamOpen}>
        <DialogHeader>
          <DialogTitle>Create / Edit Team (UI Preview)</DialogTitle>
          <DialogDescription>Manage team leadership and department assignments.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <FormField id="team-name" label="Team Name">
            <Input id="team-name" placeholder="Enterprise Customer Success" />
          </FormField>
        </div>
        <DialogFooter>
          <Button variant="secondary" size="sm" onClick={() => setCreateTeamOpen(false)}>Close</Button>
          <Button size="sm" onClick={() => setCreateTeamOpen(false)}>Done Preview</Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 57. Roles & Permissions (Frame 27:3847)                                    */
/* -------------------------------------------------------------------------- */

const ROLE_LIST = [
  'Customer Success Manager (18)',
  'Organization Owner (2)',
  'Organization Admin (4)',
  'Support Manager (6)',
  'Support Agent (24)',
  'Auditor (Read-Only) (3)',
] as const;

const PERM_COLS = ['VIEW', 'CREATE', 'EDIT', 'DELETE', 'EXPORT', 'APPROVE', 'MANAGE'] as const;

export function RolesPermissionsScreen(): React.JSX.Element {
  const [viewState, setViewState] = React.useState<PreviewViewState>('ready');
  const [selectedRole, setSelectedRole] = React.useState<string>(ROLE_LIST[0] ?? '');
  const [matrix, setMatrix] = React.useState<Record<string, boolean[]>>({
    'Customers & Contacts': [true, true, true, false, true, false, false],
    'AI Intelligence': [true, true, true, false, true, true, false],
    'Contracts & Renewals': [true, true, true, false, true, false, false],
  });
  const [createOpen, setCreateOpen] = React.useState(false);

  function toggleCell(mod: string, colIdx: number): void {
    setMatrix((prev) => ({
      ...prev,
      [mod]: (prev[mod] ?? []).map((v, i) => (i === colIdx ? !v : v)),
    }));
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Roles & Permissions"
        description="Enterprise Administration · Role-Based Access Control (Figma 27:3847)"
        breadcrumbs={[{ label: 'Administration', href: '/admin/teams' }, { label: 'Roles & Permissions' }]}
        actions={
          <>
            <ViewStatePreviewBar state={viewState} onChange={setViewState} />
            <Button variant="secondary" size="sm" onClick={() => setCreateOpen(true)}>Create Role</Button>
            <Button size="sm">Save Changes</Button>
          </>
        }
      />

      <PreviewStateGate state={viewState} screenName="Roles & Permissions" onReset={() => setViewState('ready')}>
        <div className="space-y-5">
          <KpiGrid
            columns={4}
            items={[
              { label: 'TOTAL ROLES', value: '10' },
              { label: 'ACTIVE ROLES', value: '9', valueTone: 'success' },
              { label: 'CUSTOM ROLES', value: '2', valueTone: 'brand' },
              { label: 'ASSIGNED USERS', value: '86' },
            ]}
          />

          <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
            <Card className="min-w-0 p-4 lg:col-span-4">
              <p className="border-b border-line pb-2.5 text-[15px] font-semibold text-content-primary">
                Role Directory
              </p>
              <div className="mt-3 space-y-1">
                {ROLE_LIST.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setSelectedRole(r)}
                    className={cn(
                      'w-full rounded-md px-3 py-2 text-left text-[13px] transition-colors',
                      selectedRole === r
                        ? 'bg-brand-soft font-medium text-brand-deep dark:bg-surface-elevated dark:text-brand-accent'
                        : 'text-content-primary hover:bg-surface-canvas',
                    )}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </Card>

            <Card className="min-w-0 overflow-hidden lg:col-span-8">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-line px-5 py-4">
                <CardTitle className="text-[15px] font-semibold">
                  Permission Matrix · {selectedRole.split(' (')[0]}
                </CardTitle>
                <Badge variant="neutral">RBAC Matrix</Badge>
              </CardHeader>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Module</TableHead>
                    {PERM_COLS.map((c) => (
                      <TableHead key={c} className="text-center">{c}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Object.entries(matrix).map(([mod, flags]) => (
                    <TableRow key={mod}>
                      <TableCell className="font-medium">{mod}</TableCell>
                      {flags.map((checked, idx) => (
                        <TableCell key={PERM_COLS[idx]} className="text-center">
                          <label className="relative inline-flex cursor-pointer items-center justify-center">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleCell(mod, idx)}
                              aria-label={`${mod} ${PERM_COLS[idx]}`}
                              className="peer h-[18px] w-[18px] appearance-none rounded border border-line bg-surface checked:border-[var(--matrix-primary)] checked:bg-[var(--matrix-primary)] dark:border-[#285052] dark:bg-surface-canvas dark:checked:border-[#2DD4BF] dark:checked:bg-[#2DD4BF]"
                            />
                            <Check
                              aria-hidden="true"
                              className="pointer-events-none absolute h-3 w-3 text-white opacity-0 peer-checked:opacity-100 dark:text-[#0B1F22]"
                              strokeWidth={3}
                            />
                          </label>
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                  <TableRow>
                    <TableCell className="font-medium">Audit Logs (Read-Only)</TableCell>
                    <TableCell className="text-center font-mono text-xs text-content-secondary">—</TableCell>
                    <TableCell className="text-center font-mono text-xs text-content-secondary">—</TableCell>
                    <TableCell className="text-center font-mono text-xs text-content-secondary">—</TableCell>
                    <TableCell className="text-center font-mono text-xs text-content-secondary">—</TableCell>
                    <TableCell className="text-center font-mono text-xs text-content-secondary">View</TableCell>
                    <TableCell className="text-center font-mono text-xs text-content-secondary">—</TableCell>
                    <TableCell className="text-center font-mono text-xs text-content-secondary">—</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Card>
          </div>
        </div>
      </PreviewStateGate>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogHeader>
          <DialogTitle>Create Custom Role (UI Preview)</DialogTitle>
          <DialogDescription>Role definitions map to fixed server permissions in the API phase.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <FormField id="role-name" label="Role Name">
            <Input id="role-name" placeholder="Regional Operations Lead" />
          </FormField>
        </div>
        <DialogFooter>
          <Button variant="secondary" size="sm" onClick={() => setCreateOpen(false)}>Close</Button>
          <Button size="sm" onClick={() => setCreateOpen(false)}>Done Preview</Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 58. Security Intelligence Center (Frame 27:4195)                           */
/* -------------------------------------------------------------------------- */

export function SecurityIntelligenceScreen(): React.JSX.Element {
  return (
    <div className="space-y-5">
      <PageHeader
        title="Security Intelligence Center"
        description="Monitor tenant anomaly alerts, session posture, and heuristic export detections."
        breadcrumbs={[{ label: 'Administration', href: '/admin/teams' }, { label: 'Security Center' }]}
        actions={<Link href="/admin/audit-logs"><Button variant="secondary" size="sm">Audit Logs</Button></Link>}
      />

      <KpiGrid
        columns={5}
        items={[
          { label: 'SECURITY ALERTS', value: '12' },
          { label: 'CRITICAL ALERTS', value: '2', valueTone: 'danger' },
          { label: 'FAILED LOGINS (24H)', value: '19' },
          { label: 'SUSPICIOUS ACTIVITY', value: '4' },
          { label: 'ACTIVE INVESTIGATIONS', value: '3', valueTone: 'brand' },
        ]}
      />

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="min-w-0 overflow-hidden lg:col-span-7">
          <CardHeader className="border-b border-line px-5 py-4">
            <CardTitle className="text-[15px] font-semibold">Security Alerts</CardTitle>
          </CardHeader>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Alert ID</TableHead>
                <TableHead>Signal</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Actor / Scope</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="font-mono text-xs">SEC-214</TableCell>
                <TableCell className="font-medium">Off-hours bulk customer export (420 rows)</TableCell>
                <TableCell><StatusBadge status="High" /></TableCell>
                <TableCell className="text-xs">Marcus Chen</TableCell>
                <TableCell className="text-right"><StatusBadge status="Pending Review" /></TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-mono text-xs">SEC-211</TableCell>
                <TableCell className="font-medium">Repeated SAML assertion clock skew</TableCell>
                <TableCell><StatusBadge status="Critical" /></TableCell>
                <TableCell className="text-xs">Solstice Retail</TableCell>
                <TableCell className="text-right"><StatusBadge status="In Progress" /></TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </Card>

        <Card className="min-w-0 self-start space-y-3 p-5 text-xs lg:col-span-5">
          <p className="text-[15px] font-semibold text-content-primary">Alert Investigation Details</p>
          <p className="rounded-md border border-amber-200 bg-amber-50/70 p-3 leading-relaxed dark:border-amber-800/60 dark:bg-amber-950/35">
            Heuristic Detection Reason: Authorized analyst exported 420 customer records outside normal business hours (02:14 UTC). Evidence logged for verification; does not confirm malicious intent.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm">Verify Authorized</Button>
            <Button size="sm" variant="secondary">Revoke Session</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 59. Audit Logs (Frame 27:4471)                                             */
/* -------------------------------------------------------------------------- */

export function AuditLogsScreen(): React.JSX.Element {
  return (
    <div className="space-y-5">
      <PageHeader
        title="Audit Logs"
        description="Immutable multi-tenant governance log with actor attribution and state diffs."
        breadcrumbs={[{ label: 'Administration', href: '/admin/teams' }, { label: 'Audit Logs' }]}
        actions={<Button variant="secondary" size="sm">Export CSV</Button>}
      />

      <KpiGrid
        columns={5}
        items={[
          { label: 'TOTAL EVENTS', value: '12,480' },
          { label: 'USER ACTIONS', value: '8,910' },
          { label: 'SECURITY EVENTS', value: '1,140' },
          { label: 'DATA CHANGES', value: '2,190' },
          { label: 'EXPORT EVENTS', value: '240' },
        ]}
      />

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="min-w-0 overflow-hidden lg:col-span-8">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Event ID</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Entity</TableHead>
                <TableHead>Actor</TableHead>
                <TableHead className="text-right">Timestamp</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="font-mono text-xs">AUD-8841</TableCell>
                <TableCell className="font-mono text-xs">contract.approved</TableCell>
                <TableCell>CNT-2026-041</TableCell>
                <TableCell className="text-xs">Elena Rostova</TableCell>
                <TableCell className="text-right font-mono text-xs">Dec 02 · 14:22 UTC</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-mono text-xs">AUD-8839</TableCell>
                <TableCell className="font-mono text-xs">organization.updated</TableCell>
                <TableCell>ORG-MTX-001</TableCell>
                <TableCell className="text-xs">Elena Rostova</TableCell>
                <TableCell className="text-right font-mono text-xs">Dec 02 · 11:04 UTC</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </Card>

        <Card className="min-w-0 self-start space-y-2.5 p-5 text-xs lg:col-span-4">
          <p className="text-[15px] font-semibold text-content-primary">Event Details · AUD-8841</p>
          <p>Actor: <strong className="text-content-primary">Elena Rostova (ORG-MTX-001)</strong></p>
          <p className="rounded-md border border-line bg-surface-canvas p-2.5 font-mono">
            Previous: Pending Legal → New: Legal Approved
          </p>
          <p className="font-mono text-content-secondary">Correlation ID: req_94a81c2e</p>
        </Card>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 61. Custom Objects & Fields (Frame 27:4987)                                */
/* -------------------------------------------------------------------------- */

export function CustomObjectsScreen(): React.JSX.Element {
  return (
    <div className="space-y-5">
      <PageHeader
        title="Custom Objects & Fields"
        description="Extend CRM entities with tenant-scoped custom attributes and relationship links."
        breadcrumbs={[{ label: 'Custom Data Model', href: '/admin/custom-objects' }, { label: 'Objects & Fields' }]}
        actions={<Button size="sm">Save Field Schema</Button>}
      />

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="min-w-0 space-y-2 p-5 lg:col-span-4">
          <p className="text-[15px] font-semibold text-content-primary">Custom Object Directory</p>
          <div className="rounded-md bg-brand-soft px-3 py-2 text-xs font-medium text-brand-deep dark:bg-surface-elevated dark:text-brand-accent">
            Compliance Residency Profile
          </div>
          <div className="rounded-md px-3 py-2 text-xs text-content-secondary hover:bg-surface-canvas">
            Tenant Entitlement Tier
          </div>
          <div className="rounded-md px-3 py-2 text-xs text-content-secondary hover:bg-surface-canvas">
            Security Review Packet
          </div>
        </Card>

        <Card className="min-w-0 lg:col-span-8">
          <CardHeader className="border-b border-line px-5 py-4">
            <CardTitle className="text-[15px] font-semibold">Field Builder &amp; Configuration</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
            <FormField id="cf-label" label="Field Label">
              <Input id="cf-label" defaultValue="Data Residency Region" />
            </FormField>
            <FormField id="cf-type" label="Field Type">
              <Input id="cf-type" defaultValue="Dropdown" />
            </FormField>
            <FormField id="cf-key" label="Internal Key">
              <Input id="cf-key" defaultValue="data_residency_region" className="font-mono text-xs" />
            </FormField>
            <FormField id="cf-rel" label="Relationship Link">
              <Input id="cf-rel" defaultValue="Link to Customer" />
            </FormField>
            <div className="flex flex-wrap gap-4 pt-1 text-xs sm:col-span-2">
              <label className="flex items-center gap-2">
                <input type="checkbox" defaultChecked className="h-4 w-4 accent-[#0F766E] dark:accent-[#2DD4BF]" />
                <span>Required</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" defaultChecked className="h-4 w-4 accent-[#0F766E] dark:accent-[#2DD4BF]" />
                <span>Searchable</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" defaultChecked className="h-4 w-4 accent-[#0F766E] dark:accent-[#2DD4BF]" />
                <span>Track changes in Audit Logs</span>
              </label>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 62. Contract Details (Frame 27:5248)                                       */
/* -------------------------------------------------------------------------- */

export function ContractDetailsScreen({ contractId }: { contractId: string }): React.JSX.Element {
  return (
    <div className="space-y-5">
      <PageHeader
        title={`Enterprise MSA · ${contractId}`}
        description="Agreement lifecycle, legal redlines, and external signature governance."
        breadcrumbs={[{ label: 'Contracts', href: '/contracts' }, { label: contractId }]}
        actions={<Link href="/renewals"><Button size="sm">Manage Renewal</Button></Link>}
      />

      <Card className="grid grid-cols-2 gap-4 p-4 sm:grid-cols-5 text-xs">
        <div><p className="text-content-secondary">Customer</p><p className="font-semibold">Acme Technologies (Claire Vance)</p></div>
        <div><p className="text-content-secondary">Effective Date</p><p className="font-mono">Jan 15, 2026</p></div>
        <div><p className="text-content-secondary">Renewal Date</p><p className="font-mono">Jan 15, 2027</p></div>
        <div><p className="text-content-secondary">Owner</p><p className="font-semibold">Elena Rostova</p></div>
        <div><p className="text-content-secondary">Status</p><StatusBadge status="Legal Approved" /></div>
      </Card>

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="min-w-0 space-y-4 p-5 text-xs lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-content-primary">Document &amp; Milestones</h2>
            <Link href="/documents/DOC-2027-01"><Button variant="secondary" size="sm">View MSA PDF</Button></Link>
          </div>
          <p className="rounded-md border border-line bg-surface-canvas p-3 text-content-secondary">
            Note: E-signatures are executed externally and not processed inside MATRIX CRM.
          </p>
        </Card>

        <Card className="min-w-0 space-y-4 p-5 lg:col-span-5">
          <h2 className="text-[15px] font-semibold text-content-primary">Activity Timeline &amp; Access Control</h2>
          <TimelineFeed
            entries={[
              { id: 'c1', title: 'Legal approved v3.2 redlines (AUD-8841)', timestamp: 'Dec 02', detail: 'Signed off by Legal Counsel' },
              { id: 'c2', title: 'Renewal discussion initiated with Claire Vance', timestamp: 'Nov 28', detail: '250+ EMEA seat addendum drafted' },
              { id: 'c3', title: `Contract ${contractId} activated`, timestamp: 'Jan 15', detail: 'Baseline annual term initiated' },
            ]}
          />
        </Card>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 63. Renewal Management (Frame 27:5501)                                     */
/* -------------------------------------------------------------------------- */

export function RenewalManagementScreen(): React.JSX.Element {
  return (
    <div className="space-y-5">
      <PageHeader
        title="Renewal Management"
        description="Monitor upcoming contract expirations, owner forecasts, and renewal engagement."
        breadcrumbs={[{ label: 'Contracts', href: '/contracts' }, { label: 'Renewals' }]}
        actions={<Link href="/contracts"><Button variant="secondary" size="sm">Contract Directory</Button></Link>}
      />

      <KpiGrid
        columns={6}
        items={[
          { label: 'ACTIVE CONTRACTS', value: '112' },
          { label: 'DUE THIS MONTH', value: '5', valueTone: 'danger' },
          { label: 'DUE IN 90 DAYS', value: '14' },
          { label: 'IN DISCUSSION', value: '9', valueTone: 'brand' },
          { label: 'RENEWED (Q4)', value: '28', valueTone: 'success' },
          { label: 'AT-RISK RENEWALS', value: '3', valueTone: 'danger' },
        ]}
      />

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="min-w-0 overflow-hidden lg:col-span-8">
          <CardHeader className="border-b border-line px-5 py-4">
            <CardTitle className="text-[15px] font-semibold">Renewal Pipeline</CardTitle>
          </CardHeader>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Contract</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>ARR</TableHead>
                <TableHead>Renewal Date</TableHead>
                <TableHead>Stage</TableHead>
                <TableHead className="text-right">Owner</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="font-mono text-xs">CNT-2026-041</TableCell>
                <TableCell className="font-medium">Acme Technologies</TableCell>
                <TableCell className="font-mono text-xs">$142,000</TableCell>
                <TableCell className="font-mono text-xs">Jan 15, 2027</TableCell>
                <TableCell><StatusBadge status="In Discussion" /></TableCell>
                <TableCell className="text-right text-xs">Elena Rostova</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-mono text-xs">CNT-2026-038</TableCell>
                <TableCell className="font-medium">Northstar Logistics</TableCell>
                <TableCell className="font-mono text-xs">$96,400</TableCell>
                <TableCell className="font-mono text-xs">Jan 18, 2027</TableCell>
                <TableCell><StatusBadge status="At Risk" /></TableCell>
                <TableCell className="text-right text-xs">Marcus Chen</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </Card>

        <Card className="min-w-0 self-start space-y-3 p-5 text-xs lg:col-span-4">
          <p className="text-[15px] font-semibold text-content-primary">Renewal Summary · CNT-2026-041</p>
          <p className="text-content-secondary">Owner: Elena Rostova · Customer: Acme Technologies (Claire Vance)</p>
          <div className="flex gap-2 pt-2">
            <Button size="sm">Approve Renewal</Button>
            <Button size="sm" variant="secondary">Flag At-Risk</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 64. Referral Dashboard (Frame 27:5771)                                     */
/* -------------------------------------------------------------------------- */

export function ReferralDashboardScreen(): React.JSX.Element {
  return (
    <div className="space-y-5">
      <PageHeader
        title="Referral Dashboard"
        description="Track customer & partner introductions, qualification pipeline, and locked attribution."
        breadcrumbs={[{ label: 'Referrals', href: '/referrals' }, { label: 'Dashboard' }]}
        actions={<Link href="/referrals/REF-2026-19"><Button size="sm">Inspect REF-2026-19</Button></Link>}
      />

      <KpiGrid
        columns={6}
        items={[
          { label: 'TOTAL REFERRALS', value: '84' },
          { label: 'NEW REFERRALS', value: '12', valueTone: 'brand' },
          { label: 'QUALIFIED', value: '38' },
          { label: 'CONVERTED', value: '26', valueTone: 'success' },
          { label: 'REJECTED', value: '8' },
          { label: 'CONVERSION RATE', value: '30.9%', valueTone: 'success' },
        ]}
      />

      <Card className="overflow-hidden">
        <CardHeader className="border-b border-line px-5 py-4">
          <CardTitle className="text-[15px] font-semibold">Referral Directory</CardTitle>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Referral ID</TableHead>
              <TableHead>Referred Account</TableHead>
              <TableHead>Referrer</TableHead>
              <TableHead>Owner</TableHead>
              <TableHead>Est. ARR</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell className="font-mono text-xs font-semibold">REF-2026-19</TableCell>
              <TableCell className="font-medium">Orion Digital EU</TableCell>
              <TableCell className="text-xs">Claire Vance (Acme)</TableCell>
              <TableCell className="text-xs">Marcus Chen</TableCell>
              <TableCell className="font-mono text-xs">$110,000</TableCell>
              <TableCell><StatusBadge status="Qualified" /></TableCell>
              <TableCell className="font-mono text-xs">Nov 26, 2026</TableCell>
              <TableCell className="text-right">
                <Link href="/referrals/REF-2026-19"><Button size="sm" variant="secondary">Inspect</Button></Link>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 65. Referral Details (Frame 27:6045)                                       */
/* -------------------------------------------------------------------------- */

export function ReferralDetailsScreen({ referralId }: { referralId: string }): React.JSX.Element {
  return (
    <div className="space-y-5">
      <PageHeader
        title={`Orion Digital EU · ${referralId}`}
        description="Qualified partner/customer introduction with immutable attribution record."
        breadcrumbs={[{ label: 'Referrals', href: '/referrals' }, { label: referralId }]}
        actions={<Button size="sm">Convert to Opportunity</Button>}
      />

      <Card className="p-4">
        <div className="flex flex-wrap gap-2 text-xs font-medium">
          <Badge variant="neutral">Submitted</Badge>
          <span>→</span>
          <Badge variant="neutral">Under Review</Badge>
          <span>→</span>
          <Badge variant="success">Qualified (Active)</Badge>
          <span>→</span>
          <Badge variant="neutral">Converted</Badge>
        </div>
      </Card>

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="min-w-0 space-y-4 p-5 text-xs lg:col-span-7">
          <h2 className="text-[15px] font-semibold text-content-primary">Referral Attribution Summary</h2>
          <p className="rounded-md border border-line bg-surface-canvas p-3 leading-relaxed">
            Claire Vance introduced Orion Digital&apos;s VP of Operations for an EU-Central CRM rollout. Attribution history is locked for audit and reporting.
          </p>
        </Card>

        <Card className="min-w-0 space-y-3 p-5 lg:col-span-5">
          <h2 className="text-[15px] font-semibold text-content-primary">Lifecycle History</h2>
          <TimelineFeed
            entries={[
              { id: 'r1', title: 'Status transitioned Under Review → Qualified', timestamp: 'Nov 29', detail: 'Verified enterprise scope >200 seats' },
              { id: 'r2', title: 'Assigned owner Marcus Chen', timestamp: 'Nov 27', detail: 'EMEA Enterprise Sales coverage' },
              { id: 'r3', title: `Referral ${referralId} created by Claire Vance`, timestamp: 'Nov 26', detail: 'Locked customer attribution record' },
            ]}
          />
        </Card>
      </div>
    </div>
  );
}
