import type { KpiMetricItem } from '@/components/crm/crm-primitives';

export const SUPPORT_QUEUE_KPIS: readonly KpiMetricItem[] = [
  { label: 'Total tickets', value: '1,420', badge: '30d · 98.4% SLA', badgeVariant: 'success', subtext: 'Verified · All priority tiers' },
  { label: 'Open tickets', value: '128', badge: 'Active', badgeVariant: 'default', subtext: '24 assigned to you' },
  { label: 'Unassigned tickets', value: '14', badge: 'Needs triage', badgeVariant: 'warning', subtext: '3 enterprise priority' },
  { label: 'Overdue tickets', value: '7', badge: 'SLA Breach', badgeVariant: 'danger', subtext: 'Escalated to Tier-2', valueTone: 'danger' },
];

export interface SupportTicketItem {
  id: string;
  subject: string;
  company: string;
  contact: string;
  priority: 'Urgent' | 'High' | 'Normal' | 'Low';
  status: 'Escalated' | 'In Progress' | 'Open' | 'Waiting';
  category: string;
  agent: string;
  created: string;
  slaDeadline: string;
  mine?: boolean;
}

export const SUPPORT_TICKETS: readonly SupportTicketItem[] = [
  {
    id: 'TKT-4826',
    subject: 'Webhook signature timeouts in EU-West',
    company: 'Northstar Logistics',
    contact: 'Henrik Lindqvist',
    priority: 'Urgent',
    status: 'Escalated',
    category: 'API & Webhooks',
    agent: 'Marcus Chen',
    created: 'Dec 3, 07:15',
    slaDeadline: '42m left',
    mine: true,
  },
  {
    id: 'TKT-4812',
    subject: 'SAML Okta group sync returning 403',
    company: 'Solstice Retail',
    contact: 'Sofia Morales',
    priority: 'Urgent',
    status: 'In Progress',
    category: 'SSO & Security',
    agent: 'Marcus Chen',
    created: 'Dec 2, 16:40',
    slaDeadline: 'Breached · -1h 20m',
    mine: true,
  },
  {
    id: 'TKT-4831',
    subject: 'Provision 25 additional EMEA seats',
    company: 'Vanguard Robotics',
    contact: 'Claire Vance',
    priority: 'High',
    status: 'Open',
    category: 'Billing & Seats',
    agent: 'Unassigned',
    created: 'Dec 3, 06:50',
    slaDeadline: '1h 18m left',
  },
  {
    id: 'TKT-4829',
    subject: 'HIPAA audit log export formatting',
    company: 'Meridian Health',
    contact: 'Dr. Maya Patel',
    priority: 'Normal',
    status: 'Waiting',
    category: 'Compliance',
    agent: 'Priya Nair',
    created: 'Dec 2, 14:10',
    slaDeadline: '6h 40m left',
  },
  {
    id: 'TKT-4834',
    subject: 'Sandbox data import mapping question',
    company: 'Kestrel FinTech',
    contact: 'David Okafor',
    priority: 'Low',
    status: 'Open',
    category: 'Onboarding',
    agent: 'Elena Rostova',
    created: 'Dec 3, 05:30',
    slaDeadline: '18h left',
    mine: true,
  },
];

export const SLA_COMPLIANCE_CHART = {
  labels: ['W42', 'W43', 'W44', 'W45', 'W46', 'W47', 'W48'],
  yTicks: ['100%', '98%', '96%', '94%'],
  rates: [97.4, 98.1, 98.6, 97.9, 98.5, 98.8, 98.4],
  target: [98, 98, 98, 98, 98, 98, 98],
};

export const SLA_BREACH_WATCHLIST = [
  { id: 'TKT-4812', summary: 'Solstice Retail · SAML sync 403', status: 'Breached -1h 20m' },
  { id: 'TKT-4826', summary: 'Northstar Logistics · EU-West webhook', status: '42m left' },
  { id: 'TKT-4831', summary: 'Vanguard Robotics · Seat provisioning', status: '1h 18m left' },
] as const;

export const SLA_POLICIES = [
  { priority: 'Enterprise Urgent (P1)', firstResponse: '15 min', resolution: '4 hours', hours: '24/7 Follow-the-Sun', escalation: 'Page Tier-2 On-Call at 75%' },
  { priority: 'Enterprise High (P2)', firstResponse: '1 hour', resolution: '8 hours', hours: '24/7 Follow-the-Sun', escalation: 'Notify Support Lead at 80%' },
  { priority: 'Standard Normal (P3)', firstResponse: '4 hours', resolution: '24 hours', hours: 'Mon–Fri 08:00–18:00 UTC', escalation: 'Email Account Owner at 90%' },
  { priority: 'General Low (P4)', firstResponse: '24 hours', resolution: '72 hours', hours: 'Mon–Fri 08:00–18:00 UTC', escalation: 'Queue alert at 100%' },
] as const;

