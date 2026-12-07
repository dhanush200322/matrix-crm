import * as React from 'react';
import { auth } from '@/auth';
import { NavHeaderView } from './nav-header-view';
import { SignOutButton } from './sign-out-button';

export async function SiteHeader(): Promise<React.JSX.Element> {
  const session = await auth();
  const user =
    session?.user?.id && session.user.email
      ? {
          name: session.user.name ?? null,
          email: session.user.email,
        }
      : null;

  return <NavHeaderView user={user} signOutControl={<SignOutButton />} />;
}
