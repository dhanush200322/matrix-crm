import * as React from 'react';
import { AppShell } from '@/components/shell/app-shell';
import { CommunityForumScreen } from '@/components/crm/screens/group-g-portal-community';
import { requireAppShellUser } from '@/lib/require-session';

export default async function Page(): Promise<React.JSX.Element> {
  const user = await requireAppShellUser();

  return (
    <AppShell user={user}>
      <CommunityForumScreen frameVariant={1} />
    </AppShell>
  );
}
