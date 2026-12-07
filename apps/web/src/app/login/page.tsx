import * as React from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { LoginClient } from '@/components/auth/login-client';
import { mapAuthErrorMessage } from '@/components/auth/auth-errors';
import { env } from '@/config/env';

interface LoginPageProps {
  searchParams?: Promise<{ error?: string | string[] }>;
}

export default async function LoginPage({
  searchParams,
}: LoginPageProps): Promise<React.JSX.Element> {
  const session = await auth();
  if (session?.user?.id) {
    redirect(session.user.activeTenantId ? '/' : '/organizations');
  }

  const resolvedParams = searchParams ? await searchParams : undefined;
  const rawError = Array.isArray(resolvedParams?.error)
    ? resolvedParams.error[0]
    : resolvedParams?.error;

  const googleAuthEnabled = Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);

  return (
    <LoginClient
      googleAuthEnabled={googleAuthEnabled}
      initialError={mapAuthErrorMessage(rawError)}
    />
  );
}
