import { useParams } from 'react-router-dom';
import {
  Wallet,
  Receipt,
  Users,
  Calculator,
  ChartPie,
  TrendingUp,
  Scale,
  Trophy,
  CheckCircle2,
} from 'lucide-react';
import { useAsync } from '../hooks/useAsync.js';
import { api, unwrap } from '../lib/api.js';
import { PageHeader } from '../components/PageHeader.jsx';
import { PartyTabs } from '../components/PartyTabs.jsx';
import {
  CategoryDonut,
  TimelineAreaChart,
  BalanceBarChart,
  SpendBarChart,
} from '../components/charts/index.jsx';
import { StatCard, ErrorState, EmptyState, SkeletonCard, Avatar } from '../components/ui/index.js';
import { formatMinor, formatDate } from '../lib/format.js';
import clsx from 'clsx';

export default function PartyAnalytics() {
  const { partyId } = useParams();
  const analytics = useAsync(() => unwrap(api.get(`/parties/${partyId}/analytics`)), [partyId]);
  const data = analytics.data;

  if (analytics.loading) {
    return (
      <div className="animate-fade-in">
        <PageHeader backTo="/app" backLabel="Back to dashboard" title="Analytics" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (analytics.error) {
    return (
      <div className="animate-fade-in">
        <PageHeader backTo="/app" backLabel="Back to dashboard" title="Analytics" />
        <ErrorState
          title="Could not load analytics"
          message={analytics.error.message}
          onRetry={analytics.reload}
        />
      </div>
    );
  }

  const { party, totals, byCategory = [], byParticipant = [], timeline = [], topExpense } = data || {};
  const currency = party?.currency || 'INR';

  const spendByPayer = byParticipant
    .slice()
    .sort((a, b) => b.paidMinor - a.paidMinor)
    .map((p) => ({ name: p.name.split(' ')[0], value: p.paidMinor }));

  return (
    <div className="animate-fade-in">
      <PageHeader
        backTo={`/app/parties/${partyId}`}
        backLabel="Back to party"
        title="Party analytics"
        subtitle={party?.title}
      />

      <PartyTabs partyId={partyId} />

      {totals.expenseCount === 0 ? (
        <EmptyState
          icon={ChartPie}
          title="No expenses to analyse yet"
          description="Add expenses to this party and your charts will light up here."
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={Wallet}
              label="Total spent"
              value={formatMinor(totals.totalSpentMinor, currency)}
              hint={formatDate(party?.date)}
              tone="brand"
            />
            <StatCard
              icon={Receipt}
              label="Expenses"
              value={totals.expenseCount}
              hint={`${formatMinor(totals.avgExpenseMinor, currency)} avg`}
              tone="amber"
            />
            <StatCard
              icon={Users}
              label="Participants"
              value={totals.participantCount}
              hint="Splitting the cost"
              tone="sky"
            />
            <StatCard
              icon={CheckCircle2}
              label="Settlements done"
              value={totals.settledCount}
              hint="Completed payments"
              tone="emerald"
            />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="surface p-6">
              <div className="flex items-center gap-2">
                <ChartPie className="h-9 w-9 rounded-xl bg-festive-gradient p-2 text-white shadow-festive" />
                <h2 className="font-display text-base font-bold text-ink-900">Spend by category</h2>
              </div>
              <div className="mt-2">
                <CategoryDonut data={byCategory} currency={currency} />
              </div>
            </div>

            <div className="surface p-6">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-9 w-9 rounded-xl bg-festive-gradient p-2 text-white shadow-festive" />
                <h2 className="font-display text-base font-bold text-ink-900">Spend over time</h2>
              </div>
              <div className="mt-4">
                <TimelineAreaChart data={timeline} currency={currency} height={268} />
              </div>
            </div>

            <div className="surface p-6">
              <div className="flex items-center gap-2">
                <Scale className="h-9 w-9 rounded-xl bg-festive-gradient p-2 text-white shadow-festive" />
                <h2 className="font-display text-base font-bold text-ink-900">Net balances</h2>
              </div>
              <p className="mt-1 text-xs text-ink-400">Green = owed money, red = owes money.</p>
              <div className="mt-4">
                <BalanceBarChart
                  data={byParticipant.map((p) => ({ name: p.name.split(' ')[0], netMinor: p.netMinor }))}
                  currency={currency}
                  height={250}
                />
              </div>
            </div>

            <div className="surface p-6">
              <div className="flex items-center gap-2">
                <Calculator className="h-9 w-9 rounded-xl bg-festive-gradient p-2 text-white shadow-festive" />
                <h2 className="font-display text-base font-bold text-ink-900">Who paid the most</h2>
              </div>
              <div className="mt-4">
                <SpendBarChart data={spendByPayer} currency={currency} height={250} color="#7c3aed" />
              </div>
            </div>
          </div>

          {/* Paid vs share table */}
          <div className="surface mt-6 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-50 px-6 py-4">
              <div className="flex items-center gap-2">
                <Scale className="h-9 w-9 rounded-xl bg-festive-gradient p-2 text-white shadow-festive" />
                <h2 className="font-display text-base font-bold text-ink-900">Paid vs. consumed</h2>
              </div>
              {topExpense && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500">
                  <Trophy className="h-3.5 w-3.5 text-amber-500" />
                  Biggest: {topExpense.title} · {formatMinor(topExpense.amountMinor, currency)}
                </span>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wide text-ink-400">
                    <th className="px-6 py-3 font-semibold">Participant</th>
                    <th className="px-6 py-3 text-right font-semibold">Paid</th>
                    <th className="px-6 py-3 text-right font-semibold">Their share</th>
                    <th className="px-6 py-3 text-right font-semibold">Net</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-50">
                  {byParticipant.map((p) => (
                    <tr key={p.participantId} className="transition-colors hover:bg-brand-50/50">
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={p.name} color={p.avatarColor} size="xs" />
                          <span className="font-medium text-ink-800">{p.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-3 text-right text-ink-600">
                        {formatMinor(p.paidMinor, currency)}
                      </td>
                      <td className="px-6 py-3 text-right text-ink-600">
                        {formatMinor(p.shareMinor, currency)}
                      </td>
                      <td
                        className={clsx(
                          'px-6 py-3 text-right font-bold',
                          p.netMinor > 0
                            ? 'text-emerald-600'
                            : p.netMinor < 0
                              ? 'text-rose-600'
                              : 'text-ink-400'
                        )}
                      >
                        {p.netMinor === 0 ? '—' : formatMinor(Math.abs(p.netMinor), currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
