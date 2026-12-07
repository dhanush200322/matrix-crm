import * as React from 'react';
import { AppShell } from '@/components/shell/app-shell';
import { OnboardingTemplateBuilderScreen } from '@/components/crm/screens/group-f-docs-kb';
import { requireAppShellUser } from '@/lib/require-session';

export default async function Page(): Promise<React.JSX.Element> {
  const user = await requireAppShellUser();

  return (
    <AppShell user={user}>
      <OnboardingTemplateBuilderScreen />
    </AppShell>
  );
}
