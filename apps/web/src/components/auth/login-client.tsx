'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { LoginView, type LoginCredentialsInput } from './login-view';

export interface LoginClientProps {
  googleAuthEnabled: boolean;
  initialError?: string | null;
}

export function LoginClient({
  googleAuthEnabled,
  initialError = null,
}: LoginClientProps): React.JSX.Element {
  const router = useRouter();

  async function handleCredentialsSubmit(values: LoginCredentialsInput): Promise<string | null> {
    const result = await signIn('credentials', {
      email: values.email,
      password: values.password,
      redirect: false,
    });

    if (!result || result.error) {
      return 'Invalid work email or password.';
    }

    router.push('/organizations');
    router.refresh();
    return null;
  }

  async function handleGoogleSignIn(): Promise<string | null> {
    await signIn('google', { callbackUrl: '/organizations' });
    return null;
  }

  return (
    <LoginView
      googleAuthEnabled={googleAuthEnabled}
      initialError={initialError}
      onCredentialsSubmit={handleCredentialsSubmit}
      onGoogleSignIn={handleGoogleSignIn}
    />
  );
}
