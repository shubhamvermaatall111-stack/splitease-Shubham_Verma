import { Link } from 'react-router-dom';
import {
  PartyPopper,
  Wallet,
  TrendingUp,
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  CalendarHeart,
} from 'lucide-react';
import { useAsync } from '../hooks/useAsync.js';
import { api, unwrap } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { PartyCard } from '../components/PartyCard.jsx';
import { CategoryDonut } from '../components/charts/index.jsx';
import {
  StatCard,
  EmptyState,
  ErrorState,
  SkeletonCard,
  Button,
  Badge,
} from '../components/ui/index.js';
import { formatMinor, formatDate, relativeDay } from '../lib/format.js';
import { PARTY_STATUS_META } from '../lib/constants.js';

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function Dashboard() {
  const { user } = useAuth();
  const currency = user?.defaultCurrency || 'INR';
  const overview = useAsync(() => unwrap(api.get('/analytics/overview')), []);
  const parties = useAsync(() => unwrap(api.get('/parties')), []);

  const totals = overview.data?.totals;
  const upcoming = (parties.data?.parties || [])
    .filter((p) => new Date(p.date) >= new Date())
    .sort((a, b) => new Date(a.date) - new Date(b.date))[0];

  return (
    <div className="animate-fade-in">
      <PageHeader
        title={`${greeting()}, ${user?.name?.split(' ')[0] || 'there'}`}
        subtitle="Here is how your birthday parties and expenses are looking today."
        actions={
          <Link to="/app/parties/new" className="btn-festive">
            <Plus className="h-4 w-4" />
            Create a party
          </Link>
        }
      />

      {/* KPI row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {overview.loading ? (
          Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
        ) : overview.error ? (
          <div className="sm:col-span-2 xl:col-span-4">
            <ErrorState
              title="Could not load your overview"
              message={overview.error.message}
              onRetry={overview.reload}
            />
          </div>
        ) : (
          <>
            <StatCard
              icon={PartyPopper}
              label="Total parties"
              value={totals.parties}
              hint={`${totals.activeParties} active`}
              tone="festive"
            />
            <StatCard
              icon={Wallet}
              label="Total spend tracked"
              value={formatMinor(totals.totalSpentMinor, currency)}
              hint="Across all your parties"
              tone="gold"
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
          </>
        )}
      </div>

      {/* Upcoming + category breakdown */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="surface-festive p-6 lg:col-span-1">
          <div className="flex items-center gap-2.5">
            <span className="section-icon">
              <CalendarHeart className="h-4 w-4" />
            </span>
            <h2 className="font-display text-base font-bold text-ink-900">Next up</h2>
          </div>
          {parties.loading ? (
            <div className="mt-4 space-y-3">
              <div className="skeleton h-5 w-2/3" />
              <div className="skeleton h-4 w-1/2" />
            </div>
          ) : upcoming ? (
            <div className="mt-4">
              <Badge tone="lavender">
                {PARTY_STATUS_META[upcoming.status]?.label || 'Planning'}
              </Badge>
              <h3 className="mt-3 font-display text-lg font-bold text-ink-900">{upcoming.title}</h3>
              <p className="mt-1 text-sm text-ink-500">
                {formatDate(upcoming.date)} &middot; {relativeDay(upcoming.date)}
              </p>
              <Link
                to={`/app/parties/${upcoming.id}`}
                className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700"
              >
                Open party <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <p className="mt-4 text-sm text-ink-500">
              No upcoming parties yet. Create one and invite your friends!
            </p>
          )}
        </div>

        <div className="surface p-6 lg:col-span-2">
          <div className="flex items-center gap-2.5">
            <span className="section-icon-brand">
              <TrendingUp className="h-4 w-4" />
            </span>
            <h2 className="font-display text-base font-bold text-ink-900">Spend by category</h2>
          </div>
          {overview.loading ? (
            <div className="mt-6 skeleton h-52 w-full" />
          ) : overview.data?.categoryBreakdown?.length ? (
            <div className="mt-2">
              <CategoryDonut data={overview.data.categoryBreakdown} currency={currency} />
            </div>
          ) : (
            <div className="mt-4 rounded-2xl border border-dashed border-brand-200 py-12 text-center text-sm text-ink-400">
              Add expenses to see your category breakdown.
            </div>
          )}
        </div>
      </div>

      {/* Parties */}
      <div className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-extrabold text-ink-900">Your parties</h2>
          {parties.data?.parties?.length > 0 && (
            <Link to="/app/analytics" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
              View analytics
            </Link>
          )}
        </div>

        {parties.loading ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : parties.error ? (
          <ErrorState
            title="Could not load your parties"
            message={parties.error.message}
            onRetry={parties.reload}
          />
        ) : parties.data?.parties?.length ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {parties.data.parties.map((party) => (
              <PartyCard key={party.id} party={party} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={PartyPopper}
            title="No parties yet"
            description="Create your first birthday party to start tracking expenses and splitting costs."
            action={
              <Link to="/app/parties/new" className="btn-festive">
                <Plus className="h-4 w-4" />
                Create your first party
              </Link>
            }
          />
        )}
      </div>
    </div>
  );
}
