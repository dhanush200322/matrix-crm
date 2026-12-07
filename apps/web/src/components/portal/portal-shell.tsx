'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowLeft, Bell, HelpCircle, Search } from 'lucide-react';
import { Badge, Button, Input, MatrixLogoMark } from '@matrix-crm/ui';
import { ThemeToggle } from '@/components/theme/theme-toggle';

export interface PortalShellProps {
  children: React.ReactNode;
  searchPlaceholder?: string;
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
}

export function PortalShell({
  children,
  searchPlaceholder = 'Search knowledge base...',
  searchQuery,
  onSearchChange,
}: PortalShellProps): React.JSX.Element {
  const [internalQuery, setInternalQuery] = React.useState('');
  const [notificationsOpen, setNotificationsOpen] = React.useState(false);

  const queryValue = searchQuery ?? internalQuery;

  return (
    <div className="flex min-h-screen flex-col bg-surface-canvas text-content-primary">
      <header className="sticky top-0 z-30 border-b border-line bg-surface">
        <div className="mx-auto flex h-16 max-w-[1280px] min-w-0 items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/portal"
              className="inline-flex shrink-0 items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#0F3D3E] text-[#F0FDFA]">
                <MatrixLogoMark tone="teal" className="h-[18px] w-[18px]" />
              </span>
              <span className="hidden text-sm font-bold tracking-tight text-content-primary sm:inline">
                MATRIX <span className="font-medium text-content-secondary">Portal</span>
              </span>
            </Link>

            <div className="relative hidden w-64 sm:block md:w-80">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-content-secondary"
                aria-hidden="true"
              />
              <Input
                value={queryValue}
                onChange={(e) => {
                  if (onSearchChange) {
                    onSearchChange(e.target.value);
                  } else {
                    setInternalQuery(e.target.value);
                  }
                }}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="h-9 bg-surface-canvas pl-8 text-xs"
              />
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className="h-8 gap-1.5 px-2.5 text-xs">
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden md:inline">Back to CRM</span>
              </Button>
            </Link>

            <div className="relative">
              <Button
                type="button"
                variant="secondary"
                size="icon"
                aria-label="Portal notifications"
                onClick={() => setNotificationsOpen((prev) => !prev)}
              >
                <Bell className="h-[17px] w-[17px]" aria-hidden="true" />
              </Button>
              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-lg border border-line bg-surface p-3.5 text-xs shadow-lg dark:bg-surface-elevated">
                  <p className="font-semibold text-content-primary">Customer Portal Updates</p>
                  <p className="mt-1.5 text-content-secondary">
                    TCK-4821 updated 18m ago · EU-Central SCIM endpoint healthy.
                  </p>
                </div>
              )}
            </div>

            <Link href="/knowledge-base" aria-label="Knowledge Base Help">
              <Button type="button" variant="secondary" size="icon">
                <HelpCircle className="h-[17px] w-[17px]" aria-hidden="true" />
              </Button>
            </Link>

            <ThemeToggle />

            <div className="hidden items-center gap-2 border-l border-line pl-2 sm:flex">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--matrix-brand-deep)] text-[11px] font-semibold text-[#F0FDFA] dark:bg-[var(--matrix-primary)] dark:text-[#0B1F22]">
                CV
              </span>
              <div className="text-left text-xs leading-tight">
                <p className="font-semibold text-content-primary">Claire Vance</p>
                <p className="text-[11px] text-content-secondary">Acme Technologies</p>
              </div>
              <Badge variant="default" className="ml-1 hidden lg:inline-flex">
                Customer
              </Badge>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full min-w-0 max-w-[1280px] flex-1 p-4 sm:p-6">{children}</main>
    </div>
  );
}
