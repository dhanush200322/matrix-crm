'use client';

import * as React from 'react';
import Link from 'next/link';
import { Copy, Monitor, Plus, Smartphone } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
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
  SearchInput,
  SelectControl,
  StatusBadge,
  SvgAreaLineChart,
  SvgBarChart,
  TabBar,
  ViewStatePreviewBar,
  type PreviewViewState,
} from '@/components/crm/crm-primitives';

const CAMPAIGNS = [
  { id: 'CMP-101', name: 'EMEA Robotics Ops Nurture', type: 'Email', segment: 'EMEA Ops', status: 'Sent', recipients: '8,420', openRate: '48.6%', ctr: '9.2%', sentAt: 'Dec 01' },
  { id: 'CMP-102', name: 'Q1 SAML & SOC2 Security Brief', type: 'Email', segment: 'Enterprise', status: 'Sending', recipients: '2,140', openRate: '42.1%', ctr: '7.8%', sentAt: 'Dec 03' },
  { id: 'CMP-103', name: 'Winter Release Customer Advisory', type: 'Newsletter', segment: 'All Admins', status: 'Scheduled', recipients: '4,890', openRate: '—', ctr: '—', sentAt: 'Dec 08' },
  { id: 'CMP-104', name: 'EU-Central Data Cutover Reminder', type: 'Lifecycle', segment: 'EU Cohort', status: 'Draft', recipients: '640', openRate: '—', ctr: '—', sentAt: '—' },
  { id: 'CMP-105', name: 'Healthcare HIPAA Compliance Kit', type: 'Email', segment: 'Healthcare', status: 'Paused', recipients: '1,210', openRate: '39.4%', ctr: '6.4%', sentAt: 'Nov 19' },
  { id: 'CMP-106', name: 'Legacy Webhook Deprecation v1', type: 'Notice', segment: 'API Users', status: 'Failed', recipients: '412', openRate: '—', ctr: '—', sentAt: 'Nov 24' },
] as const;

/* -------------------------------------------------------------------------- */
/* 26. Campaign Management (Frame 1:7840)                                     */
/* -------------------------------------------------------------------------- */

