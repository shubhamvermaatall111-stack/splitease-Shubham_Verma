import clsx from 'clsx';
import { Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';

/** Standard page heading with optional back link and action slot. */
export function PageHeader({ title, subtitle, backTo, backLabel = 'Back', actions, className, children }) {
  return (
    <div className={clsx('mb-6', className)}>
      {backTo && (
        <Link
          to={backTo}
          className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-ink-500 transition-colors hover:text-brand-600"
        >
          <ChevronLeft className="h-4 w-4" />
          {backLabel}
        </Link>
      )}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
            {title}
          </h1>
          {subtitle && <p className="mt-1.5 text-sm text-ink-500">{subtitle}</p>}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children}
    </div>
  );
}
