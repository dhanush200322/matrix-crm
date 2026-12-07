'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { Button, Card, Input, Label, MatrixLogoMark } from '@matrix-crm/ui';
import { loginSchema } from '@matrix-crm/validation';
import { ThemeToggle } from '@/components/theme/theme-toggle';

export interface LoginCredentialsInput {
  email: string;
  password: string;
}

export interface LoginViewProps {
  googleAuthEnabled?: boolean;
  registrationEnabled?: boolean;
  initialError?: string | null;
  onCredentialsSubmit?: (values: LoginCredentialsInput) => Promise<string | null>;
  onGoogleSignIn?: () => Promise<string | null>;
}

const AMBIENT_PARTICLES = [
  {
    className: 'left-[10%] top-[18%] h-1.5 w-1.5 rounded-full bg-brand-primary/20 dark:bg-brand-primary/30',
    delay: '0s',
  },
  {
    className: 'left-[22%] top-[72%] h-2 w-2 rotate-45 rounded-[1px] border border-brand-accent/25 dark:border-brand-accent/35',
    delay: '2.5s',
  },
  {
    className: 'left-[34%] top-[24%] h-1 w-1 rounded-full bg-brand-mint/25 dark:bg-brand-accent/35',
    delay: '5s',
  },
  {
    className: 'right-[28%] top-[20%] h-2 w-2 rounded-full border border-brand-primary/20 dark:border-brand-primary/30',
    delay: '1.5s',
  },
  {
    className: 'right-[15%] top-[36%] h-1.5 w-1.5 rounded-full bg-brand-accent/20 dark:bg-brand-accent/30',
    delay: '4s',
  },
  {
    className: 'right-[18%] bottom-[22%] h-2.5 w-2.5 rotate-45 rounded-[2px] border border-brand-mint/25 dark:border-brand-primary/30',
    delay: '6.5s',
  },
] as const;

