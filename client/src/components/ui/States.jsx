import clsx from 'clsx';
import { AlertTriangle, RefreshCw, PartyPopper } from 'lucide-react';
import { Button, Spinner } from './Primitives.jsx';

/** Friendly empty state with an optional action. */
export function EmptyState({
  icon: Icon = PartyPopper,
  title = 'Nothing here yet',
  description,
  action,
  className,
}) {
  return (
    <div
      className={clsx(
        'flex flex-col items-center justify-center rounded-3xl border border-dashed border-brand-200 bg-white/70 px-6 py-14 text-center',
        className
      )}
    >
      <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-festive-50 text-festive-500 animate-float">
        <Icon className="h-7 w-7" />
      </span>
      <h3 className="mt-4 text-base font-bold text-ink-900">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-ink-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/** Error state with retry support. */
export function ErrorState({ title = 'Something went wrong', message, onRetry, className }) {
  return (
    <div
      className={clsx(
        'flex flex-col items-center justify-center rounded-3xl border border-danger-100 bg-danger-50/60 px-6 py-12 text-center',
        className
      )}
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-danger-100 text-danger-600">
        <AlertTriangle className="h-6 w-6" />
      </span>
      <h3 className="mt-4 text-base font-bold text-ink-900">{title}</h3>
      {message && <p className="mt-1 max-w-md text-sm text-ink-500">{message}</p>}
      {onRetry && (
        <Button variant="secondary" className="mt-5" leftIcon={RefreshCw} onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

/** Full-page loading indicator (used during route/auth bootstrapping). */
export function PageLoader({ label = 'Loading\u2026' }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-ink-400">
      <Spinner size="lg" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}

/** Small inline error banner for forms and cards. */
export function InlineError({ message, className }) {
  if (!message) return null;
  return (
    <div
      className={clsx(
        'flex items-start gap-2 rounded-xl border border-danger-100 bg-danger-50 px-3.5 py-2.5 text-sm text-danger-700',
        className
      )}
      role="alert"
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}
