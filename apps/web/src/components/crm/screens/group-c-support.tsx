'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Calendar as CalendarIcon,
  Clock,
  Paperclip,
  Plus,
  Send,
} from 'lucide-react';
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
  AiBadge,
  KpiGrid,
  PaginationFooter,
  PreviewStateGate,
  SearchInput,
  SelectControl,
  StatusBadge,
  SvgAreaLineChart,
  TabBar,
  ViewStatePreviewBar,
  type PreviewViewState,
} from '@/components/crm/crm-primitives';
import {
  CALENDAR_SLOTS,
  COMMUNICATION_THREADS,
  FEEDBACK_KPIS,
  FEEDBACK_RESPONSES,
  SLA_BREACH_WATCHLIST,
  SLA_COMPLIANCE_CHART,
  SLA_POLICIES,
  SUPPORT_QUEUE_KPIS,
  SUPPORT_TICKETS,
} from '@/data/fixtures/support-comms';

/* -------------------------------------------------------------------------- */
/* 13 & 19. Support Ticket Queue (Frames 1:2727 & 1:3941)                     */
/* -------------------------------------------------------------------------- */

export function SupportTicketQueueScreen({
  frameVariant = 1,
}: {
  frameVariant?: 1 | 2;
}): React.JSX.Element {
  const [queueTab, setQueueTab] = React.useState(frameVariant === 2 ? 'overdue' : 'all');
  const [viewState, setViewState] = React.useState<PreviewViewState>('ready');
  const [query, setQuery] = React.useState('');
  const [priority, setPriority] = React.useState('Priority: All');
  const [status, setStatus] = React.useState('Status: Open');
  const [category, setCategory] = React.useState('Category: All');
  const [agent, setAgent] = React.useState('Agent: All');
  const [page, setPage] = React.useState(1);
  const [createOpen, setCreateOpen] = React.useState(false);

  const filtered = SUPPORT_TICKETS.filter((t) => {
    if (queueTab === 'mine' && !t.mine) return false;
    if (queueTab === 'unassigned' && t.agent !== 'Unassigned') return false;
    if (queueTab === 'overdue' && !t.slaDeadline.includes('Breached') && t.priority !== 'Urgent') {
      return false;
    }
    const q = query.trim().toLowerCase();
    if (
      q &&
      !t.id.toLowerCase().includes(q) &&
      !t.subject.toLowerCase().includes(q) &&
      !t.company.toLowerCase().includes(q) &&
      !t.agent.toLowerCase().includes(q)
    ) {
      return false;
    }
    if (priority !== 'Priority: All' && `Priority: ${t.priority}` !== priority) return false;
    if (category !== 'Category: All' && `Category: ${t.category}` !== category) return false;
    if (agent !== 'Agent: All' && `Agent: ${t.agent}` !== agent) return false;
    if (status !== 'Status: All' && status !== 'Status: Open' && `Status: ${t.status}` !== status) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-5">
      <PageHeader
        title="Support Ticket Queue"
        description={
          frameVariant === 2
            ? 'Alternate triage queue frame (Figma 1:3941) focused on priority escalation monitoring.'
            : 'Monitor active customer incidents, SLA deadlines, and agent assignments (Figma 1:2727).'
        }
        breadcrumbs={[{ label: 'Support Center', href: '/support' }, { label: 'Ticket Queue' }]}
        actions={
          <>
            <Link href={frameVariant === 1 ? '/support/queue-v2' : '/support'}>
              <Button variant="secondary" size="sm">
                {frameVariant === 1 ? 'Frame 2 View' : 'Frame 1 View'}
              </Button>
            </Link>
            <Link href="/support/sla">
              <Button variant="secondary" size="sm">
                SLA policies
              </Button>
            </Link>
            <Button size="sm" onClick={() => setCreateOpen(true)}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Create ticket</span>
            </Button>
          </>
        }
      />

      <KpiGrid items={SUPPORT_QUEUE_KPIS} columns={4} />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <TabBar
          active={queueTab}
          onChange={setQueueTab}
          ariaLabel="Queue views"
          tabs={[
            { id: 'all', label: 'All (128)' },
            { id: 'mine', label: 'Mine (24)' },
            { id: 'unassigned', label: 'Unassigned (14)' },
            { id: 'overdue', label: 'Overdue (7)' },
          ]}
        />
        <ViewStatePreviewBar state={viewState} onChange={setViewState} />
      </div>

      <PreviewStateGate
        state={viewState}
        screenName="Support Ticket Queue"
        onReset={() => setViewState('ready')}
      >
        <div className="space-y-4">
          <Card className="p-4">
            <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
              <SearchInput
                value={query}
                onChange={setQuery}
                placeholder="Filter by ticket ID, subject, customer, or agent..."
              />
              <div className="flex flex-wrap gap-2">
                <SelectControl
                  ariaLabel="Filter by priority"
                  value={priority}
                  onChange={setPriority}
                  options={['Priority: All', 'Priority: Urgent', 'Priority: High', 'Priority: Normal', 'Priority: Low']}
                />
                <SelectControl
                  ariaLabel="Filter by status"
                  value={status}
                  onChange={setStatus}
                  options={['Status: Open', 'Status: All', 'Status: Escalated', 'Status: In Progress', 'Status: Waiting']}
                />
                <SelectControl
                  ariaLabel="Filter by category"
                  value={category}
                  onChange={setCategory}
                  options={['Category: All', 'Category: API & Webhooks', 'Category: SSO & Security', 'Category: Billing & Seats', 'Category: Compliance', 'Category: Onboarding']}
                />
                <SelectControl
                  ariaLabel="Filter by agent"
                  value={agent}
                  onChange={setAgent}
                  options={['Agent: All', 'Agent: Marcus Chen', 'Agent: Priya Nair', 'Agent: Elena Rostova', 'Agent: Unassigned']}
                />
              </div>
            </div>
          </Card>

          <Card className="overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ticket</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Assigned Agent</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>SLA Deadline</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((ticket) => (
                  <TableRow key={ticket.id}>
                    <TableCell>
                      <Link
                        href={
                          frameVariant === 2
                            ? `/support/tickets/${ticket.id}/v2`
                            : `/support/tickets/${ticket.id}`
                        }
                        className="font-mono text-xs font-semibold text-brand-primary hover:underline dark:text-brand-accent"
                      >
                        {ticket.id}
                      </Link>
                      <p className="mt-0.5 max-w-[240px] text-xs font-medium text-content-primary">
                        {ticket.subject}
                      </p>
                    </TableCell>
                    <TableCell>
                      <p className="font-medium text-content-primary">{ticket.company}</p>
                      <p className="text-xs text-content-secondary">{ticket.contact}</p>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={ticket.priority} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={ticket.status} />
                    </TableCell>
                    <TableCell className="text-xs text-content-secondary">{ticket.category}</TableCell>
                    <TableCell className="text-xs font-medium">{ticket.agent}</TableCell>
                    <TableCell className="font-mono text-xs text-content-secondary">
                      {ticket.created}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={ticket.slaDeadline} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <PaginationFooter
              summary={`Showing 1–${filtered.length} of 128 open tickets`}
              page={page}
              totalPages={2}
              onPageChange={setPage}
            />
          </Card>
        </div>
      </PreviewStateGate>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogHeader>
          <DialogTitle>Create Support Ticket (UI Preview)</DialogTitle>
          <DialogDescription>Ticket creation layout preview; API submission will be wired later.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <FormField id="tkt-subject" label="Subject">
            <Input id="tkt-subject" placeholder="Describe customer issue" />
          </FormField>
          <FormField id="tkt-company" label="Customer Account">
            <Input id="tkt-company" placeholder="Northstar Logistics" />
          </FormField>
        </div>
        <DialogFooter>
          <Button variant="secondary" size="sm" onClick={() => setCreateOpen(false)}>
            Cancel
          </Button>
          <Button size="sm" onClick={() => setCreateOpen(false)}>
            Close Preview
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 14 & 20. Ticket Details (Frames 1:3199 & 1:4752)                           */
/* -------------------------------------------------------------------------- */

export function TicketDetailsScreen({
  ticketId,
  frameVariant = 1,
}: {
  ticketId: string;
  frameVariant?: 1 | 2;
}): React.JSX.Element {
  const ticket = SUPPORT_TICKETS.find((t) => t.id === ticketId) ?? SUPPORT_TICKETS[0]!;
  const [composerTab, setComposerTab] = React.useState(
    frameVariant === 2 ? 'internal' : 'public',
  );
  const [replyText, setReplyText] = React.useState('');

  const suggestedResponse =
    'Hi Henrik, we identified elevated TLS latency on our eu-west-2b webhook egress node and have rerouted your delivery queue to eu-west-2a. Delivery latency has stabilized below 180ms—please confirm if signature verification has recovered on your end.';

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-content-secondary">
            <Link href="/support" className="inline-flex items-center gap-1 hover:text-content-primary">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Support Center / Queue</span>
            </Link>
            <span>/</span>
            <span className="font-mono font-semibold text-content-primary">{ticket.id}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold text-content-primary">{ticket.subject}</h1>
            <StatusBadge status={ticket.priority} />
            <StatusBadge status={ticket.status} />
            <Badge variant="warning" className="font-mono">
              SLA: 00:42:18 left
            </Badge>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={
              frameVariant === 1
                ? `/support/tickets/${ticket.id}/v2`
                : `/support/tickets/${ticket.id}`
            }
          >
            <Button variant="secondary" size="sm">
              {frameVariant === 1 ? 'Frame 2 View' : 'Frame 1 View'}
            </Button>
          </Link>
          <Button variant="secondary" size="sm">
            Reopen
          </Button>
          <Button size="sm">Resolve ticket</Button>
        </div>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="min-w-0 space-y-5 lg:col-span-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-line px-5 py-4">
              <CardTitle className="text-[15px] font-semibold">AI Ticket Summary</CardTitle>
              <AiBadge />
            </CardHeader>
            <CardContent className="space-y-2 p-5">
              <p className="text-[13px] leading-relaxed text-content-primary">
                {ticket.company} is experiencing intermittent HMAC-SHA256 verification failures on
                EU-West webhook deliveries since 06:40 UTC. Gateway logs show 4.8s TLS handshake
                spikes on edge node <code className="font-mono">eu-west-2b</code>.
              </p>
              <p className="font-mono text-[11px] text-brand-primary dark:text-brand-accent">
                Source: 3 customer messages &amp; gateway-logs-dec03.txt
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-line px-5 py-4">
              <CardTitle className="text-[15px] font-semibold">Conversation timeline</CardTitle>
              <Badge variant="neutral">3 entries</Badge>
            </CardHeader>
            <CardContent className="space-y-4 p-5">
              <article className="rounded-lg border border-line bg-surface-canvas p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--matrix-brand-deep)] text-[10px] font-semibold text-[#F0FDFA]">
                      HL
                    </span>
                    <span className="text-xs font-semibold text-content-primary">
                      {ticket.contact}
                    </span>
                    <Badge variant="default">Customer Reply</Badge>
                  </div>
                  <span className="font-mono text-[11px] text-content-secondary">07:15 UTC</span>
                </div>
                <p className="mt-2 text-[13px] leading-relaxed text-content-primary">
                  Our EU-West order sync workers are rejecting 18% of incoming MATRIX webhooks due
                  to signature timestamp skew beyond 300s. Attached the HAR trace and gateway logs.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge variant="neutral" className="font-mono">
                    webhook-trace-eu-west.har
                  </Badge>
                  <Badge variant="neutral" className="font-mono">
                    gateway-logs-dec03.txt
                  </Badge>
                </div>
              </article>

              <article className="rounded-lg border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-800/60 dark:bg-amber-950/35">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-content-primary">Marcus Chen</span>
                    <Badge variant="warning">Internal Note · Not visible to customer</Badge>
                  </div>
                  <span className="font-mono text-[11px] text-content-secondary">07:28 UTC</span>
                </div>
                <p className="mt-2 text-[13px] leading-relaxed text-content-primary">
                  Confirmed <code className="font-mono">eu-west-2b</code> egress pool was saturated.
                  Routing {ticket.company} webhook queue to{' '}
                  <code className="font-mono">eu-west-2a</code> standby cluster while infra drains
                  the node.
                </p>
              </article>

              <div className="rounded-lg border border-brand-mint/40 bg-brand-soft p-4 dark:bg-surface-elevated">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-brand-deep dark:text-brand-accent">
                    Suggested response for human review
                  </span>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setComposerTab('public');
                      setReplyText(suggestedResponse);
                    }}
                  >
                    Insert into reply
                  </Button>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-content-secondary">
                  {suggestedResponse}
                </p>
              </div>

              <div className="space-y-3 border-t border-line pt-4">
                <TabBar
                  active={composerTab}
                  onChange={setComposerTab}
                  ariaLabel="Reply mode"
                  tabs={[
                    { id: 'public', label: 'Public reply' },
                    { id: 'internal', label: 'Internal note' },
                  ]}
                />
                <textarea
                  rows={3}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={
                    composerTab === 'public'
                      ? 'Write a customer-visible reply...'
                      : 'Add an internal engineering note...'
                  }
                  className="w-full rounded-md border border-line bg-surface p-3 text-sm text-content-primary outline-none focus:border-brand-accent focus:ring-2 focus:ring-brand-mint/20 dark:bg-surface-canvas"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Button type="button" variant="secondary" size="sm">
                    <Paperclip className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Attach file</span>
                  </Button>
                  <Button type="button" size="sm" onClick={() => setReplyText('')}>
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{composerTab === 'internal' ? 'Save internal note' : 'Send reply'}</span>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <aside className="min-w-0 space-y-5 lg:col-span-4">
          <Card>
            <CardHeader className="border-b border-line px-5 py-4">
              <CardTitle className="text-[15px] font-semibold">Ticket properties</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 p-5 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-content-secondary">Assigned agent</span>
                <span className="font-medium text-content-primary">{ticket.agent}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-content-secondary">Team</span>
                <span className="font-medium text-content-primary">Tier-2 Engineering</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-content-secondary">Priority</span>
                <span className="font-medium text-content-primary">{ticket.priority} (P1)</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-content-secondary">SLA Policy</span>
                <span className="font-mono font-medium text-content-primary">Enterprise P1 (4h)</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-line px-5 py-4">
              <CardTitle className="text-[15px] font-semibold">Customer summary</CardTitle>
              <StatusBadge status="Health 58" />
            </CardHeader>
            <CardContent className="space-y-1.5 p-5 text-xs">
              <p className="font-semibold text-content-primary">{ticket.company}</p>
              <p className="text-content-secondary">{ticket.contact} · VP Infrastructure</p>
              <p className="font-mono text-content-secondary">ARR: $96,400 · Renewal in 42 days</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b border-line px-5 py-4">
              <CardTitle className="text-[15px] font-semibold">Linked records</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 p-5 text-xs">
              <Link
                href="/contracts/CNT-2026-041"
                className="flex items-center justify-between rounded-md border border-line px-3 py-2 hover:border-brand-accent/60"
              >
                <span className="font-medium">Enterprise MSA 2026</span>
                <Badge variant="neutral">Contract</Badge>
              </Link>
              <Link
                href="/conversations"
                className="flex items-center justify-between rounded-md border border-line px-3 py-2 hover:border-brand-accent/60"
              >
                <span className="font-medium">Email thread · Dec 1</span>
                <Badge variant="neutral">Comms</Badge>
              </Link>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 15 & 21. SLA Management (Frames 1:3581 & 1:5463)                           */
/* -------------------------------------------------------------------------- */

export function SlaManagementScreen({
  frameVariant = 1,
}: {
  frameVariant?: 1 | 2;
}): React.JSX.Element {
  const [policyOpen, setPolicyOpen] = React.useState(false);

  return (
    <div className="space-y-5">
      <PageHeader
        title="SLA Management"
        description={
          frameVariant === 2
            ? 'Secondary SLA compliance & escalation policy configuration frame (Figma 1:5463).'
            : 'Track response adherence against target SLAs and configure escalation tiers (Figma 1:3581).'
        }
        breadcrumbs={[{ label: 'Support Center', href: '/support' }, { label: 'SLA Management' }]}
        actions={
          <>
            <Link href={frameVariant === 1 ? '/support/sla/v2' : '/support/sla'}>
              <Button variant="secondary" size="sm">
                {frameVariant === 1 ? 'Frame 2 View' : 'Frame 1 View'}
              </Button>
            </Link>
            <Button size="sm" onClick={() => setPolicyOpen(true)}>
              Create SLA policy
            </Button>
          </>
        }
      />

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <SvgAreaLineChart
            title="SLA compliance rate"
            subtitle="Weekly first-response & resolution adherence (98.4% avg)"
            labels={SLA_COMPLIANCE_CHART.labels}
            yTicks={SLA_COMPLIANCE_CHART.yTicks}
            primarySeries={SLA_COMPLIANCE_CHART.rates}
            secondarySeries={SLA_COMPLIANCE_CHART.target}
            primaryLabel="Compliance %"
            secondaryLabel="Target 98.0%"
            rightSlot={<Badge variant="success">Target 98.0%</Badge>}
          />
        </div>

        <Card className="min-w-0 lg:col-span-5">
          <CardHeader className="border-b border-line px-5 py-4">
            <CardTitle className="text-[15px] font-semibold">Breached &amp; upcoming deadlines</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 p-5">
            {SLA_BREACH_WATCHLIST.map((item) => (
              <Link
                key={item.id}
                href={`/support/tickets/${item.id}`}
                className="flex items-center justify-between gap-3 rounded-md border border-line bg-surface-canvas/70 px-3.5 py-2.5 text-xs transition-colors hover:border-brand-accent/60"
              >
                <div className="min-w-0">
                  <p className="font-mono font-semibold text-brand-primary dark:text-brand-accent">
                    {item.id}
                  </p>
                  <p className="truncate text-content-primary">{item.summary}</p>
                </div>
                <StatusBadge status={item.status} />
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-line px-5 py-4">
          <CardTitle className="text-[15px] font-semibold">Priority-based SLA policies</CardTitle>
          <Badge variant="neutral">4 active policies</Badge>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Policy &amp; Priority</TableHead>
              <TableHead>First Response</TableHead>
              <TableHead>Resolution Target</TableHead>
              <TableHead>Business Hours</TableHead>
              <TableHead>Escalation Rule</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {SLA_POLICIES.map((pol) => (
              <TableRow key={pol.priority}>
                <TableCell className="font-medium">{pol.priority}</TableCell>
                <TableCell className="font-mono text-xs">{pol.firstResponse}</TableCell>
                <TableCell className="font-mono text-xs">{pol.resolution}</TableCell>
                <TableCell className="text-xs text-content-secondary">{pol.hours}</TableCell>
                <TableCell className="text-xs">{pol.escalation}</TableCell>
                <TableCell className="text-right">
                  <Button variant="secondary" size="sm" onClick={() => setPolicyOpen(true)}>
                    Edit
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={policyOpen} onOpenChange={setPolicyOpen}>
        <DialogHeader>
          <DialogTitle>SLA Policy Configuration (UI Preview)</DialogTitle>
          <DialogDescription>Configure priority first-response targets and escalation rules.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <FormField id="sla-name" label="Policy Name">
            <Input id="sla-name" defaultValue="Enterprise Urgent (P1)" />
          </FormField>
          <FormField id="sla-resp" label="First Response Window">
            <Input id="sla-resp" defaultValue="15 min" />
          </FormField>
        </div>
        <DialogFooter>
          <Button variant="secondary" size="sm" onClick={() => setPolicyOpen(false)}>
            Close
          </Button>
          <Button size="sm" onClick={() => setPolicyOpen(false)}>
            Done
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 16. Communication Center (Frame 1:4413)                                    */
/* -------------------------------------------------------------------------- */

export function CommunicationCenterScreen(): React.JSX.Element {
  const [threadId, setThreadId] = React.useState<string>(COMMUNICATION_THREADS[0].id);
  const [filterTab, setFilterTab] = React.useState<'all' | 'unread'>('all');
  const [search, setSearch] = React.useState('');
  const [template, setTemplate] = React.useState('Template: Expansion Quote');

  const threads = COMMUNICATION_THREADS.filter((t) => {
    if (filterTab === 'unread' && !t.unread) return false;
    const q = search.trim().toLowerCase();
    return !q || t.contact.toLowerCase().includes(q) || t.subject.toLowerCase().includes(q);
  });

  const active = COMMUNICATION_THREADS.find((t) => t.id === threadId) ?? COMMUNICATION_THREADS[0];
  const [draft, setDraft] = React.useState<string>(active.draftReply);

  React.useEffect(() => {
    setDraft(active.draftReply);
  }, [active]);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Communication Center"
        description="Unified customer email threads, templates, and communication consent controls."
        breadcrumbs={[{ label: 'Conversations', href: '/conversations' }, { label: 'Unified Inbox' }]}
        actions={
          <div className="flex flex-wrap gap-1.5">
            <Badge variant="success">Email · Active</Badge>
            <Badge variant="neutral">WhatsApp · Future integration</Badge>
            <Badge variant="neutral">SMS · Future integration</Badge>
          </div>
        }
      />

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Pane: Thread List */}
        <Card className="min-w-0 p-4 lg:col-span-3">
          <div className="space-y-3">
            <SearchInput value={search} onChange={setSearch} placeholder="Search threads..." />
            <div className="flex gap-1.5">
              <Button
                type="button"
                size="sm"
                variant={filterTab === 'all' ? 'primary' : 'secondary'}
                onClick={() => setFilterTab('all')}
                className="flex-1 text-xs"
              >
                Email (12)
              </Button>
              <Button
                type="button"
                size="sm"
                variant={filterTab === 'unread' ? 'primary' : 'secondary'}
                onClick={() => setFilterTab('unread')}
                className="flex-1 text-xs"
              >
                Unread (3)
              </Button>
            </div>
            <div className="space-y-2">
              {threads.map((thr) => (
                <button
                  key={thr.id}
                  type="button"
                  onClick={() => setThreadId(thr.id)}
                  className={cn(
                    'w-full rounded-md border p-3 text-left transition-colors',
                    thr.id === active.id
                      ? 'border-brand-primary bg-brand-soft dark:border-brand-accent dark:bg-surface-elevated'
                      : 'border-line bg-surface hover:bg-surface-canvas',
                  )}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-content-primary">{thr.contact}</span>
                    <span className="font-mono text-[11px] text-content-secondary">{thr.time}</span>
                  </div>
                  <p className="text-[11px] font-medium text-brand-primary dark:text-brand-accent">
                    {thr.company} · {thr.channel}
                  </p>
                  <p className="mt-1 truncate text-xs text-content-secondary">{thr.subject}</p>
                </button>
              ))}
            </div>
          </div>
        </Card>

        {/* Center Pane: Thread & Composer */}
        <Card className="min-w-0 lg:col-span-6">
          <CardHeader className="flex flex-col gap-2 space-y-0 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <CardTitle className="truncate text-[15px] font-semibold">{active.subject}</CardTitle>
              <p className="font-mono text-xs text-content-secondary">
                {active.email} · Email channel
              </p>
            </div>
            <StatusBadge status={active.delivery} />
          </CardHeader>
          <CardContent className="space-y-4 p-5">
            <div className="rounded-lg border border-line bg-surface-canvas p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-content-primary">{active.contact}</span>
                <span className="font-mono text-content-secondary">Dec 3, 07:32 UTC</span>
              </div>
              <p className="mt-2 text-[13px] leading-relaxed text-content-primary">
                {active.message}
              </p>
            </div>

            <div className="space-y-3 rounded-lg border border-line p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-content-primary">Compose email reply</span>
                <SelectControl
                  ariaLabel="Insert email template"
                  value={template}
                  onChange={setTemplate}
                  options={['Template: Expansion Quote', 'Template: SLA Recovery Update', 'Template: Security Packet']}
                />
              </div>
              <textarea
                rows={4}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                className="w-full rounded-md border border-line bg-surface p-3 text-xs leading-relaxed text-content-primary outline-none focus:border-brand-accent focus:ring-2 focus:ring-brand-mint/20 dark:bg-surface-canvas"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Button type="button" variant="secondary" size="sm">
                    <Paperclip className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Attach</span>
                  </Button>
                  <Badge variant="neutral" className="font-mono">
                    {active.attachment}
                  </Badge>
                </div>
                <Button type="button" size="sm">
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Send email</span>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Right Pane: Customer Context & Consent */}
        <aside className="min-w-0 space-y-4 lg:col-span-3">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-content-primary">{active.company}</p>
              <Badge variant="success">{active.health}</Badge>
            </div>
            <p className="mt-1 text-xs text-content-secondary">{active.contact} · VP Operations</p>
            <p className="mt-1 font-mono text-xs text-content-secondary">
              ARR: {active.arr} · Owner: {active.owner}
            </p>
          </Card>

          <Card className="p-4">
            <p className="text-sm font-semibold text-content-primary">Consent &amp; preferences</p>
            <div className="mt-3 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span>Transactional Email</span>
                <Badge variant="success">Opted-in</Badge>
              </div>
              <div className="flex items-center justify-between text-content-secondary">
                <span>WhatsApp</span>
                <Badge variant="neutral">Future</Badge>
              </div>
              <div className="flex items-center justify-between text-content-secondary">
                <span>SMS Alerts</span>
                <Badge variant="neutral">Future</Badge>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <p className="text-sm font-semibold text-content-primary">Timeline references</p>
            <div className="mt-2 space-y-2 text-xs">
              <Link
                href="/support/tickets/TKT-4831"
                className="block text-brand-primary hover:underline dark:text-brand-accent"
              >
                TKT-4831 · Provision 25 EMEA seats
              </Link>
              <Link
                href="/appointments"
                className="block text-brand-primary hover:underline dark:text-brand-accent"
              >
                QBR Meeting · Dec 4, 10:00 PST
              </Link>
              <Link
                href="/customers/c-vanguard-claire"
                className="block font-medium text-content-primary hover:underline"
              >
                View full Customer 360
              </Link>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 17. Appointment Calendar (Frame 1:5134)                                    */
/* -------------------------------------------------------------------------- */

export function AppointmentCalendarScreen(): React.JSX.Element {
  const [calView, setCalView] = React.useState('Week');
  const [newOpen, setNewOpen] = React.useState(false);

  const days = ['Mon 30', 'Tue 1', 'Wed 2', 'Thu 3 (Today)', 'Fri 4'];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Appointment Calendar"
        description="Coordinate executive business reviews, cutover calls, and onboarding sessions."
        breadcrumbs={[{ label: 'Appointments', href: '/appointments' }, { label: 'Schedule' }]}
        actions={
          <>
            <Badge variant="neutral" className="font-mono">
              UTC-08:00 America/Los_Angeles
            </Badge>
            <Button size="sm" onClick={() => setNewOpen(true)}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>New appointment</span>
            </Button>
          </>
        }
      />

      <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Button type="button" variant="secondary" size="sm">
            Today
          </Button>
          <span className="text-sm font-semibold text-content-primary">Nov 30 – Dec 6, 2026</span>
        </div>
        <TabBar
          active={calView}
          onChange={setCalView}
          ariaLabel="Calendar view"
          tabs={[
            { id: 'Month', label: 'Month' },
            { id: 'Week', label: 'Week' },
            { id: 'Day', label: 'Day' },
          ]}
        />
      </Card>

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="min-w-0 p-4 lg:col-span-8">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
            {days
              .filter((d) => calView !== 'Day' || d.includes('Today'))
              .map((day) => {
                const slots = CALENDAR_SLOTS.filter((s) => s.day === day);
                return (
                  <div
                    key={day}
                    className="rounded-lg border border-line bg-surface-canvas/70 p-2.5"
                  >
                    <p
                      className={cn(
                        'mb-2 text-xs font-semibold',
                        day.includes('Today')
                          ? 'text-brand-primary dark:text-brand-accent'
                          : 'text-content-secondary',
                      )}
                    >
                      {day}
                    </p>
                    <div className="space-y-2">
                      {slots.map((slot) => (
                        <div
                          key={slot.id}
                          className="rounded-md border border-line bg-surface p-2.5 text-xs shadow-sm"
                        >
                          <p className="font-mono text-[11px] font-semibold text-brand-primary dark:text-brand-accent">
                            {slot.time}
                          </p>
                          <p className="mt-0.5 font-medium text-content-primary">{slot.title}</p>
                          <div className="mt-1.5">
                            <StatusBadge status={slot.status} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
          </div>
        </Card>

        <Card className="min-w-0 lg:col-span-4">
          <CardHeader className="border-b border-line px-5 py-4">
            <CardTitle className="text-[15px] font-semibold">Upcoming appointments</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 p-5">
            {CALENDAR_SLOTS.slice(3, 5).map((item) => (
              <div key={item.id} className="rounded-lg border border-line p-3.5 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-content-primary">{item.title}</p>
                  <StatusBadge status={item.status} />
                </div>
                <p className="mt-1 text-content-secondary">Owner: {item.owner}</p>
                <p className="mt-1 inline-flex items-center gap-1 font-mono text-content-secondary">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  Today · {item.time}
                </p>
                <p className="mt-1 truncate font-mono text-brand-primary dark:text-brand-accent">
                  {item.meetLink}
                </p>
                <div className="mt-3 flex gap-2">
                  <Button variant="secondary" size="sm" onClick={() => setNewOpen(true)}>
                    Reschedule
                  </Button>
                  <Button variant="ghost" size="sm" className="text-red-600 dark:text-red-400">
                    Cancel
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Dialog open={newOpen} onOpenChange={setNewOpen}>
        <DialogHeader>
          <DialogTitle>Schedule Appointment (UI Preview)</DialogTitle>
          <DialogDescription>Book or reschedule a customer call in workspace timezone.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <FormField id="apt-title" label="Session Title">
            <Input id="apt-title" placeholder="Vanguard QBR Review" />
          </FormField>
          <FormField id="apt-time" label="Date & Time">
            <Input id="apt-time" defaultValue="Dec 4, 2026 · 10:00 PST" />
          </FormField>
        </div>
        <DialogFooter>
          <Button variant="secondary" size="sm" onClick={() => setNewOpen(false)}>
            Close
          </Button>
          <Button size="sm" onClick={() => setNewOpen(false)}>
            Confirm Preview
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 18. Customer Feedback (Frame 1:5822)                                       */
/* -------------------------------------------------------------------------- */

export function CustomerFeedbackScreen(): React.JSX.Element {
  const [dateFilter, setDateFilter] = React.useState('Last 90 days');
  const [teamFilter, setTeamFilter] = React.useState('Team: All');
  const [segmentFilter, setSegmentFilter] = React.useState('Segment: All');
  const [ticketModalOpen, setTicketModalOpen] = React.useState(false);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Customer Feedback"
        description="Track CSAT & NPS survey performance and escalate detractor verbatims to support tickets."
        breadcrumbs={[{ label: 'Feedback', href: '/feedback' }, { label: 'CSAT & NPS' }]}
        actions={
          <div className="flex flex-wrap gap-2">
            <SelectControl
              ariaLabel="Filter by date range"
              value={dateFilter}
              onChange={setDateFilter}
              options={['Last 90 days', 'Q1–Q4 2026', 'Last 30 days']}
            />
            <SelectControl
              ariaLabel="Filter by team"
              value={teamFilter}
              onChange={setTeamFilter}
              options={['Team: All', 'Team: Support', 'Team: Onboarding']}
            />
            <SelectControl
              ariaLabel="Filter by segment"
              value={segmentFilter}
              onChange={setSegmentFilter}
              options={['Segment: All', 'Segment: Enterprise', 'Segment: Mid-Market']}
            />
          </div>
        }
      />

      <KpiGrid items={FEEDBACK_KPIS} columns={3} />

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <SvgAreaLineChart
            title="CSAT & NPS trend (Q1–Q4)"
            subtitle="CSAT satisfaction trend climbing from 4.58 to 4.82"
            labels={['Q1', 'Q2', 'Q3', 'Q4']}
            yTicks={['5.0', '4.8', '4.6', '4.4']}
            primarySeries={[4.58, 4.66, 4.74, 4.82]}
            primaryLabel="CSAT Score"
          />
        </div>
        <Card className="min-w-0 lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-line px-5 py-4">
            <CardTitle className="text-[15px] font-semibold">Active Surveys</CardTitle>
            <Button size="sm" variant="secondary">
              <CalendarIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Manage</span>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3 p-5 text-xs">
            {[
              { name: 'Post-Ticket CSAT Survey', rate: '44% response · Active' },
              { name: 'Enterprise Q4 Executive NPS', rate: '38% response · Active' },
              { name: 'Day-30 Onboarding Pulse', rate: '52% response · Active' },
            ].map((s) => (
              <div
                key={s.name}
                className="flex items-center justify-between rounded-md border border-line px-3.5 py-2.5"
              >
                <span className="font-medium text-content-primary">{s.name}</span>
                <Badge variant="success">{s.rate}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardHeader className="border-b border-line px-5 py-4">
          <CardTitle className="text-[15px] font-semibold">
            Feedback Responses &amp; Follow-up Actions
          </CardTitle>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Account &amp; Contact</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead>Sentiment</TableHead>
              <TableHead>Verbatim</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {FEEDBACK_RESPONSES.map((row) => (
              <TableRow key={row.id}>
                <TableCell>
                  <Link
                    href={row.profileHref}
                    className="font-medium text-brand-primary hover:underline dark:text-brand-accent"
                  >
                    {row.account}
                  </Link>
                  <p className="text-xs text-content-secondary">{row.contact}</p>
                </TableCell>
                <TableCell className="font-mono text-xs">{row.rating}</TableCell>
                <TableCell>
                  <StatusBadge status={row.sentiment} />
                </TableCell>
                <TableCell className="max-w-md text-xs text-content-secondary">
                  {row.comment}
                </TableCell>
                <TableCell className="text-right">
                  {row.sentiment === 'Negative' ? (
                    <Button size="sm" variant="secondary" onClick={() => setTicketModalOpen(true)}>
                      Convert to ticket
                    </Button>
                  ) : (
                    <Link
                      href={row.profileHref}
                      className="text-xs font-medium text-brand-primary hover:underline dark:text-brand-accent"
                    >
                      View profile
                    </Link>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={ticketModalOpen} onOpenChange={setTicketModalOpen}>
        <DialogHeader>
          <DialogTitle>Convert Feedback to Support Ticket</DialogTitle>
          <DialogDescription>
            Create a follow-up ticket for Sofia Morales (Solstice Retail) directly from this detractor response.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="secondary" size="sm" onClick={() => setTicketModalOpen(false)}>
            Cancel
          </Button>
          <Button size="sm" onClick={() => setTicketModalOpen(false)}>
            Confirm Preview
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
