import { Link } from 'react-router-dom';
import { PartyPopper, CheckCircle2 } from 'lucide-react';

const HIGHLIGHTS = [
  'Track cake, food, decorations & gifts',
  'Fair automatic equal or custom splits',
  'See exactly who owes whom',
  'Settle up with the fewest payments',
];

/** Split-screen shell shared by the Login and Register pages. */
export function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-screen bg-lavender-50 bg-birthday-mesh">
      {/* Left brand panel */}
      <aside className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-festive-gradient p-12 text-white lg:flex">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(255,255,255,0.25),transparent_45%)]" />
        <div className="absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-white/10 blur-2xl" />
        <span className="absolute right-24 top-32 h-5 w-5 rounded-full bg-white/40 animate-float-slow" />
        <span className="absolute right-16 top-52 h-3 w-3 rounded-full bg-gold-300/70 animate-float" style={{ animationDelay: '1.2s' }} />
        <span className="absolute left-1/2 top-24 h-2 w-2 rounded-full bg-white/60 animate-sparkle" />
        <span className="absolute left-[38%] bottom-28 h-2.5 w-2.5 rounded-full bg-white/50 animate-sparkle" style={{ animationDelay: '0.8s' }} />

        <div className="relative">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/20 backdrop-blur">
              <PartyPopper className="h-5 w-5" />
            </span>
            <span className="font-display text-lg font-extrabold">SplitEasy</span>
          </Link>
        </div>

        <div className="relative max-w-md">
          <h2 className="font-display text-4xl font-extrabold leading-tight">
            Celebrate Together.
            <br />
            Split Expenses Easily.
          </h2>
          <p className="mt-4 text-white/80">
            The friendliest way to plan a birthday party and share the costs fairly.
          </p>
          <ul className="mt-8 space-y-3">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-center gap-3 text-sm font-medium text-white/90">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-white" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-white/60">
          &copy; {new Date().getFullYear()} SplitEasy. All rights reserved.
        </p>
      </aside>

      {/* Right form panel */}
      <main className="flex w-full flex-col justify-center px-5 py-10 sm:px-10 lg:w-1/2">
        <div className="mx-auto w-full max-w-md">
          <Link to="/" className="mb-8 flex items-center gap-2.5 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-glow">
              <PartyPopper className="h-5 w-5" />
            </span>
            <span className="font-display text-lg font-extrabold text-ink-900">SplitEasy</span>
          </Link>

          <h1 className="font-display text-3xl font-extrabold text-ink-900">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-ink-500">{subtitle}</p>}

          <div className="mt-8">{children}</div>

          {footer && <div className="mt-8 text-center text-sm text-ink-500">{footer}</div>}
        </div>
      </main>
    </div>
  );
}
