'use client';

import * as React from 'react';
import Link from 'next/link';
import { Send, Sparkles } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  CardTitle,
  Input,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@matrix-crm/ui';
import { PageHeader } from '@/components/shell/page-header';
import {
  AiBadge,
  KpiGrid,
  PreviewStateGate,
  StatusBadge,
  SvgAreaLineChart,
  TabBar,
  ViewStatePreviewBar,
  type PreviewViewState,
} from '@/components/crm/crm-primitives';

/* -------------------------------------------------------------------------- */
/* 49. Team Collaboration Workspace (Frame 27:1085)                           */
/* -------------------------------------------------------------------------- */

export function TeamCollaborationScreen(): React.JSX.Element {
  const [viewState, setViewState] = React.useState<PreviewViewState>('ready');
  const [tab, setTab] = React.useState('all');
  const [comment, setComment] = React.useState('');

  return (
    <div className="space-y-5">
      <PageHeader
        title="Team Collaboration Workspace"
        description="Coordinate internal customer threads, @mentions, and cross-team handoffs."
        breadcrumbs={[{ label: 'Collaboration', href: '/collaboration' }, { label: 'Workspace' }]}
        actions={<ViewStatePreviewBar state={viewState} onChange={setViewState} />}
      />

      <PreviewStateGate state={viewState} screenName="Team Collaboration" onReset={() => setViewState('ready')}>
        <div className="space-y-5">
          <KpiGrid
            columns={4}
            items={[
              { label: 'ACTIVE DISCUSSIONS', value: '29', valueTone: 'brand' },
              { label: 'UNREAD MENTIONS', value: '7' },
              { label: 'PENDING FOLLOW-UPS', value: '11' },
              { label: 'TEAM MEMBERS ONLINE', value: '14', valueTone: 'success' },
            ]}
          />

          <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
            <Card className="min-w-0 space-y-4 p-5 lg:col-span-8">
              <TabBar
                active={tab}
                onChange={setTab}
                ariaLabel="Workspace Tabs"
                tabs={[
                  { id: 'all', label: 'Shared Activity (29)' },
                  { id: 'mentions', label: '@Mentions (7)' },
                  { id: 'followups', label: 'Follow-ups (11)' },
                ]}
              />

              <div className="space-y-2.5 rounded-lg border border-line bg-surface-canvas p-4">
                <textarea
                  rows={2}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Write an internal comment, @mention a teammate, or assign a follow-up..."
                  className="w-full rounded-md border border-line bg-surface p-2.5 text-xs text-content-primary outline-none focus:border-brand-accent"
                />
                <div className="flex flex-wrap justify-between gap-2">
                  <div className="flex gap-1.5">
                    <Button size="sm" variant="secondary">@Mention</Button>
                    <Button size="sm" variant="secondary">Link Record</Button>
                  </div>
                  <Button size="sm" onClick={() => setComment('')}>Post Update</Button>
                </div>
              </div>

              <div className="space-y-3">
                <div className="rounded-lg border border-line p-4 text-xs">
                  <p className="leading-relaxed text-content-primary">
                    <strong>@Elena Rostova</strong> Claire Vance confirmed the EU-Central SCIM group sync worked. Keeping <Link href="/support/tickets/TKT-4821" className="font-mono text-brand-primary hover:underline">TCK-4821</Link> open until their Dec 08 cutover call.
                  </p>
                </div>
                <div className="rounded-lg border border-line p-4 text-xs">
                  <p className="leading-relaxed text-content-primary">
                    <strong>@Elena Rostova</strong> Legal approved v3.2 of <Link href="/documents/DOC-2027-01" className="font-mono text-brand-primary hover:underline">Acme_Technologies_MSA_2027.pdf</Link>. Ready to advance <Link href="/pipeline/opportunities/OPP-904" className="font-mono text-brand-primary hover:underline">OPP-904</Link> ($142,000 expansion) once procurement signs off.
                  </p>
                </div>
              </div>
            </Card>

            <Card className="min-w-0 self-start space-y-3 p-5 text-xs lg:col-span-4">
              <p className="text-[15px] font-semibold text-content-primary">Assigned Follow-ups</p>
              <div className="rounded-md border border-line p-3">
                <p className="font-semibold">Verify Dec 08 Data Cutover Window</p>
                <p className="mt-0.5 text-content-secondary">Owner: Priya Nair · Due Tomorrow</p>
              </div>
              <div className="rounded-md border border-line p-3">
                <p className="font-semibold">Procurement Check-in: David Kim</p>
                <p className="mt-0.5 text-content-secondary">Owner: Elena Rostova · Due Dec 10</p>
              </div>
            </Card>
          </div>
        </div>
      </PreviewStateGate>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 51. AI Copilot (Frame 27:1876)                                             */
/* -------------------------------------------------------------------------- */

export function AiCopilotScreen(): React.JSX.Element {
  const [viewState, setViewState] = React.useState<PreviewViewState>('ready');
  const [prompt, setPrompt] = React.useState('');
  const [confirmed, setConfirmed] = React.useState(false);

  return (
    <div className="space-y-5">
      <PageHeader
        title="AI Copilot"
        description="Human-reviewed CRM intelligence grounded in verified workspace records."
        breadcrumbs={[{ label: 'AI Suite', href: '/ai/copilot' }, { label: 'AI Copilot' }]}
        actions={<ViewStatePreviewBar state={viewState} onChange={setViewState} />}
      />

      <PreviewStateGate state={viewState} screenName="AI Copilot" onReset={() => setViewState('ready')}>
        <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left 3 cols */}
          <Card className="min-w-0 space-y-4 p-4 lg:col-span-3">
            <Button type="button" size="sm" className="w-full" onClick={() => setPrompt('')}>
              New Conversation
            </Button>
            <div className="space-y-1.5 text-xs">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-content-secondary">
                Conversation History
              </p>
              <div className="rounded-md bg-brand-soft px-3 py-2 font-medium text-brand-deep dark:bg-surface-elevated dark:text-brand-accent">
                Acme Renewal &amp; SCIM Readiness
              </div>
              <div className="rounded-md px-3 py-2 text-content-secondary hover:bg-surface-canvas">
                EU-West Webhook Escalation
              </div>
            </div>
            <div className="space-y-1.5 border-t border-line pt-3 text-xs">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-content-secondary">
                Saved Conversations
              </p>
              <p className="font-medium text-content-primary">Q4 Renewal Risk Review</p>
              <p className="font-medium text-content-primary">EU-Central SCIM Rollout Brief</p>
            </div>
            <div className="space-y-1 border-t border-line pt-3 text-xs">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-content-secondary">
                AI Usage &amp; Settings
              </p>
              <p className="font-mono text-content-primary">1,420 / 5,000 queries (Dec)</p>
            </div>
          </Card>

          {/* Center 6 cols */}
          <Card className="min-w-0 space-y-4 p-5 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[15px] font-semibold text-content-primary">
                How can I help you understand your customers today?
              </h2>
              <AiBadge label="Human-in-the-Loop" />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {['Summarize renewal risks', 'Draft EBR agenda', 'Check SLA breaches'].map((chip) => (
                <Button key={chip} variant="secondary" size="sm" onClick={() => setPrompt(chip)}>
                  {chip}
                </Button>
              ))}
            </div>

            <div className="space-y-3 rounded-lg border border-line bg-surface-canvas p-4 text-xs">
              <p className="font-mono text-[11px] font-semibold text-brand-primary dark:text-brand-accent">
                DIRECT ANSWER (VERIFIED CRM DATA)
              </p>
              <p className="leading-relaxed text-content-primary">
                Acme Technologies (Primary Contact: Claire Vance) is on track at 72% onboarding
                completion with an active $142,000 Enterprise MSA renewal due Jan 15, 2027. One
                high-priority ticket (TCK-4821) is awaiting final customer confirmation after SCIM
                sync verification.
              </p>
              <p className="font-mono text-[11px] font-semibold text-content-secondary">
                KEY FINDINGS &amp; SUPPORTING RECORDS
              </p>
              <ul className="list-disc space-y-1 pl-4 text-content-secondary">
                <li>Onboarding Plan ONB-101 · 3 steps remaining before Dec 08 cutover</li>
                <li>Contract CNT-2026-041 · Legal Approved v3.2</li>
                <li>Support Ticket TCK-4821 · Healthy EU-Central SCIM probe</li>
              </ul>

              <div className="mt-3 rounded-md border border-amber-200 bg-amber-50/70 p-3 dark:border-amber-800/60 dark:bg-amber-950/35">
                <p className="font-mono text-[11px] font-semibold text-amber-900 dark:text-amber-200">
                  PROPOSED ACTIONS (REQUIRES HUMAN CONFIRMATION)
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => setConfirmed(true)}>
                    {confirmed ? 'Queued in Preview' : 'Confirm QBR Reminder'}
                  </Button>
                  <Button size="sm" variant="secondary">Dismiss</Button>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <Input
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ask AI Copilot about customers, renewals, or SLA telemetry..."
              />
              <Button size="sm" onClick={() => setPrompt('')}>
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>
          </Card>

          {/* Right 3 cols */}
          <Card className="min-w-0 self-start space-y-3 p-4 text-xs lg:col-span-3">
            <p className="text-sm font-semibold text-content-primary">Context Grounding</p>
            <p className="text-content-secondary">
              Responses are strictly scoped to your active tenant context and require explicit review before executing mutations.
            </p>
            <div className="rounded-md border border-line bg-surface-canvas p-3">
              <p className="font-semibold">Tenant Guardrails Active</p>
              <p className="mt-0.5 text-content-secondary">RLS + RBAC Enforcement</p>
            </div>
          </Card>
        </div>
      </PreviewStateGate>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 52. AI Business Intelligence (Frame 27:2214)                               */
/* -------------------------------------------------------------------------- */

export function AiBusinessIntelligenceScreen(): React.JSX.Element {
  const [query, setQuery] = React.useState('Show retention & CSAT trends by enterprise cohort');

  return (
    <div className="space-y-5">
      <PageHeader
        title="AI Business Intelligence"
        description="Query verified CRM warehouse metrics with natural language and inspect saved narratives."
        breadcrumbs={[{ label: 'AI Suite', href: '/ai/copilot' }, { label: 'Business Intelligence' }]}
        actions={
          <Link href="/ai/meetings">
            <Button variant="secondary" size="sm">Meeting Intelligence</Button>
          </Link>
        }
      />

      <Card className="space-y-3 p-5">
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask MATRIX about your business data..."
            className="flex-1"
          />
          <Button size="sm">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Run Query</span>
          </Button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            'Net retention by region',
            'Tickets driving renewal risk',
            'Top expansion cohorts Q4',
          ].map((p) => (
            <Button key={p} size="sm" variant="secondary" onClick={() => setQuery(p)}>
              {p}
            </Button>
          ))}
        </div>
      </Card>

      <KpiGrid
        columns={6}
        items={[
          { label: 'TOTAL CUSTOMERS', value: '1,284' },
          { label: 'CUSTOMER GROWTH', value: '+14.2%', valueTone: 'success' },
          { label: 'RETENTION RATE', value: '94.8%', valueTone: 'brand' },
          { label: 'SUPPORT RESOLUTION', value: '91.4%' },
          { label: 'CSAT SCORE', value: '4.7 / 5' },
          { label: 'ENGAGEMENT INDEX', value: '82.6' },
        ]}
      />

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <SvgAreaLineChart
            title="Customer Growth & SLA Trend"
            labels={['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']}
            yTicks={['1,400', '1,200', '1,000']}
            primarySeries={[1020, 1085, 1140, 1195, 1242, 1284]}
            primaryLabel="Enterprise Customers"
          />
        </div>
        <Card className="min-w-0 space-y-3 p-5 text-xs lg:col-span-5">
          <div className="flex items-center justify-between">
            <p className="text-[15px] font-semibold text-content-primary">Narrative Highlights</p>
            <AiBadge />
          </div>
          <p className="rounded-md border border-line bg-surface-canvas p-3">
            91.4% first-contact &amp; SLA compliance across 128 active tickets.
          </p>
          <p className="rounded-md border border-line bg-surface-canvas p-3">
            Projected CSAT 4.8/5 based on self-serve onboarding adoption.
          </p>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardHeader className="border-b border-line px-5 py-4">
          <CardTitle className="text-[15px] font-semibold">Saved Insights</CardTitle>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Query / Insight</TableHead>
              <TableHead>Module</TableHead>
              <TableHead>Owner</TableHead>
              <TableHead>Updated</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell className="font-medium">EMEA SAML adoption vs onboarding velocity</TableCell>
              <TableCell><Badge variant="neutral">Onboarding</Badge></TableCell>
              <TableCell className="text-xs">Elena Rostova</TableCell>
              <TableCell className="font-mono text-xs">Today</TableCell>
              <TableCell className="text-right"><Button size="sm" variant="secondary">Open</Button></TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-medium">Webhook latency correlation to P1 tickets</TableCell>
              <TableCell><Badge variant="danger">Support</Badge></TableCell>
              <TableCell className="text-xs">Marcus Chen</TableCell>
              <TableCell className="font-mono text-xs">Yesterday</TableCell>
              <TableCell className="text-right"><Button size="sm" variant="secondary">Open</Button></TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 53. AI Meeting Intelligence (Frame 27:2564)                                */
/* -------------------------------------------------------------------------- */

export function AiMeetingIntelligenceScreen(): React.JSX.Element {
  return (
    <div className="space-y-5">
      <PageHeader
        title="AI Meeting Intelligence"
        description="Review human-verified customer call summaries, commitments, risks, and action items."
        breadcrumbs={[{ label: 'AI Suite', href: '/ai/copilot' }, { label: 'Meeting Intelligence' }]}
        actions={<Link href="/appointments"><Button variant="secondary" size="sm">Calendar</Button></Link>}
      />

      <KpiGrid
        columns={4}
        items={[
          { label: 'TOTAL MEETINGS', value: '64' },
          { label: 'MEETINGS ANALYZED', value: '58', valueTone: 'success' },
          { label: 'PENDING ANALYSIS', value: '6' },
          { label: 'ACTION ITEMS IDENTIFIED', value: '142', valueTone: 'brand' },
        ]}
      />

      <Card className="overflow-hidden">
        <CardHeader className="border-b border-line px-5 py-4">
          <CardTitle className="text-[15px] font-semibold">Meeting Directory</CardTitle>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Meeting</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Participants</TableHead>
              <TableHead>Duration</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell className="font-medium">EU-Central SCIM &amp; Cutover Review</TableCell>
              <TableCell>Acme Technologies</TableCell>
              <TableCell className="font-mono text-xs">Dec 03</TableCell>
              <TableCell className="text-xs">Claire Vance, Priya Nair</TableCell>
              <TableCell className="font-mono text-xs">42m</TableCell>
              <TableCell><StatusBadge status="Completed" /></TableCell>
              <TableCell className="text-right"><Button size="sm" variant="secondary">Inspect</Button></TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-medium">Q4 Executive Business Review</TableCell>
              <TableCell>Vanguard Robotics</TableCell>
              <TableCell className="font-mono text-xs">Dec 01</TableCell>
              <TableCell className="text-xs">Claire Vance, Elena Rostova</TableCell>
              <TableCell className="font-mono text-xs">50m</TableCell>
              <TableCell><StatusBadge status="Completed" /></TableCell>
              <TableCell className="text-right"><Button size="sm" variant="secondary">Inspect</Button></TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Card>

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="min-w-0 space-y-4 p-5 text-xs lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-content-primary">Selected Meeting Summary &amp; Transcript</h2>
            <AiBadge label="Reviewable" />
          </div>
          <p className="rounded-md border border-line bg-surface-canvas p-3 leading-relaxed">
            AI-Generated Summary (Reviewable): Claire Vance confirmed Okta SCIM provisioning is ready for 250+ seats pending Operations Managers group verification. Both teams committed to a Dec 08 data cutover window.
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-md border border-emerald-200 bg-emerald-50/70 p-3 dark:border-emerald-800/60 dark:bg-emerald-950/30">
              <p className="font-semibold text-emerald-900 dark:text-emerald-200">KEY DECISIONS &amp; COMMITMENTS</p>
              <p className="mt-1">Cutover scheduled Dec 08, 10:00 UTC; MSA v3.2 legal redlines finalized.</p>
            </div>
            <div className="rounded-md border border-amber-200 bg-amber-50/70 p-3 dark:border-amber-800/60 dark:bg-amber-950/30">
              <p className="font-semibold text-amber-900 dark:text-amber-200">RISKS REQUIRING ATTENTION</p>
              <p className="mt-1">Confirm final 14 Operations Managers group members before Dec 07 freeze.</p>
            </div>
          </div>
          <div className="space-y-2 border-t border-line pt-3">
            <p className="font-semibold text-content-secondary">TRANSCRIPT VIEWER</p>
            <p><span className="font-mono text-brand-primary">[00:14:22] Claire Vance:</span> &ldquo;Once Operations Managers syncs, we are ready for the Dec 08 cutover.&rdquo;</p>
            <p><span className="font-mono text-brand-primary">[00:15:05] Priya Nair:</span> &ldquo;We will verify the SCIM endpoint and share the checklist.&rdquo;</p>
          </div>
        </Card>

        <Card className="min-w-0 self-start space-y-3 p-5 text-xs lg:col-span-5">
          <p className="text-[15px] font-semibold text-content-primary">Action Items</p>
          <div className="rounded-md border border-line p-3">
            <p className="font-semibold">Verify Okta SCIM group push mapping</p>
            <p className="mt-0.5 text-content-secondary">Owner: Priya Nair · Due Dec 07, 2026 · Linked: TCK-4821</p>
          </div>
          <div className="rounded-md border border-line p-3">
            <p className="font-semibold">Countersign EU-Central DPA exhibit</p>
            <p className="mt-0.5 text-content-secondary">Owner: Elena Rostova · Due Dec 10, 2026 · Linked: CNT-2026-041</p>
          </div>
        </Card>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 54. AI Data Quality Center (Frame 27:2884)                                 */
/* -------------------------------------------------------------------------- */

export function AiDataQualityScreen(): React.JSX.Element {
  const [merged, setMerged] = React.useState(false);

  return (
    <div className="space-y-5">
      <PageHeader
        title="AI Data Quality Center"
        description="Resolve duplicate customer records cleanly with human approval and full audit trail."
        breadcrumbs={[{ label: 'AI Suite', href: '/ai/copilot' }, { label: 'Data Quality' }]}
        actions={<Button size="sm" variant="secondary">Run Hygiene Scan</Button>}
      />

      <KpiGrid
        columns={5}
        items={[
          { label: 'DATA QUALITY SCORE', value: '92.4%', valueTone: 'success' },
          { label: 'DUPLICATE RECORDS', value: '14', valueTone: 'danger' },
          { label: 'MISSING INFORMATION', value: '38' },
          { label: 'INVALID RECORDS', value: '9' },
          { label: 'PENDING MERGE REVIEWS', value: '6', valueTone: 'brand' },
        ]}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: 'Email & Domain Completeness', pct: '95.1%' },
          { label: 'Company Hierarchy Links', pct: '91.8%' },
          { label: 'Phone & Region Hygiene', pct: '90.4%' },
        ].map((c) => (
          <Card key={c.label} className="p-4">
            <p className="text-xs text-content-secondary">{c.label}</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-brand-primary dark:text-brand-accent">{c.pct}</p>
          </Card>
        ))}
      </div>

      <Card className="space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[15px] font-semibold text-content-primary">
            Side-by-Side Duplicate Detection &amp; Merge Review
          </h2>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm">Dismiss Match</Button>
            <Button size="sm" onClick={() => setMerged(true)}>
              {merged ? 'Preview Merged' : 'Approve Merge'}
            </Button>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-brand-primary/50 bg-brand-soft/50 p-4 text-xs dark:bg-surface-elevated">
            <Badge variant="success">Primary Record</Badge>
            <p className="mt-2 font-semibold">Name: Claire Vance · Company: Acme Technologies</p>
            <p className="font-mono text-content-secondary">Email: c.vance@acmetechnologies.io (Verified)</p>
            <p className="text-content-secondary">Matching: Email Domain, Company Name</p>
          </div>
          <div className="rounded-lg border border-amber-300 bg-amber-50/50 p-4 text-xs dark:border-amber-800/60 dark:bg-amber-950/30">
            <Badge variant="warning">Candidate Duplicate</Badge>
            <p className="mt-2 font-semibold">Name: Claire Vance · Company: Acme Technologies Inc.</p>
            <p className="font-mono text-content-secondary">Phone: Missing (Conflict)</p>
            <p className="text-content-secondary">Source: Form Submission #412</p>
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="border-b border-line px-5 py-4">
          <CardTitle className="text-[15px] font-semibold">Data Quality Findings &amp; Merge History</CardTitle>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Finding ID</TableHead>
              <TableHead>Entity</TableHead>
              <TableHead>Issue Type</TableHead>
              <TableHead>Confidence</TableHead>
              <TableHead>Details</TableHead>
              <TableHead className="text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell className="font-mono text-xs">DQ-412</TableCell>
              <TableCell className="font-medium">Claire Vance</TableCell>
              <TableCell>Duplicate Account</TableCell>
              <TableCell className="font-mono text-xs">96%</TableCell>
              <TableCell className="text-xs text-content-secondary">Email domain &amp; sponsor match</TableCell>
              <TableCell className="text-right"><StatusBadge status={merged ? 'Completed' : 'Pending Review'} /></TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 55. Product Feedback Intelligence (Frame 27:3202)                          */
/* -------------------------------------------------------------------------- */

export function ProductFeedbackIntelScreen(): React.JSX.Element {
  return (
    <div className="space-y-5">
      <PageHeader
        title="Product Feedback Intelligence"
        description="Cluster customer product verbatims into actionable themes and sentiment signals."
        breadcrumbs={[{ label: 'AI Suite', href: '/ai/copilot' }, { label: 'Feedback Intelligence' }]}
        actions={<Link href="/feedback"><Button variant="secondary" size="sm">Raw Surveys</Button></Link>}
      />

      <KpiGrid
        columns={6}
        items={[
          { label: 'TOTAL FEEDBACK', value: '412' },
          { label: 'POSITIVE', value: '264', valueTone: 'success' },
          { label: 'NEGATIVE', value: '62', valueTone: 'danger' },
          { label: 'NEUTRAL', value: '86' },
          { label: 'OPEN THEMES', value: '12', valueTone: 'brand' },
          { label: 'RESOLVED', value: '198' },
        ]}
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { theme: 'Feature Requests', meta: '148 items · +12%' },
          { theme: 'Product Usability', meta: '94 items · Improving' },
          { theme: 'Performance', meta: '68 items · Watch' },
          { theme: 'Customer Support', meta: '62 items · 4.7 CSAT' },
          { theme: 'Reliability', meta: '40 items · Stable' },
        ].map((t) => (
          <Card key={t.theme} className="p-4">
            <p className="text-sm font-semibold text-content-primary">{t.theme}</p>
            <p className="mt-1 font-mono text-xs text-brand-primary dark:text-brand-accent">{t.meta}</p>
          </Card>
        ))}
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="min-w-0 overflow-hidden lg:col-span-7">
          <CardHeader className="border-b border-line px-5 py-4">
            <CardTitle className="text-[15px] font-semibold">Feedback Records</CardTitle>
          </CardHeader>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Account</TableHead>
                <TableHead>Theme</TableHead>
                <TableHead>Sentiment</TableHead>
                <TableHead className="text-right">Score</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="font-mono text-xs">PFI-92</TableCell>
                <TableCell className="font-medium">Acme Technologies</TableCell>
                <TableCell>Product Usability</TableCell>
                <TableCell><StatusBadge status="Positive" /></TableCell>
                <TableCell className="text-right font-mono text-xs">4.8</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-mono text-xs">PFI-89</TableCell>
                <TableCell className="font-medium">Northstar Logistics</TableCell>
                <TableCell>Performance</TableCell>
                <TableCell><StatusBadge status="Negative" /></TableCell>
                <TableCell className="text-right font-mono text-xs">2.5</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </Card>

        <Card className="min-w-0 self-start space-y-3 p-5 text-xs lg:col-span-5">
          <div className="flex items-center justify-between">
            <p className="text-[15px] font-semibold text-content-primary">Selected Feedback</p>
            <AiBadge />
          </div>
          <p className="leading-relaxed text-content-primary">
            &ldquo;Our EU-Central rollout for 250 seats was much smoother with the SCIM checklist, though Operations Managers group mapping needed a quick support check.&rdquo; — Claire Vance, Acme Technologies
          </p>
          <p className="font-mono text-content-secondary">Linked Ticket: TCK-4821 · Theme: Product Usability</p>
          <div className="flex flex-wrap gap-2 pt-2">
            <Link href="/support/tickets/TKT-4821"><Button size="sm" variant="secondary">Inspect Ticket</Button></Link>
            <Button size="sm">Tag Theme</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
