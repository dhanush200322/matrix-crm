import * as React from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { OrganizationSettingsClient } from '@/components/settings/organization-settings-client';
import { AppShell } from '@/components/shell/app-shell';

export default async function OrganizationSettingsPage(): Promise<React.JSX.Element> {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    redirect('/login');
  }

  return (
    <AppShell
      user={{
        id: session.user.id,
        name: session.user.name ?? null,
        email: session.user.email,
        activeTenantId: session.user.activeTenantId,
      }}
    >
      <OrganizationSettingsClient activeTenantId={session.user.activeTenantId} />
    </AppShell>
  );
}
