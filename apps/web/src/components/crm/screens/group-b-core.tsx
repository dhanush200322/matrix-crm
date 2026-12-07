'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Download,
  Mail,
  Plus,
  Upload,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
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
  AiBadge,
  KpiGrid,
  PaginationFooter,
  PreviewStateGate,
  SearchInput,
  SelectControl,
  StatusBadge,
  SvgAreaLineChart,
  SvgBarChart,
  TabBar,
  TimelineFeed,
  ViewStatePreviewBar,
  type PreviewViewState,
} from '@/components/crm/crm-primitives';
import {
  ACCOUNT_INTELLIGENCE_ROWS,
  COMPANY_DIRECTORY,
  CONTACT_DIRECTORY,
  CUSTOMER_GROWTH_SERIES,
  CUSTOMER_RECORDS,
  CUSTOMER_TIMELINE_ENTRIES,
  EXECUTIVE_INSIGHTS,
  EXECUTIVE_PRIMARY_KPIS,
  EXECUTIVE_SECONDARY_KPIS,
  INTELLIGENCE_KPIS,
  RECENT_ACTIVITIES,
  RELATIONSHIP_GRAPH_ACCOUNTS,
  SCORE_FACTORS,
} from '@/data/fixtures/crm-core';

/* -------------------------------------------------------------------------- */
/* 06. Executive Dashboard (Frame 1:380)                                      */
/* -------------------------------------------------------------------------- */

