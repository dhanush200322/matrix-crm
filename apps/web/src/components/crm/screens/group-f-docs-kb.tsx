'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowUp, BookOpen, FileText, Plus, Upload } from 'lucide-react';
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
  ViewStatePreviewBar,
  type PreviewViewState,
} from '@/components/crm/crm-primitives';

const DOCUMENTS = [
  { id: 'DOC-2027-01', name: 'Acme_Technologies_MSA_2027.pdf', category: 'Contracts', customer: 'Acme Technologies', size: '2.4 MB', version: 'v3.2', status: 'Signed', updated: 'Dec 02, 2026' },
  { id: 'DOC-2026-14', name: 'SOC2_Type_II_Attestation_2026.pdf', category: 'Compliance', customer: 'Global Vault', size: '5.1 MB', version: 'v2.0', status: 'Verified', updated: 'Nov 24, 2026' },
  { id: 'DOC-2026-29', name: 'Vertex_SAML_Rollout_Runbook.docx', category: 'Runbooks', customer: 'Vertex Systems', size: '840 KB', version: 'v1.4', status: 'Published', updated: 'Nov 19, 2026' },
  { id: 'DOC-2026-33', name: 'BluePeak_Q1_Expansion_Pricing.xlsx', category: 'Pricing', customer: 'BluePeak Industries', size: '410 KB', version: 'v1.1', status: 'Pending Review', updated: 'Dec 01, 2026' },
] as const;

/* -------------------------------------------------------------------------- */
/* 32. Document Management (Frame 1:10544)                                    */
/* -------------------------------------------------------------------------- */

