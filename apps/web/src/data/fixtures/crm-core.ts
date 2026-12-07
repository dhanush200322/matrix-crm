import type { KpiMetricItem, TimelineEntry } from '@/components/crm/crm-primitives';

export const EXECUTIVE_PRIMARY_KPIS: readonly KpiMetricItem[] = [
  { label: 'Total customers', value: '14,820', badge: '+12.4%', badgeVariant: 'success', subtext: 'Verified · Synced 2m ago' },
  { label: 'Active customers', value: '13,412', badge: '90.5%', badgeVariant: 'default', subtext: 'Verified · 30d active usage' },
  { label: 'New registrations', value: '486', badge: '+18.2%', badgeVariant: 'success', subtext: 'Verified · This billing cycle' },
  { label: 'Customer satisfaction', value: '4.82 / 5.0', badge: '+0.14', badgeVariant: 'success', subtext: 'Verified · 1,240 CSAT surveys' },
];

export const EXECUTIVE_SECONDARY_KPIS: readonly KpiMetricItem[] = [
  { label: 'Open support tickets', value: '128', badge: '14 Urgent', badgeVariant: 'warning', subtext: 'Active queue across 4 tiers' },
  { label: 'Overdue tickets', value: '7', badge: 'SLA Alert', badgeVariant: 'danger', subtext: 'Escalated to Tier-2', valueTone: 'danger' },
  { label: 'SLA performance', value: '98.4%', badge: 'Target 98%', badgeVariant: 'success', subtext: 'Last 30d compliance' },
  { label: 'Email campaign perf.', value: '42.8%', badge: '8.4% CTR', badgeVariant: 'neutral', subtext: 'Open rate across 8.4K dispatches' },
];

export const CUSTOMER_GROWTH_SERIES = {
  labels: ['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov', 'Dec'],
  yTicks: ['15k', '13k', '11k', '9k', '7k'],
  activeCustomers: [9100, 9650, 10820, 11480, 12540, 13412, 14820],
  newRegistrations: [7200, 7600, 8100, 8550, 9120, 9650, 10200],
};

export const EXECUTIVE_INSIGHTS = [
  {
    id: 'ins-1',
    title: 'API latency driving 3 renewals at risk',
    body: 'Accounts in EMEA Logistics logged 14 webhook timeout tickets over 10 days.',
    source: 'Support Center #4812–4826',
    href: '/support',
  },
  {
    id: 'ins-2',
    title: 'Onboarding time dropped 22%',
    body: 'Self-serve SAML checklist reduced median time-to-value from 14 to 10.9 days.',
    source: 'Onboarding Module · 64 cohorts',
    href: '/onboarding-hub',
  },
  {
    id: 'ins-3',
    title: 'Expansion signal in Vanguard Robotics',
    body: 'Seat utilization reached 98% with 12 pending collaborator invites.',
    source: 'Usage Telemetry & Contracts',
    href: '/contracts',
  },
] as const;

export const RECENT_ACTIVITIES = [
  { id: 'act-1', account: 'Vanguard Robotics', event: 'Enterprise MSA renewal signed ($142,000 ARR)', module: 'Contracts', time: '14m ago' },
  { id: 'act-2', account: 'Northstar Logistics', event: 'Ticket #4826 escalated to Tier-2 Engineering', module: 'Support Center', time: '42m ago' },
  { id: 'act-3', account: 'Meridian Health', event: 'Q4 Executive Business Review completed (CSAT 5.0)', module: 'Feedback', time: '2h ago' },
] as const;

export interface CustomerRecord {
  id: string;
  name: string;
  role: string;
  email: string;
  company: string;
  owner: string;
  status: string;
  healthScore: number;
  healthLabel: string;
  segments: string[];
  arr: string;
  seats: string;
  phone: string;
  location: string;
  renewalDate: string;
  openTickets: number;
}

