'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { z } from 'zod';
import type { OrganizationDetail } from '@matrix-crm/types';
import { updateOrganizationSchema } from '@matrix-crm/validation';
import {
  buildSettingsPayload,
  extractFormValues,
  OrganizationSettingsView,
  type OrganizationSettingsFormValues,
  type OrganizationSettingsLoadState,
  type OrganizationSettingsSectionId,
  type StatusBannerMessage,
} from './organization-settings-view';

export interface OrganizationSettingsClientProps {
  activeTenantId?: string | null;
}

const emptyFormValues: OrganizationSettingsFormValues = {
  name: '',
  website: '',
  timezone: 'UTC',
  currencyLocale: 'USD · en-US',
  dateFormat: 'YYYY-MM-DD',
  fiscalYearStart: 'January',
  senderEmail: '',
  replyToEmail: '',
  emailFooter: '',
  notifySecurityAlerts: true,
  notifyMemberInvites: true,
  notifyDailyDigest: false,
  dataRetentionPolicy: '7 Years · Strict Tenant Isolation',
  auditExportWindow: '90 days',
  sessionTimeoutMinutes: '60',
  requireVerifiedEmail: true,
  allowedDomains: '',
};

function validateFormValues(
  values: OrganizationSettingsFormValues,
): Partial<Record<keyof OrganizationSettingsFormValues, string>> {
  const errors: Partial<Record<keyof OrganizationSettingsFormValues, string>> = {};
  if (values.name.trim().length < 2 || values.name.trim().length > 120) {
    errors.name = 'Organization name must be between 2 and 120 characters.';
  }
  if (values.website.trim()) {
    const parsedUrl = z.string().url().safeParse(values.website.trim());
    if (!parsedUrl.success) {
      errors.website = 'Enter a valid URL (for example https://company.io).';
    }
  }
  if (values.senderEmail.trim()) {
    const parsedEmail = z.string().email().safeParse(values.senderEmail.trim());
    if (!parsedEmail.success) {
      errors.senderEmail = 'Enter a valid sender email address.';
    }
  }
  if (values.replyToEmail.trim()) {
    const parsedReplyTo = z.string().email().safeParse(values.replyToEmail.trim());
    if (!parsedReplyTo.success) {
      errors.replyToEmail = 'Enter a valid reply-to email address.';
    }
  }
  const timeoutNum = Number(values.sessionTimeoutMinutes);
  if (!Number.isFinite(timeoutNum) || timeoutNum < 15 || timeoutNum > 1440) {
    errors.sessionTimeoutMinutes = 'Session timeout must be between 15 and 1440 minutes.';
  }
  return errors;
}

