import * as React from 'react';
import { AppShell } from '@/components/shell/app-shell';
import { OpportunityDetailsScreen } from '@/components/crm/screens/group-d-pipeline';
import { requireAppShellUser } from '@/lib/require-session';

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<React.JSX.Element> {
  const user = await requireAppShellUser();
  const { id } = await params;

  return (
    <AppShell user={user}>
      <OpportunityDetailsScreen dealId={id} />
    </AppShell>
  );
}
