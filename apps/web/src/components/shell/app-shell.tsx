'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Activity,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Briefcase,
  Building,
  Building2,
  Calendar,
  ChevronDown,
  ClipboardList,
  Database,
  FileSignature,
  FileText,
  Globe,
  Kanban,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  MessageSquare,
  MessagesSquare,
  Network,
  PlusCircle,
  Rocket,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  Badge,
  Button,
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  MatrixLogoMark,
  cn,
} from '@matrix-crm/ui';
import { ThemeToggle } from '@/components/theme/theme-toggle';

export interface AppShellUser {
  id: string;
  name?: string | null;
  email: string;
  activeTenantId?: string | null;
  activeOrganizationName?: string | null;
}

export interface AppShellProps {
  user: AppShellUser;
  children: React.ReactNode;
}

interface SidebarNavGroup {
  label: string;
  items: {
    href: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
    matchPrefix?: boolean;
  }[];
}

const SIDEBAR_GROUPS: readonly SidebarNavGroup[] = [
  {
    label: 'Core CRM & AI',
    items: [
      { href: '/', label: 'Workspace Home', icon: Building2 },
      { href: '/dashboard', label: 'Executive Dashboard', icon: LayoutDashboard },
      { href: '/customers', label: 'Customers', icon: Users, matchPrefix: true },
      { href: '/contacts', label: 'Contacts', icon: UserCheck },
      { href: '/companies', label: 'Companies', icon: Building },
      { href: '/customers/relationship-graph', label: 'Relationship Graph', icon: Network },
      { href: '/intelligence', label: 'Customer Intelligence', icon: TrendingUp },
      { href: '/ai/copilot', label: 'AI Copilot', icon: Sparkles },
    ],
  },
  {
    label: 'Support & Engagement',
    items: [
      { href: '/support', label: 'Support Center', icon: LifeBuoy, badge: '128', matchPrefix: true },
      { href: '/conversations', label: 'Conversations', icon: Mail },
      { href: '/campaigns', label: 'Campaigns', icon: Megaphone, matchPrefix: true },
      { href: '/forms/builder', label: 'Forms', icon: ClipboardList },
      { href: '/appointments', label: 'Appointments', icon: Calendar },
      { href: '/feedback', label: 'Feedback', icon: MessageSquare },
    ],
  },
  {
    label: 'Revenue & Success',
    items: [
      { href: '/pipeline', label: 'Sales Pipeline', icon: Kanban, matchPrefix: true },
      { href: '/pipeline/analytics', label: 'Pipeline Analytics', icon: BarChart3 },
      { href: '/documents', label: 'Documents', icon: FileText, matchPrefix: true },
      { href: '/onboarding-hub', label: 'Onboarding Hub', icon: Rocket, matchPrefix: true },
      { href: '/knowledge-base', label: 'Knowledge Base', icon: BookOpen, matchPrefix: true },
      { href: '/portal', label: 'Customer Portal', icon: Globe, matchPrefix: true },
      { href: '/community', label: 'Community', icon: MessagesSquare, matchPrefix: true },
    ],
  },
  {
    label: 'Operations & Admin',
    items: [
      { href: '/collaboration', label: 'Team Collaboration', icon: Briefcase },
      { href: '/contracts', label: 'Contracts', icon: FileSignature, matchPrefix: true },
      { href: '/renewals', label: 'Renewals', icon: Activity },
      { href: '/journeys', label: 'Customer Journey', icon: Network, matchPrefix: true },
      { href: '/referrals', label: 'Referrals', icon: Award, matchPrefix: true },
      { href: '/ai/data-quality', label: 'Data Quality AI', icon: Database },
      { href: '/ai/bi', label: 'AI BI & Meetings', icon: BarChart3 },
      { href: '/admin/teams', label: 'Organization & Teams', icon: Users },
      { href: '/admin/roles', label: 'Roles & Permissions', icon: ShieldCheck },
      { href: '/admin/security', label: 'Security & Audit', icon: ShieldAlert },
      { href: '/settings/organization', label: 'Settings', icon: Settings },
    ],
  },
] as const;

