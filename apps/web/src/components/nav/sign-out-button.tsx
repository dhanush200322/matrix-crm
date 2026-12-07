'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@matrix-crm/ui';

export function SignOutButton(): React.JSX.Element {
  const router = useRouter();
  const [signingOut, setSigningOut] = React.useState(false);

  async function handleSignOut(): Promise<void> {
    if (signingOut) {
      return;
    }
    setSigningOut(true);
    try {
      await fetch('/api/session/logout', { method: 'POST' });
    } finally {
      router.push('/login');
      router.refresh();
      setSigningOut(false);
    }
  }

  return (
    <Button
      type="button"
      size="sm"
      disabled={signingOut}
      onClick={() => void handleSignOut()}
    >
      {signingOut ? 'Signing out...' : 'Sign Out'}
    </Button>
  );
}
