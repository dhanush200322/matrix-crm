import * as React from 'react';
import { AppShell } from '@/components/shell/app-shell';
import { TicketDetailsScreen } from '@/components/crm/screens/group-c-support';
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
      <TicketDetailsScreen ticketId={id} frameVariant={2} />
    </AppShell>
  );
}
