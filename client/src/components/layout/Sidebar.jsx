import { NavLink, Link } from 'react-router-dom';
import clsx from 'clsx';
import { LayoutDashboard, ChartPie, Settings, LogOut, Plus, PartyPopper, Users, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { Avatar } from '../ui/index.js';

const NAV_ITEMS = [
  { to: '/app', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/app/groups', label: 'Groups', icon: Users },
  { to: '/app/analytics', label: 'Analytics', icon: ChartPie },
  { to: '/app/profile', label: 'Profile & Settings', icon: Settings },
];

function BrandMark() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-festive-gradient text-white shadow-festive">
        <PartyPopper className="h-5 w-5" />
      </span>
      <div className="leading-tight">
        <p className="font-display text-lg font-extrabold tracking-tight text-ink-900">SplitEasy</p>
        <p className="text-[11px] font-medium text-ink-400">Split expenses, not friendships</p>
      </div>
    </div>
  );
}

export function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();

  const content = (
    <div className="flex h-full flex-col gap-6 p-5">
      <div className="flex items-center justify-between">
        <BrandMark />
        {onClose && (
          <button type="button" className="btn-icon lg:hidden" onClick={onClose} aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <Link to="/app/parties/new" onClick={onClose} className="btn-festive w-full">
        <Plus className="h-4 w-4" />
        New party
      </Link>

      <nav className="flex flex-1 flex-col gap-1">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onClose}
            className={({ isActive }) =>
              clsx(
                'group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all duration-200',
                isActive
                  ? 'bg-festive-50 text-festive-700 shadow-inset'
                  : 'text-ink-500 hover:bg-festive-50/70 hover:text-festive-700'
              )
            }
          >
            {({ isActive }) => (
              <>
                <item.icon
                  className={clsx('h-5 w-5 transition-colors', isActive ? 'text-festive-600' : 'text-ink-400 group-hover:text-festive-500')}
                />
                {item.label}
                {isActive && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-festive-500" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="surface-muted p-3">
        <div className="flex items-center gap-3">
          <Avatar name={user?.name} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink-800">{user?.name}</p>
            <p className="truncate text-xs text-ink-400">{user?.email}</p>
          </div>
          <button type="button" onClick={logout} className="btn-icon" aria-label="Log out" title="Log out">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop */}
      <aside className="hidden w-72 shrink-0 border-r border-white/70 bg-white/80 backdrop-blur-xl lg:block">
        {content}
      </aside>

      {/* Mobile drawer */}
      <div className={clsx('fixed inset-0 z-50 lg:hidden', open ? '' : 'pointer-events-none')}>
        <div
          className={clsx('absolute inset-0 bg-ink-950/40 backdrop-blur-sm transition-opacity', open ? 'opacity-100' : 'opacity-0')}
          onClick={onClose}
          aria-hidden="true"
        />
        <aside
          className={clsx(
            'absolute left-0 top-0 h-full w-72 max-w-[80%] bg-white shadow-card transition-transform duration-300',
            open ? 'translate-x-0' : '-translate-x-full'
          )}
        >
          {content}
        </aside>
      </div>
    </>
  );
}
