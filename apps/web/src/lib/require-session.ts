import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import type { AppShellUser } from '@/components/shell/app-shell';

export async function requireAppShellUser(): Promise<AppShellUser> {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    redirect('/login');
  }

  return {
    id: session.user.id,
    name: session.user.name ?? null,
    email: session.user.email,
    activeTenantId: session.user.activeTenantId,
  };
}
