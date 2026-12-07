'use client';

import * as React from 'react';
import Link from 'next/link';
import { MessageSquare, Plus, Send, ThumbsUp } from 'lucide-react';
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
  SvgBarChart,
  TabBar,
  TimelineFeed,
  ViewStatePreviewBar,
  type PreviewViewState,
} from '@/components/crm/crm-primitives';
import { PortalShell } from '@/components/portal/portal-shell';

/* -------------------------------------------------------------------------- */
/* 39. Customer Portal Dashboard (Frame 1:12795)                              */
/* -------------------------------------------------------------------------- */

export function CustomerPortalDashboardScreen(): React.JSX.Element {
  const [viewState, setViewState] = React.useState<PreviewViewState>('ready');
  const [search, setSearch] = React.useState('');

  return (
    <PortalShell searchQuery={search} onSearchChange={setSearch}>
      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-3 rounded-lg border border-line bg-surface p-5 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-xl font-semibold text-content-primary">
              Welcome back, Claire Vance · Acme Technologies
            </h1>
            <p className="mt-0.5 text-xs text-content-secondary">
              Track your open support tickets, onboarding milestones, shared documents, and scheduled syncs.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ViewStatePreviewBar state={viewState} onChange={setViewState} />
            <Link href="/portal/tickets/TCK-4821">
              <Button size="sm">Open active ticket</Button>
            </Link>
          </div>
        </div>

        <PreviewStateGate state={viewState} screenName="Customer Portal" onReset={() => setViewState('ready')}>
          <div className="space-y-5">
            <KpiGrid
              columns={5}
              items={[
                { label: 'OPEN SUPPORT TICKETS', value: '2', valueTone: 'brand' },
                { label: 'ACTIVE ONBOARDING TASKS', value: '3' },
                { label: 'UPCOMING APPOINTMENTS', value: '2' },
                { label: 'SHARED DOCUMENTS', value: '4' },
                { label: 'RECENT ACTIVITY', value: '5 updates' },
              ]}
            />

            <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="min-w-0 space-y-5 lg:col-span-8">
                <Card className="overflow-hidden">
                  <CardHeader className="border-b border-line px-5 py-4">
                    <CardTitle className="text-[15px] font-semibold">My Support Tickets</CardTitle>
                  </CardHeader>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Ticket ID</TableHead>
                        <TableHead>Subject</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Priority</TableHead>
                        <TableHead className="text-right">Updated</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow>
                        <TableCell>
                          <Link href="/portal/tickets/TCK-4821" className="font-mono text-xs font-semibold text-brand-primary hover:underline dark:text-brand-accent">
                            TCK-4821
                          </Link>
                        </TableCell>
                        <TableCell>
                          <Link href="/portal/tickets/TCK-4821" className="text-xs font-medium hover:underline">
                            EU-Central SCIM group sync verification
                          </Link>
                        </TableCell>
                        <TableCell><StatusBadge status="In Progress" /></TableCell>
                        <TableCell><StatusBadge status="High" /></TableCell>
                        <TableCell className="text-right font-mono text-xs text-content-secondary">18m ago</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>
                          <Link href="/portal/tickets/TCK-4790" className="font-mono text-xs font-semibold text-brand-primary hover:underline dark:text-brand-accent">
                            TCK-4790
                          </Link>
                        </TableCell>
                        <TableCell className="text-xs font-medium">Add 250 additional sandbox seats</TableCell>
                        <TableCell><StatusBadge status="Open" /></TableCell>
                        <TableCell><StatusBadge status="Normal" /></TableCell>
                        <TableCell className="text-right font-mono text-xs text-content-secondary">2d ago</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </Card>

                <Card className="space-y-2 p-5 text-xs">
                  <p className="text-[15px] font-semibold text-content-primary">My Onboarding Tasks</p>
                  <p className="text-content-secondary">3 remaining tasks prior to Dec 08 EU-Central cutover window (72% completed).</p>
                </Card>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Card className="space-y-3 p-5 text-xs">
                    <p className="text-[15px] font-semibold text-content-primary">Shared Documents</p>
                    <div className="flex items-center justify-between">
                      <span className="font-mono">Acme_MSA_2027.pdf</span>
                      <Button size="sm" variant="secondary">Download</Button>
                    </div>
                  </Card>
                  <Card className="space-y-3 p-5 text-xs">
                    <p className="text-[15px] font-semibold text-content-primary">Published Forms</p>
                    <div className="flex items-center justify-between">
                      <span>Q1 Expansion Intake</span>
                      <Link href="/forms/preview"><Button size="sm" variant="secondary">Open</Button></Link>
                    </div>
                  </Card>
                </div>
              </div>

              <div className="min-w-0 space-y-5 lg:col-span-4">
                <Card className="space-y-2.5 p-5 text-xs">
                  <p className="text-[15px] font-semibold text-content-primary">Upcoming Appointments</p>
                  <p className="font-medium text-content-primary">Dec 08 · 10:00 UTC · Data Cutover Sync</p>
                  <p className="text-content-secondary">With Elena Rostova &amp; Priya Nair</p>
                </Card>
                <Card className="space-y-2.5 p-5 text-xs">
                  <p className="text-[15px] font-semibold text-content-primary">Helpful Resources</p>
                  <Link href="/knowledge-base" className="block text-brand-primary hover:underline">Configure Okta SAML 2.0 SSO</Link>
                  <Link href="/community" className="block text-brand-primary hover:underline">Join MATRIX Customer Community</Link>
                </Card>
              </div>
            </div>
          </div>
        </PreviewStateGate>
      </div>
    </PortalShell>
  );
}