export const CUSTOMER_RECORDS: readonly CustomerRecord[] = [
  {
    id: 'c-vanguard-claire',
    name: 'Claire Vance',
    role: 'Executive Sponsor · VP of Operations',
    email: 'c.vance@vanguardrobotics.io',
    company: 'Vanguard Robotics',
    owner: 'Elena Rostova',
    status: 'Active',
    healthScore: 94,
    healthLabel: '94 · Healthy',
    segments: ['Enterprise', 'AI Beta'],
    arr: '$142,000',
    seats: 'Enterprise (320 seats)',
    phone: '+1 (415) 890-4412',
    location: 'San Francisco, CA',
    renewalDate: 'Dec 15, 2027',
    openTickets: 1,
  },
  {
    id: 'c-northstar-henrik',
    name: 'Henrik Lindqvist',
    role: 'VP Infrastructure',
    email: 'henrik@northstarlogistics.eu',
    company: 'Northstar Logistics',
    owner: 'Marcus Chen',
    status: 'Renewal',
    healthScore: 58,
    healthLabel: '58 · At Risk',
    segments: ['Enterprise', 'EMEA'],
    arr: '$96,400',
    seats: 'Enterprise (100 seats)',
    phone: '+46 8 501 224 10',
    location: 'Stockholm, SE',
    renewalDate: 'Jan 18, 2027',
    openTickets: 2,
  },
  {
    id: 'c-meridian-maya',
    name: 'Dr. Maya Patel',
    role: 'Chief Medical Info Officer',
    email: 'mpatel@meridianhealth.org',
    company: 'Meridian Health',
    owner: 'Priya Nair',
    status: 'Active',
    healthScore: 91,
    healthLabel: '91 · Healthy',
    segments: ['Healthcare', 'HIPAA'],
    arr: '$184,000',
    seats: 'Enterprise (250 seats)',
    phone: '+1 (617) 442-8890',
    location: 'Boston, MA',
    renewalDate: 'Aug 01, 2027',
    openTickets: 1,
  },
  {
    id: 'c-kestrel-david',
    name: 'David Okafor',
    role: 'Head of Platform Ops',
    email: 'd.okafor@kestrelpay.com',
    company: 'Kestrel FinTech',
    owner: 'Elena Rostova',
    status: 'Onboarding',
    healthScore: 82,
    healthLabel: '82 · Healthy',
    segments: ['FinTech'],
    arr: '$64,000',
    seats: 'Growth (120 seats)',
    phone: '+44 20 7946 0812',
    location: 'London, UK',
    renewalDate: 'Oct 10, 2027',
    openTickets: 1,
  },
  {
    id: 'c-solstice-sofia',
    name: 'Sofia Morales',
    role: 'Director of IT Security',
    email: 'sofia@solsticeretail.co',
    company: 'Solstice Retail',
    owner: 'Marcus Chen',
    status: 'Escalated',
    healthScore: 39,
    healthLabel: '39 · Critical',
    segments: ['Mid-Market'],
    arr: '$48,000',
    seats: 'Mid-Market (80 seats)',
    phone: '+34 91 555 2180',
    location: 'Madrid, ES',
    renewalDate: 'Mar 04, 2027',
    openTickets: 3,
  },
];

export const CUSTOMER_TIMELINE_ENTRIES: readonly (TimelineEntry & { tab: string })[] = [
  {
    id: 'tl-1',
    tab: 'Unified Timeline',
    title: '2027 Enterprise MSA countersigned',
    timestamp: '14m ago',
    detail: 'Contract #CTR-9921 executed by Claire Vance and Elena Rostova.',
    meta: 'Documents · Signed',
  },
  {
    id: 'tl-2',
    tab: 'Emails',
    title: 'Re: Q1 AI Copilot rollout schedule',
    timestamp: 'Yesterday',
    detail: 'Confirmed 45 operations analysts for sandbox onboarding on Jan 12.',
    meta: 'Email Thread · Opened',
  },
  {
    id: 'tl-3',
    tab: 'Tickets',
    title: 'Ticket #4819: Custom webhook retry policy',
    timestamp: 'Dec 1, 2026',
    detail: 'Assigned to Solutions Engineering · SLA target: 4h remaining.',
    meta: 'Support Center · Active',
  },
  {
    id: 'tl-4',
    tab: 'Appointments',
    title: 'Executive Business Review — Q4',
    timestamp: 'Nov 24, 2026',
    detail: 'Post-meeting CSAT rating: 5.0 / 5.0 · Attended by 4 stakeholders.',
    meta: 'Feedback 4.9 / 5.0',
  },
];

