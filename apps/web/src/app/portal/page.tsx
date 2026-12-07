import * as React from 'react';
import { CustomerPortalDashboardScreen } from '@/components/crm/screens/group-g-portal-community';
import { requireAppShellUser } from '@/lib/require-session';

export default async function PortalDashboardPage(): Promise<React.JSX.Element> {
  await requireAppShellUser();
  return <CustomerPortalDashboardScreen />;
}
