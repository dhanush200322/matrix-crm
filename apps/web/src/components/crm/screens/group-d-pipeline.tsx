'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowUp, Plus, Send } from 'lucide-react';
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
  SearchInput,
  SelectControl,
  StatusBadge,
  SvgAreaLineChart,
  SvgBarChart,
  TimelineFeed,
  ViewStatePreviewBar,
  type KpiMetricItem,
  type PreviewViewState,
} from '@/components/crm/crm-primitives';

interface DealCard {
  id: string;
  title: string;
  account: string;
  value: string;
  stage: string;
  owner: string;
  closeDate: string;
  probability: string;
}

const PIPELINE_STAGES = [
  '1. New Lead',
  '2. Qualified',
  '3. Discovery',
  '4. Proposal Sent',
  '5. Negotiation',
  '6. Won',
  '7. Lost',
] as const;

const INITIAL_DEALS: readonly DealCard[] = [
  { id: 'OPP-901', title: 'Global Clinical Trial CRM', account: 'Helios BioLabs', value: '$118,000', stage: '1. New Lead', owner: 'Elena Rostova', closeDate: 'Feb 14, 2027', probability: '15%' },
  { id: 'OPP-902', title: 'Core Platform Annual License', account: 'Kestrel FinTech', value: '$84,000', stage: '2. Qualified', owner: 'Elena Rostova', closeDate: 'Jan 28, 2027', probability: '30%' },
  { id: 'OPP-903', title: 'Multi-Region Webhook Relay', account: 'Northstar Logistics', value: '$96,400', stage: '3. Discovery', owner: 'Marcus Chen', closeDate: 'Jan 18, 2027', probability: '45%' },
  { id: 'OPP-905', title: 'Enterprise HIPAA Suite', account: 'Meridian Health', value: '$184,000', stage: '4. Proposal Sent', owner: 'Priya Nair', closeDate: 'Jan 30, 2027', probability: '65%' },
  { id: 'OPP-904', title: 'EMEA Robotics Ops Expansion', account: 'Vanguard Robotics', value: '$142,000', stage: '5. Negotiation', owner: 'Elena Rostova', closeDate: 'Dec 20, 2026', probability: '85%' },
  { id: 'OPP-890', title: 'Plant Telemetry & Portal', account: 'Apex Manufacturing', value: '$210,000', stage: '6. Won', owner: 'Marcus Chen', closeDate: 'Nov 29, 2026', probability: '100%' },
  { id: 'OPP-884', title: 'Store Operations Hub', account: 'Solstice Retail', value: '$52,000', stage: '7. Lost', owner: 'Priya Nair', closeDate: 'Nov 22, 2026', probability: '0%' },
];

const PIPELINE_KPIS: readonly KpiMetricItem[] = [
  { label: 'Total Opportunities', value: '24', subtext: '19 open · 3 won · 2 lost' },
  { label: 'Pipeline Value', value: '$1.84M', badge: 'Unweighted', subtext: 'Unweighted open deal total' },
  { label: 'Weighted Forecast', value: '$912.4K', badge: 'Estimate', badgeVariant: 'default', subtext: 'Stage-probability weighted', valueTone: 'brand' },
  { label: 'Q4 Commit', value: '$684.0K', badge: 'Committed', badgeVariant: 'success', subtext: 'Commit + closed won Q4' },
];

/* -------------------------------------------------------------------------- */
/* 22. Sales Pipeline Board (Frame 1:6192)                                    */
/* -------------------------------------------------------------------------- */

