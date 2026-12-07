import * as React from 'react';
import { AppShell } from '@/components/shell/app-shell';
import { SupportTicketQueueScreen } from '@/components/crm/screens/group-c-support';
import { requireAppShellUser } from '@/lib/require-session';

export default async function Page(): Promise<React.JSX.Element> {
  const user = await requireAppShellUser();

  return (
    <AppShell user={user}>
      <SupportTicketQueueScreen frameVariant={1} />
    </AppShell>
  );
}