const SEARCHABLE_ROUTES = [
  { title: 'Workspace Home', subtitle: 'Authorized multi-tenant workspace overview', href: '/' },
  { title: 'Executive Dashboard', subtitle: 'Key customer metrics, growth trend, and insights (Frame 1:380)', href: '/dashboard' },
  { title: 'Customer Directory', subtitle: 'Filterable customer table & segments (Frame 1:799)', href: '/customers' },
  { title: 'Customer 360 Profile', subtitle: 'Hero profile, timeline, AI summary, and documents (Frame 1:1189)', href: '/customers/c-vanguard-claire' },
  { title: 'Contact Management', subtitle: 'Stakeholder roles & deduplication (Frame 1:1528)', href: '/contacts' },
  { title: 'Company Management', subtitle: 'Account hierarchies, ARR, and seats (Frame 1:1815)', href: '/companies' },
  { title: 'Customer Relationship Graph', subtitle: 'Interactive SVG stakeholder topology (Frame 1:2082)', href: '/customers/relationship-graph' },
  { title: 'Customer Intelligence Dashboard', subtitle: 'Explainable health score factors & sentiment (Frame 1:2363)', href: '/intelligence' },
  { title: 'Support Ticket Queue', subtitle: 'Open tickets, SLA deadlines, and triage views (Frame 1:2727)', href: '/support' },
  { title: 'Ticket Details', subtitle: 'AI summary, replies, internal notes, and SLA timer (Frame 1:3199)', href: '/support/tickets/TKT-4826' },
  { title: 'SLA Management', subtitle: 'Weekly compliance trends & escalation policies (Frame 1:3581)', href: '/support/sla' },
  { title: 'Communication Center', subtitle: '3-pane unified email inbox and consent preferences (Frame 1:4413)', href: '/conversations' },
  { title: 'Appointment Calendar', subtitle: 'Schedule grid & upcoming customer meetings (Frame 1:5134)', href: '/appointments' },
  { title: 'Customer Feedback', subtitle: 'CSAT & NPS trends and response triage (Frame 1:5822)', href: '/feedback' },
  { title: 'Sales Pipeline Board', subtitle: '7-stage Kanban deal board (Frame 1:6192)', href: '/pipeline' },
  { title: 'Pipeline & Stage Builder', subtitle: 'Configure pipeline stages and validation rules (Frame 1:6694)', href: '/pipeline/builder' },
  { title: 'Opportunity Details', subtitle: 'Deal stage progression, timeline & notes (Frame 1:7063)', href: '/pipeline/opportunities/OPP-904' },
  { title: 'Pipeline Analytics & Forecast', subtitle: 'Stage funnel, weighted forecast & win/loss (Frame 1:7442)', href: '/pipeline/analytics' },
  { title: 'Campaign Management', subtitle: 'Sent, scheduled, and active outreach campaigns (Frame 1:7840)', href: '/campaigns' },
  { title: 'Campaign Builder', subtitle: 'Multi-step campaign composer with live preview (Frame 1:8372)', href: '/campaigns/builder' },
  { title: 'Campaign Analytics', subtitle: 'Delivery, CTR, and time/day engagement metrics (Frame 1:8819)', href: '/campaigns/analytics' },
  { title: 'Form Builder', subtitle: '3-column intake form canvas & field library (Frame 1:9340)', href: '/forms/builder' },
  { title: 'Form Preview & Publishing', subtitle: 'Public URL & submission settings preview (Frame 1:9765)', href: '/forms/preview' },
  { title: 'Form Submission Management', subtitle: 'Inbound form submissions & conversion inspector (Frame 1:10118)', href: '/forms/submissions' },
  { title: 'Document Management', subtitle: 'Contracts, compliance packets & files (Frame 1:10544)', href: '/documents' },
  { title: 'Document Details & Versions', subtitle: 'Document reader & version history (Frame 1:11587)', href: '/documents/DOC-2027-01' },
  { title: 'Customer Onboarding Dashboard', subtitle: 'Active customer onboarding cohorts (Frame 1:10931)', href: '/onboarding-hub' },
  { title: 'Onboarding Plan Details', subtitle: 'Checklist milestones & dependencies (Frame 1:11275)', href: '/onboarding-hub/ONB-101' },
  { title: 'Onboarding Template Builder', subtitle: 'Reusable onboarding task templates (Frame 1:11886)', href: '/onboarding-hub/templates' },
  { title: 'Knowledge Base', subtitle: 'Spaces & help center documentation (Frame 1:12180)', href: '/knowledge-base' },
  { title: 'Knowledge Article Editor', subtitle: 'Rich text article editing & publishing (Frame 1:12514)', href: '/knowledge-base/editor' },
  { title: 'Customer Portal Dashboard', subtitle: 'External customer portal view (Frame 1:12795)', href: '/portal' },
  { title: 'Customer Journey Dashboard', subtitle: '7-stage lifecycle funnel & cohorts (Frame 1:13193)', href: '/journeys' },
  { title: 'Journey Builder', subtitle: 'Visual 7-stage lifecycle editor (Frame 1:13591)', href: '/journeys/builder' },
  { title: 'Community Forum', subtitle: 'Customer spaces, releases & Q&A discussions (Frame 1:14241)', href: '/community' },
  { title: 'Team Collaboration Workspace', subtitle: 'Internal discussions, mentions & follow-ups (Frame 27:1085)', href: '/collaboration' },
  { title: 'Contracts & Governance', subtitle: 'MSA directory, governance & renewals timeline (Frame 27:1442)', href: '/contracts' },
  { title: 'Renewal Management', subtitle: 'Due renewals and pipeline review (Frame 27:5501)', href: '/renewals' },
  { title: 'AI Copilot', subtitle: 'Verified CRM conversational assistant (Frame 27:1876)', href: '/ai/copilot' },
  { title: 'AI Business Intelligence', subtitle: 'Natural-language CRM analytics queries (Frame 27:2214)', href: '/ai/bi' },
  { title: 'AI Meeting Intelligence', subtitle: 'Transcript summaries, risks & action items (Frame 27:2564)', href: '/ai/meetings' },
  { title: 'AI Data Quality Center', subtitle: 'Duplicate detection & merge review (Frame 27:2884)', href: '/ai/data-quality' },
  { title: 'Product Feedback Intelligence', subtitle: 'Theme analysis & sentiment intelligence (Frame 27:3202)', href: '/ai/feedback' },
  { title: 'Organization & Teams', subtitle: 'Team directory, members & org profile (Frame 27:3511)', href: '/admin/teams' },
  { title: 'Roles & Permissions', subtitle: 'RBAC directory & interactive permission matrix (Frame 27:3847)', href: '/admin/roles' },
  { title: 'Security Intelligence Center', subtitle: 'Heuristic anomaly alerts & investigation (Frame 27:4195)', href: '/admin/security' },
  { title: 'Audit Logs', subtitle: 'Immutable tenant audit events & diffs (Frame 27:4471)', href: '/admin/audit-logs' },
  { title: 'Custom Objects & Fields', subtitle: 'Extend tenant schema with custom fields (Frame 27:4987)', href: '/admin/custom-objects' },
  { title: 'Referral Dashboard', subtitle: 'Partner & customer referral tracking (Frame 27:5771)', href: '/referrals' },
  { title: 'Organization Settings', subtitle: 'Approved workspace preferences & lifecycle (Frame 27:4750)', href: '/settings/organization' },
  { title: 'Organizations', subtitle: 'Switch between authorized workspaces (Frame 1:241)', href: '/organizations' },
  { title: 'Create Organization', subtitle: 'Provision a new tenant-isolated workspace', href: '/onboarding' },
] as const;

