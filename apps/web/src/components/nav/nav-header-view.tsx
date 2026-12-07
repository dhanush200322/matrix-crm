import Link from 'next/link';
import * as React from 'react';
import { MatrixLogoMark } from '@matrix-crm/ui';

export interface NavUserSummary {
  name?: string | null;
  email: string;
}

export interface NavHeaderViewProps {
  user: NavUserSummary | null;
  signOutControl?: React.ReactNode;
}

export function NavHeaderView({ user, signOutControl }: NavHeaderViewProps): React.JSX.Element {
  const displayLabel = user ? user.name?.trim() || user.email : null;
  const initials = displayLabel ? displayLabel.slice(0, 1).toUpperCase() : null;

  return (
    <header className="border-b border-[#1E5355] bg-[#0F3D3E] text-[#F0FDFA]">
      <div className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-2">
        <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[#0F766E]">
            <MatrixLogoMark tone="teal" className="h-[18px] w-[18px]" />
          </span>
          <span>MATRIX CRM</span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="flex flex-wrap items-center gap-4 text-sm font-medium sm:gap-6"
        >
          <Link href="/" className="text-[#F0FDFA]/90 transition-colors hover:text-[#F0FDFA]">
            Overview
          </Link>
          <Link
            href="/organizations"
            className="text-[#F0FDFA]/90 transition-colors hover:text-[#F0FDFA]"
          >
            Organizations
          </Link>

          {user ? (
            <div className="flex items-center gap-3 border-l border-[#F0FDFA]/20 pl-4">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#14B8A6] text-xs font-semibold text-[#0B1F22]"
                >
                  {initials}
                </span>
                <span className="max-w-[180px] truncate text-xs text-[#F0FDFA]/90" title={user.email}>
                  {displayLabel}
                </span>
              </div>
              {signOutControl ?? (
                <form action="/api/session/logout" method="POST">
                  <button
                    type="submit"
                    className="rounded-md border border-[#14B8A6]/40 bg-[#0F766E] px-3 py-1.5 text-xs font-medium text-[#FFFFFF] transition-colors hover:bg-[#0EA5A4]"
                  >
                    Sign Out
                  </button>
                </form>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-md bg-[#0F766E] px-3 py-1.5 text-xs font-medium text-[#FFFFFF] transition-colors hover:bg-[#0EA5A4]"
            >
              Sign In
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
