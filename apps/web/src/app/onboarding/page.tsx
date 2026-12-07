import * as React from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { OnboardingClient } from '@/components/organizations/onboarding-client';

export default async function OnboardingPage(): Promise<React.JSX.Element> {
  const session = await auth();
  if (!session?.user?.id) {
    redirect('/login');
  }

  return <OnboardingClient />;
}