/* -------------------------------------------------------------------------- */
/* 40. Customer Portal Ticket Details (Frame 1:13059)                         */
/* -------------------------------------------------------------------------- */

export function CustomerPortalTicketScreen({ ticketId }: { ticketId: string }): React.JSX.Element {
  const [reply, setReply] = React.useState('');
  return (
    <PortalShell>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link href="/portal" className="text-xs font-medium text-brand-primary hover:underline">
              ← Back to Customer Portal
            </Link>
            <h1 className="mt-1 text-xl font-semibold text-content-primary">
              {ticketId} · EU-Central SCIM group sync verification
            </h1>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm">Attach trace</Button>
            <Button size="sm">Mark resolved</Button>
          </div>
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
          <Card className="min-w-0 space-y-4 p-5 lg:col-span-8">
            <h2 className="text-[15px] font-semibold text-content-primary">Customer-Visible Conversation</h2>
            <article className="rounded-lg border border-line bg-surface-canvas p-4 text-xs leading-relaxed">
              <p className="font-semibold text-content-primary">Claire Vance · 07:12 UTC</p>
              <p className="mt-1">
                We enabled Okta SCIM provisioning for our EU-Central tenant. Two security groups synced, but the Operations Managers group is still pending verification.
              </p>
            </article>
            <article className="rounded-lg border border-brand-mint/40 bg-brand-soft p-4 text-xs leading-relaxed dark:bg-surface-elevated">
              <p className="font-semibold text-brand-deep dark:text-brand-accent">Priya Nair (Support Team) · 07:45 UTC</p>
              <p className="mt-1">
                Hi Claire, we verified your EU-Central SCIM endpoint is healthy. Please re-push the Operations Managers group attribute mapping in Okta and let us know if the 14 members appear.
              </p>
            </article>
            <form onSubmit={(e) => { e.preventDefault(); setReply(''); }} className="space-y-3 border-t border-line pt-4">
              <label htmlFor="portal-reply" className="block text-xs font-semibold text-content-primary">
                Add Reply
              </label>
              <textarea
                id="portal-reply"
                rows={3}
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder="Write a message to your support team..."
                className="w-full rounded-md border border-line bg-surface p-3 text-xs text-content-primary outline-none focus:border-brand-accent dark:bg-surface-canvas"
              />
              <Button type="submit" size="sm">
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Send reply</span>
              </Button>
            </form>
          </Card>

          <div className="min-w-0 space-y-5 lg:col-span-4">
            <Card className="space-y-2.5 p-5 text-xs">
              <p className="text-[15px] font-semibold text-content-primary">Ticket Information</p>
              <div className="flex justify-between"><span className="text-content-secondary">Ticket ID</span><span className="font-mono font-semibold">{ticketId}</span></div>
              <div className="flex justify-between"><span className="text-content-secondary">Status</span><StatusBadge status="In Progress" /></div>
              <div className="flex justify-between"><span className="text-content-secondary">Assigned Engineer</span><span>Priya Nair</span></div>
            </Card>
            <Card className="space-y-2.5 p-5 text-xs">
              <p className="text-[15px] font-semibold text-content-primary">Related Knowledge Articles</p>
              <Link href="/knowledge-base" className="block text-brand-primary hover:underline">Configure Okta SAML 2.0 SSO</Link>
              <Link href="/knowledge-base" className="block text-brand-primary hover:underline">EU-Central Data Residency Migration Guide</Link>
            </Card>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}

/* -------------------------------------------------------------------------- */
/* 41. Customer Journey Dashboard (Frame 1:13193)                             */
/* -------------------------------------------------------------------------- */

const JOURNEY_STAGES = [
  { stage: '1. New Customer', count: 142, sub: '100% · 2d avg' },
  { stage: '2. Welcome', count: 138, sub: '97% · 3d avg' },
  { stage: '3. Onboarding', count: 129, sub: '93% · 14d avg' },
  { stage: '4. Adoption', count: 116, sub: '10% drop · 21d' },
  { stage: '5. Engagement', count: 108, sub: '93% · 30d avg' },
  { stage: '6. Feedback', count: 99, sub: '92% · 7d avg' },
  { stage: '7. Retention', count: 94, sub: '95% renewed' },
] as const;

export function JourneyDashboardScreen(): React.JSX.Element {
  const [viewState, setViewState] = React.useState<PreviewViewState>('ready');

  return (
    <div className="space-y-5">
      <PageHeader
        title="Customer Journey Dashboard"
        description="Monitor 7-stage customer lifecycle conversion, drop-offs, and automated journeys."
        breadcrumbs={[{ label: 'Customer Journey', href: '/journeys' }, { label: 'Dashboard' }]}
        actions={
          <>
            <ViewStatePreviewBar state={viewState} onChange={setViewState} />
            <Link href="/journeys/builder">
              <Button size="sm">Open Journey Builder</Button>
            </Link>
          </>
        }
      />

      <PreviewStateGate state={viewState} screenName="Customer Journey" onReset={() => setViewState('ready')}>
        <div className="space-y-5">
          <KpiGrid
            columns={5}
            items={[
              { label: 'TOTAL ACTIVE JOURNEYS', value: '6' },
              { label: 'CUSTOMERS IN JOURNEY', value: '284', valueTone: 'brand' },
              { label: 'COMPLETED JOURNEYS', value: '196', valueTone: 'success' },
              { label: 'CUSTOMERS AT RISK', value: '18', valueTone: 'danger' },
              { label: 'AVG JOURNEY COMPLETION', value: '78.4%', valueTone: 'success' },
            ]}
          />

          <Card className="p-5">
            <h2 className="text-[15px] font-semibold text-content-primary">
              Stage Conversion &amp; Drop-off Analytics
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
              {JOURNEY_STAGES.map((st) => (
                <div key={st.stage} className="rounded-lg border border-line bg-surface-canvas/70 p-3">
                  <p className="truncate text-[11px] font-semibold text-content-secondary">{st.stage}</p>
                  <p className="mt-1 font-mono text-xl font-bold text-content-primary">{st.count}</p>
                  <p className="mt-0.5 font-mono text-[11px] text-brand-primary dark:text-brand-accent">{st.sub}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="overflow-hidden">
            <CardHeader className="border-b border-line px-5 py-4">
              <CardTitle className="text-[15px] font-semibold">Journey Definitions</CardTitle>
            </CardHeader>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Journey Definition</TableHead>
                  <TableHead>Stages</TableHead>
                  <TableHead>Enrolled</TableHead>
                  <TableHead>Completion</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell>
                    <Link href="/journeys/JRN-01" className="font-medium text-brand-primary hover:underline dark:text-brand-accent">
                      Enterprise Customer Lifecycle
                    </Link>
                    <p className="text-xs text-content-secondary">7-stage onboarding to renewal journey</p>
                  </TableCell>
                  <TableCell className="font-mono text-xs">7</TableCell>
                  <TableCell className="font-mono text-xs">142</TableCell>
                  <TableCell className="font-mono text-xs">78.4%</TableCell>
                  <TableCell><StatusBadge status="Active" /></TableCell>
                  <TableCell className="text-right">
                    <Link href="/journeys/JRN-01"><Button size="sm" variant="secondary">Inspect</Button></Link>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <Link href="/journeys/JRN-01/v2" className="font-medium text-brand-primary hover:underline dark:text-brand-accent">
                      Mid-Market Expansion Track
                    </Link>
                    <p className="text-xs text-content-secondary">Adoption &amp; seat expansion nurture</p>
                  </TableCell>
                  <TableCell className="font-mono text-xs">5</TableCell>
                  <TableCell className="font-mono text-xs">94</TableCell>
                  <TableCell className="font-mono text-xs">81.2%</TableCell>
                  <TableCell><StatusBadge status="Active" /></TableCell>
                  <TableCell className="text-right">
                    <Link href="/journeys/builder"><Button size="sm" variant="secondary">Edit</Button></Link>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </Card>
        </div>
      </PreviewStateGate>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 42. Journey Builder (Frame 1:13591)                                        */
/* -------------------------------------------------------------------------- */

export function JourneyBuilderScreen(): React.JSX.Element {
  const [status, setStatus] = React.useState('Active');
  const [selectedIdx, setSelectedIdx] = React.useState(0);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Journey Builder"
        description="Orchestrate automated customer milestones across the 7-stage enterprise lifecycle."
        breadcrumbs={[{ label: 'Customer Journey', href: '/journeys' }, { label: 'Builder' }]}
        actions={
          <>
            <SelectControl ariaLabel="Journey status" value={status} onChange={setStatus} options={['Active', 'Draft', 'Paused']} />
            <Button size="sm">Save flow preview</Button>
          </>
        }
      />

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="min-w-0 lg:col-span-7">
          <CardHeader className="border-b border-line px-5 py-4">
            <CardTitle className="text-[15px] font-semibold">Structured Visual Journey Flow (7 Stages)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 p-5">
            {JOURNEY_STAGES.map((st, idx) => (
              <button
                key={st.stage}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={cn(
                  'flex w-full items-center justify-between rounded-lg border px-4 py-3 text-left text-xs transition-colors',
                  selectedIdx === idx
                    ? 'border-brand-primary bg-brand-soft text-brand-deep dark:border-brand-accent dark:bg-surface-elevated dark:text-brand-accent'
                    : 'border-line bg-surface-canvas/70 hover:bg-surface',
                )}
              >
                <span className="font-semibold">{st.stage}</span>
                <span className="font-mono text-content-secondary">{st.sub}</span>
              </button>
            ))}
          </CardContent>
        </Card>

        <Card className="min-w-0 self-start lg:col-span-5">
          <CardHeader className="border-b border-line px-5 py-4">
            <CardTitle className="text-[15px] font-semibold">
              Stage Configuration · {JOURNEY_STAGES[selectedIdx]?.stage ?? ''}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 p-5 text-xs">
            <FormField id="j-trigger" label="Entry Trigger">
              <Input id="j-trigger" defaultValue="Contract status transitions to Active" />
            </FormField>
            <FormField id="j-sla" label="Target SLA Duration">
              <Input id="j-sla" defaultValue={JOURNEY_STAGES[selectedIdx]?.sub ?? ''} />
            </FormField>
            <FormField id="j-owner" label="Automated Action">
              <Input id="j-owner" defaultValue="Assign CSM Owner & Send Welcome Portal Link" />
            </FormField>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 43 & 46. Customer Journey Details (Frames 1:13935 & 27:2)                  */
/* -------------------------------------------------------------------------- */

export function JourneyDetailsScreen({
  journeyId,
  frameVariant = 1,
}: {
  journeyId: string;
  frameVariant?: 1 | 2;
}): React.JSX.Element {
  return (
    <div className="space-y-5">
      <PageHeader
        title={`Enterprise Customer Lifecycle · ${journeyId}`}
        description={
          frameVariant === 2
            ? 'Alternate lifecycle timeline & insight inspection view (Figma 27:2).'
            : 'Track active customer stage progression and completion forecast (Figma 1:13935).'
        }
        breadcrumbs={[{ label: 'Customer Journey', href: '/journeys' }, { label: journeyId }]}
        actions={
          <Link href={frameVariant === 1 ? `/journeys/${journeyId}/v2` : `/journeys/${journeyId}`}>
            <Button variant="secondary" size="sm">
              {frameVariant === 1 ? 'Frame 2 View' : 'Frame 1 View'}
            </Button>
          </Link>
        }
      />

      <Card className="grid grid-cols-2 gap-4 p-4 sm:grid-cols-5">
        <div><p className="text-[11px] text-content-secondary">Customer</p><p className="text-xs font-semibold">Claire Vance · Acme</p></div>
        <div><p className="text-[11px] text-content-secondary">Journey Owner</p><p className="text-xs font-semibold">Elena Rostova</p></div>
        <div><p className="text-[11px] text-content-secondary">Start Date</p><p className="font-mono text-xs">Nov 18, 2026</p></div>
        <div><p className="text-[11px] text-content-secondary">Expected Completion</p><p className="font-mono text-xs">Feb 02, 2027</p></div>
        <div><p className="text-[11px] text-content-secondary">Overall Progress</p><p className="font-mono text-xs font-bold text-brand-primary dark:text-brand-accent">42% (3/7 stages)</p></div>
      </Card>

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="min-w-0 lg:col-span-8">
          <CardHeader className="border-b border-line px-5 py-4">
            <CardTitle className="text-[15px] font-semibold">Journey Stage Timeline</CardTitle>
          </CardHeader>
          <CardContent className="p-5">
            <TimelineFeed
              entries={[
                { id: 'js-1', title: '1. New Customer · Completed', timestamp: 'Nov 18, 2026', detail: 'MSA signed & tenant ORG-ACME-01 provisioned.' },
                { id: 'js-2', title: '2. Welcome · Completed', timestamp: 'Nov 20, 2026', detail: 'Customer Portal activated for 14 ops leads.' },
                { id: 'js-3', title: '3. Onboarding · In Progress', timestamp: 'Dec 03, 2026', detail: 'Okta SCIM attribute mapping pending final 14-member group push.' },
              ]}
            />
          </CardContent>
        </Card>

        <Card className="min-w-0 self-start lg:col-span-4">
          <CardHeader className="border-b border-line px-5 py-4">
            <CardTitle className="text-[15px] font-semibold">Journey Insights</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 p-5 text-xs">
            <SvgBarChart
              bars={[
                { label: 'Completed Stages', value: 3, displayValue: '3 / 7' },
                { label: 'Time Remaining to Target', value: 60, displayValue: '60 days' },
              ]}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 44 & 47. Community Forum (Frames 1:14241 & 27:308)                         */
/* -------------------------------------------------------------------------- */

const FORUM_POSTS = [
  {
    id: 'PST-301',
    space: 'Releases & Changelog',
    title: "MATRIX CRM Winter '26 Release: EU-Central Data Residency & Journey Analytics",
    body: "We've rolled out regional tenant isolation for EU-Central along with 7-stage lifecycle conversion tracking and updated Customer Portal controls.",
    author: 'Elena Rostova · Product Team',
    replies: 18,
    votes: 64,
    time: '2h ago',
  },
  {
    id: 'PST-302',
    space: 'SSO & Identity',
    title: 'Best practices for Okta SCIM group sync across EU-Central multi-tenant orgs',
    body: "We're rolling out SCIM 2.0 provisioning for 250+ enterprise seats at Acme Technologies. Looking for guidance on mapping Operations Managers security groups cleanly.",
    author: 'Claire Vance · Acme Technologies',
    replies: 9,
    votes: 41,
    time: '5h ago',
  },
  {
    id: 'PST-303',
    space: 'Playbooks',
    title: 'How we cut enterprise onboarding from 21 days to 12 days using self-serve checklists',
    body: 'Sharing our playbook for pairing the Customer Portal onboarding milestones with automated data-cutover appointments.',
    author: 'Priya Nair · Customer Success',
    replies: 12,
    votes: 53,
    time: '1d ago',
  },
  {
    id: 'PST-304',
    space: 'API & Analytics',
    title: 'Exporting Customer Journey stage conversion cohorts to BigQuery via scheduled webhook',
    body: 'Would love native scheduled JSON/Parquet exports for Customer Journey stage transitions so our BI team can join them with product telemetry.',
    author: 'Henrik Lindqvist · Northstar Logistics',
    replies: 7,
    votes: 38,
    time: '2d ago',
  },
] as const;

export function CommunityForumScreen({
  frameVariant = 1,
}: {
  frameVariant?: 1 | 2;
}): React.JSX.Element {
  const [spaceTab, setSpaceTab] = React.useState('All');
  const [viewState, setViewState] = React.useState<PreviewViewState>('ready');
  const [newPostOpen, setNewPostOpen] = React.useState(false);

  const posts = FORUM_POSTS.filter((p) => spaceTab === 'All' || p.space === spaceTab);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Community Forum"
        description={
          frameVariant === 2
            ? 'Community discussions alternate layout frame (Figma 27:308).'
            : 'Exchange architecture best practices, release updates, and customer playbooks (Figma 1:14241).'
        }
        breadcrumbs={[{ label: 'Community', href: '/community' }, { label: 'Discussions' }]}
        actions={
          <>
            <ViewStatePreviewBar state={viewState} onChange={setViewState} />
            <Link href={frameVariant === 1 ? '/community/v2' : '/community'}>
              <Button variant="secondary" size="sm">
                {frameVariant === 1 ? 'Frame 2 View' : 'Frame 1 View'}
              </Button>
            </Link>
            <Button size="sm" onClick={() => setNewPostOpen(true)}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>New discussion</span>
            </Button>
          </>
        }
      />

      <PreviewStateGate state={viewState} screenName="Community Forum" onReset={() => setViewState('ready')}>
        <div className="space-y-5">
          <KpiGrid
            columns={4}
            items={[
              { label: 'TOTAL MEMBERS', value: '4,820' },
              { label: 'ACTIVE DISCUSSIONS', value: '318', valueTone: 'brand' },
              { label: 'NEW POSTS (7D)', value: '42', valueTone: 'success' },
              { label: 'UNANSWERED QUESTIONS', value: '14', valueTone: 'warning' as never },
            ]}
          />

          <TabBar
            active={spaceTab}
            onChange={setSpaceTab}
            ariaLabel="Community spaces"
            tabs={[
              { id: 'All', label: 'All Spaces' },
              { id: 'Releases & Changelog', label: 'Releases & Changelog' },
              { id: 'SSO & Identity', label: 'SSO & Identity' },
              { id: 'Playbooks', label: 'Playbooks' },
              { id: 'API & Analytics', label: 'API & Analytics' },
            ]}
          />

          <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="min-w-0 space-y-3 lg:col-span-8">
              {posts.map((post) => (
                <Card key={post.id} className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-content-secondary">
                    <Badge variant="default">{post.space}</Badge>
                    <span className="font-mono">{post.time}</span>
                  </div>
                  <Link
                    href={
                      frameVariant === 2
                        ? `/community/posts/${post.id}/v2`
                        : `/community/posts/${post.id}`
                    }
                    className="mt-2 block text-[15px] font-semibold text-content-primary hover:text-brand-primary dark:hover:text-brand-accent"
                  >
                    {post.title}
                  </Link>
                  <p className="mt-1.5 text-xs leading-relaxed text-content-secondary">{post.body}</p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs">
                    <span className="text-content-secondary">{post.author}</span>
                    <div className="flex items-center gap-3 font-mono">
                      <span className="inline-flex items-center gap-1"><ThumbsUp className="h-3.5 w-3.5" />{post.votes}</span>
                      <span className="inline-flex items-center gap-1"><MessageSquare className="h-3.5 w-3.5" />{post.replies}</span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            <div className="min-w-0 space-y-4 lg:col-span-4">
              <Card className="space-y-2.5 p-5 text-xs">
                <p className="text-[15px] font-semibold text-content-primary">Top Contributors</p>
                <div className="flex justify-between"><span>Claire Vance</span><Badge variant="success">34 answers</Badge></div>
                <div className="flex justify-between"><span>Priya Nair</span><Badge variant="default">29 answers</Badge></div>
              </Card>
            </div>
          </div>
        </div>
      </PreviewStateGate>

      <Dialog open={newPostOpen} onOpenChange={setNewPostOpen}>
        <DialogHeader>
          <DialogTitle>Start Community Discussion (UI Preview)</DialogTitle>
          <DialogDescription>Compose a question or release playbook for workspace members.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <FormField id="post-title" label="Title">
            <Input id="post-title" placeholder="Summarize your topic" />
          </FormField>
        </div>
        <DialogFooter>
          <Button variant="secondary" size="sm" onClick={() => setNewPostOpen(false)}>Cancel</Button>
          <Button size="sm" onClick={() => setNewPostOpen(false)}>Preview Done</Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 45 & 48. Community Post Details (Frames 1:14678 & 27:745)                  */
/* -------------------------------------------------------------------------- */

export function CommunityPostDetailsScreen({
  postId,
  frameVariant = 1,
}: {
  postId: string;
  frameVariant?: 1 | 2;
}): React.JSX.Element {
  const post = FORUM_POSTS.find((p) => p.id === postId) ?? FORUM_POSTS[1];
  const [replyText, setReplyText] = React.useState('');

  return (
    <div className="space-y-5">
      <PageHeader
        title={post.title}
        description={
          frameVariant === 2
            ? `${post.author} · Alternate moderation thread frame (Figma 27:745)`
            : `${post.author} · ${post.space} (Figma 1:14678)`
        }
        breadcrumbs={[{ label: 'Community', href: '/community' }, { label: post.id }]}
        actions={
          <Link href={frameVariant === 1 ? `/community/posts/${post.id}/v2` : `/community/posts/${post.id}`}>
            <Button variant="secondary" size="sm">
              {frameVariant === 1 ? 'Frame 2 View' : 'Frame 1 View'}
            </Button>
          </Link>
        }
      />

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="min-w-0 space-y-5 lg:col-span-8">
          <Card className="space-y-4 p-5">
            <p className="text-[13px] leading-relaxed text-content-primary">
              We are rolling out SCIM 2.0 provisioning for 250+ enterprise seats at Acme Technologies on the EU-Central tenant. Two security groups synced cleanly, but the Operations Managers group is still pending verification in MATRIX CRM. Has anyone configured Okta group push attribute mapping when multiple regional organizations share one identity provider?
            </p>
            <div className="flex items-center justify-between rounded-md border border-line bg-surface-canvas px-3.5 py-2 text-xs">
              <span className="font-mono">okta-scim-mapping-example.json</span>
              <Button size="sm" variant="secondary">Download</Button>
            </div>
          </Card>

          <Card className="space-y-3 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-content-secondary">Moderator Controls</p>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="secondary">Pin discussion</Button>
              <Button size="sm" variant="secondary">Mark accepted answer</Button>
              <Button size="sm" variant="secondary">Lock thread</Button>
            </div>
          </Card>

          <Card className="space-y-4 p-5">
            <h2 className="text-[15px] font-semibold text-content-primary">Threaded Replies</h2>
            <div className="space-y-3 rounded-lg border border-brand-mint/40 bg-brand-soft p-4 text-xs dark:bg-surface-elevated">
              <p className="font-semibold text-brand-deep dark:text-brand-accent">
                Claire Vance (Acme Technologies) · Dec 03, 08:05 UTC
              </p>
              <p>Confirmed! Re-pushing the attribute mapping synced all 14 Operations Managers immediately.</p>
            </div>
            <div className="rounded-lg border border-line bg-surface-canvas p-4 text-xs">
              <p className="font-semibold text-content-primary">Marcus Chen · Dec 03, 08:22 UTC</p>
              <p className="mt-1 text-content-secondary">
                We hit the exact same attribute mapping edge case last month—bookmarking this thread for our Q1 audit.
              </p>
            </div>

            <div className="space-y-2.5 border-t border-line pt-4">
              <label htmlFor="comm-reply" className="block text-xs font-semibold text-content-primary">
                Add a Reply (type @ to mention a member)
              </label>
              <textarea
                id="comm-reply"
                rows={3}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Share your answer or mention @Claire Vance..."
                className="w-full rounded-md border border-line bg-surface p-3 text-xs text-content-primary outline-none focus:border-brand-accent dark:bg-surface-canvas"
              />
              <Button size="sm" onClick={() => setReplyText('')}>Post Reply</Button>
            </div>
          </Card>
        </div>

        <Card className="min-w-0 self-start space-y-2.5 p-5 text-xs lg:col-span-4">
          <p className="text-[15px] font-semibold text-content-primary">Thread Summary</p>
          <div className="flex justify-between"><span className="text-content-secondary">Space</span><span>{post.space}</span></div>
          <div className="flex justify-between"><span className="text-content-secondary">Replies</span><span className="font-mono">{post.replies}</span></div>
          <div className="flex justify-between"><span className="text-content-secondary">Votes</span><span className="font-mono">{post.votes}</span></div>
        </Card>
      </div>
    </div>
  );
}