export function AppShell({ user, children }: AppShellProps): React.JSX.Element {
  const pathname = usePathname();
  const router = useRouter();

  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [notificationsOpen, setNotificationsOpen] = React.useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = React.useState(false);
  const [signingOut, setSigningOut] = React.useState(false);

  const displayName = user.name?.trim() || user.email;
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.slice(0, 1).toUpperCase())
    .join('');

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent): void {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  React.useEffect(() => {
    setMobileMenuOpen(false);
    setNotificationsOpen(false);
    setProfileMenuOpen(false);
  }, [pathname]);

  async function handleSignOut(): Promise<void> {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await fetch('/api/session/logout', { method: 'POST' });
    } finally {
      router.push('/login');
      router.refresh();
      setSigningOut(false);
    }
  }

  const filteredRoutes = SEARCHABLE_ROUTES.filter(
    (item) =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.subtitle.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  function isNavItemActive(item: SidebarNavGroup['items'][number]): boolean {
    if (!pathname) return false;
    if (pathname === item.href) return true;
    if (item.matchPrefix && item.href !== '/' && pathname.startsWith(`${item.href}/`)) {
      if (item.href === '/customers' && pathname.startsWith('/customers/relationship-graph')) {
        return false;
      }
      if (item.href === '/pipeline' && pathname.startsWith('/pipeline/analytics')) {
        return false;
      }
      return true;
    }
    return false;
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0F3D3E] text-[#F0FDFA]">
      <div className="border-b border-[#1E5355] p-4">
        <div className="flex items-center justify-between">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5EEAD4]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#0F766E] shadow-sm">
              <MatrixLogoMark tone="teal" className="h-[18px] w-[18px]" />
            </span>
            <span className="text-[15px] font-bold tracking-tight text-[#F0FDFA]">
              MATRIX <span className="font-medium text-[#A7C4C2]">CRM</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="rounded-md p-1 text-[#A7C4C2] hover:bg-[#164C4E] hover:text-[#F0FDFA] lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <Link
          href="/organizations"
          className="mt-4 flex items-center justify-between rounded-md border border-[#1E5355] bg-[#144A4C] px-3 py-2 text-xs transition-colors hover:bg-[#195658]"
        >
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A7C4C2]">
              Active Workspace
            </p>
            <p className="truncate text-[13px] font-medium text-[#F0FDFA]">
              {user.activeOrganizationName ??
                (user.activeTenantId ? 'Workspace Selected' : 'Select Organization')}
            </p>
          </div>
          <ChevronDown className="h-4 w-4 shrink-0 text-[#A7C4C2]" aria-hidden="true" />
        </Link>
      </div>

      <nav aria-label="Primary application navigation" className="flex-1 space-y-4 overflow-y-auto p-3">
        {SIDEBAR_GROUPS.map((group, groupIndex) => (
          <div
            key={group.label}
            className={cn('space-y-1', groupIndex > 0 && 'border-t border-[#1E5355] pt-3')}
          >
            <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[#A7C4C2]">
              {group.label}
            </p>
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = isNavItemActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors',
                    active
                      ? 'bg-[#0F766E] text-[#FFFFFF] shadow-sm'
                      : 'text-[#CBE4E2] hover:bg-[#144A4C] hover:text-[#F0FDFA]',
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge && (
                    <span
                      className={cn(
                        'shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold',
                        active ? 'bg-[#0B3A37] text-[#F0FDFA]' : 'bg-[#144A4C] text-[#A7C4C2]',
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="border-t border-[#1E5355] p-3 text-xs text-[#A7C4C2]">
        <p className="truncate font-medium text-[#F0FDFA]">{displayName}</p>
        <p className="truncate text-[11px]">{user.email}</p>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-surface-canvas text-content-primary">
      {/* Desktop Deep Teal Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#1E5355] lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile / Tablet Slide-over Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-[#0F172A]/50"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[82vw] shrink-0 shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 min-w-0 items-center justify-between gap-2 border-b border-line bg-surface px-3 sm:gap-4 sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
            <Button
              type="button"
              variant="secondary"
              size="icon"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="shrink-0 lg:hidden"
            >
              <Menu className="h-[18px] w-[18px]" aria-hidden="true" />
            </Button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex h-9 min-w-0 flex-1 max-w-sm items-center justify-between rounded-md border border-line bg-surface-canvas px-2.5 text-xs text-content-secondary transition-colors hover:border-brand-accent/60 hover:text-content-primary sm:px-3"
            >
              <span className="flex min-w-0 items-center gap-2 truncate">
                <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">Search CRM modules, customers...</span>
              </span>
              <kbd className="hidden shrink-0 rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[11px] text-content-secondary sm:inline-block">
                ⌘K
              </kbd>
            </button>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Link href="/ai/copilot" className="hidden md:inline-flex">
              <Button type="button" variant="soft" size="sm" className="h-8 gap-1.5 px-2.5 text-xs">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>AI Copilot</span>
              </Button>
            </Link>

            {/* Notification Area */}
            <div className="relative">
              <Button
                type="button"
                variant="secondary"
                size="icon"
                onClick={() => {
                  setNotificationsOpen((prev) => !prev);
                  setProfileMenuOpen(false);
                }}
                aria-expanded={notificationsOpen}
                aria-label="Notifications"
              >
                <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
              </Button>
              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-lg border border-line bg-surface p-4 text-sm shadow-lg dark:bg-surface-elevated">
                  <div className="flex items-center justify-between border-b border-line pb-2">
                    <span className="font-semibold text-content-primary">Notifications</span>
                    <Badge variant="neutral">0 unread</Badge>
                  </div>
                  <p className="mt-3 text-xs text-content-secondary">
                    You are all caught up. Workspace activity notifications will appear here.
                  </p>
                </div>
              )}
            </div>

            <ThemeToggle />

            {/* User Profile Menu */}
            <div className="relative border-l border-line pl-2">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen((prev) => !prev);
                  setNotificationsOpen(false);
                }}
                aria-expanded={profileMenuOpen}
                className="flex items-center gap-2 rounded-md px-1.5 py-1 text-left transition-colors hover:bg-brand-soft/60 dark:hover:bg-surface-elevated sm:px-2"
              >
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--matrix-brand-deep)] text-xs font-semibold text-[#F0FDFA] dark:bg-[var(--matrix-primary)] dark:text-[#0B1F22]">
                  {initials || 'M'}
                </span>
                <span className="hidden text-xs sm:block">
                  <span className="block max-w-[140px] truncate font-semibold text-content-primary">
                    {displayName}
                  </span>
                  <span className="block max-w-[140px] truncate text-[11px] text-content-secondary">
                    {user.activeOrganizationName ?? 'Workspace session'}
                  </span>
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-content-secondary" aria-hidden="true" />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-lg border border-line bg-surface p-2 text-sm shadow-lg dark:bg-surface-elevated">
                  <div className="border-b border-line px-2.5 py-2">
                    <p className="truncate font-semibold text-content-primary">{displayName}</p>
                    <p className="truncate text-xs text-content-secondary">{user.email}</p>
                  </div>
                  <div className="space-y-1 py-1.5">
                    <Link
                      href="/organizations"
                      className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium text-content-primary transition-colors hover:bg-brand-soft dark:hover:bg-surface"
                    >
                      <Building2 className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                      <span>Manage Organizations</span>
                    </Link>
                    <Link
                      href="/onboarding"
                      className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium text-content-primary transition-colors hover:bg-brand-soft dark:hover:bg-surface"
                    >
                      <PlusCircle className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                      <span>Create Organization</span>
                    </Link>
                    <Link
                      href="/settings/organization"
                      className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium text-content-primary transition-colors hover:bg-brand-soft dark:hover:bg-surface"
                    >
                      <Settings className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                      <span>Organization Settings</span>
                    </Link>
                  </div>
                  <div className="border-t border-line pt-1.5">
                    <button
                      type="button"
                      disabled={signingOut}
                      onClick={() => void handleSignOut()}
                      className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-60 dark:text-red-400 dark:hover:bg-red-950/50"
                    >
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{signingOut ? 'Signing out...' : 'Sign Out'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full min-w-0 max-w-[1440px] flex-1 p-4 sm:p-6">{children}</main>
      </div>

      {/* Global Search Dialog */}
      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogHeader>
          <DialogTitle>Quick CRM &amp; Figma Screen Search</DialogTitle>
          <DialogDescription>Jump to any implemented MATRIX CRM screen across all 65 frames.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <Input
            autoFocus
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Type screen name, module, or frame ID..."
            aria-label="Filter CRM screens"
          />
          <div className="max-h-72 space-y-1 overflow-y-auto">
            {filteredRoutes.length === 0 ? (
              <p className="py-4 text-center text-xs text-content-secondary">
                No matching CRM screens found.
              </p>
            ) : (
              filteredRoutes.map((route) => (
                <button
                  key={route.href}
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    setSearchQuery('');
                    router.push(route.href);
                  }}
                  className="flex w-full flex-col items-start rounded-md border border-transparent px-3 py-2 text-left transition-colors hover:border-line hover:bg-brand-soft/60 dark:hover:bg-surface-elevated"
                >
                  <span className="text-sm font-medium text-content-primary">{route.title}</span>
                  <span className="text-xs text-content-secondary">{route.subtitle}</span>
                </button>
              ))
            )}
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="secondary" size="sm" onClick={() => setSearchOpen(false)}>
            Close
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