export function SalesPipelineBoardScreen(): React.JSX.Element {
  const [pipeline, setPipeline] = React.useState('New Business');
  const [ownerFilter, setOwnerFilter] = React.useState('Owner: All');
  const [dateRange, setDateRange] = React.useState('Q4 2026');
  const [savedView, setSavedView] = React.useState('Saved View: Enterprise Deals');
  const [search, setSearch] = React.useState('');
  const [viewState, setViewState] = React.useState<PreviewViewState>('ready');
  const [deals, setDeals] = React.useState<DealCard[]>([...INITIAL_DEALS]);
  const [createOpen, setCreateOpen] = React.useState(false);

  const visibleDeals = deals.filter((d) => {
    const q = search.trim().toLowerCase();
    if (q && !d.title.toLowerCase().includes(q) && !d.account.toLowerCase().includes(q)) {
      return false;
    }
    if (ownerFilter !== 'Owner: All' && `Owner: ${d.owner}` !== ownerFilter) {
      return false;
    }
    return true;
  });

  function moveDeal(id: string, nextStage: string): void {
    setDeals((prev) => prev.map((d) => (d.id === id ? { ...d, stage: nextStage } : d)));
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Sales Pipeline Board"
        description="Manage opportunities across structured lifecycle stages and review weighted pipeline."
        breadcrumbs={[{ label: 'Sales Pipeline', href: '/pipeline' }, { label: 'Board' }]}
        actions={
          <>
            <SelectControl
              ariaLabel="Select pipeline"
              value={pipeline}
              onChange={setPipeline}
              options={['New Business', 'Enterprise Expansion', 'EMEA Strategic']}
            />
            <Link href="/pipeline/builder">
              <Button variant="secondary" size="sm">
                Stage builder
              </Button>
            </Link>
            <Link href="/pipeline/analytics">
              <Button variant="secondary" size="sm">
                Forecast &amp; Analytics
              </Button>
            </Link>
            <Button size="sm" onClick={() => setCreateOpen(true)}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Create opportunity</span>
            </Button>
          </>
        }
      />

      <KpiGrid items={PIPELINE_KPIS} columns={4} />

      <Card className="p-4">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <SearchInput value={search} onChange={setSearch} placeholder="Search opportunities..." className="min-w-[200px]" />
            <SelectControl
              ariaLabel="Owner filter"
              value={ownerFilter}
              onChange={setOwnerFilter}
              options={['Owner: All', 'Owner: Elena Rostova', 'Owner: Marcus Chen', 'Owner: Priya Nair']}
            />
            <SelectControl
              ariaLabel="Date range filter"
              value={dateRange}
              onChange={setDateRange}
              options={['Q4 2026', 'Q1 2027', 'All dates']}
            />
            <SelectControl
              ariaLabel="Saved view"
              value={savedView}
              onChange={setSavedView}
              options={['Saved View: Enterprise Deals', 'Saved View: Commit Only', 'Saved View: Closing This Month']}
            />
          </div>
          <ViewStatePreviewBar state={viewState} onChange={setViewState} />
        </div>
      </Card>

      <PreviewStateGate
        state={viewState}
        screenName="Sales Pipeline"
        onReset={() => setViewState('ready')}
      >
        <div className="overflow-x-auto pb-2">
          <div className="grid min-w-[1120px] grid-cols-7 gap-3">
            {PIPELINE_STAGES.map((stage) => {
              const stageDeals = visibleDeals.filter((d) => d.stage === stage);
              return (
                <div
                  key={stage}
                  className="flex flex-col rounded-lg border border-line bg-surface-canvas p-2.5"
                >
                  <div className="mb-2.5 flex items-center justify-between border-b border-line pb-2">
                    <span className="truncate text-xs font-semibold text-content-primary">
                      {stage}
                    </span>
                    <Badge variant="neutral" className="font-mono">
                      {stageDeals.length}
                    </Badge>
                  </div>
                  <div className="space-y-2.5">
                    {stageDeals.map((deal) => (
                      <Card key={deal.id} className="p-3">
                        <Link
                          href={`/pipeline/opportunities/${deal.id}`}
                          className="block text-xs font-semibold text-brand-primary hover:underline dark:text-brand-accent"
                        >
                          {deal.title}
                        </Link>
                        <p className="mt-1 text-xs font-medium text-content-primary">{deal.account}</p>
                        <p className="mt-1 font-mono text-xs font-semibold text-content-primary">
                          {deal.value}
                        </p>
                        <p className="mt-0.5 text-[11px] text-content-secondary">
                          {deal.owner} · {deal.probability}
                        </p>
                        <div className="mt-2.5">
                          <select
                            aria-label={`Move stage for ${deal.account}`}
                            value={deal.stage}
                            onChange={(e) => moveDeal(deal.id, e.target.value)}
                            className="h-7 w-full rounded border border-line bg-surface-canvas px-2 text-[11px] text-content-primary outline-none focus:border-brand-accent"
                          >
                            {PIPELINE_STAGES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </PreviewStateGate>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogHeader>
          <DialogTitle>Create Sales Opportunity (UI Preview)</DialogTitle>
          <DialogDescription>Preview form for adding a deal to {pipeline}.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <FormField id="opp-title" label="Opportunity Name">
            <Input id="opp-title" placeholder="Enterprise Seat Expansion Q1" />
          </FormField>
          <FormField id="opp-val" label="Estimated Deal Value">
            <Input id="opp-val" placeholder="$120,000" />
          </FormField>
        </div>
        <DialogFooter>
          <Button variant="secondary" size="sm" onClick={() => setCreateOpen(false)}>
            Close
          </Button>
          <Button size="sm" onClick={() => setCreateOpen(false)}>
            Done Preview
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 23. Pipeline & Stage Builder (Frame 1:6694)                                */
/* -------------------------------------------------------------------------- */

export function PipelineStageBuilderScreen(): React.JSX.Element {
  const [selectedPipeline, setSelectedPipeline] = React.useState('New Business');
  const [stage5Name, setStage5Name] = React.useState('Negotiation');
  const [warnOpen, setWarnOpen] = React.useState(false);

  const [stages, setStages] = React.useState([
    { id: 's1', name: 'Proposal Sent', summary: 'Proposal delivered & technical sponsor confirmed' },
    { id: 's2', name: 'Negotiation', summary: 'MSA redlines approved & procurement sign-off · Deal Value, Expected Close, Legal Contact' },
    { id: 's3', name: 'Won & Lost Outcomes', summary: 'Requires close reason & final contract value' },
  ]);

  function swap(idx: number, dir: -1 | 1): void {
    const target = idx + dir;
    if (target < 0 || target >= stages.length) return;
    setStages((prev) => {
      const next = [...prev];
      const a = next[idx];
      const b = next[target];
      if (a && b) {
        next[idx] = b;
        next[target] = a;
      }
      return next;
    });
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Pipeline & Stage Builder"
        description="Configure multi-stage pipelines, transition requirements, and close validation rules."
        breadcrumbs={[{ label: 'Sales Pipeline', href: '/pipeline' }, { label: 'Stage Builder' }]}
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={() => setWarnOpen(true)}>
              Deactivate stage
            </Button>
            <Button size="sm">Save pipeline</Button>
          </>
        }
      />

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="min-w-0 space-y-5 lg:col-span-4">
          <Card>
            <CardHeader className="border-b border-line px-5 py-4">
              <CardTitle className="text-[15px] font-semibold">Pipelines (3)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 p-4">
              {['New Business', 'Enterprise Expansion', 'EMEA Strategic'].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setSelectedPipeline(p)}
                  className={cn(
                    'w-full rounded-md border px-3.5 py-3 text-left text-xs font-medium transition-colors',
                    selectedPipeline === p
                      ? 'border-brand-primary bg-brand-soft text-brand-deep dark:border-brand-accent dark:bg-surface-elevated dark:text-brand-accent'
                      : 'border-line bg-surface hover:bg-surface-canvas',
                  )}
                >
                  <p className="font-semibold">{p}</p>
                  <p className="mt-0.5 text-content-secondary">7 active stages · Enterprise Sales</p>
                </button>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b border-line px-5 py-4">
              <CardTitle className="text-[15px] font-semibold">Pipeline settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 p-5">
              <FormField id="pipe-name" label="Pipeline name">
                <Input id="pipe-name" value={selectedPipeline} onChange={(e) => setSelectedPipeline(e.target.value)} />
              </FormField>
              <FormField id="pipe-team" label="Team ownership">
                <Input id="pipe-team" defaultValue="Enterprise Sales" />
              </FormField>
              <FormField id="pipe-desc" label="Description">
                <textarea
                  id="pipe-desc"
                  rows={3}
                  defaultValue="Net-new enterprise logos and multi-year expansion contracts."
                  className="w-full rounded-md border border-line bg-surface p-2.5 text-xs text-content-primary outline-none focus:border-brand-accent dark:bg-surface-canvas"
                />
              </FormField>
            </CardContent>
          </Card>
        </div>

        <Card className="min-w-0 lg:col-span-8">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-line px-5 py-4">
            <CardTitle className="text-[15px] font-semibold">
              Editable Stage Builder &amp; Transition Validation
            </CardTitle>
            <Button size="sm" variant="secondary">
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add stage</span>
            </Button>
          </CardHeader>
          <CardContent className="space-y-4 p-5">
            {stages.map((st, idx) => (
              <div key={st.id} className="rounded-lg border border-line bg-surface-canvas/70 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {st.id === 's2' ? (
                    <Input
                      aria-label="Stage 5 name"
                      value={stage5Name}
                      onChange={(e) => setStage5Name(e.target.value)}
                      className="h-8 max-w-xs"
                    />
                  ) : (
                    <p className="text-sm font-semibold text-content-primary">{st.name}</p>
                  )}
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="secondary"
                      size="icon"
                      aria-label="Move stage up"
                      onClick={() => swap(idx, -1)}
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      size="icon"
                      aria-label="Move stage down"
                      onClick={() => swap(idx, 1)}
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </Button>
                    {st.id === 's2' && (
                      <Button variant="danger" size="sm" onClick={() => setWarnOpen(true)}>
                        Deactivate
                      </Button>
                    )}
                  </div>
                </div>
                <p className="mt-2 text-xs text-content-secondary">{st.summary}</p>
              </div>
            ))}

            <div className="space-y-2.5 border-t border-line pt-4">
              <h3 className="text-sm font-semibold text-content-primary">Transition validation rules</h3>
              <label className="flex items-center gap-2.5 text-xs text-content-primary">
                <input
                  type="checkbox"
                  defaultChecked
                  className="h-4 w-4 rounded border-line accent-[#0F766E] dark:accent-[#2DD4BF]"
                />
                <span>Require Legal Contact and Deal Value before advancing to Negotiation</span>
              </label>
              <label className="flex items-center gap-2.5 text-xs text-content-primary">
                <input
                  type="checkbox"
                  defaultChecked
                  className="h-4 w-4 rounded border-line accent-[#0F766E] dark:accent-[#2DD4BF]"
                />
                <span>Require Close Reason when marking an opportunity Won or Lost</span>
              </label>
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={warnOpen} onOpenChange={setWarnOpen}>
        <DialogHeader>
          <DialogTitle>Deactivate Pipeline Stage</DialogTitle>
          <DialogDescription>
            4 active opportunities currently sit in {stage5Name}. Reassign existing opportunities before disabling this stage.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="secondary" size="sm" onClick={() => setWarnOpen(false)}>
            Cancel
          </Button>
          <Button variant="danger" size="sm" onClick={() => setWarnOpen(false)}>
            Confirm Preview
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 24. Opportunity Details (Frame 1:7063)                                     */
/* -------------------------------------------------------------------------- */

export function OpportunityDetailsScreen({ dealId }: { dealId: string }): React.JSX.Element {
  const deal = INITIAL_DEALS.find((d) => d.id === dealId) ?? INITIAL_DEALS[4]!;
  const [stage, setStage] = React.useState(deal.stage);
  const [note, setNote] = React.useState('');

  return (
    <div className="space-y-5">
      <PageHeader
        title={`${deal.title} · ${deal.account}`}
        description={`Opportunity ${deal.id} · Estimated value ${deal.value} · Close target ${deal.closeDate}`}
        breadcrumbs={[{ label: 'Sales Pipeline', href: '/pipeline' }, { label: deal.id }]}
        actions={
          <>
            <SelectControl
              ariaLabel="Move to stage"
              value={stage}
              onChange={setStage}
              options={PIPELINE_STAGES}
            />
            <Button size="sm">Move stage</Button>
          </>
        }
      />

      <Card className="p-4">
        <div className="flex gap-1.5 overflow-x-auto">
          {PIPELINE_STAGES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStage(st)}
              className={cn(
                'shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                st === stage
                  ? 'bg-[var(--matrix-primary)] text-[var(--matrix-primary-fg)]'
                  : 'bg-surface-canvas text-content-secondary hover:text-content-primary',
              )}
            >
              {st}
            </button>
          ))}
        </div>
      </Card>

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="min-w-0 space-y-5 lg:col-span-8">
          <Card className="flex flex-col gap-3 border-brand-mint/40 bg-brand-soft p-4 dark:bg-surface-elevated sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs">
              <p className="font-semibold text-brand-deep dark:text-brand-accent">
                Next Scheduled Activity · Dec 08 Legal Review
              </p>
              <p className="text-content-secondary">Finalize EMEA seat schedule with Claire Vance &amp; David Kim.</p>
            </div>
            <Link href="/appointments">
              <Button size="sm" variant="secondary">
                Open schedule
              </Button>
            </Link>
          </Card>

          <Card>
            <CardHeader className="border-b border-line px-5 py-4">
              <CardTitle className="text-[15px] font-semibold">Activity timeline</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 p-5">
              <TimelineFeed
                entries={[
                  {
                    id: 'op-1',
                    title: 'MSA Addendum Requested',
                    timestamp: '14m ago',
                    detail: 'Confirmed 25 additional EMEA seats and requested final MSA addendum for legal sign-off.',
                  },
                  {
                    id: 'op-2',
                    title: 'Pricing Tier Alignment',
                    timestamp: '2d ago',
                    detail: 'Reviewed volume tier discount with Claire Vance and David Kim (Procurement).',
                  },
                  {
                    id: 'op-3',
                    title: 'Technical SCIM Sign-off',
                    timestamp: '5d ago',
                    detail: 'Kenji Takahashi verified Okta SCIM provisioning for new EMEA subsidiaries.',
                  },
                ]}
              />

              <div className="space-y-2.5 border-t border-line pt-4">
                <p className="text-xs font-semibold text-content-primary">Internal notes &amp; comments</p>
                <textarea
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Add an internal deal note..."
                  className="w-full rounded-md border border-line bg-surface p-3 text-xs text-content-primary outline-none focus:border-brand-accent dark:bg-surface-canvas"
                />
                <Button type="button" size="sm" onClick={() => setNote('')}>
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Save note</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="overflow-hidden">
            <CardHeader className="border-b border-line px-5 py-4">
              <CardTitle className="text-[15px] font-semibold">Stage history</CardTitle>
            </CardHeader>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Stage</TableHead>
                  <TableHead>Entered</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Owner</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-medium">5. Negotiation</TableCell>
                  <TableCell className="font-mono text-xs">Nov 28, 2026</TableCell>
                  <TableCell className="font-mono text-xs">6 days</TableCell>
                  <TableCell>{deal.owner}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">4. Proposal Sent</TableCell>
                  <TableCell className="font-mono text-xs">Nov 14, 2026</TableCell>
                  <TableCell className="font-mono text-xs">14 days</TableCell>
                  <TableCell>{deal.owner}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </Card>
        </div>

        <Card className="min-w-0 self-start lg:col-span-4">
          <CardHeader className="border-b border-line px-5 py-4">
            <CardTitle className="text-[15px] font-semibold">Deal Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 p-5 text-xs">
            <div className="flex justify-between">
              <span className="text-content-secondary">Amount</span>
              <span className="font-mono font-semibold">{deal.value}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-content-secondary">Probability</span>
              <span className="font-mono font-semibold">{deal.probability}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-content-secondary">Owner</span>
              <span className="font-medium">{deal.owner}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-content-secondary">Expected Close</span>
              <span className="font-mono">{deal.closeDate}</span>
            </div>
            <div className="pt-2">
              <Link href="/customers/c-vanguard-claire">
                <Button variant="secondary" size="sm" className="w-full">
                  Open Customer 360
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 25. Pipeline Analytics & Forecast (Frame 1:7442)                           */
/* -------------------------------------------------------------------------- */

export function PipelineAnalyticsScreen(): React.JSX.Element {
  const [range, setRange] = React.useState('Q4 2026');
  const [pipe, setPipe] = React.useState('New Business');

  return (
    <div className="space-y-5">
      <PageHeader
        title="Pipeline Analytics & Forecast"
        description="Analyze stage conversion velocity, weighted forecast commitments, and closed win/loss outcomes."
        breadcrumbs={[{ label: 'Sales Pipeline', href: '/pipeline' }, { label: 'Analytics & Forecast' }]}
        actions={
          <div className="flex flex-wrap gap-2">
            <SelectControl ariaLabel="Date range" value={range} onChange={setRange} options={['Q4 2026', 'Q1 2027', 'FY 2026']} />
            <SelectControl ariaLabel="Pipeline filter" value={pipe} onChange={setPipe} options={['New Business', 'Enterprise Expansion']} />
          </div>
        }
      />

      <KpiGrid
        columns={4}
        items={[
          { label: 'Total Opportunities', value: '24', subtext: '19 open · 3 won · 2 lost' },
          { label: 'Total Pipeline Value', value: '$1.84M', subtext: 'Verified unweighted total' },
          { label: 'Weighted Forecast', value: '$912.4K', badge: 'Estimate', subtext: 'Estimate only · Not guaranteed revenue', valueTone: 'brand' },
          { label: 'Win Rate', value: '38.4%', badge: '45d cycle', badgeVariant: 'success', subtext: 'Avg cycle: 45 days' },
        ]}
      />

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader className="border-b border-line px-5 py-4">
            <CardTitle className="text-[15px] font-semibold">Pipeline stage distribution</CardTitle>
          </CardHeader>
          <CardContent className="p-5">
            <SvgBarChart
              bars={[
                { label: '1. New Lead', value: 420, displayValue: '$420K' },
                { label: '2. Qualified', value: 360, displayValue: '$360K' },
                { label: '3. Discovery', value: 310, displayValue: '$310K' },
                { label: '4. Proposal Sent', value: 410, displayValue: '$410K' },
                { label: '5. Negotiation', value: 340, displayValue: '$340K', tone: 'brand' },
              ]}
            />
          </CardContent>
        </Card>

        <SvgAreaLineChart
          title="Weighted revenue forecast"
          subtitle="Monthly weighted commit projection across Q4"
          labels={['Oct', 'Nov', 'Dec']}
          yTicks={['$1.0M', '$750K', '$500K']}
          primarySeries={[540, 720, 912.4]}
          primaryLabel="Weighted Forecast ($K)"
        />
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="min-w-0 overflow-hidden lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-line px-5 py-4">
            <CardTitle className="text-[15px] font-semibold">Top Opportunities</CardTitle>
            <Link href="/pipeline" className="text-xs font-medium text-brand-primary hover:underline dark:text-brand-accent">
              Open board
            </Link>
          </CardHeader>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Opportunity</TableHead>
                <TableHead>Stage</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead className="text-right">Value</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {INITIAL_DEALS.slice(3, 6).map((d) => (
                <TableRow key={d.id}>
                  <TableCell>
                    <Link href={`/pipeline/opportunities/${d.id}`} className="font-medium text-brand-primary hover:underline dark:text-brand-accent">
                      {d.title}
                    </Link>
                    <p className="text-xs text-content-secondary">{d.account}</p>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={d.stage} />
                  </TableCell>
                  <TableCell className="text-xs">{d.owner}</TableCell>
                  <TableCell className="text-right font-mono text-xs font-semibold">{d.value}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>

        <Card className="min-w-0 lg:col-span-5">
          <CardHeader className="border-b border-line px-5 py-4">
            <CardTitle className="text-[15px] font-semibold">Owner performance &amp; loss reasons</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 p-5 text-xs">
            <div className="rounded-md border border-line bg-surface-canvas px-3.5 py-2.5 font-medium text-content-primary">
              Won vs Lost: <span className="font-mono text-emerald-700 dark:text-emerald-400">$210K Won</span> ·{' '}
              <span className="font-mono text-red-600 dark:text-red-400">$52K Lost</span>
            </div>
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-content-secondary">
                Lost opportunity reasons
              </p>
              <SvgBarChart
                bars={[
                  { label: 'Missing EU-Central data residency', value: 52, displayValue: '52%', tone: 'warning' },
                  { label: 'Procurement cycle deferred to Q1', value: 31, displayValue: '31%' },
                  { label: 'Budget freeze', value: 17, displayValue: '17%' },
                ]}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
