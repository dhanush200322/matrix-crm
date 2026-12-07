import * as React from 'react';
import { cn } from './utils';

/* -------------------------------------------------------------------------- */
/* Brand Mark                                                                 */
/* -------------------------------------------------------------------------- */

export interface MatrixLogoMarkProps extends React.SVGAttributes<SVGSVGElement> {
  /**
   * - `teal`: `#F0FDFA` nodes + `#14B8A6` accent node (for `#0F3D3E` / dark surfaces)
   * - `light`: `#0F3D3E` nodes + `#0F766E` accent node (for `#FFFFFF` / `#F8FAFC` surfaces)
   * - `auto`: `currentColor` nodes + `#14B8A6` accent node (for transparent/adaptive surfaces)
   */
  tone?: 'teal' | 'light' | 'auto';
}

export function MatrixLogoMark({
  tone = 'auto',
  className,
  ...props
}: MatrixLogoMarkProps): React.JSX.Element {
  const nodeStroke =
    tone === 'teal' ? '#F0FDFA' : tone === 'light' ? '#0F3D3E' : 'currentColor';
  const linkStroke =
    tone === 'teal' ? '#5EEAD4' : tone === 'light' ? '#0EA5A4' : 'currentColor';
  const linkOpacity = tone === 'teal' ? 0.7 : tone === 'auto' ? 0.55 : 1;
  const accentFill =
    tone === 'teal' ? '#14B8A6' : tone === 'light' ? '#0F766E' : '#14B8A6';

  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn('shrink-0', className)}
      {...props}
    >
      <rect x="3" y="3" width="7" height="7" rx="1.75" stroke={nodeStroke} strokeWidth="1.75" />
      <rect x="14" y="3" width="7" height="7" rx="1.75" stroke={nodeStroke} strokeWidth="1.75" />
      <rect x="3" y="14" width="7" height="7" rx="1.75" stroke={nodeStroke} strokeWidth="1.75" />
      <path
        d="M10 6.5H14M6.5 10V14"
        stroke={linkStroke}
        strokeOpacity={linkOpacity}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <rect x="14" y="14" width="7" height="7" rx="3.5" fill={accentFill} />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Cards                                                                      */
/* -------------------------------------------------------------------------- */

export type CardProps = React.HTMLAttributes<HTMLDivElement>;

export function Card({ className, ...props }: CardProps): React.JSX.Element {
  return (
    <div
      className={cn(
        'rounded-lg border border-line bg-surface text-content-primary shadow-sm transition-colors',
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>): React.JSX.Element {
  return <div className={cn('flex flex-col space-y-1.5 p-6', className)} {...props} />;
}

export function CardTitle({
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>): React.JSX.Element {
  return (
    <h3
      className={cn('text-base font-semibold leading-none tracking-tight text-content-primary', className)}
      {...props}
    />
  );
}

export function CardDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>): React.JSX.Element {
  return <p className={cn('text-sm text-content-secondary', className)} {...props} />;
}

export function CardContent({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>): React.JSX.Element {
  return <div className={cn('p-6 pt-0', className)} {...props} />;
}

export function CardFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>): React.JSX.Element {
  return <div className={cn('flex items-center p-6 pt-0', className)} {...props} />;
}

/* -------------------------------------------------------------------------- */
/* Badges                                                                     */
/* -------------------------------------------------------------------------- */

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'neutral';
}

export function Badge({
  className,
  variant = 'default',
  ...props
}: BadgeProps): React.JSX.Element {
  const variantClasses =
    variant === 'success'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-300'
      : variant === 'warning'
        ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/60 dark:text-amber-300'
        : variant === 'danger'
          ? 'border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/60 dark:text-red-300'
          : variant === 'neutral'
            ? 'border-line bg-surface-canvas text-content-secondary dark:bg-surface-elevated'
            : 'border-brand-mint/30 bg-brand-pale/70 text-brand-deep dark:border-brand-primary/30 dark:bg-brand-pale dark:text-brand-accent';

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium',
        variantClasses,
        className,
      )}
      {...props}
    />
  );
}