export function ExecutiveDashboardScreen(): React.JSX.Element {
  const [dateRange, setDateRange] = React.useState('Last 30 days');
  const [viewState, setViewState] = React.useState<PreviewViewState>('ready');

  return (
    <div className="space-y-5">
      <PageHeader
        title="Executive Dashboard"
        description="Consolidated enterprise account growth, support SLA health, and campaign signals."
        breadcrumbs={[{ label: 'Overview', href: '/' }, { label: 'Executive Dashboard' }]}
        actions={
          <>
            <ViewStatePreviewBar state={viewState} onChange={setViewState} />
            <SelectControl
              ariaLabel="Select dashboard timeframe"
              value={dateRange}
              onChange={setDateRange}
              options={['Last 30 days', 'Quarter to date', 'Last 12 months']}
            />
            <Link href="/customers">
              <Button size="sm">View all customers</Button>
            </Link>
          </>
        }
      />

      <PreviewStateGate
        state={viewState}
        screenName="Executive Dashboard"
        onReset={() => setViewState('ready')}
      >
        <div className="space-y-4">
          <KpiGrid items={EXECUTIVE_PRIMARY_KPIS} columns={4} />
          <KpiGrid items={EXECUTIVE_SECONDARY_KPIS} columns={4} />

          <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-8">
              <SvgAreaLineChart
                title="Customer growth"
                subtitle={`Net active enterprise accounts across Q1–Q4 2026 (${dateRange})`}
                labels={CUSTOMER_GROWTH_SERIES.labels}
                yTicks={CUSTOMER_GROWTH_SERIES.yTicks}
                primarySeries={CUSTOMER_GROWTH_SERIES.activeCustomers}
                secondarySeries={CUSTOMER_GROWTH_SERIES.newRegistrations}
                primaryLabel="Active customers"
                secondaryLabel="New registrations"
              />
            </div>

            <Card className="min-w-0 lg:col-span-4">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-line px-5 py-4">
                <CardTitle className="text-[15px] font-semibold">Business insights</CardTitle>
                <AiBadge />
              </CardHeader>
              <CardContent className="space-y-3 p-4">
                {EXECUTIVE_INSIGHTS.map((insight) => (
                  <div
                    key={insight.id}
                    className="rounded-md border border-line bg-surface-canvas/70 p-3.5 dark:bg-surface-canvas/40"
                  >
                    <p className="text-[13px] font-semibold text-content-primary">{insight.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-content-secondary">
                      {insight.body}
                    </p>
                    <Link
                      href={insight.href}
                      className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-brand-primary hover:underline dark:text-brand-accent"
                    >
                      <span>Source: {insight.source}</span>
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </Link>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-line px-5 py-4">
              <CardTitle className="text-[15px] font-semibold">Recent activities</CardTitle>
              <Link
                href="/journeys"
                className="text-xs font-medium text-brand-primary hover:underline dark:text-brand-accent"
              >
                Inspect timeline
              </Link>
            </CardHeader>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Account</TableHead>
                  <TableHead>Event</TableHead>
                  <TableHead>Module</TableHead>
                  <TableHead className="text-right">Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {RECENT_ACTIVITIES.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-medium">{row.account}</TableCell>
                    <TableCell>{row.event}</TableCell>
                    <TableCell>
                      <Badge variant={row.module === 'Support Center' ? 'danger' : row.module === 'Feedback' ? 'success' : 'neutral'}>
                        {row.module}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs text-content-secondary">
                      {row.time}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </div>
      </PreviewStateGate>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 07. Customer Directory (Frame 1:799)                                       */
/* -------------------------------------------------------------------------- */

export function CustomerDirectoryScreen(): React.JSX.Element {
  const [query, setQuery] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState('Status: All');
  const [segmentFilter, setSegmentFilter] = React.useState('Segment: All');
  const [ownerFilter, setOwnerFilter] = React.useState('Owner: All');
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);
  const [page, setPage] = React.useState(1);
  const [addModalOpen, setAddModalOpen] = React.useState(false);

  const filtered = CUSTOMER_RECORDS.filter((c) => {
    const q = query.trim().toLowerCase();
    const matchesQ =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.company.toLowerCase().includes(q);
    const matchesStatus =
      statusFilter === 'Status: All' || `Status: ${c.status}` === statusFilter;
    const matchesSegment =
      segmentFilter === 'Segment: All' ||
      c.segments.some((s) => `Segment: ${s}` === segmentFilter);
    const matchesOwner =
      ownerFilter === 'Owner: All' || `Owner: ${c.owner}` === ownerFilter;
    return matchesQ && matchesStatus && matchesSegment && matchesOwner;
  });

  const allChecked = filtered.length > 0 && filtered.every((c) => selectedIds.includes(c.id));

  return (
    <div className="space-y-5">
      <PageHeader
        title="Customer Directory"
        description="Search enterprise customer contacts, health status, and assigned owners."
        breadcrumbs={[{ label: 'Customers', href: '/customers' }, { label: 'Directory' }]}
        actions={
          <>
            <Button type="button" variant="secondary" size="sm" onClick={() => setAddModalOpen(true)}>
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Import</span>
            </Button>
            <Button type="button" variant="secondary" size="sm">
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export CSV</span>
            </Button>
            <Button type="button" size="sm" onClick={() => setAddModalOpen(true)}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add customer</span>
            </Button>
          </>
        }
      />

      <Card className="p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Filter by name, email, or company..."
          />
          <div className="flex flex-wrap gap-2">
            <SelectControl
              ariaLabel="Filter by status"
              value={statusFilter}
              onChange={setStatusFilter}
              options={['Status: All', 'Status: Active', 'Status: Renewal', 'Status: Onboarding', 'Status: Escalated']}
            />
            <SelectControl
              ariaLabel="Filter by segment"
              value={segmentFilter}
              onChange={setSegmentFilter}
              options={['Segment: All', 'Segment: Enterprise', 'Segment: Healthcare', 'Segment: FinTech', 'Segment: Mid-Market']}
            />
            <SelectControl
              ariaLabel="Filter by owner"
              value={ownerFilter}
              onChange={setOwnerFilter}
              options={['Owner: All', 'Owner: Elena Rostova', 'Owner: Marcus Chen', 'Owner: Priya Nair']}
            />
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10">
                <input
                  type="checkbox"
                  aria-label="Select all customers"
                  checked={allChecked}
                  onChange={(e) =>
                    setSelectedIds(e.target.checked ? filtered.map((c) => c.id) : [])
                  }
                  className="h-4 w-4 rounded border-line accent-[#0F766E] dark:accent-[#2DD4BF]"
                />
              </TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Owner</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Health</TableHead>
              <TableHead>Segments</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((customer) => (
              <TableRow key={customer.id}>
                <TableCell>
                  <input
                    type="checkbox"
                    aria-label={`Select ${customer.name}`}
                    checked={selectedIds.includes(customer.id)}
                    onChange={(e) =>
                      setSelectedIds((prev) =>
                        e.target.checked
                          ? [...prev, customer.id]
                          : prev.filter((id) => id !== customer.id),
                      )
                    }
                    className="h-4 w-4 rounded border-line accent-[#0F766E] dark:accent-[#2DD4BF]"
                  />
                </TableCell>
                <TableCell>
                  <Link
                    href={`/customers/${customer.id}`}
                    className="block font-medium text-content-primary hover:text-brand-primary dark:hover:text-brand-accent"
                  >
                    {customer.name}
                  </Link>
                  <span className="font-mono text-xs text-content-secondary">{customer.email}</span>
                </TableCell>
                <TableCell className="font-medium">{customer.company}</TableCell>
                <TableCell className="text-content-secondary">{customer.owner}</TableCell>
                <TableCell>
                  <StatusBadge status={customer.status} />
                </TableCell>
                <TableCell>
                  <StatusBadge status={customer.healthLabel} />
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1.5">
                    {customer.segments.map((seg) => (
                      <Badge key={seg} variant="neutral">
                        {seg}
                      </Badge>
                    ))}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <PaginationFooter
          summary={`Showing 1–${filtered.length} of 14,820 customers`}
          page={page}
          totalPages={3}
          onPageChange={setPage}
        />
      </Card>

      <Dialog open={addModalOpen} onOpenChange={setAddModalOpen}>
        <DialogHeader>
          <DialogTitle>Add Customer Record (UI Preview)</DialogTitle>
          <DialogDescription>
            Presentation form layout for creating a new enterprise customer account. Persistence will be wired in the API integration phase.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <FormField id="cust-name" label="Full Name">
            <Input id="cust-name" placeholder="e.g. Claire Vance" />
          </FormField>
          <FormField id="cust-email" label="Work Email">
            <Input id="cust-email" type="email" placeholder="c.vance@vanguardrobotics.io" />
          </FormField>
          <FormField id="cust-comp" label="Company">
            <Input id="cust-comp" placeholder="Vanguard Robotics" />
          </FormField>
        </div>
        <DialogFooter>
          <Button variant="secondary" size="sm" onClick={() => setAddModalOpen(false)}>
            Close
          </Button>
          <Button size="sm" onClick={() => setAddModalOpen(false)}>
            Done Preview
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 08. Customer 360 Profile (Frame 1:1189)                                    */
/* -------------------------------------------------------------------------- */

export function Customer360ProfileScreen({
  customerId,
}: {
  customerId: string;
}): React.JSX.Element {
  const customer =
    CUSTOMER_RECORDS.find((c) => c.id === customerId) ?? CUSTOMER_RECORDS[0]!;
  const [activeTab, setActiveTab] = React.useState('Unified Timeline');
  const [logEmailOpen, setLogEmailOpen] = React.useState(false);

  const initials = customer.name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  const timelineItems =
    activeTab === 'Unified Timeline'
      ? CUSTOMER_TIMELINE_ENTRIES
      : CUSTOMER_TIMELINE_ENTRIES.filter((item) =>
          activeTab.toLowerCase().includes(item.tab.toLowerCase()),
        );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-content-secondary">
          <Link
            href="/customers"
            className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 py-1.5 font-medium text-content-primary hover:bg-brand-soft/60"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Customers</span>
          </Link>
          <span>/</span>
          <span className="truncate font-medium text-content-primary">
            {customer.name} · {customer.company}
          </span>
        </div>
        <Button type="button" size="sm" onClick={() => setLogEmailOpen(true)}>
          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Log email</span>
        </Button>
      </div>

      {/* Hero Card */}
      <Card className="p-5">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="flex min-w-0 items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-[var(--matrix-brand-deep)] text-lg font-bold text-[#F0FDFA] dark:bg-[var(--matrix-primary)] dark:text-[#0B1F22]">
              {initials}
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-semibold text-content-primary">{customer.name}</h1>
                <Badge variant="success">{customer.status} · Enterprise</Badge>
                <Badge variant="default">Executive Sponsor</Badge>
              </div>
              <p className="text-xs text-content-secondary">
                {customer.role} at <strong className="text-content-primary">{customer.company}</strong> ·{' '}
                <span className="font-mono">{customer.email}</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 border-t border-line pt-4 sm:gap-8 lg:border-t-0 lg:pt-0">
            <div>
              <p className="text-[11px] font-medium text-content-secondary">Health score</p>
              <p className="font-mono text-xl font-bold text-emerald-600 dark:text-emerald-400">
                {customer.healthScore} / 100
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-content-secondary">Contract ARR</p>
              <p className="font-mono text-xl font-bold text-content-primary">{customer.arr}</p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-content-secondary">Open tickets</p>
              <p className="font-mono text-xl font-bold text-content-primary">
                {customer.openTickets}
              </p>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left 4 columns */}
        <div className="min-w-0 space-y-5 lg:col-span-4">
          <Card>
            <CardHeader className="border-b border-line px-5 py-4">
              <CardTitle className="text-[15px] font-semibold">Contact &amp; company details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 p-5 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-content-secondary">Phone</span>
                <span className="font-mono font-medium text-content-primary">{customer.phone}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-content-secondary">Location</span>
                <span className="font-medium text-content-primary">{customer.location}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-content-secondary">Account owner</span>
                <span className="font-medium text-content-primary">{customer.owner}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-content-secondary">Company tier</span>
                <span className="font-medium text-content-primary">{customer.seats}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-content-secondary">Renewal date</span>
                <span className="font-mono font-medium text-content-primary">
                  {customer.renewalDate}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-line px-5 py-4">
              <CardTitle className="text-[15px] font-semibold">Documents &amp; onboarding</CardTitle>
              <Badge variant="success">100%</Badge>
            </CardHeader>
            <CardContent className="space-y-3 p-5 text-xs">
              {[
                { doc: '2027 Enterprise MSA.pdf', status: 'Signed' },
                { doc: 'SSO SAML Provisioning', status: 'Verified' },
                { doc: 'DPA & Security Exhibit', status: 'Archived' },
              ].map((item) => (
                <div key={item.doc} className="flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-2 font-medium text-content-primary">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span className="truncate">{item.doc}</span>
                  </span>
                  <span className="shrink-0 text-content-secondary">{item.status}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-line px-5 py-4">
              <CardTitle className="text-[15px] font-semibold">Relationship graph</CardTitle>
              <Link
                href="/customers/relationship-graph"
                className="text-xs font-medium text-brand-primary hover:underline dark:text-brand-accent"
              >
                Open full graph
              </Link>
            </CardHeader>
            <CardContent className="p-5 text-xs text-content-secondary">
              Connected to 4 stakeholders across Engineering, Procurement, and Security.
            </CardContent>
          </Card>
        </div>

        {/* Right 8 columns */}
        <div className="min-w-0 space-y-5 lg:col-span-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-line px-5 py-4">
              <CardTitle className="text-[15px] font-semibold">Customer summary</CardTitle>
              <AiBadge />
            </CardHeader>
            <CardContent className="space-y-2 p-5">
              <p className="text-[13px] leading-relaxed text-content-primary">
                {customer.name} championed {customer.company}&apos;s 2-year renewal ({customer.arr}{' '}
                ARR) and requested early access to MATRIX Intelligence APIs. One open integration
                ticket (#4819) is on track within SLA.
              </p>
              <p className="font-mono text-[11px] text-brand-primary dark:text-brand-accent">
                Source: 18 emails, 4 support tickets, Q4 usage logs · Updated 14m ago
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="px-5 pt-4 pb-0">
              <TabBar
                active={activeTab}
                onChange={setActiveTab}
                ariaLabel="Customer 360 modules"
                tabs={[
                  { id: 'Unified Timeline', label: 'Unified Timeline' },
                  { id: 'Emails (18)', label: 'Emails (18)' },
                  { id: 'Appointments (3)', label: 'Appointments (3)' },
                  { id: 'Tickets (1)', label: 'Tickets (1)' },
                  { id: 'Feedback (4.9)', label: 'Feedback (4.9)' },
                ]}
              />
            </CardHeader>
            <CardContent className="p-5">
              <TimelineFeed
                entries={timelineItems.length > 0 ? timelineItems : CUSTOMER_TIMELINE_ENTRIES}
              />
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={logEmailOpen} onOpenChange={setLogEmailOpen}>
        <DialogHeader>
          <DialogTitle>Log customer email interaction</DialogTitle>
          <DialogDescription>
            Preview email logging composer for {customer.name} ({customer.email}).
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <FormField id="log-subj" label="Subject">
            <Input id="log-subj" placeholder="Q1 Rollout & SLA Confirmation" />
          </FormField>
          <FormField id="log-notes" label="Summary">
            <Input id="log-notes" placeholder="Confirmed EU-Central SCIM rollout milestone" />
          </FormField>
        </div>
        <DialogFooter>
          <Button variant="secondary" size="sm" onClick={() => setLogEmailOpen(false)}>
            Close
          </Button>
          <Button size="sm" onClick={() => setLogEmailOpen(false)}>
            Save Preview
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 09. Contact Management (Frame 1:1528)                                      */
/* -------------------------------------------------------------------------- */

export function ContactManagementScreen(): React.JSX.Element {
  const [dedupeOpen, setDedupeOpen] = React.useState(false);
  return (
    <div className="space-y-5">
      <PageHeader
        title="Contact Management"
        description="Manage stakeholder roles, influence levels, and verified engagement channels."
        breadcrumbs={[{ label: 'Contacts', href: '/contacts' }, { label: 'Stakeholder Directory' }]}
        actions={
          <>
            <Button type="button" variant="secondary" size="sm" onClick={() => setDedupeOpen(true)}>
              Deduplicate (12)
            </Button>
            <Button type="button" size="sm" onClick={() => setDedupeOpen(true)}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add contact</span>
            </Button>
          </>
        }
      />

      <Card className="overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Contact</TableHead>
              <TableHead>Role &amp; Influence</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Channel</TableHead>
              <TableHead className="text-right">Last Touch</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {CONTACT_DIRECTORY.map((c) => (
              <TableRow key={c.id}>
                <TableCell>
                  <Link
                    href="/customers/c-vanguard-claire"
                    className="block font-medium text-content-primary hover:text-brand-primary dark:hover:text-brand-accent"
                  >
                    {c.name}
                  </Link>
                  <span className="font-mono text-xs text-content-secondary">{c.email}</span>
                </TableCell>
                <TableCell>{c.role}</TableCell>
                <TableCell className="font-medium">{c.company}</TableCell>
                <TableCell>
                  <StatusBadge status={c.channel} />
                </TableCell>
                <TableCell className="text-right font-mono text-xs text-content-secondary">
                  {c.lastTouch}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={dedupeOpen} onOpenChange={setDedupeOpen}>
        <DialogHeader>
          <DialogTitle>Contact Deduplication Queue</DialogTitle>
          <DialogDescription>
            12 candidate contact matches detected by work email domain &amp; name similarity. Review full merge rules in AI Data Quality Center.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="secondary" size="sm" onClick={() => setDedupeOpen(false)}>
            Close
          </Button>
          <Link href="/ai/data-quality">
            <Button size="sm">Open Data Quality Center</Button>
          </Link>
        </DialogFooter>
      </Dialog>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 10. Company Management (Frame 1:1815)                                      */
/* -------------------------------------------------------------------------- */

export function CompanyManagementScreen(): React.JSX.Element {
  const [createOpen, setCreateOpen] = React.useState(false);
  return (
    <div className="space-y-5">
      <PageHeader
        title="Company Management"
        description="Track parent accounts, subsidiary hierarchies, license seat utilization, and ARR."
        breadcrumbs={[{ label: 'Companies', href: '/companies' }, { label: 'Account Hierarchy' }]}
        actions={
          <Button type="button" size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add company</span>
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Company</TableHead>
              <TableHead>Industry</TableHead>
              <TableHead>Active Seats</TableHead>
              <TableHead>Health</TableHead>
              <TableHead>Renewal</TableHead>
              <TableHead className="text-right">ARR</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {COMPANY_DIRECTORY.map((co) => (
              <TableRow key={co.id}>
                <TableCell>
                  <Link
                    href="/customers/c-vanguard-claire"
                    className="block font-medium text-content-primary hover:text-brand-primary dark:hover:text-brand-accent"
                  >
                    {co.name}
                  </Link>
                  <span className="text-xs text-content-secondary">{co.hierarchy}</span>
                </TableCell>
                <TableCell>{co.industry}</TableCell>
                <TableCell className="font-mono text-xs">{co.activeSeats}</TableCell>
                <TableCell>
                  <StatusBadge status={co.health} />
                </TableCell>
                <TableCell className="font-mono text-xs">{co.renewal}</TableCell>
                <TableCell className="text-right font-mono font-semibold">{co.arr}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogHeader>
          <DialogTitle>Add Enterprise Account (UI Preview)</DialogTitle>
          <DialogDescription>Preview creation modal for parent or subsidiary company records.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <FormField id="co-name" label="Company Name">
            <Input id="co-name" placeholder="Acme Robotics EMEA" />
          </FormField>
          <FormField id="co-arr" label="Target Contract ARR">
            <Input id="co-arr" placeholder="$120,000" />
          </FormField>
        </div>
        <DialogFooter>
          <Button variant="secondary" size="sm" onClick={() => setCreateOpen(false)}>
            Cancel
          </Button>
          <Button size="sm" onClick={() => setCreateOpen(false)}>
            Save Preview
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 11. Customer Relationship Graph (Frame 1:2082)                             */
/* -------------------------------------------------------------------------- */

export function CustomerRelationshipGraphScreen(): React.JSX.Element {
  const accountKeys = Object.keys(RELATIONSHIP_GRAPH_ACCOUNTS);
  const [selectedAccount, setSelectedAccount] = React.useState<string>(accountKeys[0] ?? '');
  const graph =
    RELATIONSHIP_GRAPH_ACCOUNTS[selectedAccount] ??
    Object.values(RELATIONSHIP_GRAPH_ACCOUNTS)[0]!;
  const [activeNodeId, setActiveNodeId] = React.useState<string>(graph.nodes[0]?.id ?? '');

  React.useEffect(() => {
    const first = graph.nodes[0];
    if (first) setActiveNodeId(first.id);
  }, [graph]);

  const activeNode = graph.nodes.find((n) => n.id === activeNodeId) ?? graph.nodes[0]!;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Customer Relationship Graph"
        description="Inspect stakeholder coverage, executive sponsors, and multi-threading blind spots."
        breadcrumbs={[
          { label: 'Customer Journey', href: '/journeys' },
          { label: 'Relationship Graph' },
        ]}
        actions={
          <SelectControl
            ariaLabel="Select account"
            value={selectedAccount}
            onChange={setSelectedAccount}
            options={accountKeys}
          />
        }
      />

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="min-w-0 lg:col-span-8">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 space-y-0 border-b border-line px-5 py-4">
            <CardTitle className="text-[15px] font-semibold">
              Stakeholder &amp; subsidiary topology
            </CardTitle>
            <div className="flex items-center gap-4 text-xs text-content-secondary">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#0F766E] dark:bg-[#2DD4BF]" />
                Strong tie
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                Gap / Single-threaded
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-4">
            <div className="overflow-x-auto rounded-lg border border-line bg-surface-canvas p-2">
              <svg viewBox="0 0 620 300" className="h-72 w-full min-w-[460px]" role="img" aria-label="Customer relationship topology graph">
                {graph.nodes
                  .filter((n) => n.id !== 'center')
                  .map((node) => {
                    const center = graph.nodes[0]!;
                    return (
                      <line
                        key={node.id}
                        x1={center.x}
                        y1={center.y}
                        x2={node.x}
                        y2={node.y}
                        stroke={node.type === 'gap' ? '#D97706' : '#0F766E'}
                        strokeWidth={2}
                        strokeDasharray={node.type === 'gap' ? '5 4' : undefined}
                      />
                    );
                  })}

                {graph.nodes.map((node) => {
                  const isHub = node.type === 'hub';
                  const isGap = node.type === 'gap';
                  const isSelected = node.id === activeNode.id;
                  return (
                    <g
                      key={node.id}
                      transform={`translate(${node.x - 90}, ${node.y - 26})`}
                      onClick={() => setActiveNodeId(node.id)}
                      className="cursor-pointer"
                    >
                      <rect
                        width="180"
                        height="52"
                        rx="8"
                        className={cn(
                          'transition-all',
                          isHub
                            ? 'fill-[#0F3D3E]'
                            : isGap
                              ? 'fill-amber-50 dark:fill-amber-950/60'
                              : 'fill-surface dark:fill-surface-elevated',
                        )}
                        stroke={
                          isSelected
                            ? '#14B8A6'
                            : isGap
                              ? '#D97706'
                              : isHub
                                ? '#0F766E'
                                : '#0EA5A4'
                        }
                        strokeWidth={isSelected ? 2.5 : 1.5}
                      />
                      <text
                        x="90"
                        y="22"
                        textAnchor="middle"
                        className={cn(
                          'text-[11px] font-semibold',
                          isHub ? 'fill-[#F0FDFA]' : 'fill-current text-content-primary',
                        )}
                      >
                        {node.label}
                      </text>
                      <text
                        x="90"
                        y="38"
                        textAnchor="middle"
                        className={cn(
                          'text-[9px]',
                          isHub
                            ? 'fill-[#A7C4C2]'
                            : isGap
                              ? 'fill-amber-700 dark:fill-amber-300'
                              : 'fill-current text-content-secondary',
                        )}
                      >
                        {node.subtitle}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </CardContent>
        </Card>

        <Card className="min-w-0 lg:col-span-4">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-line px-5 py-4">
            <CardTitle className="text-[15px] font-semibold">Relationship inspector</CardTitle>
            <AiBadge />
          </CardHeader>
          <CardContent className="space-y-4 p-5">
            <div className="rounded-md border border-amber-200 bg-amber-50/80 p-3.5 dark:border-amber-800/60 dark:bg-amber-950/40">
              <p className="text-xs font-semibold text-amber-900 dark:text-amber-200">
                {graph.alertTitle}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-amber-800 dark:text-amber-300">
                {graph.alertBody}
              </p>
            </div>

            <div className="rounded-md border border-line bg-surface-canvas p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-content-secondary">
                Selected Node
              </p>
              <p className="mt-1 text-sm font-semibold text-content-primary">{activeNode.label}</p>
              <p className="text-xs text-content-secondary">{activeNode.touchpoints}</p>
            </div>

            <div className="space-y-2 border-t border-line pt-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-content-secondary">
                Verified Touchpoints
              </p>
              {graph.metrics.map((m) => (
                <div key={m.label} className="flex items-center justify-between text-xs">
                  <span className="text-content-secondary">{m.label}</span>
                  <span className="font-mono font-semibold text-content-primary">{m.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 12. Customer Intelligence Dashboard (Frame 1:2363)                         */
/* -------------------------------------------------------------------------- */

export function CustomerIntelligenceScreen(): React.JSX.Element {
  return (
    <div className="space-y-5">
      <PageHeader
        title="Customer Intelligence Dashboard"
        description="Explainable account health drivers, sentiment telemetry, and cohort LTV signals."
        breadcrumbs={[
          { label: 'Customer Intelligence', href: '/intelligence' },
          { label: 'Health & Risk' },
        ]}
        actions={
          <Badge variant="neutral" className="font-mono text-[11px]">
            Telemetry 4m ago · Billing 1h ago
          </Badge>
        }
      />

      <KpiGrid items={INTELLIGENCE_KPIS} columns={4} />

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="min-w-0 lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-line px-5 py-4">
            <div>
              <CardTitle className="text-[15px] font-semibold">
                Explainable health score factors
              </CardTitle>
              <CardDescription className="text-xs">
                Weighted drivers across active enterprise accounts
              </CardDescription>
            </div>
            <Badge variant="neutral" className="font-mono">
              Model v3.4
            </Badge>
          </CardHeader>
          <CardContent className="p-5">
            <SvgBarChart bars={SCORE_FACTORS} />
          </CardContent>
        </Card>

        <Card className="min-w-0 lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-line px-5 py-4">
            <CardTitle className="text-[15px] font-semibold">Sentiment analysis</CardTitle>
            <AiBadge />
          </CardHeader>
          <CardContent className="space-y-4 p-5">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3 dark:border-emerald-800/60 dark:bg-emerald-950/40">
                <p className="font-mono text-xl font-bold text-emerald-700 dark:text-emerald-300">
                  64%
                </p>
                <p className="text-xs font-medium text-emerald-800 dark:text-emerald-200">Positive</p>
              </div>
              <div className="rounded-md border border-line bg-surface-canvas p-3">
                <p className="font-mono text-xl font-bold text-content-primary">27%</p>
                <p className="text-xs font-medium text-content-secondary">Neutral</p>
              </div>
              <div className="rounded-md border border-red-200 bg-red-50 p-3 dark:border-red-900/60 dark:bg-red-950/40">
                <p className="font-mono text-xl font-bold text-red-700 dark:text-red-300">9%</p>
                <p className="text-xs font-medium text-red-800 dark:text-red-200">Negative</p>
              </div>
            </div>
            <div className="flex h-3 overflow-hidden rounded-full bg-surface-canvas">
              <div className="bg-[#0F766E] dark:bg-[#2DD4BF]" style={{ width: '64%' }} />
              <div className="bg-slate-400 dark:bg-slate-600" style={{ width: '27%' }} />
              <div className="bg-red-500" style={{ width: '9%' }} />
            </div>
            <p className="text-xs leading-relaxed text-content-secondary">
              Derived from 3,420 support replies, email threads, and NPS verbatims in the last 30
              days. Negative sentiment clusters around webhook latency.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-line px-5 py-4">
          <CardTitle className="text-[15px] font-semibold">Account risk &amp; LTV breakdown</CardTitle>
          <span className="font-mono text-xs text-content-secondary">Confidence threshold: 90d telemetry</span>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Account</TableHead>
              <TableHead>Health</TableHead>
              <TableHead>Churn Risk</TableHead>
              <TableHead>Primary Driver</TableHead>
              <TableHead className="text-right">Est. LTV</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ACCOUNT_INTELLIGENCE_ROWS.map((r) => (
              <TableRow key={r.account}>
                <TableCell className="font-medium">{r.account}</TableCell>
                <TableCell>
                  <StatusBadge status={r.health} />
                </TableCell>
                <TableCell>
                  <StatusBadge status={r.risk} />
                </TableCell>
                <TableCell className="text-content-secondary">{r.driver}</TableCell>
                <TableCell className="text-right font-mono text-xs font-semibold">{r.ltv}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
