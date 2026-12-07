import * as React from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { AppShell } from '@/components/shell/app-shell';
import { WorkspaceOverviewClient } from '@/components/shell/workspace-overview-client';

export default async function HomePage(): Promise<React.JSX.Element> {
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
      <WorkspaceOverviewClient
        userName={session.user.name ?? null}
        userEmail={session.user.email}
        activeTenantId={session.user.activeTenantId}
      />
    </AppShell>
  );
}