/* -------------------------------------------------------------------------- */
/* Buttons & Form Controls                                                    */
/* -------------------------------------------------------------------------- */

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'soft' | 'ghost' | 'danger';
  size?: 'default' | 'sm' | 'lg' | 'icon';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'default', type = 'button', ...props }, ref) => {
    const variantClasses =
      variant === 'secondary'
        ? 'border border-line bg-surface text-content-primary hover:bg-brand-soft/60 dark:bg-surface-elevated dark:hover:bg-brand-soft'
        : variant === 'soft'
          ? 'bg-brand-pale text-brand-deep hover:bg-brand-pale/80 dark:bg-surface-elevated dark:text-brand-accent dark:hover:bg-line/50'
          : variant === 'ghost'
            ? 'bg-transparent text-content-secondary hover:bg-brand-soft hover:text-content-primary dark:hover:bg-surface-elevated'
            : variant === 'danger'
              ? 'bg-red-600 text-white hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-600'
              : 'bg-[var(--matrix-primary)] text-[var(--matrix-primary-fg)] shadow-sm hover:opacity-95';

    const sizeClasses =
      size === 'sm'
        ? 'h-8 px-3 text-[13px]'
        : size === 'lg'
          ? 'h-11 px-5 text-sm'
          : size === 'icon'
            ? 'h-9 w-9 p-0'
            : 'h-[38px] px-4 text-[13px]';

    return (
      <button
        ref={ref}
        type={type}
        suppressHydrationWarning
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-md font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-60',
          variantClasses,
          sizeClasses,
          className,
        )}
        {...props}
      />
    );
  },
);
Button.displayName = 'Button';

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = 'text', ...props }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        suppressHydrationWarning
        className={cn(
          'flex h-[38px] w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-content-primary placeholder:text-content-secondary/70 outline-none transition-all duration-150 focus:border-brand-accent focus:ring-2 focus:ring-brand-mint/20 disabled:cursor-not-allowed disabled:bg-surface-canvas disabled:opacity-60 dark:bg-surface-canvas',
          className,
        )}
        {...props}
      />
    );
  },
);
Input.displayName = 'Input';

export type LabelProps = React.LabelHTMLAttributes<HTMLLabelElement>;

export const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
  ({ className, ...props }, ref) => {
    return (
      <label
        ref={ref}
        className={cn('block text-[13px] font-medium leading-[18px] text-content-primary', className)}
        {...props}
      />
    );
  },
);
Label.displayName = 'Label';

export interface FormFieldProps {
  id: string;
  label: string;
  error?: string | null;
  hint?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}

export function FormField({
  id,
  label,
  error,
  hint,
  action,
  children,
}: FormFieldProps): React.JSX.Element {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id}>{label}</Label>
        {action}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-content-secondary">{hint}</p>
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Reusable Table                                                             */
/* -------------------------------------------------------------------------- */

export function Table({
  className,
  ...props
}: React.TableHTMLAttributes<HTMLTableElement>): React.JSX.Element {
  return (
    <div className="w-full overflow-x-auto">
      <table className={cn('w-full caption-bottom text-sm', className)} {...props} />
    </div>
  );
}

export function TableHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLTableSectionElement>): React.JSX.Element {
  return (
    <thead
      className={cn('border-b border-line bg-surface-canvas [&_tr]:border-b', className)}
      {...props}
    />
  );
}

export function TableBody({
  className,
  ...props
}: React.HTMLAttributes<HTMLTableSectionElement>): React.JSX.Element {
  return <tbody className={cn('[&_tr:last-child]:border-0', className)} {...props} />;
}

export function TableRow({
  className,
  ...props
}: React.HTMLAttributes<HTMLTableRowElement>): React.JSX.Element {
  return (
    <tr
      className={cn(
        'border-b border-line transition-colors hover:bg-brand-soft/40 dark:hover:bg-surface-elevated/50',
        className,
      )}
      {...props}
    />
  );
}

