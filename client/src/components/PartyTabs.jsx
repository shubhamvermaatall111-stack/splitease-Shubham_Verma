import { NavLink } from 'react-router-dom';
import clsx from 'clsx';
import { LayoutGrid, Users, Receipt, HandCoins, ChartPie } from 'lucide-react';

const TABS = [
  { segment: '', label: 'Overview', icon: LayoutGrid, end: true },
  { segment: 'participants', label: 'Participants', icon: Users },
  { segment: 'expenses', label: 'Expenses', icon: Receipt },
  { segment: 'settlements', label: 'Settlements', icon: HandCoins },
  { segment: 'analytics', label: 'Analytics', icon: ChartPie },
];

/** Horizontal sub-navigation for a single party. */
export function PartyTabs({ partyId }) {
  const base = `/app/parties/${partyId}`;

  return (
    <div className="no-scrollbar -mx-1 mb-6 flex gap-1 overflow-x-auto pb-1">
      {TABS.map((tab) => {
        const to = tab.segment ? `${base}/${tab.segment}` : base;
        return (
          <NavLink
            key={tab.label}
            to={to}
            end={tab.end}
            className={({ isActive }) =>
              clsx(
                'flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-all duration-200',
                isActive
                  ? 'bg-festive-gradient text-white shadow-festive'
                  : 'text-ink-500 hover:bg-white hover:text-festive-600'
              )
            }
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </NavLink>
        );
      })}
    </div>
  );
}
