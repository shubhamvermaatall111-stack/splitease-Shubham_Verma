import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Menu, Plus, PartyPopper } from 'lucide-react';
import { Sidebar } from './Sidebar.jsx';
import { Avatar } from '../ui/index.js';
import { useAuth } from '../../context/AuthContext.jsx';

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();

  return (
    <div className="relative flex min-h-screen bg-lavender-50 bg-birthday-mesh">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-h-screen w-full flex-1 flex-col">
        <header className="glass-nav sticky top-0 z-40">
          <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="btn-icon lg:hidden"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <Link to="/app" className="flex items-center gap-2 lg:hidden">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-gradient text-white">
                  <PartyPopper className="h-4 w-4" />
                </span>
                <span className="font-display font-extrabold text-ink-900">SplitEasy</span>
              </Link>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <Link to="/app/parties/new" className="btn-festive btn-sm">
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">New party</span>
              </Link>
              <Link
                to="/app/profile"
                className="rounded-full transition-transform hover:scale-105"
                aria-label="Open profile"
              >
                <Avatar name={user?.name} size="sm" />
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>

        <footer className="px-4 py-6 text-center text-xs text-ink-400 sm:px-6 lg:px-8">
          SplitEasy &middot; Celebrate Together. Split Expenses Easily.
        </footer>
      </div>
    </div>
  );
}