export function TableHead({
  className,
  ...props
}: React.ThHTMLAttributes<HTMLTableCellElement>): React.JSX.Element {
  return (
    <th
      className={cn(
        'h-10 px-4 text-left align-middle text-[11px] font-semibold uppercase tracking-wider text-content-secondary',
        className,
      )}
      {...props}
    />
  );
}

export function TableCell({
  className,
  ...props
}: React.TdHTMLAttributes<HTMLTableCellElement>): React.JSX.Element {
  return <td className={cn('px-4 py-3.5 align-middle text-content-primary', className)} {...props} />;
}

/* -------------------------------------------------------------------------- */
/* Accessible Dialog / Modal                                                  */
/* -------------------------------------------------------------------------- */

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}

export function Dialog({ open, onOpenChange, children }: DialogProps): React.JSX.Element | null {
  React.useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent): void {
      if (e.key === 'Escape') {
        onOpenChange(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  if (!open) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="fixed inset-0 bg-[#0F172A]/45 backdrop-blur-[1px]"
        onClick={() => onOpenChange(false)}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-lg rounded-lg border border-line bg-surface p-6 text-content-primary shadow-xl">
        {children}
      </div>
    </div>
  );
}

export function DialogHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>): React.JSX.Element {
  return <div className={cn('mb-4 space-y-1', className)} {...props} />;
}

export function DialogTitle({
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>): React.JSX.Element {
  return <h2 className={cn('text-lg font-semibold text-content-primary', className)} {...props} />;
}

export function DialogDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>): React.JSX.Element {
  return <p className={cn('text-sm text-content-secondary', className)} {...props} />;
}

export function DialogFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>): React.JSX.Element {
  return <div className={cn('mt-6 flex items-center justify-end gap-2', className)} {...props} />;
}

/* -------------------------------------------------------------------------- */
/* Application State Primitives (Loading / Empty / Error / Permission Denied) */
/* -------------------------------------------------------------------------- */

export interface StateCardProps {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function LoadingState({
  title = 'Loading workspace data...',
  description,
  className,
}: Omit<StateCardProps, 'action'>): React.JSX.Element {
  return (
    <Card className={cn('flex flex-col items-center justify-center p-8 text-center', className)}>
      <div
        aria-hidden="true"
        className="mb-3 h-7 w-7 animate-spin rounded-full border-2 border-line border-t-brand-primary"
      />
      <p className="text-sm font-medium text-content-primary">{title}</p>
      {description && <p className="mt-1 text-xs text-content-secondary">{description}</p>}
    </Card>
  );
}

export function EmptyState({
  title = 'No items found',
  description = 'There are currently no records to display here.',
  action,
  className,
}: StateCardProps): React.JSX.Element {
  return (
    <Card className={cn('flex flex-col items-center justify-center p-8 text-center', className)}>
      <div
        aria-hidden="true"
        className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-brand-soft text-brand-primary dark:bg-surface-elevated dark:text-brand-accent"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M3 10h18" />
        </svg>
      </div>
      <h3 className="text-base font-semibold text-content-primary">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-content-secondary">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </Card>
  );
}

export function ErrorState({
  title = 'Unable to load data',
  description = 'An unexpected error occurred while communicating with the server.',
  action,
  className,
}: StateCardProps): React.JSX.Element {
  return (
    <Card
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center border-red-200 p-8 text-center dark:border-red-900/60',
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-300"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 8v4" />
          <path d="M12 16h.01" />
        </svg>
      </div>
      <h3 className="text-base font-semibold text-content-primary">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-content-secondary">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </Card>
  );
}

export function PermissionDeniedState({
  title = 'Permission required',
  description = 'Your current organization role does not grant access to this resource.',
  action,
  className,
}: StateCardProps): React.JSX.Element {
  return (
    <Card
      className={cn(
        'flex flex-col items-center justify-center border-amber-200 p-8 text-center dark:border-amber-800/60',
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="11" width="18" height="11" rx="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
      </div>
      <h3 className="text-base font-semibold text-content-primary">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-content-secondary">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </Card>
  );
}
