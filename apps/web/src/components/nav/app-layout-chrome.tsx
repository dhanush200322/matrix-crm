'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';

export interface AppLayoutChromeProps {
  header: React.ReactNode;
  children: React.ReactNode;
}

const STANDALONE_SHELL_ROUTES = new Set([
  '/',
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/verify-email',
  '/invitations/accept',
  '/onboarding',
  '/organizations',
  '/settings/organization',
]);

const APP_SHELL_PREFIXES = [
  '/dashboard',
  '/customers',
  '/contacts',
  '/companies',
  '/intelligence',
  '/support',
  '/conversations',
  '/campaigns',
  '/forms',
  '/appointments',
  '/feedback',
  '/pipeline',
  '/documents',
  '/onboarding-hub',
  '/knowledge-base',
  '/portal',
  '/community',
  '/collaboration',
  '/contracts',
  '/renewals',
  '/journeys',
  '/referrals',
  '/ai',
  '/admin',
  '/settings',
];

/**
 * Coordinates top-level chrome across standalone auth/portal views and
 * authenticated views wrapped inside AppShell (sidebar + topbar).
 */
export function AppLayoutChrome({ header, children }: AppLayoutChromeProps): React.JSX.Element {
  const pathname = usePathname();

  if (
    pathname &&
    (STANDALONE_SHELL_ROUTES.has(pathname) ||
      APP_SHELL_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)))
  ) {
    return <>{children}</>;
  }

  return (
    <>
      {header}
      <main className="mx-auto max-w-6xl px-6 py-10">{children}</main>
    </>
  );
}