export const COMMUNICATION_THREADS = [
  {
    id: 'thr-1',
    contact: 'Claire Vance',
    company: 'Vanguard Robotics',
    channel: 'Email',
    time: '14m',
    unread: true,
    subject: 'Re: Q1 seat expansion & MSA addendum',
    email: 'c.vance@vanguardrobotics.io',
    delivery: 'Delivered · Opened',
    message:
      'Hi Elena, our EMEA robotics ops team is ready to add 25 seats ahead of January onboarding. Can you send the updated order form and confirm SSO provisioning stays intact?',
    draftReply:
      'Hi Claire, attached is the 25-seat expansion addendum ($14,400/yr prorated). Your existing SAML SSO and SCIM groups will automatically cover the new seats once provisioned.',
    attachment: 'Vanguard-Expansion-Q1.pdf',
    health: '94',
    arr: '$142,000',
    owner: 'Elena Rostova',
  },
  {
    id: 'thr-2',
    contact: 'Henrik Lindqvist',
    company: 'Northstar Logistics',
    channel: 'Email',
    time: '1h',
    unread: true,
    subject: 'Webhook delivery recovery confirmation',
    email: 'henrik@northstarlogistics.eu',
    delivery: 'Delivered',
    message:
      'Thanks Marcus—our eu-west-2a worker queues are draining cleanly now with zero signature timestamp failures over the last 35 minutes.',
    draftReply: 'Glad to hear delivery latency stabilized under 180ms. Keeping monitoring active for 24h.',
    attachment: 'gateway-health-dec03.txt',
    health: '58',
    arr: '$96,400',
    owner: 'Marcus Chen',
  },
  {
    id: 'thr-3',
    contact: 'Dr. Maya Patel',
    company: 'Meridian Health',
    channel: 'Email',
    time: '3h',
    unread: false,
    subject: 'HIPAA BAA countersignature attached',
    email: 'mpatel@meridianhealth.org',
    delivery: 'Delivered · Verified',
    message:
      'Please archive the countersigned HIPAA Business Associate Agreement alongside our clinical tenant onboarding records.',
    draftReply: 'Archived inside Document Details & Version History with restricted legal access.',
    attachment: 'Meridian_BAA_2027_Signed.pdf',
    health: '91',
    arr: '$184,000',
    owner: 'Priya Nair',
  },
] as const;

export const CALENDAR_SLOTS = [
  { id: 'apt-1', day: 'Mon 30', time: '09:00–09:30', title: 'Kestrel FinTech', owner: 'Elena Rostova', status: 'Completed', meetLink: 'meet.matrixcrm.io/kestrel-kickoff' },
  { id: 'apt-2', day: 'Tue 1', time: '14:00–14:45', title: 'Solstice Retail', owner: 'Marcus Chen', status: 'Cancelled', meetLink: 'meet.matrixcrm.io/solstice-sso' },
  { id: 'apt-3', day: 'Wed 2', time: '11:00–12:00', title: 'Meridian Health', owner: 'Priya Nair', status: 'Completed', meetLink: 'meet.matrixcrm.io/meridian-ebr' },
  { id: 'apt-4', day: 'Thu 3 (Today)', time: '10:00–10:45', title: 'Vanguard QBR', owner: 'Elena Rostova', status: 'Confirmed', meetLink: 'meet.matrixcrm.io/vanguard-qbr' },
  { id: 'apt-5', day: 'Thu 3 (Today)', time: '15:30–16:00', title: 'Northstar Sync', owner: 'Marcus Chen', status: 'Pending', meetLink: 'meet.matrixcrm.io/northstar-ops' },
  { id: 'apt-6', day: 'Fri 4', time: '13:00–13:45', title: 'Apex Onboarding', owner: 'Priya Nair', status: 'Confirmed', meetLink: 'meet.matrixcrm.io/apex-cutover' },
] as const;

export const FEEDBACK_KPIS: readonly KpiMetricItem[] = [
  { label: 'Total responses', value: '1,240', badge: '38% rate', badgeVariant: 'default', subtext: '38% response rate across 3 surveys' },
  { label: 'Positive CSAT', value: '4.82 / 5.0', badge: '92% positive', badgeVariant: 'success', subtext: '92% positive post-ticket ratings' },
  { label: 'Net Promoter Score', value: '+64', badge: 'NPS', badgeVariant: 'success', subtext: '71% Promoters · 22% Passive · 7% Detractors' },
];

export const FEEDBACK_RESPONSES = [
  { id: 'fb-1', account: 'Meridian Health', contact: 'Dr. Maya Patel', rating: '5.0 · Promoter', sentiment: 'Positive', comment: 'Post-ticket HIPAA compliance turnaround exceeded our audit deadline by 2 days.', profileHref: '/customers/c-meridian-maya' },
  { id: 'fb-2', account: 'Solstice Retail', contact: 'Sofia Morales', rating: '2.0 · Detractor', sentiment: 'Negative', comment: 'Okta SCIM group mapping returned 403 before Tier-2 assisted with attribute claims.', profileHref: '/customers/c-solstice-sofia' },
  { id: 'fb-3', account: 'Vanguard Robotics', contact: 'Claire Vance', rating: '5.0 · Promoter', sentiment: 'Positive', comment: 'Self-serve SAML checklist cut multi-site rollout time cleanly in half.', profileHref: '/customers/c-vanguard-claire' },
] as const;