export function DocumentManagementScreen(): React.JSX.Element {
  const [viewState, setViewState] = React.useState<PreviewViewState>('ready');
  const [search, setSearch] = React.useState('');
  const [category, setCategory] = React.useState('Category: All');
  const [sortBy, setSortBy] = React.useState('Sort: Recent');
  const [uploadOpen, setUploadOpen] = React.useState(false);

  const rows = DOCUMENTS.filter((d) => {
    const q = search.trim().toLowerCase();
    if (q && !d.name.toLowerCase().includes(q) && !d.customer.toLowerCase().includes(q)) return false;
    if (category !== 'Category: All' && `Category: ${d.category}` !== category) return false;
    return true;
  });

  return (
    <div className="space-y-5">
      <PageHeader
        title="Document Management"
        description="Manage customer MSAs, compliance packets, runbooks, and versioned deliverables."
        breadcrumbs={[{ label: 'Documents', href: '/documents' }, { label: 'Library' }]}
        actions={
          <>
            <ViewStatePreviewBar state={viewState} onChange={setViewState} />
            <Button size="sm" onClick={() => setUploadOpen(true)}>
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Upload document</span>
            </Button>
          </>
        }
      />

      <PreviewStateGate state={viewState} screenName="Document Management" onReset={() => setViewState('ready')}>
        <div className="space-y-5">
          <KpiGrid
            columns={4}
            items={[
              { label: 'Total Documents', value: '48', subtext: 'Across active workspaces' },
              { label: 'Security & Compliance', value: '14', badge: 'SOC2 / DPA', badgeVariant: 'success', subtext: 'Encrypted customer vaults' },
              { label: 'Customer Shared', value: '22', badge: 'Portal', subtext: 'Visible in Customer Portal' },
              { label: 'Pending Review', value: '5', badge: 'Action', badgeVariant: 'warning', subtext: 'Awaiting legal sign-off' },
            ]}
          />

          <Card className="space-y-4 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <SearchInput value={search} onChange={setSearch} placeholder="Search documents..." />
              <SelectControl ariaLabel="Filter by category" value={category} onChange={setCategory} options={['Category: All', 'Category: Contracts', 'Category: Compliance', 'Category: Runbooks', 'Category: Pricing']} />
              <SelectControl ariaLabel="Sort documents" value={sortBy} onChange={setSortBy} options={['Sort: Recent', 'Sort: Name A–Z', 'Sort: Largest']} />
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>File Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Size</TableHead>
                  <TableHead>Version</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Updated</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((doc) => (
                  <TableRow key={doc.id}>
                    <TableCell>
                      <Link href={`/documents/${doc.id}`} className="font-mono text-xs font-semibold text-brand-primary hover:underline dark:text-brand-accent">
                        {doc.name}
                      </Link>
                    </TableCell>
                    <TableCell className="text-xs">{doc.category}</TableCell>
                    <TableCell className="text-xs font-medium">{doc.customer}</TableCell>
                    <TableCell className="font-mono text-xs text-content-secondary">{doc.size}</TableCell>
                    <TableCell className="font-mono text-xs">{doc.version}</TableCell>
                    <TableCell><StatusBadge status={doc.status} /></TableCell>
                    <TableCell className="font-mono text-xs text-content-secondary">{doc.updated}</TableCell>
                    <TableCell className="text-right">
                      <Link href={`/documents/${doc.id}`}>
                        <Button size="sm" variant="secondary">Inspect</Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </div>
      </PreviewStateGate>

      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogHeader>
          <DialogTitle>Upload Workspace Document (UI Preview)</DialogTitle>
          <DialogDescription>Select category and customer access scope for versioned document storage.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <FormField id="doc-title" label="File Name">
            <Input id="doc-title" placeholder="Acme_DPA_Addendum_2027.pdf" />
          </FormField>
        </div>
        <DialogFooter>
          <Button variant="secondary" size="sm" onClick={() => setUploadOpen(false)}>Close</Button>
          <Button size="sm" onClick={() => setUploadOpen(false)}>Preview Done</Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 35. Document Details & Version History (Frame 1:11587)                     */
/* -------------------------------------------------------------------------- */

export function DocumentDetailsScreen({ docId }: { docId: string }): React.JSX.Element {
  const doc = DOCUMENTS.find((d) => d.id === docId) ?? DOCUMENTS[0];

  return (
    <div className="space-y-5">
      <PageHeader
        title={doc.name}
        description={`Document ${doc.id} · ${doc.category} · ${doc.version}`}
        breadcrumbs={[{ label: 'Documents', href: '/documents' }, { label: doc.id }]}
        actions={
          <>
            <Button variant="secondary" size="sm">Upload new version</Button>
            <Button size="sm">Download file</Button>
          </>
        }
      />

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="min-w-0 lg:col-span-7">
          <CardHeader className="border-b border-line px-5 py-4">
            <CardTitle className="text-[15px] font-semibold">Document Preview</CardTitle>
          </CardHeader>
          <CardContent className="bg-surface-canvas p-5">
            <div className="space-y-4 rounded-lg border border-line bg-surface p-6 text-xs leading-relaxed text-content-primary shadow-sm">
              <div className="flex items-center gap-2 border-b border-line pb-3">
                <FileText className="h-4 w-4 text-brand-primary" aria-hidden="true" />
                <span className="font-mono font-semibold">{doc.name}</span>
              </div>
              <p>
                This Master Services Agreement is entered into as of December 02, 2026 between Apex
                Cloud Global and Acme Technologies for multi-tenant enterprise CRM licensing (1,200
                seats).
              </p>
              <p className="rounded-md bg-surface-canvas p-3">
                <strong>Section 4.2 — Data Residency &amp; SOC2:</strong> EU-Central &amp; US-East
                encrypted storage.
              </p>
              <p className="rounded-md bg-surface-canvas p-3">
                <strong>Section 7.1 — SLA Commitment:</strong> 99.95% uptime guarantee with 15-min
                P1 response.
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="min-w-0 space-y-5 lg:col-span-5">
          <Card>
            <CardHeader className="border-b border-line px-5 py-4">
              <CardTitle className="text-[15px] font-semibold">Metadata &amp; Linked Records</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 p-5 text-xs">
              <div className="flex justify-between"><span className="text-content-secondary">Customer</span><span className="font-semibold">{doc.customer}</span></div>
              <div className="flex justify-between"><span className="text-content-secondary">Status</span><StatusBadge status={doc.status} /></div>
              <div className="flex justify-between"><span className="text-content-secondary">Size</span><span className="font-mono">{doc.size}</span></div>
              <div className="flex justify-between"><span className="text-content-secondary">Linked Contract</span><Link href="/contracts/CNT-2026-041" className="font-mono text-brand-primary hover:underline">CNT-2026-041</Link></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b border-line px-5 py-4">
              <CardTitle className="text-[15px] font-semibold">Version History</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 p-5 text-xs">
              <div className="flex items-center justify-between border-b border-line pb-2">
                <div>
                  <p className="font-mono font-semibold">v3.2 · Current</p>
                  <p className="text-content-secondary">Legal countersignature uploaded · Elena Rostova</p>
                </div>
                <span className="font-mono text-content-secondary">Dec 02</span>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-mono font-semibold">v3.1</p>
                  <p className="text-content-secondary">EU-Central DPA addendum inserted</p>
                </div>
                <span className="font-mono text-content-secondary">Nov 29</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 33. Customer Onboarding Dashboard (Frame 1:10931)                          */
/* -------------------------------------------------------------------------- */

const ONBOARDING_CASES = [
  { id: 'ONB-101', account: 'Acme Technologies', template: 'Enterprise SAML & Multi-Site', owner: 'Elena Rostova', stage: 'In Progress', completion: '72%', due: 'Dec 15, 2026' },
  { id: 'ONB-102', account: 'Nova Solutions', template: 'Mid-Market 30-Day Launch', owner: 'Priya Nair', stage: 'In Progress', completion: '48%', due: 'Dec 21, 2026' },
  { id: 'ONB-103', account: 'Vertex Systems', template: 'Enterprise SAML & Multi-Site', owner: 'Marcus Chen', stage: 'Blocked', completion: '35%', due: 'Dec 12, 2026' },
  { id: 'ONB-104', account: 'BluePeak Industries', template: 'Mid-Market 30-Day Launch', owner: 'Elena Rostova', stage: 'Completed', completion: '100%', due: 'Nov 28, 2026' },
] as const;

export function OnboardingDashboardScreen(): React.JSX.Element {
  const [templateFilter, setTemplateFilter] = React.useState('Template: All');
  const filtered = ONBOARDING_CASES.filter(
    (c) => templateFilter === 'Template: All' || c.template === templateFilter,
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Customer Onboarding Dashboard"
        description="Track enterprise customer go-live milestones, blockers, and template velocity."
        breadcrumbs={[{ label: 'Onboarding Hub', href: '/onboarding-hub' }, { label: 'Cases' }]}
        actions={
          <>
            <Link href="/onboarding-hub/templates">
              <Button variant="secondary" size="sm">Template builder</Button>
            </Link>
            <Link href="/onboarding-hub/ONB-101">
              <Button size="sm">Inspect active plan</Button>
            </Link>
          </>
        }
      />

      <KpiGrid
        columns={5}
        items={[
          { label: 'TOTAL CASES', value: '38' },
          { label: 'IN PROGRESS', value: '19', valueTone: 'brand' },
          { label: 'COMPLETED', value: '14', valueTone: 'success' },
          { label: 'BLOCKED', value: '3', valueTone: 'danger' },
          { label: 'OVERDUE', value: '2', valueTone: 'danger' },
        ]}
      />

      <Card className="overflow-hidden">
        <CardHeader className="flex flex-col gap-3 space-y-0 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-[15px] font-semibold">Onboarding Cases</CardTitle>
          <SelectControl
            ariaLabel="Filter by template"
            value={templateFilter}
            onChange={setTemplateFilter}
            options={['Template: All', 'Enterprise SAML & Multi-Site', 'Mid-Market 30-Day Launch']}
          />
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer</TableHead>
              <TableHead>Template</TableHead>
              <TableHead>Owner</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Completion</TableHead>
              <TableHead>Target Date</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((c) => (
              <TableRow key={c.id}>
                <TableCell>
                  <Link href={`/onboarding-hub/${c.id}`} className="font-medium text-brand-primary hover:underline dark:text-brand-accent">
                    {c.account}
                  </Link>
                </TableCell>
                <TableCell className="text-xs">{c.template}</TableCell>
                <TableCell className="text-xs text-content-secondary">{c.owner}</TableCell>
                <TableCell><StatusBadge status={c.stage} /></TableCell>
                <TableCell className="font-mono text-xs">{c.completion}</TableCell>
                <TableCell className="font-mono text-xs text-content-secondary">{c.due}</TableCell>
                <TableCell className="text-right">
                  <Link href={`/onboarding-hub/${c.id}`}>
                    <Button size="sm" variant="secondary">View plan</Button>
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 34. Onboarding Plan Details (Frame 1:11275)                                */
/* -------------------------------------------------------------------------- */

export function OnboardingPlanDetailsScreen({ planId }: { planId: string }): React.JSX.Element {
  const plan = ONBOARDING_CASES.find((c) => c.id === planId) ?? ONBOARDING_CASES[0];
  const [tasks, setTasks] = React.useState([
    { id: 't1', title: '1. Signed NDA & Security Intake Packet', dep: 'Day +2 · Completed', done: true },
    { id: 't2', title: '2. Configure Okta SAML 2.0 & SCIM Provisioning', dep: 'Depends on Step 1 · Completed', done: true },
    { id: 't3', title: '3. Verify 14 Operations Managers SCIM Attribute Mapping', dep: 'Depends on Step 2 · In Progress', done: false },
    { id: 't4', title: '4. Execute Dec 08 Production Data Cutover Sync', dep: 'Depends on Step 3 · Target Day +14', done: false },
  ]);

  return (
    <div className="space-y-5">
      <PageHeader
        title={`${plan.account} — Onboarding Plan`}
        description={`${plan.template} · Owner: ${plan.owner} · Progress ${plan.completion}`}
        breadcrumbs={[{ label: 'Onboarding Hub', href: '/onboarding-hub' }, { label: plan.id }]}
        actions={<Button size="sm">Mark milestone complete</Button>}
      />

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="min-w-0 lg:col-span-8">
          <CardHeader className="border-b border-line px-5 py-4">
            <CardTitle className="text-[15px] font-semibold">Task Checklist &amp; Dependencies</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 p-5">
            {tasks.map((t) => (
              <label
                key={t.id}
                className="flex cursor-pointer items-start gap-3 rounded-lg border border-line bg-surface-canvas/70 p-3.5 text-xs"
              >
                <input
                  type="checkbox"
                  checked={t.done}
                  onChange={() =>
                    setTasks((prev) =>
                      prev.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)),
                    )
                  }
                  className="mt-0.5 h-4 w-4 rounded border-line accent-[#0F766E] dark:accent-[#2DD4BF]"
                />
                <div>
                  <p className="font-semibold text-content-primary">{t.title}</p>
                  <p className="text-content-secondary">{t.dep}</p>
                </div>
              </label>
            ))}

            <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50/70 p-4 text-xs dark:border-amber-800/60 dark:bg-amber-950/35">
              <p className="font-semibold text-content-primary">Internal Notes (Visually Separate)</p>
              <p className="mt-1 text-content-secondary">
                Claire Vance confirmed EU-Central SCIM staging test passed; awaiting final 14 group members before Dec 07 freeze.
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="min-w-0 space-y-5 lg:col-span-4">
          <Card className="space-y-2 p-5 text-xs">
            <p className="text-[15px] font-semibold text-content-primary">Customer Summary</p>
            <p className="font-medium">{plan.account}</p>
            <p className="text-content-secondary">Primary Sponsor: Claire Vance</p>
            <p className="font-mono text-content-secondary">Target Cutover: {plan.due}</p>
          </Card>

          <Card className="space-y-2.5 p-5 text-xs">
            <p className="text-[15px] font-semibold text-content-primary">Related Documents &amp; Meetings</p>
            <Link href="/documents/DOC-2027-01" className="block font-mono text-brand-primary hover:underline">
              Acme_Technologies_MSA_2027.pdf
            </Link>
            <Link href="/appointments" className="block text-content-secondary hover:text-content-primary">
              Dec 08, 10:00 · Data Cutover Sync
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 36. Onboarding Template Builder (Frame 1:11886)                            */
/* -------------------------------------------------------------------------- */

export function OnboardingTemplateBuilderScreen(): React.JSX.Element {
  const [selectedTpl, setSelectedTpl] = React.useState('Enterprise SAML & Multi-Site');
  const [steps, setSteps] = React.useState([
    { id: 's1', name: 'Step 1 · Signed NDA & Security Questionnaire', meta: 'Default Owner: CSM Lead · Deadline: Day +2 · Requirement: Signed NDA' },
    { id: 's2', name: 'Step 2 · IdP Metadata & SAML SSO Provisioning', meta: 'Default Owner: Solutions Eng · Deadline: Day +7 · Depends On: Step 1' },
    { id: 's3', name: 'Step 3 · Production Cutover & Admin Sign-off', meta: 'Default Owner: CSM Lead · Deadline: Day +14 · Depends On: Step 2' },
  ]);

  function moveStep(idx: number, dir: -1 | 1): void {
    const target = idx + dir;
    if (target < 0 || target >= steps.length) return;
    setSteps((prev) => {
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
        title="Onboarding Template Builder"
        description="Standardize repeatable customer launch checklists, task owners, and dependencies."
        breadcrumbs={[{ label: 'Onboarding Hub', href: '/onboarding-hub' }, { label: 'Template Builder' }]}
        actions={<Button size="sm">Save template</Button>}
      />

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="min-w-0 p-4 lg:col-span-4">
          <p className="text-sm font-semibold text-content-primary">Template Directory</p>
          <div className="mt-3 space-y-2">
            {[
              { name: 'Enterprise SAML & Multi-Site', meta: '11 tasks · 30 days · Active' },
              { name: 'Mid-Market 30-Day Launch', meta: '8 tasks · 21 days · Active' },
            ].map((tpl) => (
              <button
                key={tpl.name}
                type="button"
                onClick={() => setSelectedTpl(tpl.name)}
                className={cn(
                  'w-full rounded-md border p-3 text-left text-xs transition-colors',
                  selectedTpl === tpl.name
                    ? 'border-brand-primary bg-brand-soft text-brand-deep dark:border-brand-accent dark:bg-surface-elevated dark:text-brand-accent'
                    : 'border-line bg-surface hover:bg-surface-canvas',
                )}
              >
                <p className="font-semibold">{tpl.name}</p>
                <p className="mt-0.5 text-content-secondary">{tpl.meta}</p>
              </button>
            ))}
          </div>
        </Card>

        <Card className="min-w-0 lg:col-span-8">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-line px-5 py-4">
            <CardTitle className="text-[15px] font-semibold">
              Task Sequence, Owners, Deadlines &amp; Dependencies
            </CardTitle>
            <Button size="sm" variant="secondary">
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add step</span>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3 p-5">
            {steps.map((st, idx) => (
              <div key={st.id} className="flex items-center justify-between gap-3 rounded-lg border border-line bg-surface-canvas/70 p-4 text-xs">
                <div>
                  <p className="font-semibold text-content-primary">{st.name}</p>
                  <p className="mt-1 text-content-secondary">{st.meta}</p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <Button variant="secondary" size="icon" aria-label="Move up" onClick={() => moveStep(idx, -1)}>
                    <ArrowUp className="h-3.5 w-3.5" />
                  </Button>
                  <Button variant="secondary" size="icon" aria-label="Move down" onClick={() => moveStep(idx, 1)}>
                    <ArrowDown className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 37. Knowledge Base (Frame 1:12180)                                         */
/* -------------------------------------------------------------------------- */

const KB_ARTICLES = [
  { title: 'Configure Okta SAML 2.0 SSO', space: 'Security & SSO', visibility: 'Public + Portal', author: 'Priya Nair', views: '1,480', updated: 'Dec 02' },
  { title: 'EU-Central Data Residency Migration Guide', space: 'Security & SSO', visibility: 'Customer Portal', author: 'Elena Rostova', views: '940', updated: 'Nov 28' },
  { title: 'Webhook Signature Verification v3', space: 'API & Webhooks', visibility: 'Developer Docs', author: 'Marcus Chen', views: '2,120', updated: 'Nov 22' },
  { title: 'Legacy v1 CSV Importer', space: 'Onboarding & Setup', visibility: 'Internal Only', author: 'Priya Nair', views: '410', updated: 'Nov 10' },
] as const;

export function KnowledgeBaseScreen(): React.JSX.Element {
  const [spaceFilter, setSpaceFilter] = React.useState('All');
  const [search, setSearch] = React.useState('');

  const filtered = KB_ARTICLES.filter((a) => {
    if (spaceFilter !== 'All' && a.space !== spaceFilter) return false;
    const q = search.trim().toLowerCase();
    return !q || a.title.toLowerCase().includes(q) || a.space.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-5">
      <PageHeader
        title="Knowledge Base"
        description="Manage customer-facing guides, developer documentation, and internal support playbooks."
        breadcrumbs={[{ label: 'Knowledge Base', href: '/knowledge-base' }, { label: 'Directory' }]}
        actions={
          <Link href="/knowledge-base/editor">
            <Button size="sm">
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>New article</span>
            </Button>
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { space: 'Security & SSO', desc: '24 articles · Public & Portal' },
          { space: 'Onboarding & Setup', desc: '18 articles · Customer Visible' },
          { space: 'API & Webhooks', desc: '32 articles · Developer Docs' },
          { space: 'Support Playbooks', desc: '15 articles · Internal Only' },
        ].map((card) => (
          <Card
            key={card.space}
            onClick={() => setSpaceFilter(card.space === spaceFilter ? 'All' : card.space)}
            className={cn(
              'cursor-pointer p-4 transition-colors hover:border-brand-accent/70',
              spaceFilter === card.space && 'border-brand-primary bg-brand-soft/60',
            )}
          >
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-brand-primary" aria-hidden="true" />
              <p className="text-sm font-semibold text-content-primary">{card.space}</p>
            </div>
            <p className="mt-1 text-xs text-content-secondary">{card.desc}</p>
          </Card>
        ))}
      </div>

      <Card className="space-y-4 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {['All', 'Security & SSO', 'Onboarding & Setup', 'API & Webhooks'].map((s) => (
              <Button key={s} size="sm" variant={spaceFilter === s ? 'primary' : 'secondary'} onClick={() => setSpaceFilter(s)}>
                {s}
              </Button>
            ))}
          </div>
          <SearchInput value={search} onChange={setSearch} placeholder="Search articles..." className="sm:max-w-xs" />
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Article Title</TableHead>
              <TableHead>Space</TableHead>
              <TableHead>Visibility</TableHead>
              <TableHead>Owner</TableHead>
              <TableHead>Views</TableHead>
              <TableHead>Updated</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((art) => (
              <TableRow key={art.title}>
                <TableCell>
                  <Link href="/knowledge-base/editor" className="font-medium text-brand-primary hover:underline dark:text-brand-accent">
                    {art.title}
                  </Link>
                </TableCell>
                <TableCell className="text-xs">{art.space}</TableCell>
                <TableCell><Badge variant="neutral">{art.visibility}</Badge></TableCell>
                <TableCell className="text-xs text-content-secondary">{art.author}</TableCell>
                <TableCell className="font-mono text-xs">{art.views}</TableCell>
                <TableCell className="font-mono text-xs text-content-secondary">{art.updated}</TableCell>
                <TableCell className="text-right">
                  <Link href="/knowledge-base/editor">
                    <Button size="sm" variant="secondary">Edit</Button>
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 38. Knowledge Article Editor (Frame 1:12514)                              */
/* -------------------------------------------------------------------------- */

export function KnowledgeArticleEditorScreen(): React.JSX.Element {
  const [title, setTitle] = React.useState('Configure Okta SAML 2.0 SSO');
  const [content, setContent] = React.useState(
    '1. In Okta Admin Console, create a SAML 2.0 application pointing to your tenant Assertion Consumer Service URL.\n2. Map email, firstName, and scimGroups claims cleanly.\n3. Verify EU-Central SCIM bearer token sync inside Security Preferences.',
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Knowledge Article Editor"
        description="Author, review visibility scope, and publish versioned help articles."
        breadcrumbs={[{ label: 'Knowledge Base', href: '/knowledge-base' }, { label: 'Editor' }]}
        actions={
          <>
            <Link href="/knowledge-base"><Button variant="secondary" size="sm">Back to KB</Button></Link>
            <Button variant="secondary" size="sm">Save Draft</Button>
            <Button size="sm">Publish v2.4</Button>
          </>
        }
      />

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="min-w-0 lg:col-span-8">
          <div className="flex flex-wrap gap-1.5 border-b border-line px-4 py-2.5">
            {['Bold', 'Italic', 'H2', 'Code', 'Quote', 'Link'].map((tool) => (
              <Button key={tool} type="button" variant="secondary" size="sm" className="h-7 px-2.5 text-xs">
                {tool}
              </Button>
            ))}
          </div>
          <CardContent className="space-y-4 p-5">
            <FormField id="kb-title" label="Article Title">
              <Input id="kb-title" value={title} onChange={(e) => setTitle(e.target.value)} className="text-base font-semibold" />
            </FormField>
            <FormField id="kb-content" label="Article Content">
              <textarea
                id="kb-content"
                rows={10}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full rounded-md border border-line bg-surface p-3 text-sm leading-relaxed text-content-primary outline-none focus:border-brand-accent dark:bg-surface-canvas"
              />
            </FormField>
          </CardContent>
        </Card>

        <div className="min-w-0 space-y-5 lg:col-span-4">
          <Card className="space-y-3 p-5 text-xs">
            <p className="text-[15px] font-semibold text-content-primary">Article Settings</p>
            <div className="flex justify-between"><span className="text-content-secondary">Knowledge Space</span><span className="font-medium">Security &amp; SSO</span></div>
            <div className="flex justify-between"><span className="text-content-secondary">Visibility</span><Badge variant="success">Public + Customer Portal</Badge></div>
            <div className="flex justify-between"><span className="text-content-secondary">Owner</span><span>Priya Nair</span></div>
            <div className="flex justify-between"><span className="text-content-secondary">Tags</span><span className="font-mono">saml, okta, sso, scim</span></div>
          </Card>

          <Card className="space-y-2.5 p-5 text-xs">
            <p className="text-[15px] font-semibold text-content-primary">Version History</p>
            <p className="font-mono text-content-primary">v2.3 (Published) · Dec 02 · Priya Nair</p>
            <p className="font-mono text-content-secondary">v2.2 · Nov 19 · Elena Rostova</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
