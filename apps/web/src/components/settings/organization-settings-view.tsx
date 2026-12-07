'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  FlaskConical,
  Globe,
  Lock,
  Mail,
  Bell,
  Save,
  Shield,
  ShieldCheck,
} from 'lucide-react';
import { PERMISSION_KEYS, type OrganizationDetail } from '@matrix-crm/types';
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
  EmptyState,
  ErrorState,
  FormField,
  Input,
  Label,
  LoadingState,
  PermissionDeniedState,
  cn,
} from '@matrix-crm/ui';
import { PageHeader } from '@/components/shell/page-header';

export type OrganizationSettingsSectionId =
  | 'general'
  | 'regional'
  | 'email'
  | 'notifications'
  | 'privacy'
  | 'security';

export interface OrganizationSettingsSectionItem {
  id: OrganizationSettingsSectionId;
  label: string;
}

export const ORGANIZATION_SETTINGS_SECTIONS: readonly OrganizationSettingsSectionItem[] = [
  { id: 'general', label: 'General & Profile' },
  { id: 'regional', label: 'Regional Preferences' },
  { id: 'email', label: 'Email Configuration' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'privacy', label: 'Privacy & Data Retention' },
  { id: 'security', label: 'Security Preferences' },
] as const;

export const TIMEZONE_OPTIONS = [
  'UTC',
  'America/Los_Angeles',
  'America/New_York',
  'Europe/London',
  'Europe/Berlin',
  'Asia/Kolkata',
  'Asia/Tokyo',
] as const;

export const RETENTION_POLICY_OPTIONS = [
  '1 Year · Standard Isolation',
  '3 Years · Enterprise Isolation',
  '7 Years · Strict Tenant Isolation',
  'Custom Legal Hold',
] as const;

export interface OrganizationSettingsFormValues {
  name: string;
  website: string;
  timezone: string;
  currencyLocale: string;
  dateFormat: string;
  fiscalYearStart: string;
  senderEmail: string;
  replyToEmail: string;
  emailFooter: string;
  notifySecurityAlerts: boolean;
  notifyMemberInvites: boolean;
  notifyDailyDigest: boolean;
  dataRetentionPolicy: string;
  auditExportWindow: string;
  sessionTimeoutMinutes: string;
  requireVerifiedEmail: boolean;
  allowedDomains: string;
}

export type OrganizationSettingsLoadState =
  | 'loading'
  | 'ready'
  | 'no-organization'
  | 'denied'
  | 'error';

export interface StatusBannerMessage {
  tone: 'success' | 'error' | 'info';
  title: string;
  detail: string;
}

export interface OrganizationSettingsViewProps {
  loadState: OrganizationSettingsLoadState;
  organization: OrganizationDetail | null;
  activeSection: OrganizationSettingsSectionId;
  onSectionChange: (section: OrganizationSettingsSectionId) => void;
  formValues: OrganizationSettingsFormValues;
  onFieldChange: <K extends keyof OrganizationSettingsFormValues>(
    field: K,
    value: OrganizationSettingsFormValues[K],
  ) => void;
  fieldErrors?: Partial<Record<keyof OrganizationSettingsFormValues, string>>;
  isDirty: boolean;
  saving: boolean;
  testingConfig: boolean;
  suspending: boolean;
  suspendDialogOpen: boolean;
  suspendConfirmationText: string;
  suspendError?: string | null;
  statusBanner?: StatusBannerMessage | null;
  errorMessage?: string | null;
  onRetry: () => void;
  onTestConfiguration: () => void;
  onSaveChanges: () => void;
  onOpenSuspendDialog: () => void;
  onCloseSuspendDialog: () => void;
  onSuspendConfirmationTextChange: (value: string) => void;
  onConfirmSuspend: () => void;
}

function readStringSetting(
  settings: Record<string, unknown> | null,
  key: string,
  fallback = '',
): string {
  if (!settings) return fallback;
  const val = settings[key];
  return typeof val === 'string' ? val : fallback;
}

function readBooleanSetting(
  settings: Record<string, unknown> | null,
  key: string,
  fallback: boolean,
): boolean {
  if (!settings) return fallback;
  const val = settings[key];
  return typeof val === 'boolean' ? val : fallback;
}

