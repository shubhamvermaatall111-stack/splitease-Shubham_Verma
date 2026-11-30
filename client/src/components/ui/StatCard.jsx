import clsx from 'clsx';
import { Skeleton } from './Primitives.jsx';

const TONES = {
  brand: 'bg-brand-50 text-brand-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
  rose: 'bg-rose-50 text-rose-600',
  sky: 'bg-sky-50 text-sky-600',
  festive: 'bg-festive-50 text-festive-600',
  gold: 'bg-gold-50 text-gold-600',
  coral: 'bg-coral-50 text-coral-600',
};

/** Compact KPI card used across the dashboard and analytics pages. */
export function StatCard({ icon: Icon, label, value, hint, tone = 'brand', loading = false, className }) {
  return (
    <div className={clsx('surface group p-5 transition-transform duration-300 hover:-translate-y-0.5', className)}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-ink-400">{label}</span>
        {Icon && (
          <span
            className={clsx(
              'flex h-9 w-9 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110',
              TONES[tone] || TONES.brand
            )}
          >
            <Icon className="h-4.5 w-4.5" style={{ height: 18, width: 18 }} />
          </span>
        )}
      </div>
      {loading ? (
        <Skeleton className="mt-3 h-8 w-24" />
      ) : (
        <p className="mt-3 font-display text-2xl font-extrabold text-ink-900">{value}</p>
      )}
      {hint && <p className="mt-1 text-xs text-ink-400">{hint}</p>}
    </div>
  );
}