export function CampaignManagementScreen(): React.JSX.Element {
  const [viewState, setViewState] = React.useState<PreviewViewState>('ready');
  const [statusTab, setStatusTab] = React.useState('All');
  const [search, setSearch] = React.useState('');

  const filtered = CAMPAIGNS.filter((c) => {
    if (statusTab !== 'All' && c.status !== statusTab) return false;
    const q = search.trim().toLowerCase();
    return !q || c.name.toLowerCase().includes(q) || c.segment.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-5">
      <PageHeader
        title="Campaign Management"
        description="Create, schedule, and track targeted enterprise email & lifecycle campaigns."
        breadcrumbs={[{ label: 'Campaigns', href: '/campaigns' }, { label: 'Directory' }]}
        actions={
          <>
            <ViewStatePreviewBar state={viewState} onChange={setViewState} />
            <Link href="/campaigns/analytics">
              <Button variant="secondary" size="sm">
                Campaign Analytics
              </Button>
            </Link>
            <Link href="/campaigns/builder">
              <Button size="sm">
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Create campaign</span>
              </Button>
            </Link>
          </>
        }
      />

      <PreviewStateGate state={viewState} screenName="Campaign Management" onReset={() => setViewState('ready')}>
        <div className="space-y-4">
          <KpiGrid
            columns={4}
            items={[
              { label: 'Total Campaigns', value: '18', badge: 'Q4', subtext: '6 active or scheduled' },
              { label: 'Recipients Reached', value: '17,712', badge: '+14%', badgeVariant: 'success', subtext: 'Verified opt-in contacts' },
              { label: 'Avg Open Rate', value: '42.8%', badge: '+3.1%', badgeVariant: 'success', subtext: 'Enterprise benchmark 34%' },
              { label: 'Avg Click-Through', value: '8.4%', badge: 'CTR', subtext: 'Tracked CTA clicks' },
            ]}
          />

          <Card className="space-y-4 p-4">
            <TabBar
              active={statusTab}
              onChange={setStatusTab}
              ariaLabel="Campaign status tabs"
              tabs={[
                { id: 'All', label: 'All (6)' },
                { id: 'Sent', label: 'Sent' },
                { id: 'Sending', label: 'Sending' },
                { id: 'Scheduled', label: 'Scheduled' },
                { id: 'Draft', label: 'Draft' },
              ]}
            />
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <SearchInput value={search} onChange={setSearch} placeholder="Search campaigns..." />
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Campaign</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Segment</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Recipients</TableHead>
                  <TableHead>Open Rate</TableHead>
                  <TableHead>CTR</TableHead>
                  <TableHead>Schedule</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell>
                      <Link href="/campaigns/builder" className="font-medium text-brand-primary hover:underline dark:text-brand-accent">
                        {c.name}
                      </Link>
                    </TableCell>
                    <TableCell className="text-xs">{c.type}</TableCell>
                    <TableCell className="text-xs text-content-secondary">{c.segment}</TableCell>
                    <TableCell>
                      <StatusBadge status={c.status} />
                    </TableCell>
                    <TableCell className="font-mono text-xs">{c.recipients}</TableCell>
                    <TableCell className="font-mono text-xs">{c.openRate}</TableCell>
                    <TableCell className="font-mono text-xs">{c.ctr}</TableCell>
                    <TableCell className="font-mono text-xs text-content-secondary">{c.sentAt}</TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex gap-1.5">
                        <Link href="/campaigns/analytics">
                          <Button size="sm" variant="secondary">
                            Stats
                          </Button>
                        </Link>
                        <Link href="/campaigns/builder">
                          <Button size="sm" variant="ghost">
                            Edit
                          </Button>
                        </Link>
                      </div>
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
/* 27. Campaign Builder (Frame 1:8372)                                        */
/* -------------------------------------------------------------------------- */

export function CampaignBuilderScreen(): React.JSX.Element {
  const [step, setStep] = React.useState(1);
  const [previewMode, setPreviewMode] = React.useState<'desktop' | 'mobile'>('desktop');
  const [campaignName, setCampaignName] = React.useState('EMEA Robotics Ops Nurture');
  const [subject, setSubject] = React.useState('Automate multi-site compliance telemetry in Q1');
  const [headline, setHeadline] = React.useState('Scale EMEA customer operations without audit overhead');
  const [body, setBody] = React.useState(
    'Hi {{first_name}}, enterprise operations teams at Vanguard Robotics and Northstar Logistics unified SLA tracking, SAML provisioning, and renewal forecasting in under 14 days.',
  );
  const [ctaText, setCtaText] = React.useState('Book Architecture Review');

  return (
    <div className="space-y-5">
      <PageHeader
        title="Campaign Builder"
        description="Configure audience targeting, verified sender identity, and responsive email content."
        breadcrumbs={[{ label: 'Campaigns', href: '/campaigns' }, { label: 'Builder' }]}
        actions={
          <>
            <Link href="/campaigns">
              <Button variant="secondary" size="sm">
                Back to Directory
              </Button>
            </Link>
            <Button size="sm">Save Draft Preview</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        {['1. Campaign Details', '2. Audience', '3. Sender & Subject', '4. Content Editor'].map(
          (label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(idx + 1)}
              className={cn(
                'rounded-lg border px-4 py-3 text-left text-xs font-semibold transition-colors',
                step === idx + 1
                  ? 'border-brand-primary bg-brand-soft text-brand-deep dark:border-brand-accent dark:bg-surface-elevated dark:text-brand-accent'
                  : 'border-line bg-surface text-content-secondary',
              )}
            >
              {label}
            </button>
          ),
        )}
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="min-w-0 space-y-5 lg:col-span-7">
          <Card>
            <CardHeader className="border-b border-line px-5 py-4">
              <CardTitle className="text-[15px] font-semibold">Campaign Details &amp; Audience</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
              <FormField id="cmp-name" label="Campaign Name">
                <Input id="cmp-name" value={campaignName} onChange={(e) => setCampaignName(e.target.value)} />
              </FormField>
              <FormField id="cmp-type" label="Campaign Type">
                <Input id="cmp-type" defaultValue="Email Campaign" />
              </FormField>
              <div className="sm:col-span-2">
                <FormField id="cmp-desc" label="Internal Description">
                  <textarea
                    id="cmp-desc"
                    rows={2}
                    defaultValue="Mid-funnel technical sequence for EMEA manufacturing and robotics operations directors evaluating SAML and audit telemetry."
                    className="w-full rounded-md border border-line bg-surface p-2.5 text-xs text-content-primary outline-none focus:border-brand-accent dark:bg-surface-canvas"
                  />
                </FormField>
              </div>
              <FormField id="cmp-sender" label="Sender Name">
                <Input id="cmp-sender" defaultValue="Elena Rostova · Apex Cloud" />
              </FormField>
              <FormField id="cmp-email" label="Sender Email">
                <Input id="cmp-email" defaultValue="elena.rostova@apexcloud.io" className="font-mono text-xs" />
              </FormField>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b border-line px-5 py-4">
              <CardTitle className="text-[15px] font-semibold">Rich Email Content Editor</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 p-5">
              <FormField id="cmp-subject" label="Email Subject">
                <Input id="cmp-subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
              </FormField>
              <FormField id="cmp-headline" label="Hero Headline">
                <Input id="cmp-headline" value={headline} onChange={(e) => setHeadline(e.target.value)} />
              </FormField>
              <FormField id="cmp-body" label="Body Copy">
                <textarea
                  id="cmp-body"
                  rows={4}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="w-full rounded-md border border-line bg-surface p-3 text-xs leading-relaxed text-content-primary outline-none focus:border-brand-accent dark:bg-surface-canvas"
                />
              </FormField>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField id="cmp-cta" label="Primary CTA Button">
                  <Input id="cmp-cta" value={ctaText} onChange={(e) => setCtaText(e.target.value)} />
                </FormField>
                <FormField id="cmp-url" label="Destination URL">
                  <Input id="cmp-url" defaultValue="https://matrixtechnologies.io/demo" className="font-mono text-xs" />
                </FormField>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="min-w-0 self-start lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-line px-5 py-4">
            <CardTitle className="text-[15px] font-semibold">Live Message Preview</CardTitle>
            <div className="flex gap-1">
              <Button
                type="button"
                size="sm"
                variant={previewMode === 'desktop' ? 'primary' : 'secondary'}
                onClick={() => setPreviewMode('desktop')}
              >
                <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                size="sm"
                variant={previewMode === 'mobile' ? 'primary' : 'secondary'}
                onClick={() => setPreviewMode('mobile')}
              >
                <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="bg-surface-canvas p-5">
            <div
              className={cn(
                'mx-auto rounded-lg border border-line bg-surface p-5 shadow-sm transition-all',
                previewMode === 'mobile' ? 'max-w-[300px]' : 'w-full',
              )}
            >
              <p className="font-mono text-[11px] text-content-secondary">Subject: {subject}</p>
              <h3 className="mt-3 text-base font-semibold text-content-primary">{headline}</h3>
              <p className="mt-2 text-xs leading-relaxed text-content-secondary">{body}</p>
              <Button type="button" size="sm" className="mt-4">
                {ctaText}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 28. Campaign Analytics (Frame 1:8819)                                      */
/* -------------------------------------------------------------------------- */

export function CampaignAnalyticsScreen(): React.JSX.Element {
  const [selected, setSelected] = React.useState('EMEA Robotics Ops Nurture');
  const [range, setRange] = React.useState('Last 14 days');

  return (
    <div className="space-y-5">
      <PageHeader
        title="Campaign Analytics"
        description="Analyze delivery telemetry, click engagement windows, and recipient interactions."
        breadcrumbs={[{ label: 'Campaigns', href: '/campaigns' }, { label: 'Analytics' }]}
        actions={
          <div className="flex flex-wrap gap-2">
            <SelectControl ariaLabel="Select campaign" value={selected} onChange={setSelected} options={['EMEA Robotics Ops Nurture', 'Q1 SAML & SOC2 Security Brief']} />
            <SelectControl ariaLabel="Select date range" value={range} onChange={setRange} options={['Last 14 days', 'Last 30 days']} />
          </div>
        }
      />

      <KpiGrid
        columns={6}
        items={[
          { label: 'Dispatched', value: '8,420', subtext: '100% dispatched' },
          { label: 'Delivered', value: '8,318', subtext: '98.8% accepted' },
          { label: 'Unique Opens', value: '4,042', subtext: '48.6% open rate', valueTone: 'brand' },
          { label: 'Link Clicks', value: '765', subtext: '9.2% CTR', valueTone: 'success' },
          { label: 'Bounced', value: '102', subtext: '1.2% bounce' },
          { label: 'Unsubscribed', value: '24', subtext: '0.29% Unsub Rate' },
        ]}
      />

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8">
          <SvgAreaLineChart
            title="Delivery and engagement trend"
            labels={['Day 1', 'Day 3', 'Day 5', 'Day 7', 'Day 10', 'Day 14']}
            yTicks={['5k', '3k', '1k']}
            primarySeries={[1420, 2680, 3420, 3810, 3960, 4042]}
            secondarySeries={[210, 410, 560, 670, 720, 765]}
            primaryLabel="Unique Opens"
            secondaryLabel="Link Clicks"
          />
        </div>

        <Card className="min-w-0 lg:col-span-4">
          <CardHeader className="border-b border-line px-5 py-4">
            <CardTitle className="text-[15px] font-semibold">Engagement by Time &amp; Day</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 p-5">
            <div className="rounded-md border border-brand-mint/35 bg-brand-soft p-3 text-xs dark:bg-surface-elevated">
              <p className="font-semibold text-brand-deep dark:text-brand-accent">
                Peak window: Tue 09:00–11:00 (21.4% opens)
              </p>
            </div>
            <SvgBarChart
              bars={[
                { label: 'Tue 09:00–11:00 UTC', value: 21.4, displayValue: '21.4%', tone: 'brand' },
                { label: 'Wed 10:00–12:00 UTC', value: 18.2, displayValue: '18.2%' },
                { label: 'Thu 14:00–16:00 UTC', value: 14.8, displayValue: '14.8%' },
              ]}
            />
          </CardContent>
        </Card>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-5 md:grid-cols-3">
        <Card className="p-5">
          <p className="text-[15px] font-semibold text-content-primary">Top Clicked Links</p>
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="truncate font-mono">/architecture-review</span>
              <span className="font-mono font-semibold">412</span>
            </div>
            <div className="flex justify-between">
              <span className="truncate font-mono">/soc2-packet</span>
              <span className="font-mono font-semibold">241</span>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <p className="text-[15px] font-semibold text-content-primary">Audience Engagement Breakdown</p>
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex justify-between"><span>Enterprise Ops</span><span className="font-mono font-semibold">56%</span></div>
            <div className="flex justify-between"><span>IT Security Leads</span><span className="font-mono font-semibold">44%</span></div>
          </div>
        </Card>
        <Card className="p-5">
          <p className="text-[15px] font-semibold text-content-primary">Campaign Comparison</p>
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex justify-between"><span>vs Benchmark Open</span><Badge variant="success">+14.6%</Badge></div>
            <div className="flex justify-between"><span>vs Benchmark CTR</span><Badge variant="success">+2.8%</Badge></div>
          </div>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardHeader className="border-b border-line px-5 py-4">
          <CardTitle className="text-[15px] font-semibold">Recipient Activity</CardTitle>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Recipient</TableHead>
              <TableHead>Account</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Opens</TableHead>
              <TableHead>Clicks</TableHead>
              <TableHead className="text-right">Last Event</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell className="font-medium">Claire Vance</TableCell>
              <TableCell>Vanguard Robotics</TableCell>
              <TableCell><StatusBadge status="Completed" /></TableCell>
              <TableCell className="font-mono text-xs">4</TableCell>
              <TableCell className="font-mono text-xs">2</TableCell>
              <TableCell className="text-right font-mono text-xs text-content-secondary">14m ago</TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-medium">Henrik Lindqvist</TableCell>
              <TableCell>Northstar Logistics</TableCell>
              <TableCell><StatusBadge status="Open" /></TableCell>
              <TableCell className="font-mono text-xs">2</TableCell>
              <TableCell className="font-mono text-xs">1</TableCell>
              <TableCell className="text-right font-mono text-xs text-content-secondary">2h ago</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 29. Form Builder (Frame 1:9340)                                            */
/* -------------------------------------------------------------------------- */

export function FormBuilderScreen(): React.JSX.Element {
  const [fields, setFields] = React.useState([
    { id: 'f1', label: 'Full Name *', placeholder: 'e.g. Claire Vance', type: 'Text' },
    { id: 'f2', label: 'Work Email *', placeholder: 'name@company.com', type: 'Email' },
    { id: 'f3', label: 'Company Name *', placeholder: 'e.g. Vanguard Robotics', type: 'Text' },
    { id: 'f4', label: 'Deployment Scope', placeholder: '250–1,000 seats (SAML + SOC2)', type: 'Select' },
  ]);
  const [selectedId, setSelectedId] = React.useState('f1');
  const [viewport, setViewport] = React.useState<'desktop' | 'mobile'>('desktop');

  const libraryFields = ['Phone Number', 'Target Region', 'Compliance Framework', 'Estimated Seats'];

  function appendField(name: string): void {
    const id = `f-${Date.now()}`;
    setFields((prev) => [...prev, { id, label: name, placeholder: `Enter ${name}`, type: 'Text' }]);
    setSelectedId(id);
  }

  const activeField = fields.find((f) => f.id === selectedId) ?? fields[0]!;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Form Builder"
        description="Design enterprise lead capture and intake forms with live layout preview."
        breadcrumbs={[{ label: 'Forms', href: '/forms/builder' }, { label: 'Builder' }]}
        actions={
          <>
            <Link href="/forms/submissions">
              <Button variant="secondary" size="sm">Submissions (318)</Button>
            </Link>
            <Link href="/forms/preview">
              <Button size="sm">Preview &amp; Publish</Button>
            </Link>
          </>
        }
      />

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="min-w-0 p-4 lg:col-span-3">
          <p className="text-sm font-semibold text-content-primary">Field Library</p>
          <p className="mt-0.5 text-xs text-content-secondary">Click a field to append it to the form canvas.</p>
          <div className="mt-3 space-y-2">
            {libraryFields.map((lf) => (
              <Button key={lf} variant="secondary" size="sm" className="w-full justify-start" onClick={() => appendField(lf)}>
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{lf}</span>
              </Button>
            ))}
          </div>
        </Card>

        <Card className="min-w-0 lg:col-span-6">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-line px-5 py-4">
            <CardTitle className="text-[15px] font-semibold">Form Canvas</CardTitle>
            <div className="flex gap-1">
              <Button size="sm" variant={viewport === 'desktop' ? 'primary' : 'secondary'} onClick={() => setViewport('desktop')}>
                Desktop
              </Button>
              <Button size="sm" variant={viewport === 'mobile' ? 'primary' : 'secondary'} onClick={() => setViewport('mobile')}>
                Mobile
              </Button>
            </div>
          </CardHeader>
          <CardContent className="bg-surface-canvas p-5">
            <div className={cn('mx-auto rounded-lg border border-line bg-surface p-5', viewport === 'mobile' ? 'max-w-[320px]' : 'w-full')}>
              <h3 className="text-base font-semibold text-content-primary">Enterprise Demo &amp; Security Request</h3>
              <p className="mt-1 text-xs text-content-secondary">
                Request a dedicated architecture review and SOC2 Type II packet from Apex Cloud Global.
              </p>
              <div className="mt-4 space-y-3">
                {fields.map((f) => (
                  <div
                    key={f.id}
                    onClick={() => setSelectedId(f.id)}
                    className={cn(
                      'cursor-pointer rounded-md border p-2.5 transition-colors',
                      selectedId === f.id ? 'border-brand-primary bg-brand-soft/40' : 'border-transparent',
                    )}
                  >
                    <p className="mb-1 text-xs font-medium text-content-primary">{f.label}</p>
                    <Input readOnly value={f.placeholder} />
                  </div>
                ))}
                <label className="flex items-start gap-2 pt-1 text-xs text-content-secondary">
                  <input type="checkbox" aria-label="GDPR Consent" defaultChecked className="mt-0.5 h-4 w-4 accent-[#0F766E] dark:accent-[#2DD4BF]" />
                  <span>I consent to MATRIX CRM processing my inquiry under enterprise GDPR terms.</span>
                </label>
                <Button className="w-full">Submit Request</Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="min-w-0 self-start p-4 lg:col-span-3">
          <p className="text-sm font-semibold text-content-primary">Field Properties</p>
          <div className="mt-3 space-y-3">
            <FormField id="prop-label" label="Selected Label">
              <Input
                id="prop-label"
                value={activeField.label}
                onChange={(e) =>
                  setFields((prev) =>
                    prev.map((f) => (f.id === activeField.id ? { ...f, label: e.target.value } : f)),
                  )
                }
              />
            </FormField>
            <FormField id="prop-ph" label="Placeholder">
              <Input
                id="prop-ph"
                value={activeField.placeholder}
                onChange={(e) =>
                  setFields((prev) =>
                    prev.map((f) =>
                      f.id === activeField.id ? { ...f, placeholder: e.target.value } : f,
                    ),
                  )
                }
              />
            </FormField>
          </div>
        </Card>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 30. Form Preview & Publishing (Frame 1:9765)                               */
/* -------------------------------------------------------------------------- */

export function FormPreviewPublishingScreen(): React.JSX.Element {
  const [status, setStatus] = React.useState('Published');
  const [copied, setCopied] = React.useState(false);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Form Preview & Publishing"
        description="Verify live form appearance and manage public hosting URL and submission rules."
        breadcrumbs={[{ label: 'Forms', href: '/forms/builder' }, { label: 'Preview & Publishing' }]}
        actions={
          <Link href="/forms/builder">
            <Button variant="secondary" size="sm">Back to Builder</Button>
          </Link>
        }
      />

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="min-w-0 p-5 lg:col-span-7">
          <h2 className="text-lg font-semibold text-content-primary">Enterprise Demo &amp; Security Request</h2>
          <p className="mt-1 text-xs text-content-secondary">
            Request a dedicated architecture review and SOC2 Type II packet from Apex Cloud Global.
          </p>
          <form className="mt-4 space-y-3" onSubmit={(e) => e.preventDefault()}>
            <FormField id="prev-name" label="Full Name *">
              <Input id="prev-name" placeholder="e.g. Claire Vance" />
            </FormField>
            <FormField id="prev-email" label="Work Email *">
              <Input id="prev-email" type="email" placeholder="name@company.com" />
            </FormField>
            <FormField id="prev-comp" label="Company Name *">
              <Input id="prev-comp" placeholder="e.g. Vanguard Robotics" />
            </FormField>
            <FormField id="prev-scope" label="Deployment Scope">
              <Input id="prev-scope" defaultValue="250–1,000 seats (SAML + SOC2)" />
            </FormField>
            <Button type="submit" className="w-full">
              Preview Submit (Disabled in Preview)
            </Button>
          </form>
        </Card>

        <div className="min-w-0 space-y-5 lg:col-span-5">
          <Card className="space-y-3 p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-content-primary">Status &amp; Public URL</p>
              <StatusBadge status={status} />
            </div>
            <SelectControl ariaLabel="Form lifecycle status" value={status} onChange={setStatus} options={['Published', 'Draft', 'Paused']} />
            <div className="flex items-center gap-2">
              <Input readOnly value="https://forms.matrixcrm.io/f/soc2-review" className="font-mono text-xs" />
              <Button variant="secondary" size="sm" onClick={() => setCopied(true)}>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </Button>
            </div>
          </Card>

          <Card className="space-y-3 p-5 text-xs">
            <p className="text-sm font-semibold text-content-primary">Submission &amp; Redirect Settings</p>
            <div className="flex justify-between">
              <span className="text-content-secondary">Spam Protection</span>
              <span className="font-medium">Cloudflare Turnstile Ready</span>
            </div>
            <div className="flex justify-between">
              <span className="text-content-secondary">Post-submit redirect</span>
              <span className="font-mono">/thank-you</span>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 31. Form Submission Management (Frame 1:10118)                             */
/* -------------------------------------------------------------------------- */

const SUBMISSIONS = [
  { id: 'SUB-318', name: 'Claire Vance', email: 'c.vance@vanguardrobotics.io', company: 'Vanguard Robotics', scope: '250–1,000 seats', status: 'Converted', time: '14m ago' },
  { id: 'SUB-317', name: 'Dr. Maya Patel', email: 'm.patel@meridianhealth.org', company: 'Meridian Health', scope: 'HIPAA + SAML', status: 'Reviewed', time: '2h ago' },
  { id: 'SUB-316', name: 'Henrik Lindqvist', email: 'henrik@northstarlogistics.se', company: 'Northstar Logistics', scope: 'EU-West Tenancy', status: 'New', time: '5h ago' },
  { id: 'SUB-315', name: 'Sofia Morales', email: 'smorales@solsticeretail.com', company: 'Solstice Retail', scope: '80 seats · Okta', status: 'New', time: '1d ago' },
] as const;

export function FormSubmissionManagementScreen(): React.JSX.Element {
  const [selectedId, setSelectedId] = React.useState<string>(SUBMISSIONS[0].id);
  const active = SUBMISSIONS.find((s) => s.id === selectedId) ?? SUBMISSIONS[0];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Form Submission Management"
        description="Inspect inbound form submissions, review consent status, and convert qualified leads."
        breadcrumbs={[{ label: 'Forms', href: '/forms/builder' }, { label: 'Submissions' }]}
        actions={
          <Link href="/forms/builder">
            <Button variant="secondary" size="sm">Open Builder</Button>
          </Link>
        }
      />

      <KpiGrid
        columns={5}
        items={[
          { label: 'Total Submissions', value: '318' },
          { label: 'New', value: '42', valueTone: 'brand' },
          { label: 'Reviewed', value: '124' },
          { label: 'Converted', value: '138', valueTone: 'success' },
          { label: 'Spam', value: '14', valueTone: 'danger' },
        ]}
      />

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="min-w-0 overflow-hidden lg:col-span-8">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Submitter</TableHead>
                <TableHead>Company</TableHead>
                <TableHead>Scope</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Submitted</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {SUBMISSIONS.map((sub) => (
                <TableRow
                  key={sub.id}
                  onClick={() => setSelectedId(sub.id)}
                  className={cn('cursor-pointer', sub.id === active.id && 'bg-brand-soft/60')}
                >
                  <TableCell>
                    <p className="font-medium text-content-primary">{sub.name}</p>
                    <p className="font-mono text-xs text-content-secondary">{sub.email}</p>
                  </TableCell>
                  <TableCell>{sub.company}</TableCell>
                  <TableCell className="text-xs text-content-secondary">{sub.scope}</TableCell>
                  <TableCell><StatusBadge status={sub.status} /></TableCell>
                  <TableCell className="text-right font-mono text-xs text-content-secondary">{sub.time}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>

        <Card className="min-w-0 self-start lg:col-span-4">
          <CardHeader className="border-b border-line px-5 py-4">
            <CardTitle className="text-[15px] font-semibold">Submission Details · {active.id}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 p-5 text-xs">
            <div className="flex justify-between"><span className="text-content-secondary">Contact</span><span className="font-semibold">{active.name}</span></div>
            <div className="flex justify-between"><span className="text-content-secondary">Email</span><span className="font-mono">{active.email}</span></div>
            <div className="flex justify-between"><span className="text-content-secondary">Company</span><span>{active.company}</span></div>
            <div className="flex justify-between"><span className="text-content-secondary">Requested Scope</span><span>{active.scope}</span></div>
            <div className="flex justify-between"><span className="text-content-secondary">GDPR Consent</span><Badge variant="success">Verified</Badge></div>
            <div className="flex gap-2 pt-3">
              <Button variant="secondary" size="sm" className="flex-1">Mark Reviewed</Button>
              <Button size="sm" className="flex-1">Convert to Deal</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