export function LoginView({
  googleAuthEnabled = false,
  registrationEnabled = true,
  initialError = null,
  onCredentialsSubmit,
  onGoogleSignIn,
}: LoginViewProps): React.JSX.Element {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [rememberMe, setRememberMe] = React.useState(false);
  const [fieldErrors, setFieldErrors] = React.useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = React.useState<string | null>(initialError);
  const [loadingMethod, setLoadingMethod] = React.useState<'credentials' | 'google' | null>(null);

  const isBusy = loadingMethod !== null;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (isBusy) {
      return;
    }

    setFormError(null);
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const flattened = parsed.error.flatten().fieldErrors;
      setFieldErrors({
        email: flattened.email?.[0],
        password: flattened.password?.[0],
      });
      return;
    }

    setFieldErrors({});
    if (!onCredentialsSubmit) {
      return;
    }

    setLoadingMethod('credentials');
    try {
      const authError = await onCredentialsSubmit(parsed.data);
      if (authError) {
        setFormError(authError);
      }
    } catch {
      setFormError('Unable to sign in right now. Please try again.');
    } finally {
      setLoadingMethod(null);
    }
  }

  async function handleGoogleClick(): Promise<void> {
    if (isBusy || !onGoogleSignIn) {
      return;
    }

    setFormError(null);
    setFieldErrors({});
    setLoadingMethod('google');
    try {
      const authError = await onGoogleSignIn();
      if (authError) {
        setFormError(authError);
        setLoadingMethod(null);
      }
    } catch {
      setFormError('Unable to start Google sign-in right now. Please try again.');
      setLoadingMethod(null);
    }
  }

  return (
    <div className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-surface-canvas px-4 py-6 transition-colors duration-200 sm:px-6 sm:py-8">
      {/* Subtle GPU-composited Emerald Teal ambient lighting & dot matrix */}
      <div
        aria-hidden="true"
        className="matrix-bg-layer pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="matrix-dot-grid absolute inset-0" />
        <div className="matrix-ambient-a absolute -top-36 left-1/2 h-[520px] w-[760px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_center,rgba(15,118,110,0.085)_0%,rgba(20,184,166,0.025)_48%,transparent_72%)] dark:bg-[radial-gradient(circle_at_center,rgba(45,212,191,0.16)_0%,rgba(20,184,166,0.05)_48%,transparent_72%)]" />
        <div className="matrix-ambient-b absolute -bottom-40 right-[8%] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle_at_center,rgba(14,165,164,0.06)_0%,transparent_68%)] dark:bg-[radial-gradient(circle_at_center,rgba(94,234,212,0.1)_0%,transparent_68%)]" />
        {AMBIENT_PARTICLES.map((particle, idx) => (
          <span
            key={idx}
            style={{ animationDelay: particle.delay }}
            className={`matrix-particle absolute ${particle.className}`}
          />
        ))}
      </div>

      <header className="relative z-10 mx-auto flex w-full max-w-[1152px] items-center justify-between sm:px-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 rounded-md transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface-canvas"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[var(--matrix-brand-deep)] shadow-sm dark:border dark:border-line">
            <MatrixLogoMark tone="teal" className="h-[18px] w-[18px]" />
          </span>
          <span className="text-[15px] font-bold leading-[22px] tracking-[-0.03em] text-brand-deep dark:text-content-primary">
            MATRIX <span className="font-semibold text-content-secondary">CRM</span>
          </span>
        </Link>

        <ThemeToggle />
      </header>

      <main className="relative z-10 mx-auto flex w-full flex-1 items-center justify-center py-8 sm:py-10">
        <Card
          aria-labelledby="login-heading"
          className="matrix-card-enter w-full max-w-[448px] p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,61,62,0.1)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.4),0_12px_32px_-12px_rgba(0,0,0,0.65)] sm:p-8"
        >
          <div>
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-brand-mint/25 bg-brand-soft px-2.5 py-0.5 text-[11px] font-semibold text-brand-primary dark:border-brand-primary/30 dark:bg-surface-elevated dark:text-brand-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-mint" aria-hidden="true" />
              Enterprise Workspace
            </div>
            <h1
              id="login-heading"
              className="text-2xl font-semibold leading-8 tracking-tight text-content-primary"
            >
              Sign in to MATRIX CRM
            </h1>
            <p className="mt-1.5 text-[13px] leading-[18px] text-content-secondary">
              Access your enterprise customer intelligence workspace.
            </p>
          </div>

          {formError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] leading-[18px] text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          {googleAuthEnabled && (
            <>
              <div className="mt-6">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={isBusy}
                  onClick={() => void handleGoogleClick()}
                  className="w-full justify-center gap-2.5"
                >
                  {loadingMethod === 'google' ? (
                    <Loader2
                      className="h-4 w-4 animate-spin text-content-secondary"
                      aria-hidden="true"
                    />
                  ) : (
                    <svg
                      className="h-4 w-4 shrink-0"
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      aria-hidden="true"
                    >
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                      />
                    </svg>
                  )}
                  <span>
                    {loadingMethod === 'google' ? 'Redirecting to Google...' : 'Continue with Google'}
                  </span>
                </Button>
              </div>

              <div className="my-6 flex items-center">
                <div className="h-px flex-1 bg-line" />
                <span className="px-3 text-[11px] font-semibold uppercase leading-4 tracking-wider text-content-secondary">
                  OR CONTINUE WITH EMAIL
                </span>
                <div className="h-px flex-1 bg-line" />
              </div>
            </>
          )}

          <form
            noValidate
            onSubmit={(e) => void handleSubmit(e)}
            className={googleAuthEnabled ? 'space-y-4' : 'mt-6 space-y-4'}
          >
            <div>
              <Label htmlFor="email">Work email</Label>
              <div className="relative mt-1.5">
                <Mail
                  className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-content-secondary"
                  aria-hidden="true"
                />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  disabled={isBusy}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) {
                      setFieldErrors((prev) => ({ ...prev, email: undefined }));
                    }
                  }}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? 'email-error' : undefined}
                  placeholder="name@company.com"
                  className={
                    fieldErrors.email
                      ? 'border-red-300 pl-[37px] focus:border-red-500 focus:ring-red-200 dark:border-red-700'
                      : 'pl-[37px]'
                  }
                />
              </div>
              {fieldErrors.email && (
                <p id="email-error" className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="password">Password</Label>
                <Link
                  href="/forgot-password"
                  className="text-[13px] font-medium leading-[18px] text-brand-primary transition-colors hover:text-brand-accent"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative mt-1.5">
                <Lock
                  className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-content-secondary"
                  aria-hidden="true"
                />
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  disabled={isBusy}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({ ...prev, password: undefined }));
                    }
                  }}
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={fieldErrors.password ? 'password-error' : undefined}
                  placeholder="Enter your password"
                  className={
                    fieldErrors.password
                      ? 'border-red-300 pl-[37px] pr-10 focus:border-red-500 focus:ring-red-200 dark:border-red-700'
                      : 'pl-[37px] pr-10'
                  }
                />
                <button
                  type="button"
                  suppressHydrationWarning
                  disabled={isBusy}
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-content-secondary transition-colors hover:text-content-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent disabled:opacity-50"
                >
                  {showPassword ? (
                    <EyeOff className="h-[18px] w-[18px]" aria-hidden="true" />
                  ) : (
                    <Eye className="h-[18px] w-[18px]" aria-hidden="true" />
                  )}
                </button>
              </div>
              {fieldErrors.password && (
                <p id="password-error" className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <div className="pt-0.5">
              <label
                htmlFor="rememberMe"
                className="group inline-flex cursor-pointer items-center gap-2.5 select-none text-[13px] leading-[18px] text-content-secondary transition-colors hover:text-content-primary"
              >
                <span className="relative inline-flex h-4 w-4 shrink-0 items-center justify-center">
                  <input
                    id="rememberMe"
                    name="rememberMe"
                    type="checkbox"
                    checked={rememberMe}
                    disabled={isBusy}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    aria-describedby="remember-me-note"
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className="flex h-4 w-4 items-center justify-center rounded-[4px] border border-line bg-surface transition-colors duration-150 group-hover:border-brand-accent peer-checked:border-[var(--matrix-primary)] peer-checked:bg-[var(--matrix-primary)] peer-focus-visible:ring-2 peer-focus-visible:ring-brand-accent peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-surface peer-disabled:opacity-60 dark:bg-surface-canvas"
                  >
                    {rememberMe && (
                      <Check
                        className="h-3 w-3 text-[var(--matrix-primary-fg)]"
                        strokeWidth={2.5}
                      />
                    )}
                  </span>
                </span>
                <span>Remember me on this device</span>
              </label>
              {rememberMe ? (
                <p id="remember-me-note" className="mt-1 text-[11px] leading-4 text-content-secondary">
                  Standard 7-day device session applies per active workspace security policy.
                </p>
              ) : (
                <span id="remember-me-note" className="sr-only">
                  Standard 7-day workspace session policy applies.
                </span>
              )}
            </div>

            <div className="pt-1">
              <Button type="submit" disabled={isBusy} className="h-10 w-full">
                {loadingMethod === 'credentials' ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>Sign in</span>
                    <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
                  </>
                )}
              </Button>
            </div>
          </form>

          {registrationEnabled && (
            <p className="mt-6 text-center text-[13px] leading-[18px] text-content-secondary">
              New to MATRIX CRM?{' '}
              <Link
                href="/register"
                className="font-medium text-brand-primary transition-colors hover:text-brand-accent"
              >
                Create an account
              </Link>
            </p>
          )}
        </Card>
      </main>

      <footer className="relative z-10 mx-auto flex w-full max-w-[1152px] flex-col gap-2 text-[13px] leading-[18px] text-content-secondary sm:flex-row sm:items-center sm:justify-between sm:px-10">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
          <span>Secure multi-tenant workspace</span>
        </div>
        <div className="flex items-center gap-4">
          <span>Enterprise Data Isolation</span>
        </div>
      </footer>
    </div>
  );
}
