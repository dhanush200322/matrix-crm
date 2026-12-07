'use client';

import * as React from 'react';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import { Card, MatrixLogoMark } from '@matrix-crm/ui';
import { ThemeToggle } from '@/components/theme/theme-toggle';

export interface AuthShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export function AuthShell({ title, subtitle, children }: AuthShellProps): React.JSX.Element {
  return (
    <div className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-surface-canvas px-4 py-6 transition-colors duration-200 sm:px-6 sm:py-8">
      <div
        aria-hidden="true"
        className="matrix-bg-layer pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="matrix-dot-grid absolute inset-0" />
        <div className="matrix-ambient-a absolute -top-36 left-1/2 h-[480px] w-[720px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_center,rgba(15,118,110,0.08)_0%,rgba(20,184,166,0.02)_48%,transparent_72%)] dark:bg-[radial-gradient(circle_at_center,rgba(45,212,191,0.14)_0%,rgba(20,184,166,0.04)_48%,transparent_72%)]" />
      </div>

      <header className="relative z-10 mx-auto flex w-full max-w-[1152px] items-center justify-between sm:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface-canvas"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[var(--matrix-brand-deep)] shadow-sm dark:border dark:border-line">
            <MatrixLogoMark tone="teal" className="h-[18px] w-[18px]" />
          </span>
          <span className="text-[15px] font-bold tracking-tight text-content-primary">
            MATRIX <span className="font-semibold text-content-secondary">CRM</span>
          </span>
        </Link>

        <ThemeToggle />
      </header>

      <main className="relative z-10 mx-auto flex w-full flex-1 items-center justify-center py-8 sm:py-10">
        <Card className="matrix-card-enter w-full max-w-[448px] p-6 shadow-[0_1px_2px_rgba(15,23,42,0.05),0_8px_24px_-12px_rgba(15,61,62,0.1)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.45),0_12px_32px_-12px_rgba(0,0,0,0.65)] sm:p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-semibold tracking-tight text-content-primary">{title}</h1>
            <p className="mt-1.5 text-[13px] leading-[18px] text-content-secondary">{subtitle}</p>
          </div>
          {children}
        </Card>
      </main>

      <footer className="relative z-10 mx-auto flex w-full max-w-[1152px] items-center justify-between text-[13px] text-content-secondary sm:px-8">
        <span className="inline-flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
          <span>Secure multi-tenant workspace</span>
        </span>
        <span>Enterprise Edition</span>
      </footer>
    </div>
  );
}
