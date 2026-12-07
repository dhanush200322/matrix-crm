import * as React from 'react';
import { AppShell } from '@/components/shell/app-shell';
import { AiBusinessIntelligenceScreen } from '@/components/crm/screens/group-h-ai-collab';
import { requireAppShellUser } from '@/lib/require-session';

export default async function Page(): Promise<React.JSX.Element> {
  const user = await requireAppShellUser();

  return (
    <AppShell user={user}>
      <AiBusinessIntelligenceScreen />
    </AppShell>
  );
}
