import * as React from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { OrganizationsClient } from '@/components/organizations/organizations-client';
import { AppShell } from '@/components/shell/app-shell';

export default async function OrganizationsPage(): Promise<React.JSX.Element> {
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
      <OrganizationsClient activeTenantId={session.user.activeTenantId} />
    </AppShell>
  );
}