export const CONTACT_DIRECTORY = [
  { id: 'con-1', name: 'Claire Vance', email: 'c.vance@vanguardrobotics.io', role: 'VP Operations · Sponsor', company: 'Vanguard Robotics', channel: 'Email · Verified', lastTouch: '14m ago' },
  { id: 'con-2', name: 'Kenji Takahashi', email: 'k.takahashi@vanguardrobotics.io', role: 'Principal Architect · Technical', company: 'Vanguard Robotics', channel: 'Support Portal', lastTouch: '1d ago' },
  { id: 'con-3', name: 'Henrik Lindqvist', email: 'henrik@northstarlogistics.eu', role: 'Head of Supply Chain · Escalation', company: 'Northstar Logistics', channel: 'Phone · EU', lastTouch: '42m ago' },
  { id: 'con-4', name: 'Dr. Maya Patel', email: 'mpatel@meridianhealth.org', role: 'Chief Medical Info Officer · Champion', company: 'Meridian Health', channel: 'Email · Verified', lastTouch: '2h ago' },
] as const;

export const COMPANY_DIRECTORY = [
  { id: 'comp-1', name: 'Vanguard Robotics', hierarchy: 'Parent · 3 subsidiaries', industry: 'Industrial Automation', activeSeats: '314 / 320', health: '94 · Healthy', renewal: 'Dec 15, 2027', arr: '$142,000' },
  { id: 'comp-2', name: 'Northstar Logistics', hierarchy: 'EMEA Headquarters', industry: 'Global Freight', activeSeats: '86 / 100', health: '58 · At Risk', renewal: 'Jan 18, 2027', arr: '$96,400' },
  { id: 'comp-3', name: 'Meridian Health', hierarchy: 'US Clinical Network', industry: 'Healthcare Systems', activeSeats: '210 / 250', health: '91 · Healthy', renewal: 'Aug 01, 2027', arr: '$184,000' },
] as const;

export interface GraphNodeItem {
  id: string;
  label: string;
  subtitle: string;
  type: 'hub' | 'strong' | 'gap';
  x: number;
  y: number;
  touchpoints: string;
}