export function OrganizationSettingsClient({
  activeTenantId = null,
}: OrganizationSettingsClientProps): React.JSX.Element {
  const router = useRouter();
  const [loadState, setLoadState] = React.useState<OrganizationSettingsLoadState>(
    activeTenantId ? 'loading' : 'no-organization',
  );
  const [organization, setOrganization] = React.useState<OrganizationDetail | null>(null);
  const [initialFormValues, setInitialFormValues] =
    React.useState<OrganizationSettingsFormValues>(emptyFormValues);
  const [formValues, setFormValues] =
    React.useState<OrganizationSettingsFormValues>(emptyFormValues);
  const [activeSection, setActiveSection] =
    React.useState<OrganizationSettingsSectionId>('general');
  const [fieldErrors, setFieldErrors] = React.useState<
    Partial<Record<keyof OrganizationSettingsFormValues, string>>
  >({});
  const [saving, setSaving] = React.useState(false);
  const [testingConfig, setTestingConfig] = React.useState(false);
  const [suspending, setSuspending] = React.useState(false);
  const [suspendDialogOpen, setSuspendDialogOpen] = React.useState(false);
  const [suspendConfirmationText, setSuspendConfirmationText] = React.useState('');
  const [suspendError, setSuspendError] = React.useState<string | null>(null);
  const [statusBanner, setStatusBanner] = React.useState<StatusBannerMessage | null>(null);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const loadOrganization = React.useCallback(async () => {
    setLoadState('loading');
    setErrorMessage(null);
    try {
      const response = await fetch('/api/session/organizations/current', { cache: 'no-store' });
      if (response.status === 401) {
        router.push('/login');
        return;
      }

      const payload = (await response.json().catch(() => ({}))) as OrganizationDetail & {
        message?: string;
      };

      if (response.status === 403) {
        if (payload.message === 'No active organization selected') {
          setLoadState('no-organization');
        } else {
          setErrorMessage(payload.message ?? 'You do not have permission to view settings.');
          setLoadState('denied');
        }
        return;
      }

      if (!response.ok || !payload.id) {
        setErrorMessage(payload.message ?? 'Failed to fetch current organization configuration.');
        setLoadState('error');
        return;
      }

      const extracted = extractFormValues(payload);
      setOrganization(payload);
      setInitialFormValues(extracted);
      setFormValues(extracted);
      setFieldErrors({});
      setLoadState('ready');
    } catch {
      setErrorMessage('Unable to communicate with the organization settings service.');
      setLoadState('error');
    }
  }, [router]);

  React.useEffect(() => {
    if (!activeTenantId) {
      setLoadState('no-organization');
      return;
    }
    void loadOrganization();
  }, [activeTenantId, loadOrganization]);

  const isDirty = React.useMemo(
    () => JSON.stringify(formValues) !== JSON.stringify(initialFormValues),
    [formValues, initialFormValues],
  );

  function handleFieldChange<K extends keyof OrganizationSettingsFormValues>(
    field: K,
    value: OrganizationSettingsFormValues[K],
  ): void {
    setFormValues((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  async function handleTestConfiguration(): Promise<void> {
    if (!organization) return;
    setStatusBanner(null);
    const errors = validateFormValues(formValues);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setStatusBanner({
        tone: 'error',
        title: 'Configuration check found validation issues',
        detail: 'Resolve the highlighted fields before saving changes.',
      });
      return;
    }

    setTestingConfig(true);
    try {
      const response = await fetch('/api/session/organizations/current', { cache: 'no-store' });
      if (response.status === 401) {
        router.push('/login');
        return;
      }
      const payload = (await response.json().catch(() => ({}))) as { message?: string; id?: string };
      if (!response.ok || !payload.id) {
        setStatusBanner({
          tone: 'error',
          title: 'Configuration verification failed',
          detail: payload.message ?? 'Live workspace endpoint check returned an error.',
        });
        return;
      }

      setStatusBanner({
        tone: 'info',
        title: 'Configuration validated against live workspace session',
        detail: `Tenant ${organization.slug} responded normally and current form values are valid.`,
      });
    } catch {
      setStatusBanner({
        tone: 'error',
        title: 'Configuration verification failed',
        detail: 'Unable to reach /api/session/organizations/current.',
      });
    } finally {
      setTestingConfig(false);
    }
  }

  async function handleSaveChanges(): Promise<void> {
    if (!organization) return;
    setStatusBanner(null);
    const errors = validateFormValues(formValues);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setStatusBanner({
        tone: 'error',
        title: 'Unable to save settings',
        detail: 'Fix the invalid field values before saving.',
      });
      return;
    }

    const requestBody = {
      name: formValues.name.trim(),
      settings: buildSettingsPayload(organization.settings, formValues),
    };

    const parsed = updateOrganizationSchema.safeParse(requestBody);
    if (!parsed.success) {
      setStatusBanner({
        tone: 'error',
        title: 'Validation error',
        detail: parsed.error.issues[0]?.message ?? 'Invalid settings payload.',
      });
      return;
    }

    setSaving(true);
    try {
      const response = await fetch('/api/session/organizations/current', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });

      if (response.status === 401) {
        router.push('/login');
        return;
      }

      const payload = (await response.json().catch(() => ({}))) as {
        id?: string;
        name?: string;
        slug?: string;
        status?: OrganizationDetail['status'];
        settings?: Record<string, unknown> | null;
        message?: string;
      };

      if (!response.ok || !payload.id) {
        setStatusBanner({
          tone: 'error',
          title: 'Failed to save organization settings',
          detail: payload.message ?? 'The workspace settings update request was rejected.',
        });
        return;
      }

      const mergedOrg: OrganizationDetail = {
        ...organization,
        name: payload.name ?? requestBody.name,
        slug: payload.slug ?? organization.slug,
        status: payload.status ?? organization.status,
        settings: payload.settings ?? requestBody.settings,
      };

      const syncedValues = extractFormValues(mergedOrg);
      setOrganization(mergedOrg);
      setInitialFormValues(syncedValues);
      setFormValues(syncedValues);
      setStatusBanner({
        tone: 'success',
        title: 'Organization settings saved',
        detail: `Updated configuration persisted for ${mergedOrg.name}.`,
      });
      router.refresh();
    } catch {
      setStatusBanner({
        tone: 'error',
        title: 'Save request failed',
        detail: 'Network error while updating organization settings.',
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmSuspend(): Promise<void> {
    if (!organization) return;
    setSuspendError(null);
    setSuspending(true);
    try {
      const response = await fetch('/api/session/organizations/current/suspend', {
        method: 'POST',
      });
      if (response.status === 401) {
        router.push('/login');
        return;
      }
      const payload = (await response.json().catch(() => ({}))) as { message?: string; status?: string };
      if (!response.ok) {
        setSuspendError(payload.message ?? 'Failed to suspend workspace.');
        return;
      }

      setSuspendDialogOpen(false);
      setSuspendConfirmationText('');
      router.push('/organizations');
      router.refresh();
    } catch {
      setSuspendError('Network error while attempting to suspend workspace.');
    } finally {
      setSuspending(false);
    }
  }

  return (
    <OrganizationSettingsView
      loadState={loadState}
      organization={organization}
      activeSection={activeSection}
      onSectionChange={setActiveSection}
      formValues={formValues}
      onFieldChange={handleFieldChange}
      fieldErrors={fieldErrors}
      isDirty={isDirty}
      saving={saving}
      testingConfig={testingConfig}
      suspending={suspending}
      suspendDialogOpen={suspendDialogOpen}
      suspendConfirmationText={suspendConfirmationText}
      suspendError={suspendError}
      statusBanner={statusBanner}
      errorMessage={errorMessage}
      onRetry={() => void loadOrganization()}
      onTestConfiguration={() => void handleTestConfiguration()}
      onSaveChanges={() => void handleSaveChanges()}
      onOpenSuspendDialog={() => {
        setSuspendError(null);
        setSuspendConfirmationText('');
        setSuspendDialogOpen(true);
      }}
      onCloseSuspendDialog={() => {
        if (!suspending) {
          setSuspendDialogOpen(false);
          setSuspendError(null);
          setSuspendConfirmationText('');
        }
      }}
      onSuspendConfirmationTextChange={setSuspendConfirmationText}
      onConfirmSuspend={() => void handleConfirmSuspend()}
    />
  );
}
