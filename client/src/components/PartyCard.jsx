import { Link } from 'react-router-dom';
import { CalendarDays, Users, Receipt, Crown, ArrowUpRight } from 'lucide-react';
import { Badge } from './ui/index.js';
import { coverGradient, PARTY_STATUS_META } from '../lib/constants.js';
import { formatMinor, formatDate, relativeDay } from '../lib/format.js';

export function PartyCard({ party }) {
  const status = PARTY_STATUS_META[party.status] || PARTY_STATUS_META.planning;

  return (
    <Link
      to={`/app/parties/${party.id}`}
      className="group surface overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-card"
    >
      <div className={`relative h-24 bg-gradient-to-br ${coverGradient(party.coverColor)}`}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(255,255,255,0.35),transparent_45%)]" />
        <div className="absolute right-3 top-3 flex items-center gap-2">
          {party.isHost && (
            <Badge tone="white">
              <Crown className="h-3 w-3" />
              Host
            </Badge>
          )}
          <Badge tone="white" className={status.tone}>
            {status.label}
          </Badge>
        </div>
        <div className="absolute -bottom-6 left-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-2xl shadow-card">
          {'\uD83C\uDF89'}
        </div>
      </div>

      <div className="p-5 pt-8">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate font-display text-base font-bold text-ink-900">{party.title}</h3>
            <p className="mt-0.5 truncate text-xs font-medium text-ink-400">{party.theme}</p>
          </div>
          <ArrowUpRight className="h-5 w-5 shrink-0 text-ink-300 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-festive-500" />
        </div>

        <div className="mt-4 flex items-center gap-2 text-xs text-ink-500">
          <CalendarDays className="h-4 w-4 text-festive-400" />
          <span className="font-medium">{formatDate(party.date)}</span>
          <span className="text-ink-300">&middot;</span>
          <span>{relativeDay(party.date)}</span>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-brand-50 pt-4">
          <div className="flex items-center gap-4 text-xs text-ink-500">
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-4 w-4 text-festive-400" />
              {party.participantCount}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Receipt className="h-4 w-4 text-festive-400" />
              {party.expenseCount}
            </span>
          </div>
          <span className="font-display text-sm font-extrabold text-ink-900">
            {formatMinor(party.totalSpentMinor, party.currency)}
          </span>
        </div>
      </div>
    </Link>
  );
}