export function extractFormValues(org: OrganizationDetail): OrganizationSettingsFormValues {
  const settings = org.settings;
  return {
    name: org.name,
    website: readStringSetting(settings, 'website', ''),
    timezone: readStringSetting(settings, 'timezone', 'UTC'),
    currencyLocale: readStringSetting(settings, 'currencyLocale', 'USD · en-US'),
    dateFormat: readStringSetting(settings, 'dateFormat', 'YYYY-MM-DD'),
    fiscalYearStart: readStringSetting(settings, 'fiscalYearStart', 'January'),
    senderEmail: readStringSetting(settings, 'senderEmail', ''),
    replyToEmail: readStringSetting(settings, 'replyToEmail', ''),
    emailFooter: readStringSetting(settings, 'emailFooter', ''),
    notifySecurityAlerts: readBooleanSetting(settings, 'notifySecurityAlerts', true),
    notifyMemberInvites: readBooleanSetting(settings, 'notifyMemberInvites', true),
    notifyDailyDigest: readBooleanSetting(settings, 'notifyDailyDigest', false),
    dataRetentionPolicy: readStringSetting(
      settings,
      'dataRetentionPolicy',
      '7 Years · Strict Tenant Isolation',
    ),
    auditExportWindow: readStringSetting(settings, 'auditExportWindow', '90 days'),
    sessionTimeoutMinutes: readStringSetting(settings, 'sessionTimeoutMinutes', '60'),
    requireVerifiedEmail: readBooleanSetting(settings, 'requireVerifiedEmail', true),
    allowedDomains: readStringSetting(settings, 'allowedDomains', ''),
  };
}

export function buildSettingsPayload(
  existingSettings: Record<string, unknown> | null,
  values: OrganizationSettingsFormValues,
): Record<string, unknown> {
  return {
    ...(existingSettings ?? {}),
    website: values.website.trim(),
    timezone: values.timezone,
    currencyLocale: values.currencyLocale.trim(),
    dateFormat: values.dateFormat,
    fiscalYearStart: values.fiscalYearStart,
    senderEmail: values.senderEmail.trim(),
    replyToEmail: values.replyToEmail.trim(),
    emailFooter: values.emailFooter.trim(),
    notifySecurityAlerts: values.notifySecurityAlerts,
    notifyMemberInvites: values.notifyMemberInvites,
    notifyDailyDigest: values.notifyDailyDigest,
    dataRetentionPolicy: values.dataRetentionPolicy,
    auditExportWindow: values.auditExportWindow,
    sessionTimeoutMinutes: values.sessionTimeoutMinutes.trim(),
    requireVerifiedEmail: values.requireVerifiedEmail,
    allowedDomains: values.allowedDomains.trim(),
  };
}

const SECTION_ICONS: Record<OrganizationSettingsSectionId, React.ComponentType<{ className?: string }>> = {
  general: Building2,
  regional: Globe,
  email: Mail,
  notifications: Bell,
  privacy: Shield,
  security: Lock,
};

function renderStatusBadge(status: OrganizationDetail['status']) {
  if (status === 'ACTIVE') {
    return <Badge variant="success">Active</Badge>;
  }
  if (status === 'SUSPENDED') {
    return <Badge variant="warning">Suspended</Badge>;
  }
  return <Badge variant="danger">Deleted</Badge>;
}

interface SelectFieldProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  children: React.ReactNode;
}

