'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { registerSchema } from '@matrix-crm/validation';
import { Button, FormField, Input } from '@matrix-crm/ui';
import { AuthShell } from '@/components/auth/auth-shell';

export default function RegisterPage(): React.JSX.Element {
  const router = useRouter();
  const [fullName, setFullName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError(null);

    const parsed = registerSchema.safeParse({ fullName, email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please review the form fields');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/session/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });
      const payload = (await response.json().catch(() => ({}))) as { message?: string };

      if (!response.ok) {
        setError(payload.message ?? 'Unable to create account');
        return;
      }

      const signInResult = await signIn('credentials', {
        email: parsed.data.email,
        password: parsed.data.password,
        redirect: false,
      });

      if (!signInResult || signInResult.error) {
        router.push('/login');
        return;
      }

      router.push('/onboarding');
      router.refresh();
    } catch {
      setError('Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Create your MATRIX CRM account"
      subtitle="Start by registering your identity, then set up your organization."
    >
      {error && (
        <div
          role="alert"
          className="mb-4 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
        >
          {error}
        </div>
      )}

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <FormField id="fullName" label="Full Name">
          <Input
            id="fullName"
            type="text"
            required
            disabled={loading}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Alex Morgan"
          />
        </FormField>

        <FormField id="email" label="Work Email">
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            disabled={loading}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
          />
        </FormField>

        <FormField
          id="password"
          label="Password"
          hint="Minimum 12 characters with uppercase, lowercase, and a number."
        >
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            required
            disabled={loading}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </FormField>

        <Button type="submit" disabled={loading} className="w-full">
          {loading ? 'Creating account...' : 'Create account'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-content-secondary">
        Already have an account?{' '}
        <Link
          href="/login"
          className="font-medium text-brand-primary transition-colors hover:text-brand-accent"
        >
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
