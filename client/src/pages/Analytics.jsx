import { Link } from 'react-router-dom';
import {
  Wallet,
  Calculator,
  ArrowDownLeft,
  ArrowUpRight,
  TrendingUp,
  ChartPie,
  ArrowUpDown,
} from 'lucide-react';
import { useAsync } from '../hooks/useAsync.js';
import { api, unwrap } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { CategoryDonut, SpendBarChart } from '../components/charts/index.jsx';
import { StatCard, ErrorState, EmptyState, SkeletonCard } from '../components/ui/index.js';
import { formatMinor, formatDate } from '../lib/format.js';
import { PARTY_STATUS_META } from '../lib/constants.js';
import clsx from 'clsx';

export default function Analytics() {
  const { user } = useAuth();
  const currency = user?.defaultCurrency || 'INR';
  const overview = useAsync(() => unwrap(api.get('/analytics/overview')), []);
  const { totals, recentParties = [], categoryBreakdown = [] } = overview.data || {};

  const spendByParty = recentParties
    .slice()
    .sort((a, b) => b.totalSpentMinor - a.totalSpentMinor)
    .slice(0, 6)
    .map((p) => ({ name: p.title.split(' ').slice(0, 2).join(' '), value: p.totalSpentMinor }));

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Analytics"
        subtitle="A bird's-eye view of everything you're splitting across parties."
      />

      {overview.loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : overview.error ? (
        <ErrorState
          title="Could not load your analytics"
          message={overview.error.message}
          onRetry={overview.reload}
        />
      ) : !recentParties.length ? (
        <EmptyState
          icon={ChartPie}
          title="No data to analyse yet"
          description="Create a party and add expenses — your insights will show up here."
          action={
            <Link to="/app/parties/new" className="btn-festive">
              Create a party
            </Link>
          }
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={Wallet}
              label="Total spend tracked"
              value={formatMinor(totals.totalSpentMinor, currency)}
              hint={`${totals.parties} parties`}
              tone="brand"
            />
            <StatCard
              icon={Calculator}
              label="Active parties"
              value={totals.activeParties}
              hint="Planning or in progress"
              tone="sky"
            />
            <StatCard
              icon={ArrowDownLeft}
              label="You are owed"
              value={formatMinor(totals.youAreOwedMinor, currency)}
              hint="Money coming your way"
              tone="emerald"
            />
            <StatCard
              icon={ArrowUpRight}
              label="You owe"
              value={formatMinor(totals.youOweMinor, currency)}
              hint="Time to settle up"
              tone="rose"
            />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="surface p-6">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-9 w-9 rounded-xl bg-festive-gradient p-2 text-white shadow-festive" />
                <h2 className="font-display text-base font-bold text-ink-900">Spend by category</h2>
              </div>
              {categoryBreakdown.length ? (
                <div className="mt-2">
                  <CategoryDonut data={categoryBreakdown} currency={currency} />
                </div>
              ) : (
                <p className="mt-6 text-sm text-ink-400">No expenses recorded yet.</p>
              )}
            </div>

            <div className="surface p-6">
              <div className="flex items-center gap-2">
                <ChartPie className="h-9 w-9 rounded-xl bg-festive-gradient p-2 text-white shadow-festive" />
                <h2 className="font-display text-base font-bold text-ink-900">Top parties by spend</h2>
              </div>
              <div className="mt-4">
                <SpendBarChart data={spendByParty} currency={currency} height={280} />
              </div>
            </div>
          </div>

          <div className="surface mt-6 overflow-hidden">
            <div className="flex items-center gap-2 border-b border-brand-50 px-6 py-4">
              <ArrowUpDown className="h-9 w-9 rounded-xl bg-festive-gradient p-2 text-white shadow-festive" />
              <h2 className="font-display text-base font-bold text-ink-900">Your net position</h2>
            </div>

            <div className="divide-y divide-brand-50">
              {recentParties.map((party) => {
                const net = party.myNetMinor || 0;
                const status = PARTY_STATUS_META[party.status] || PARTY_STATUS_META.planning;
                return (
                  <Link
                    key={party.id}
                    to={`/app/parties/${party.id}`}
                    className="flex items-center gap-4 px-6 py-4 transition-colors hover:bg-brand-50/60"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-ink-900">{party.title}</p>
                      <p className="mt-0.5 text-xs text-ink-400">
                        {formatDate(party.date)} &middot; {party.participantCount} participants
                      </p>
                    </div>
                    <span className={clsx('chip', status.tone)}>{status.label}</span>
                    <div className="hidden text-right sm:block">
                      <p className="font-display text-sm font-extrabold text-ink-900">
                        {formatMinor(party.totalSpentMinor, party.currency)}
                      </p>
                      <p className="text-xs text-ink-400">total spend</p>
                    </div>
                    <div className="w-28 text-right">
                      {net === 0 ? (
                        <span className="text-sm font-semibold text-ink-400">Settled up</span>
                      ) : (
                        <span
                          className={clsx(
                            'text-sm font-bold',
                            net > 0 ? 'text-emerald-600' : 'text-rose-600'
                          )}
                        >
                          {net > 0 ? '+' : '−'}
                          {formatMinor(Math.abs(net), party.currency)}
                        </span>
                      )}
                      <p className="text-xs text-ink-400">
                        {net > 0 ? 'you are owed' : net < 0 ? 'you owe' : 'all square'}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