function SelectInput({ className, children, ...props }: SelectFieldProps): React.JSX.Element {
  return (
    <div className="relative">
      <select
        className={cn(
          'flex h-[38px] w-full appearance-none rounded-md border border-line bg-surface px-3 pr-9 text-sm text-content-primary outline-none transition-all duration-150 focus:border-brand-accent focus:ring-2 focus:ring-brand-mint/20 disabled:cursor-not-allowed disabled:bg-surface-canvas disabled:opacity-60 dark:bg-surface-canvas',
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-content-secondary"
        aria-hidden="true"
      />
    </div>
  );
}

interface CheckboxRowProps {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  disabled: boolean;
  onChange: (checked: boolean) => void;
}

function CheckboxRow({
  id,
  label,
  description,
  checked,
  disabled,
  onChange,
}: CheckboxRowProps): React.JSX.Element {
  return (
    <label
      htmlFor={id}
      className={cn(
        'flex items-start justify-between gap-4 rounded-md border border-line bg-surface-canvas/60 px-4 py-3 transition-colors dark:bg-surface-canvas/40',
        disabled ? 'cursor-not-allowed opacity-70' : 'cursor-pointer hover:border-brand-accent/50',
      )}
    >
      <div className="min-w-0 space-y-0.5">
        <span className="block text-[13px] font-medium text-content-primary">{label}</span>
        <span className="block text-xs text-content-secondary">{description}</span>
      </div>
      <span className="relative mt-0.5 inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
          className="peer h-[18px] w-[18px] cursor-pointer appearance-none rounded border border-line bg-surface transition-colors checked:border-[var(--matrix-primary)] checked:bg-[var(--matrix-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed dark:border-[#285052] dark:bg-surface-canvas dark:checked:border-[#2DD4BF] dark:checked:bg-[#2DD4BF]"
        />
        <Check
          aria-hidden="true"
          className="pointer-events-none absolute h-3 w-3 text-white opacity-0 transition-opacity peer-checked:opacity-100 dark:text-[#0B1F22]"
          strokeWidth={3}
        />
      </span>
    </label>
  );
}

export function OrganizationSettingsView({
  loadState,
  organization,
  activeSection,
  onSectionChange,
  formValues,
  onFieldChange,
  fieldErrors = {},
  isDirty,
  saving,
  testingConfig,
  suspending,
  suspendDialogOpen,
  suspendConfirmationText,
  suspendError = null,
  statusBanner = null,
  errorMessage = null,
  onRetry,
  onTestConfiguration,
  onSaveChanges,
  onOpenSuspendDialog,
  onCloseSuspendDialog,
  onSuspendConfirmationTextChange,
  onConfirmSuspend,
}: OrganizationSettingsViewProps): React.JSX.Element {
  const permissions = organization?.permissions ?? [];
  const canUpdate = permissions.includes(PERMISSION_KEYS.ORGANIZATION_UPDATE);
  const canSuspend = permissions.includes(PERMISSION_KEYS.ORGANIZATION_SUSPEND);
  const inputsDisabled = !canUpdate || saving;

  const breadcrumbs = [
    { label: 'Enterprise Administration', href: '/' },
    { label: organization ? organization.name : 'Organization Settings' },
  ];

  const headerActions =
    loadState === 'ready' && organization ? (
      <>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={testingConfig || saving}
          onClick={onTestConfiguration}
        >
          <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{testingConfig ? 'Testing...' : 'Test Configuration'}</span>
        </Button>
        <Button
          type="button"
          variant="primary"
          size="sm"
          disabled={!canUpdate || !isDirty || saving}
          onClick={onSaveChanges}
        >
          <Save className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{saving ? 'Saving...' : 'Save Changes'}</span>
        </Button>
      </>
    ) : undefined;

  const timezoneChoices = TIMEZONE_OPTIONS.includes(
    formValues.timezone as (typeof TIMEZONE_OPTIONS)[number],
  )
    ? TIMEZONE_OPTIONS
    : ([formValues.timezone, ...TIMEZONE_OPTIONS] as const);

  const retentionChoices = RETENTION_POLICY_OPTIONS.includes(
    formValues.dataRetentionPolicy as (typeof RETENTION_POLICY_OPTIONS)[number],
  )
    ? RETENTION_POLICY_OPTIONS
    : ([formValues.dataRetentionPolicy, ...RETENTION_POLICY_OPTIONS] as const);

  const suspendNameMatches =
    organization !== null &&
    suspendConfirmationText.trim().toLowerCase() === organization.name.trim().toLowerCase();

  return (
    <div className="space-y-5">
      <PageHeader
        title="Organization Settings"
        description={
          organization
            ? `Workspace configuration, regional defaults, and governance for ${organization.name}.`
            : 'Manage tenant configuration, regional preferences, and workspace lifecycle.'
        }
        breadcrumbs={breadcrumbs}
        actions={headerActions}
      />

      {loadState === 'loading' && (
        <LoadingState
          title="Loading organization settings..."
          description="Fetching tenant profile and governance configuration from the workspace API."
        />
      )}

      {loadState === 'no-organization' && (
        <EmptyState
          title="No active organization selected"
          description="Select or create an authorized organization workspace before configuring settings."
          action={
            <Link href="/organizations">
              <Button size="sm">Choose Organization</Button>
            </Link>
          }
        />
      )}

      {loadState === 'denied' && (
        <PermissionDeniedState
          title="Organization settings access restricted"
          description={
            errorMessage ??
            'Your current organization role does not include permission to inspect workspace configuration.'
          }
          action={
            <Link href="/organizations">
              <Button variant="secondary" size="sm">
                Back to Organizations
              </Button>
            </Link>
          }
        />
      )}

      {loadState === 'error' && (
        <ErrorState
          title="Unable to load organization settings"
          description={errorMessage ?? 'The workspace configuration service could not be reached.'}
          action={
            <Button type="button" size="sm" onClick={onRetry}>
              Retry
            </Button>
          }
        />
      )}

      {loadState === 'ready' && organization && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface px-4 py-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-content-secondary">
                Slug: <strong className="text-content-primary">{organization.slug}</strong>
              </span>
              <span aria-hidden="true" className="text-line">
                |
              </span>
              <span className="font-mono text-content-secondary">
                Role: <strong className="text-content-primary">{organization.roleSlug}</strong>
              </span>
              {renderStatusBadge(organization.status)}
            </div>
            {!canUpdate && (
              <span className="inline-flex items-center gap-1.5 font-medium text-amber-700 dark:text-amber-300">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                Read-only access (organization.update permission required to save edits)
              </span>
            )}
          </div>

          {statusBanner && (
            <div
              role={statusBanner.tone === 'error' ? 'alert' : 'status'}
              className={cn(
                'flex items-start gap-2.5 rounded-lg border px-4 py-3 text-sm',
                statusBanner.tone === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-200'
                  : statusBanner.tone === 'error'
                    ? 'border-red-200 bg-red-50 text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200'
                    : 'border-brand-mint/30 bg-brand-soft text-content-primary dark:bg-surface-elevated',
              )}
            >
              {statusBanner.tone === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              ) : statusBanner.tone === 'error' ? (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" aria-hidden="true" />
              ) : (
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              )}
              <div>
                <p className="font-semibold">{statusBanner.title}</p>
                <p className="text-xs opacity-90">{statusBanner.detail}</p>
              </div>
            </div>
          )}

          <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Left Settings Navigation (Desktop column / Tablet & Mobile compact tabs) */}
            <aside className="min-w-0 lg:col-span-3" aria-label="Settings sections">
              <Card className="overflow-hidden p-2 sm:p-4">
                <nav
                  role="tablist"
                  aria-label="Organization configuration sections"
                  className="flex w-full min-w-0 gap-1 overflow-x-auto pb-0.5 lg:flex-col lg:overflow-visible lg:pb-0"
                >
                  {ORGANIZATION_SETTINGS_SECTIONS.map((section) => {
                    const Icon = SECTION_ICONS[section.id];
                    const active = activeSection === section.id;
                    return (
                      <button
                        key={section.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => onSectionChange(section.id)}
                        className={cn(
                          'flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2 text-left text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent',
                          active
                            ? 'bg-brand-soft font-medium text-brand-deep dark:bg-surface-elevated dark:text-brand-accent'
                            : 'font-normal text-content-primary hover:bg-surface-canvas dark:hover:bg-surface-elevated/60',
                        )}
                      >
                        <Icon
                          className={cn(
                            'h-4 w-4 shrink-0',
                            active ? 'text-brand-primary dark:text-brand-accent' : 'text-content-secondary',
                          )}
                        />
                        <span className="whitespace-nowrap">{section.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </Card>
            </aside>

            {/* Right Settings Content */}
            <section className="min-w-0 space-y-5 lg:col-span-9">
              {activeSection === 'general' && (
                <>
                  <Card>
                    <CardHeader className="border-b border-line px-5 py-4">
                      <CardTitle className="text-[15px] font-semibold tracking-tight">
                        General &amp; Regional Settings
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
                      <FormField
                        id="organization-name"
                        label="Organization Name"
                        error={fieldErrors.name}
                      >
                        <Input
                          id="organization-name"
                          value={formValues.name}
                          disabled={inputsDisabled}
                          onChange={(e) => onFieldChange('name', e.target.value)}
                          placeholder="MATRIX Technologies"
                        />
                      </FormField>

                      <FormField
                        id="organization-website"
                        label="Website"
                        error={fieldErrors.website}
                      >
                        <Input
                          id="organization-website"
                          type="url"
                          value={formValues.website}
                          disabled={inputsDisabled}
                          onChange={(e) => onFieldChange('website', e.target.value)}
                          placeholder="https://matrixtechnologies.io"
                        />
                      </FormField>

                      <FormField id="organization-timezone" label="Timezone">
                        <SelectInput
                          id="organization-timezone"
                          value={formValues.timezone}
                          disabled={inputsDisabled}
                          onChange={(e) => onFieldChange('timezone', e.target.value)}
                        >
                          {timezoneChoices.map((tz) => (
                            <option key={tz} value={tz}>
                              {tz}
                            </option>
                          ))}
                        </SelectInput>
                      </FormField>

                      <FormField
                        id="organization-currency-locale"
                        label="Currency & Language"
                        error={fieldErrors.currencyLocale}
                      >
                        <Input
                          id="organization-currency-locale"
                          value={formValues.currencyLocale}
                          disabled={inputsDisabled}
                          onChange={(e) => onFieldChange('currencyLocale', e.target.value)}
                          placeholder="USD · en-US"
                        />
                      </FormField>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0 border-b border-line px-5 py-4">
                      <CardTitle className="text-[15px] font-semibold tracking-tight">
                        Email &amp; Privacy Governance
                      </CardTitle>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => onSectionChange('email')}
                      >
                        Configure
                      </Button>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
                      <div className="space-y-1">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-content-secondary">
                          Sender Email
                        </p>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-medium text-content-primary">
                            {formValues.senderEmail.trim() || 'Not configured'}
                          </span>
                          <Badge variant={formValues.senderEmail.trim() ? 'default' : 'neutral'}>
                            {formValues.senderEmail.trim() ? 'Configured' : 'Default'}
                          </Badge>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-content-secondary">
                          Data Retention Policy
                        </p>
                        <p className="text-[13px] font-medium text-content-primary">
                          {formValues.dataRetentionPolicy}
                        </p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-red-200/80 dark:border-red-900/50">
                    <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="space-y-1">
                        <h3 className="text-[14px] font-semibold text-content-primary">
                          Workspace Lifecycle
                        </h3>
                        <p className="text-xs text-content-secondary">
                          Suspending this workspace blocks member access until restored by an authorized administrator.
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="danger"
                        size="sm"
                        disabled={!canSuspend || suspending}
                        onClick={onOpenSuspendDialog}
                        className="shrink-0"
                      >
                        Suspend Workspace
                      </Button>
                    </CardContent>
                  </Card>
                </>
              )}

              {activeSection === 'regional' && (
                <Card>
                  <CardHeader className="border-b border-line px-5 py-4">
                    <CardTitle className="text-[15px] font-semibold tracking-tight">
                      Regional Preferences
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
                    <FormField id="regional-timezone" label="Primary Timezone">
                      <SelectInput
                        id="regional-timezone"
                        value={formValues.timezone}
                        disabled={inputsDisabled}
                        onChange={(e) => onFieldChange('timezone', e.target.value)}
                      >
                        {timezoneChoices.map((tz) => (
                          <option key={tz} value={tz}>
                            {tz}
                          </option>
                        ))}
                      </SelectInput>
                    </FormField>

                    <FormField id="regional-locale" label="Currency & Language">
                      <Input
                        id="regional-locale"
                        value={formValues.currencyLocale}
                        disabled={inputsDisabled}
                        onChange={(e) => onFieldChange('currencyLocale', e.target.value)}
                        placeholder="USD · en-US"
                      />
                    </FormField>

                    <FormField id="regional-date-format" label="Date Format">
                      <SelectInput
                        id="regional-date-format"
                        value={formValues.dateFormat}
                        disabled={inputsDisabled}
                        onChange={(e) => onFieldChange('dateFormat', e.target.value)}
                      >
                        <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                        <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                        <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                      </SelectInput>
                    </FormField>

                    <FormField id="regional-fiscal-start" label="Fiscal Year Start">
                      <SelectInput
                        id="regional-fiscal-start"
                        value={formValues.fiscalYearStart}
                        disabled={inputsDisabled}
                        onChange={(e) => onFieldChange('fiscalYearStart', e.target.value)}
                      >
                        <option value="January">January</option>
                        <option value="April">April</option>
                        <option value="July">July</option>
                        <option value="October">October</option>
                      </SelectInput>
                    </FormField>
                  </CardContent>
                </Card>
              )}

              {activeSection === 'email' && (
                <Card>
                  <CardHeader className="border-b border-line px-5 py-4">
                    <CardTitle className="text-[15px] font-semibold tracking-tight">
                      Email Configuration
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
                    <FormField
                      id="email-sender"
                      label="Sender Email"
                      error={fieldErrors.senderEmail}
                      hint="Stored in workspace configuration metadata."
                    >
                      <Input
                        id="email-sender"
                        type="email"
                        value={formValues.senderEmail}
                        disabled={inputsDisabled}
                        onChange={(e) => onFieldChange('senderEmail', e.target.value)}
                        placeholder="noreply@company.io"
                        className="font-mono text-[13px]"
                      />
                    </FormField>

                    <FormField
                      id="email-reply-to"
                      label="Reply-To Address"
                      error={fieldErrors.replyToEmail}
                    >
                      <Input
                        id="email-reply-to"
                        type="email"
                        value={formValues.replyToEmail}
                        disabled={inputsDisabled}
                        onChange={(e) => onFieldChange('replyToEmail', e.target.value)}
                        placeholder="support@company.io"
                        className="font-mono text-[13px]"
                      />
                    </FormField>

                    <div className="sm:col-span-2">
                      <FormField id="email-footer" label="Email Footer Signature">
                        <Input
                          id="email-footer"
                          value={formValues.emailFooter}
                          disabled={inputsDisabled}
                          onChange={(e) => onFieldChange('emailFooter', e.target.value)}
                          placeholder="Sent by MATRIX CRM Enterprise Workspace"
                        />
                      </FormField>
                    </div>
                  </CardContent>
                </Card>
              )}

              {activeSection === 'notifications' && (
                <Card>
                  <CardHeader className="border-b border-line px-5 py-4">
                    <CardTitle className="text-[15px] font-semibold tracking-tight">
                      Notifications
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 p-5">
                    <CheckboxRow
                      id="notify-security-alerts"
                      label="Security & Role Escalation Alerts"
                      description="Notify organization admins when tenant roles or security controls change."
                      checked={formValues.notifySecurityAlerts}
                      disabled={inputsDisabled}
                      onChange={(checked) => onFieldChange('notifySecurityAlerts', checked)}
                    />
                    <CheckboxRow
                      id="notify-member-invites"
                      label="Member Invitation Updates"
                      description="Record workspace notifications when invitations are accepted or revoked."
                      checked={formValues.notifyMemberInvites}
                      disabled={inputsDisabled}
                      onChange={(checked) => onFieldChange('notifyMemberInvites', checked)}
                    />
                    <CheckboxRow
                      id="notify-daily-digest"
                      label="Daily Workspace Digest"
                      description="Send a scheduled summary of active workspace operations."
                      checked={formValues.notifyDailyDigest}
                      disabled={inputsDisabled}
                      onChange={(checked) => onFieldChange('notifyDailyDigest', checked)}
                    />
                  </CardContent>
                </Card>
              )}

              {activeSection === 'privacy' && (
                <Card>
                  <CardHeader className="border-b border-line px-5 py-4">
                    <CardTitle className="text-[15px] font-semibold tracking-tight">
                      Privacy &amp; Data Retention
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
                    <FormField id="privacy-retention" label="Data Retention Policy">
                      <SelectInput
                        id="privacy-retention"
                        value={formValues.dataRetentionPolicy}
                        disabled={inputsDisabled}
                        onChange={(e) => onFieldChange('dataRetentionPolicy', e.target.value)}
                      >
                        {retentionChoices.map((policy) => (
                          <option key={policy} value={policy}>
                            {policy}
                          </option>
                        ))}
                      </SelectInput>
                    </FormField>

                    <FormField id="privacy-audit-window" label="Audit Log Export Window">
                      <SelectInput
                        id="privacy-audit-window"
                        value={formValues.auditExportWindow}
                        disabled={inputsDisabled}
                        onChange={(e) => onFieldChange('auditExportWindow', e.target.value)}
                      >
                        <option value="30 days">30 days</option>
                        <option value="90 days">90 days</option>
                        <option value="365 days">365 days</option>
                      </SelectInput>
                    </FormField>

                    <div className="rounded-md border border-line bg-surface-canvas/70 px-4 py-3 sm:col-span-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-content-secondary">
                        Tenant Isolation Boundary
                      </p>
                      <p className="mt-1 text-xs text-content-primary">
                        PostgreSQL Row-Level Security (RLS) and server-side RBAC are strictly enforced per workspace ID{' '}
                        <span className="font-mono text-content-secondary">{organization.id}</span>.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {activeSection === 'security' && (
                <div className="space-y-5">
                  <Card>
                    <CardHeader className="border-b border-line px-5 py-4">
                      <CardTitle className="text-[15px] font-semibold tracking-tight">
                        Security Preferences
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 p-5">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <FormField
                          id="security-session-timeout"
                          label="Idle Session Timeout (minutes)"
                          error={fieldErrors.sessionTimeoutMinutes}
                        >
                          <Input
                            id="security-session-timeout"
                            type="number"
                            min={15}
                            max={1440}
                            value={formValues.sessionTimeoutMinutes}
                            disabled={inputsDisabled}
                            onChange={(e) => onFieldChange('sessionTimeoutMinutes', e.target.value)}
                            className="font-mono text-[13px]"
                          />
                        </FormField>

                        <FormField
                          id="security-allowed-domains"
                          label="Allowed Work Email Domains"
                          hint="Comma-separated domains for organizational guidance."
                        >
                          <Input
                            id="security-allowed-domains"
                            value={formValues.allowedDomains}
                            disabled={inputsDisabled}
                            onChange={(e) => onFieldChange('allowedDomains', e.target.value)}
                            placeholder="company.io, subsidiary.com"
                            className="font-mono text-[13px]"
                          />
                        </FormField>
                      </div>

                      <CheckboxRow
                        id="security-require-verified"
                        label="Require Verified Email Addresses"
                        description="Indicate whether workspace members must hold a verified email credential."
                        checked={formValues.requireVerifiedEmail}
                        disabled={inputsDisabled}
                        onChange={(checked) => onFieldChange('requireVerifiedEmail', checked)}
                      />
                    </CardContent>
                  </Card>

                  <Card className="border-red-200 dark:border-red-900/60">
                    <CardHeader className="border-b border-red-200/70 px-5 py-4 dark:border-red-900/50">
                      <CardTitle className="text-[15px] font-semibold text-red-700 dark:text-red-300">
                        Danger Zone · Suspend Workspace
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-xs text-content-secondary">
                        Suspending <strong>{organization.name}</strong> immediately disables tenant-scoped API access for all members.
                      </p>
                      <Button
                        type="button"
                        variant="danger"
                        size="sm"
                        disabled={!canSuspend || suspending}
                        onClick={onOpenSuspendDialog}
                        className="shrink-0"
                      >
                        Suspend Workspace
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              )}
            </section>
          </div>
        </>
      )}

      {/* Suspend Workspace Confirmation Dialog */}
      <Dialog open={suspendDialogOpen} onOpenChange={(open) => (!open ? onCloseSuspendDialog() : undefined)}>
        <DialogHeader>
          <DialogTitle>Suspend organization workspace</DialogTitle>
          <DialogDescription>
            This will mark <strong className="text-content-primary">{organization?.name}</strong> as
            suspended and revoke active workspace access for all members. Type the organization name to confirm.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          {suspendError && (
            <div
              role="alert"
              className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
            >
              {suspendError}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="suspend-org-confirm">
              Type <span className="font-mono">{organization?.name}</span> to confirm
            </Label>
            <Input
              id="suspend-org-confirm"
              value={suspendConfirmationText}
              disabled={suspending}
              onChange={(e) => onSuspendConfirmationTextChange(e.target.value)}
              placeholder={organization?.name ?? 'Organization name'}
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={suspending}
            onClick={onCloseSuspendDialog}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="danger"
            size="sm"
            disabled={!suspendNameMatches || suspending}
            onClick={onConfirmSuspend}
          >
            {suspending ? 'Suspending...' : 'Confirm Suspension'}
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
