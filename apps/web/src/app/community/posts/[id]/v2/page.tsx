import * as React from 'react';
import { AppShell } from '@/components/shell/app-shell';
import { CommunityPostDetailsScreen } from '@/components/crm/screens/group-g-portal-community';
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
      <CommunityPostDetailsScreen postId={id} frameVariant={2} />
    </AppShell>
  );
}
