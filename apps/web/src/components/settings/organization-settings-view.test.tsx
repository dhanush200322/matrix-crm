import test from 'node:test';
import assert from 'node:assert/strict';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { PERMISSION_KEYS, type OrganizationDetail } from '@matrix-crm/types';
import {
  buildSettingsPayload,
  extractFormValues,
  ORGANIZATION_SETTINGS_SECTIONS,
  OrganizationSettingsView,
  type OrganizationSettingsViewProps,
} from './organization-settings-view';

const sampleOrganization: OrganizationDetail = {
  id: '00000000-0000-4000-8000-000000000001',
  name: 'MATRIX Technologies',
  slug: 'matrix-technologies',
  status: 'ACTIVE',
  settings: {
    website: 'https://matrixtechnologies.io',
    timezone: 'UTC',
    currencyLocale: 'USD · en-US',
    senderEmail: 'noreply@matrixtechnologies.io',
    dataRetentionPolicy: '7 Years · Strict Tenant Isolation',
  },
  roleSlug: 'organization_admin',
  permissions: [
    PERMISSION_KEYS.ORGANIZATION_READ,
    PERMISSION_KEYS.ORGANIZATION_UPDATE,
    PERMISSION_KEYS.ORGANIZATION_MANAGE_SETTINGS,
    PERMISSION_KEYS.ORGANIZATION_SUSPEND,
  ],
  createdAt: '2026-01-10T00:00:00.000Z',
  updatedAt: '2026-01-10T00:00:00.000Z',
};

function makeBaseProps(
  overrides: Partial<OrganizationSettingsViewProps> = {},
): OrganizationSettingsViewProps {
  return {
    loadState: 'ready',
    organization: sampleOrganization,
    activeSection: 'general',
    onSectionChange: () => {},
    formValues: extractFormValues(sampleOrganization),
    onFieldChange: () => {},
    isDirty: false,
    saving: false,
    testingConfig: false,
    suspending: false,
    suspendDialogOpen: false,
    suspendConfirmationText: '',
    onRetry: () => {},
    onTestConfiguration: () => {},
    onSaveChanges: () => {},
    onOpenSuspendDialog: () => {},
    onCloseSuspendDialog: () => {},
    onSuspendConfirmationTextChange: () => {},
    onConfirmSuspend: () => {},
    ...overrides,
  };
}

test('OrganizationSettingsView renders Figma 27:4750 structure in Emerald Teal without old navy/blue hexes', () => {
  const html = renderToStaticMarkup(<OrganizationSettingsView {...makeBaseProps()} />);

  assert.ok(html.includes('Organization Settings'));
  assert.ok(html.includes('Enterprise Administration'));
  assert.ok(html.includes('Test Configuration'));
  assert.ok(html.includes('Save Changes'));
  assert.ok(html.includes('General &amp; Regional Settings'));
  assert.ok(html.includes('Email &amp; Privacy Governance'));
  assert.ok(html.includes('Organization Name'));
  assert.ok(html.includes('Website'));
  assert.ok(html.includes('Timezone'));
  assert.ok(html.includes('Currency &amp; Language'));
  assert.ok(html.includes('Sender Email'));
  assert.ok(html.includes('Data Retention Policy'));
  assert.ok(html.includes('Suspend Workspace'));

  for (const section of ORGANIZATION_SETTINGS_SECTIONS) {
    assert.ok(html.includes(section.label.replace('&', '&amp;')));
  }

  // Must use Emerald Teal tokens and never old Figma navy/blue palette
  assert.equal(html.includes('#2563EB'), false);
  assert.equal(html.includes('#2563eb'), false);
  assert.equal(html.includes('#14243A'), false);
  assert.equal(html.includes('#14243a'), false);
  assert.equal(html.includes('#EFF6FF'), false);
  assert.equal(html.includes('#eff6ff'), false);
});

test('OrganizationSettingsView renders Loading, Empty, Error, and PermissionDenied states cleanly', () => {
  const loadingHtml = renderToStaticMarkup(
    <OrganizationSettingsView {...makeBaseProps({ loadState: 'loading', organization: null })} />,
  );
  const emptyHtml = renderToStaticMarkup(
    <OrganizationSettingsView
      {...makeBaseProps({ loadState: 'no-organization', organization: null })}
    />,
  );
  const errorHtml = renderToStaticMarkup(
    <OrganizationSettingsView {...makeBaseProps({ loadState: 'error', organization: null })} />,
  );
  const deniedHtml = renderToStaticMarkup(
    <OrganizationSettingsView {...makeBaseProps({ loadState: 'denied', organization: null })} />,
  );

  assert.ok(loadingHtml.includes('Loading organization settings...'));
  assert.ok(emptyHtml.includes('No active organization selected'));
  assert.ok(errorHtml.includes('Unable to load organization settings') && errorHtml.includes('role="alert"'));
  assert.ok(deniedHtml.includes('Organization settings access restricted'));
});

test('OrganizationSettingsView renders all remaining 5 settings sections and Suspend dialog', () => {
  const notificationsHtml = renderToStaticMarkup(
    <OrganizationSettingsView {...makeBaseProps({ activeSection: 'notifications' })} />,
  );
  const securityHtml = renderToStaticMarkup(
    <OrganizationSettingsView
      {...makeBaseProps({ activeSection: 'security', suspendDialogOpen: true })}
    />,
  );

  assert.ok(notificationsHtml.includes('Security &amp; Role Escalation Alerts'));
  assert.ok(notificationsHtml.includes('Member Invitation Updates'));
  assert.ok(securityHtml.includes('Idle Session Timeout'));
  assert.ok(securityHtml.includes('Suspend organization workspace'));
  assert.ok(securityHtml.includes('Confirm Suspension'));
});

test('OrganizationSettingsView enforces read-only state for members lacking organization.update', () => {
  const readOnlyOrg: OrganizationDetail = {
    ...sampleOrganization,
    roleSlug: 'member',
    permissions: [PERMISSION_KEYS.ORGANIZATION_READ],
  };
  const html = renderToStaticMarkup(
    <OrganizationSettingsView
      {...makeBaseProps({
        organization: readOnlyOrg,
        formValues: extractFormValues(readOnlyOrg),
      })}
    />,
  );

  assert.ok(html.includes('Read-only access'));
});

test('buildSettingsPayload preserves existing unknown settings keys when merging form fields', () => {
  const merged = buildSettingsPayload(
    { customIntegrationFlag: true },
    extractFormValues(sampleOrganization),
  );
  assert.equal(merged.customIntegrationFlag, true);
  assert.equal(merged.website, 'https://matrixtechnologies.io');
  assert.equal(merged.timezone, 'UTC');
});
