'use client';

import * as React from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, Search, Sparkles } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  ErrorState,
  Input,
  LoadingState,
  PermissionDeniedState,
  cn,
} from '@matrix-crm/ui';

export type PreviewViewState = 'ready' | 'loading' | 'empty' | 'error' | 'denied';

export function ViewStatePreviewBar({
  state,
  onChange,
  includeEmpty = true,
}: {
  state: PreviewViewState;
  onChange: (next: PreviewViewState) => void;
  includeEmpty?: boolean;
}): React.JSX.Element {
  const options: { id: PreviewViewState; label: string }[] = [
    { id: 'ready', label: 'Ready' },
    { id: 'loading', label: 'Loading' },
    ...(includeEmpty ? [{ id: 'empty' as const, label: 'Empty' }] : []),
    { id: 'error', label: 'Error' },
    { id: 'denied', label: 'Denied' },
  ];

  return (
    <div
      role="group"
      aria-label="View state preview"
      className="inline-flex max-w-full flex-wrap items-center gap-0.5 rounded-md border border-line bg-surface-canvas p-0.5 dark:bg-surface-elevated"
    >
      {options.map((opt) => {
        const active = state === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            aria-pressed={active}
            className={cn(
              'rounded px-2.5 py-1 text-[11px] font-semibold tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent',
              active
                ? 'bg-surface text-content-primary shadow-sm dark:bg-surface-canvas'
                : 'text-content-secondary hover:text-content-primary',
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function PreviewStateGate({
  state,
  screenName,
  onReset,
  children,
}: {
  state: PreviewViewState;
  screenName: string;
  onReset: () => void;
  children: React.ReactNode;
}): React.JSX.Element {
  if (state === 'loading') {
    return (
      <LoadingState
        title={`Loading ${screenName.toLowerCase()}...`}
        description="Preparing workspace presentation view."
      />
    );
  }
  if (state === 'empty') {
    return (
      <EmptyState
        title={`No ${screenName.toLowerCase()} records matching filters`}
        description="Reset search filters or switch back to Ready view to preview sample CRM data."
        action={
          <Button type="button" size="sm" onClick={onReset}>
            Reset filters
          </Button>
        }
      />
    );
  }
  if (state === 'error') {
    return (
      <ErrorState
        title={`Unable to load ${screenName.toLowerCase()}`}
        description="Simulated preview error state. Future API integration will fetch live tenant records."
        action={
          <Button type="button" size="sm" onClick={onReset}>
            Restore preview
          </Button>
        }
      />
    );
  }
  if (state === 'denied') {
    return (
      <PermissionDeniedState
        title={`${screenName} access restricted`}
        description="Your active workspace role does not hold permission for this module."
        action={
          <Button type="button" variant="secondary" size="sm" onClick={onReset}>
            Return to Ready view
          </Button>
        }
      />
    );
  }
  return <>{children}</>;
}

export function AiBadge({ label = 'AI Insight' }: { label?: string }): React.JSX.Element {
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-brand-mint/30 bg-brand-pale/80 px-2 py-0.5 text-[11px] font-semibold text-brand-deep dark:border-brand-primary/35 dark:bg-surface-elevated dark:text-brand-accent">
      <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

export function StatusBadge({ status }: { status: string }): React.JSX.Element {
  const s = status.toLowerCase();
  const variant =
    s.includes('active') ||
    s.includes('healthy') ||
    s.includes('won') ||
    s.includes('completed') ||
    s.includes('signed') ||
    s.includes('verified') ||
    s.includes('approved') ||
    s.includes('confirmed') ||
    s.includes('opted-in') ||
    s.includes('sent') ||
    s.includes('qualified') ||
    s.includes('converted') ||
    s.includes('resolved') ||
    s.includes('published') ||
    s.includes('positive') ||
    s.includes('100%') ||
    s.includes('left')
      ? 'success'
      : s.includes('escalated') ||
          s.includes('breached') ||
          s.includes('critical') ||
          s.includes('overdue') ||
          s.includes('urgent') ||
          s.includes('lost') ||
          s.includes('failed') ||
          s.includes('negative') ||
          s.includes('blocked') ||
          s.includes('spam') ||
          s.includes('expired') ||
          s.includes('cancelled') ||
          s.includes('rejected')
        ? 'danger'
        : s.includes('renewal') ||
            s.includes('watch') ||
            s.includes('risk') ||
            s.includes('pending') ||
            s.includes('in progress') ||
            s.includes('waiting') ||
            s.includes('review') ||
            s.includes('sending') ||
            s.includes('paused') ||
            s.includes('expiring') ||
            s.includes('high') ||
            s.includes('triage') ||
            s.includes('due')
          ? 'warning'
          : s.includes('onboarding') ||
              s.includes('open') ||
              s.includes('normal') ||
              s.includes('scheduled') ||
              s.includes('in discussion') ||
              s.includes('new')
            ? 'default'
            : 'neutral';

  return <Badge variant={variant}>{status}</Badge>;
}

export interface KpiMetricItem {
  label: string;
  value: string;
  badge?: string;
  badgeVariant?: 'default' | 'success' | 'warning' | 'danger' | 'neutral';
  subtext?: string;
  valueTone?: 'default' | 'brand' | 'danger' | 'success';
}

export function KpiGrid({
  items,
  columns = 4,
}: {
  items: readonly KpiMetricItem[];
  columns?: 2 | 3 | 4 | 5 | 6;
}): React.JSX.Element {
  const colClass =
    columns === 2
      ? 'sm:grid-cols-2'
      : columns === 3
        ? 'sm:grid-cols-2 lg:grid-cols-3'
        : columns === 5
          ? 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5'
          : columns === 6
            ? 'sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6'
            : 'sm:grid-cols-2 xl:grid-cols-4';

  return (
    <div className={cn('grid min-w-0 grid-cols-1 gap-4', colClass)}>
      {items.map((item) => (
        <Card key={item.label} className="min-w-0 p-4">
          <div className="flex items-start justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-content-secondary">
              {item.label}
            </p>
            {item.badge && (
              <Badge variant={item.badgeVariant ?? 'default'} className="shrink-0">
                {item.badge}
              </Badge>
            )}
          </div>
          <p
            className={cn(
              'mt-2 font-mono text-2xl font-semibold tracking-tight',
              item.valueTone === 'brand'
                ? 'text-brand-primary dark:text-brand-accent'
                : item.valueTone === 'danger'
                  ? 'text-red-600 dark:text-red-400'
                  : item.valueTone === 'success'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-content-primary',
            )}
          >
            {item.value}
          </p>
          {item.subtext && (
            <p className="mt-1 truncate text-xs text-content-secondary">{item.subtext}</p>
          )}
        </Card>
      ))}
    </div>
  );
}

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search records...',
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}): React.JSX.Element {
  return (
    <div className={cn('relative min-w-0 flex-1', className)}>
      <Search
        className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-content-secondary"
        aria-hidden="true"
      />
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-9 pl-8 text-[13px]"
      />
    </div>
  );
}

export function SelectControl({
  value,
  onChange,
  options,
  ariaLabel,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
  ariaLabel: string;
  className?: string;
}): React.JSX.Element {
  return (
    <div className={cn('relative shrink-0', className)}>
      <select
        aria-label={ariaLabel}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 appearance-none rounded-md border border-line bg-surface pl-3 pr-8 text-[13px] text-content-primary outline-none transition-colors focus:border-brand-accent focus:ring-2 focus:ring-brand-mint/20 dark:bg-surface-canvas"
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-content-secondary"
        aria-hidden="true"
      />
    </div>
  );
}

export function TabBar({
  tabs,
  active,
  onChange,
  ariaLabel = 'View tabs',
}: {
  tabs: readonly { id: string; label: string }[];
  active: string;
  onChange: (id: string) => void;
  ariaLabel?: string;
}): React.JSX.Element {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="flex w-full min-w-0 gap-1 overflow-x-auto border-b border-line pb-2"
    >
      {tabs.map((tab) => {
        const selected = active === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(tab.id)}
            className={cn(
              'shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent',
              selected
                ? 'bg-[var(--matrix-primary)] text-[var(--matrix-primary-fg)] shadow-sm'
                : 'text-content-secondary hover:bg-brand-soft/60 hover:text-content-primary dark:hover:bg-surface-elevated',
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

export function PaginationFooter({
  summary,
  page,
  totalPages,
  onPageChange,
}: {
  summary: string;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}): React.JSX.Element {
  const pages = Array.from({ length: totalPages }, (_, idx) => idx + 1);
  return (
    <div className="flex flex-col gap-3 border-t border-line px-4 py-3 text-xs text-content-secondary sm:flex-row sm:items-center sm:justify-between">
      <p>{summary}</p>
      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(Math.max(1, page - 1))}
          className="h-7 px-2.5 text-xs"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Previous</span>
        </Button>
        {pages.map((p) => (
          <Button
            key={p}
            type="button"
            variant={p === page ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => onPageChange(p)}
            className="h-7 min-w-[28px] px-2 font-mono text-xs"
          >
            {p}
          </Button>
        ))}
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          className="h-7 px-2.5 text-xs"
        >
          <span>Next</span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

export function SvgAreaLineChart({
  title,
  subtitle,
  labels,
  primarySeries,
  secondarySeries,
  primaryLabel,
  secondaryLabel,
  yTicks,
  rightSlot,
}: {
  title: string;
  subtitle?: string;
  labels: readonly string[];
  primarySeries: readonly number[];
  secondarySeries?: readonly number[];
  primaryLabel: string;
  secondaryLabel?: string;
  yTicks: readonly string[];
  rightSlot?: React.ReactNode;
}): React.JSX.Element {
  const maxVal = Math.max(...primarySeries, ...(secondarySeries ?? [0]), 1);
  const minVal = Math.min(...primarySeries, ...(secondarySeries ?? primarySeries)) * 0.85;
  const range = Math.max(maxVal - minVal, 1);

  const width = 620;
  const height = 180;
  const padX = 16;
  const padY = 14;

  const toPoints = (series: readonly number[]) =>
    series.map((v, idx) => {
      const x =
        padX + (series.length > 1 ? (idx / (series.length - 1)) * (width - padX * 2) : 0);
      const y = height - padY - ((v - minVal) / range) * (height - padY * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });

  const primaryPts = toPoints(primarySeries);
  const areaPath = `M ${padX},${height - padY} L ${primaryPts.join(' L ')} L ${width - padX},${height - padY} Z`;

  return (
    <Card className="min-w-0">
      <CardHeader className="flex flex-col gap-2 space-y-0 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="text-[15px] font-semibold">{title}</CardTitle>
          {subtitle && <CardDescription className="mt-0.5 text-xs">{subtitle}</CardDescription>}
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs text-content-secondary">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#0F766E] dark:bg-[#2DD4BF]" />
            <span>{primaryLabel}</span>
          </span>
          {secondaryLabel && (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#14B8A6] opacity-70" />
              <span>{secondaryLabel}</span>
            </span>
          )}
          {rightSlot}
        </div>
      </CardHeader>
      <CardContent className="p-5">
        <div className="flex items-stretch gap-3">
          <div className="flex flex-col justify-between py-2 font-mono text-[11px] text-content-secondary">
            {yTicks.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
          <div className="min-w-0 flex-1">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="h-44 w-full overflow-visible"
              role="img"
              aria-label={title}
            >
              <defs>
                <linearGradient id="matrixChartFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#14B8A6" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#14B8A6" stopOpacity="0.01" />
                </linearGradient>
              </defs>
              {[0.25, 0.5, 0.75, 1].map((ratio) => (
                <line
                  key={ratio}
                  x1={padX}
                  x2={width - padX}
                  y1={padY + ratio * (height - padY * 2)}
                  y2={padY + ratio * (height - padY * 2)}
                  stroke="currentColor"
                  className="text-line opacity-60"
                  strokeDasharray="3 3"
                />
              ))}
              <path d={areaPath} fill="url(#matrixChartFill)" />
              <polyline
                fill="none"
                stroke="#0F766E"
                className="dark:stroke-[#2DD4BF]"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={primaryPts.join(' ')}
              />
              {secondarySeries && (
                <polyline
                  fill="none"
                  stroke="#0EA5A4"
                  strokeDasharray="5 4"
                  strokeWidth="2"
                  strokeLinecap="round"
                  points={toPoints(secondarySeries).join(' ')}
                />
              )}
              {primarySeries.map((_, idx) => {
                const [cx = '0', cy = '0'] = (primaryPts[idx] ?? '0,0').split(',');
                return (
                  <circle
                    key={idx}
                    cx={cx}
                    cy={cy}
                    r="3.5"
                    className="fill-[#0F766E] stroke-surface dark:fill-[#2DD4BF]"
                    strokeWidth="1.5"
                  />
                );
              })}
            </svg>
            <div className="mt-2 flex items-center justify-between px-2 font-mono text-[11px] text-content-secondary">
              {labels.map((label) => (
                <span key={label}>{label}</span>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function SvgBarChart({
  bars,
}: {
  bars: readonly { label: string; value: number; displayValue: string; tone?: 'brand' | 'warning' }[];
}): React.JSX.Element {
  const max = Math.max(...bars.map((b) => b.value), 1);
  return (
    <div className="space-y-3">
      {bars.map((bar) => {
        const pct = Math.max(4, Math.round((bar.value / max) * 100));
        return (
          <div key={bar.label} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-content-primary">{bar.label}</span>
              <span className="font-mono text-content-secondary">{bar.displayValue}</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-canvas dark:bg-surface-elevated">
              <div
                className={cn(
                  'h-full rounded-full transition-all',
                  bar.tone === 'warning'
                    ? 'bg-amber-500 dark:bg-amber-400'
                    : 'bg-[var(--matrix-primary)]',
                )}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export interface TimelineEntry {
  id: string;
  title: string;
  timestamp: string;
  detail: string;
  meta?: string;
}

export function TimelineFeed({ entries }: { entries: readonly TimelineEntry[] }): React.JSX.Element {
  return (
    <div className="divide-y divide-line">
      {entries.map((entry) => (
        <div key={entry.id} className="flex flex-col gap-1 py-3.5 first:pt-0 last:pb-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[13px] font-semibold text-content-primary">{entry.title}</p>
            <span className="font-mono text-[11px] text-content-secondary">{entry.timestamp}</span>
          </div>
          <p className="text-xs leading-relaxed text-content-secondary">{entry.detail}</p>
          {entry.meta && (
            <p className="font-mono text-[11px] text-brand-primary dark:text-brand-accent">
              {entry.meta}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