export const RELATIONSHIP_GRAPH_ACCOUNTS: Record<string, { arr: string; nodes: GraphNodeItem[]; alertTitle: string; alertBody: string; metrics: { label: string; value: string }[] }> = {
  'Vanguard Robotics ($142K ARR)': {
    arr: '$142K ARR',
    alertTitle: 'Procurement gap detected',
    alertBody: 'David Kim has not been engaged in 64 days. Schedule a Q1 expansion check-in before seat overage billing.',
    metrics: [
      { label: 'Active stakeholders', value: '4 / 5' },
      { label: 'Subsidiaries linked', value: '3 entities' },
      { label: 'Referral introductions', value: '2 accounts' },
    ],
    nodes: [
      { id: 'center', label: 'Vanguard Robotics', subtitle: 'Health 94 · $142K ARR', type: 'hub', x: 310, y: 150, touchpoints: 'Primary enterprise parent account' },
      { id: 'claire', label: 'Claire Vance', subtitle: 'VP Ops · Executive Sponsor', type: 'strong', x: 110, y: 55, touchpoints: '24 emails · Q4 EBR · MSA signer' },
      { id: 'kenji', label: 'Kenji Takahashi', subtitle: 'Principal Architect · Champion', type: 'strong', x: 510, y: 55, touchpoints: 'SCIM & webhook technical owner' },
      { id: 'elena', label: 'Elena Rostova (Owner)', subtitle: '18 emails · 3 EBRs', type: 'strong', x: 110, y: 245, touchpoints: 'Assigned Account Owner' },
      { id: 'david', label: 'David Kim (Procurement)', subtitle: 'No touch in 64 days', type: 'gap', x: 510, y: 245, touchpoints: 'Single-threaded renewal risk' },
    ],
  },
  'Northstar Logistics ($96.4K ARR)': {
    arr: '$96.4K ARR',
    alertTitle: 'Escalation focus in EU-West',
    alertBody: 'Henrik Lindqvist logged 14 webhook latency tickets; Executive Sponsor confirmation needed prior to Jan 18 renewal.',
    metrics: [
      { label: 'Active stakeholders', value: '3 / 4' },
      { label: 'Subsidiaries linked', value: '2 entities' },
      { label: 'Referral introductions', value: '0 accounts' },
    ],
    nodes: [
      { id: 'center', label: 'Northstar Logistics', subtitle: 'Health 58 · $96.4K ARR', type: 'hub', x: 310, y: 150, touchpoints: 'EMEA freight operations HQ' },
      { id: 'henrik', label: 'Henrik Lindqvist', subtitle: 'VP Infrastructure · Escalation', type: 'gap', x: 110, y: 55, touchpoints: 'Active Tier-2 SLA ticket TKT-4826' },
      { id: 'marcus', label: 'Marcus Chen (Owner)', subtitle: '9 syncs · Renewal Lead', type: 'strong', x: 510, y: 55, touchpoints: 'Leading Q1 architecture recovery' },
      { id: 'ops', label: 'EU-West Infra Team', subtitle: 'Webhook Consumer Ops', type: 'strong', x: 110, y: 245, touchpoints: 'Failover node eu-west-2a verified' },
      { id: 'cfo', label: 'Finance Controller', subtitle: 'Pending renewal sign-off', type: 'gap', x: 510, y: 245, touchpoints: 'Awaiting SLA stabilization report' },
    ],
  },
};

export const INTELLIGENCE_KPIS: readonly KpiMetricItem[] = [
  { label: 'Avg health score', value: '84.6', badge: 'Verified', badgeVariant: 'success', subtext: '78% Healthy · 16% Watch · 6% Critical' },
  { label: 'Engagement (DAU/MAU)', value: '68.4%', badge: '+4.2%', badgeVariant: 'success', subtext: 'Verified · Product telemetry' },
  { label: 'Validated churn risk', value: '18', badge: 'AI Model', badgeVariant: 'default', subtext: 'Accounts with >90d history & risk signals' },
  { label: 'Avg Customer LTV', value: '$418.5k', badge: '24m+ Cohort', badgeVariant: 'neutral', subtext: 'Excludes accounts <6 months tenure' },
];

export const SCORE_FACTORS = [
  { label: 'Product seat utilization (35% weight)', value: 85, displayValue: '+14.2 pts', tone: 'brand' as const },
  { label: 'Support SLA & ticket velocity (25% weight)', value: 42, displayValue: '-6.4 pts', tone: 'warning' as const },
  { label: 'Executive sponsor engagement (20% weight)', value: 74, displayValue: '+9.8 pts', tone: 'brand' as const },
  { label: 'Billing & invoice timeliness (20% weight)', value: 90, displayValue: '+11.0 pts', tone: 'brand' as const },
];

export const ACCOUNT_INTELLIGENCE_ROWS = [
  { account: 'Northstar Logistics', health: '58 · At Risk', risk: 'High (62%) · Validated', driver: '14 webhook timeout tickets', ltv: '$289,200', validated: true },
  { account: 'Vanguard Robotics', health: '94 · Healthy', risk: 'Low (4%) · Validated', driver: '98% seat utilization, 2yr MSA', ltv: '$612,000', validated: true },
  { account: 'Kestrel FinTech', health: '82 · Healthy', risk: 'Insufficient History', driver: 'Onboarding cohort (Day 18)', ltv: 'Pending 6m data', validated: false },
] as const;
