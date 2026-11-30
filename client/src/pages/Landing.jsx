import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PartyPopper,
  Users,
  Receipt,
  SplitSquareHorizontal,
  HandCoins,
  ChartPie,
  ShieldCheck,
  Smartphone,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Star,
  Quote,
  PlusCircle,
  Wallet,
} from 'lucide-react';

const HERO_IMAGE =
  'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=' +
  encodeURIComponent(
    'elegant premium birthday party table top view with pink cake, champagne bottle popping, golden balloons, confetti, soft pastel pink lavender background, luxury editorial photography, warm lighting'
  ) +
  '&image_size=landscape_4_3';

const PARTY_TYPES = [
  { emoji: '🎂', title: 'Birthday', text: 'Track cake, food, decor & gifts and split fairly.' },
  { emoji: '💍', title: 'Engagement', text: 'Share the big-day costs with your closest people.' },
  { emoji: '👗', title: 'Bridal Showers', text: 'Plan surprises together, split expenses evenly.' },
  { emoji: '🍼', title: 'Baby Showers', text: 'Celebrate the little one without the money mess.' },
  { emoji: '🎉', title: 'Graduation', text: 'Honour the grad and split the party bill easily.' },
  { emoji: '🥂', title: 'Get Togethers', text: 'Any gathering — log costs and settle in minutes.' },
];

const FEATURES = [
  {
    icon: Users,
    title: 'Parties & friends',
    text: 'Create a party, invite friends and keep everyone in one place.',
  },
  {
    icon: Receipt,
    title: 'Track every expense',
    text: 'Log cake, food, decorations, gifts — right down to the last rupee.',
  },
  {
    icon: SplitSquareHorizontal,
    title: 'Fair automatic splits',
    text: 'Split equally or set custom shares. Amounts always add up exactly.',
  },
  {
    icon: HandCoins,
    title: 'Who owes whom',
    text: 'Balances are simplified into the fewest possible payments.',
  },
  {
    icon: ChartPie,
    title: 'Beautiful analytics',
    text: 'See spend by category, per person and over time with live charts.',
  },
  {
    icon: ShieldCheck,
    title: 'Private by design',
    text: 'Your parties are yours alone. Nobody else can peek at your data.',
  },
];

const STEPS = [
  {
    number: '01',
    icon: PartyPopper,
    title: 'Create your party',
    text: 'Name the celebration, pick a currency and invite your people in seconds.',
  },
  {
    number: '02',
    icon: PlusCircle,
    title: 'Log every expense',
    text: 'Add cake, food, decor or gifts as they happen — SplitEasy splits it fairly, instantly.',
  },
  {
    number: '03',
    icon: Wallet,
    title: 'Settle in one tap',
    text: 'See exactly who owes whom, simplified to the fewest payments possible.',
  },
];

const TRENDING = [
  { title: 'Aarav\u2019s 10th Birthday', amount: '\u20B918,900', people: 12 },
  { title: 'Riya\u2019s Bridal Shower', amount: '\u20B924,500', people: 9 },
  { title: 'Sanya & Kabir Engagement', amount: '\u20B942,000', people: 16 },
];

const TESTIMONIALS = [
  {
    name: 'Adam Smith',
    role: 'Party host',
    quote: 'SplitEasy took the stress out of my daughter\u2019s birthday. We split 18 expenses in 2 minutes flat.',
    avatar: 'AS',
  },
  {
    name: 'Mike Warren',
    role: 'Best man',
    quote: 'Finally an app that makes splitting money feel like celebration, not an argument.',
    avatar: 'MW',
  },
  {
    name: 'Priya Nair',
    role: 'Maid of honour',
    quote: 'The analytics are gorgeous. I saw exactly who spent what and settled up instantly.',
    avatar: 'PN',
  },
];

const MARQUEE_ITEMS = [
  '🎂 Birthdays',
  '💍 Engagements',
  '👗 Bridal Showers',
  '🍼 Baby Showers',
  '🎓 Graduations',
  '🥂 Get Togethers',
  '🎉 Surprise Parties',
  '💐 Anniversaries',
];

const CONFETTI_COLORS = ['#e11d52', '#f43f6f', '#fbbf24', '#8b5cf6', '#fb923c', '#22c55e'];

/**
 * Adds `is-revealed` to the section once it scrolls into view, which flips
 * every `.reveal` descendant from hidden to visible (with stagger via delay).
 */
function useReveal() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            el.classList.add('is-revealed');
            observer.unobserve(el);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -70px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return ref;
}

/** Counts a number up from zero the first time it scrolls into view. */
function CountUp({ to, duration = 1500 }) {
  const [value, setValue] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          observer.disconnect();
          const start = performance.now();
          const tick = (now) => {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            setValue(Math.round(to * eased));
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });
      },
      { threshold: 0.4 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [to, duration]);

  return <span ref={ref}>{value.toLocaleString('en-IN')}</span>;
}

/** Fires a single celebratory confetti burst from the hero on first paint. */
function HeroConfetti() {
  const [pieces, setPieces] = useState([]);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    const burst = Array.from({ length: 44 }, (_, index) => ({
      id: index,
      x: window.innerWidth / 2 + (Math.random() - 0.5) * 240,
      y: window.innerHeight * 0.3 + (Math.random() - 0.5) * 140,
      dx: (Math.random() - 0.5) * 560,
      dy: Math.random() * 460 + 140,
      rot: Math.random() * 900 - 450,
      color: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
      delay: Math.random() * 260,
      duration: 1.1 + Math.random() * 0.8,
    }));

    setPieces(burst);
    const timer = setTimeout(() => setPieces([]), 2400);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div aria-hidden="true">
      {pieces.map((piece) => (
        <span
          key={piece.id}
          className="confetti-piece"
          style={{
            left: `${piece.x}px`,
            top: `${piece.y}px`,
            background: piece.color,
            animationDelay: `${piece.delay}ms`,
            animationDuration: `${piece.duration}s`,
            '--dx': `${piece.dx}px`,
            '--dy': `${piece.dy}px`,
            '--rot': `${piece.rot}deg`,
          }}
        />
      ))}
    </div>
  );
}

export default function Landing() {
  const partyRef = useReveal();
  const featureRef = useReveal();
  const stepRef = useReveal();
  const trendingRef = useReveal();
  const testimonialRef = useReveal();
  const ctaRef = useReveal();

  return (
    <div className="relative isolate min-h-screen overflow-hidden bg-lavender-50 bg-birthday-mesh">
      {/* Animated aurora wash behind everything */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <span className="aurora-blob left-[-12%] top-[-8%] h-[42rem] w-[42rem] bg-festive-300/40 animate-aurora" />
        <span className="aurora-blob right-[-14%] top-[6%] h-[36rem] w-[36rem] bg-brand-300/40 animate-aurora-slow" />
        <span
          className="aurora-blob left-[22%] top-[48%] h-[32rem] w-[32rem] bg-gold-300/30 animate-aurora"
          style={{ animationDelay: '3s' }}
        />
      </div>

      <HeroConfetti />

      {/* Floating decorative balloons */}
      <span className="balloon left-[6%] top-24 hidden h-16 w-16 bg-festive-300/70 animate-float-slow lg:block" />
      <span
        className="balloon right-[8%] top-40 hidden h-12 w-12 bg-brand-300/70 animate-float lg:block"
        style={{ animationDelay: '1.5s' }}
      />
      <span
        className="balloon left-[14%] top-[55%] hidden h-10 w-10 bg-gold-300/70 animate-float-slow lg:block"
        style={{ animationDelay: '0.8s' }}
      />
      <span
        className="balloon right-[18%] top-[65%] hidden h-14 w-14 bg-coral-300/60 animate-float lg:block"
        style={{ animationDelay: '2.2s' }}
      />

      {/* Sparkle accents */}
      <span className="absolute left-[30%] top-32 h-3 w-3 rounded-full bg-gold-400 animate-sparkle" />
      <span
        className="absolute right-[40%] top-52 h-2 w-2 rounded-full bg-festive-400 animate-sparkle"
        style={{ animationDelay: '1s' }}
      />
      <span
        className="absolute left-[45%] top-[42%] h-2 w-2 rounded-full bg-brand-400 animate-sparkle"
        style={{ animationDelay: '0.5s' }}
      />

      {/* Nav */}
      <header className="glass-nav sticky top-0 z-40">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-festive-gradient text-white shadow-festive">
              <PartyPopper className="h-5 w-5" />
            </span>
            <span className="font-display text-lg font-extrabold tracking-tight text-ink-900">SplitEasy</span>
          </div>
          <nav className="flex items-center gap-2">
            <Link to="/login" className="btn-ghost">
              Sign in
            </Link>
            <Link to="/register" className="btn-festive btn-sm sm:px-4 sm:py-2.5 sm:text-sm">
              Get started
            </Link>
          </nav>
        </div>
      </header>

      {/* HERO */}
      <section className="relative mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8 lg:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          {/* Left copy */}
          <div className="animate-fade-up">
            <span className="chip bg-white text-festive-600 shadow-soft ring-1 ring-festive-100">
              <Sparkles className="h-3.5 w-3.5" />
              Planning a party has never been easier
            </span>
            <h1 className="mt-5 font-display text-5xl font-extrabold leading-[1.05] tracking-tight text-ink-900 text-balance sm:text-6xl lg:text-7xl">
              Plan.{' '}
              <span className="text-festive-gradient">Create.</span>
              <br />
              Celebrate.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-500 sm:text-lg">
              Leave the details to us! SplitEasy takes the stress out of planning the perfect party.
              Spend more time celebrating and less time worrying about the bill.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/register" className="btn-festive sheen relative overflow-hidden px-7 py-3.5 text-base">
                <PartyPopper className="h-5 w-5" />
                Plan my party
              </Link>
              <Link to="/login" className="btn-secondary px-7 py-3.5 text-base">
                I already have an account
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-ink-500">
              {['No spreadsheets', 'Fair to the last rupee', 'Works on mobile'].map((item) => (
                <span key={item} className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* Right visual with floating chips */}
          <div className="relative h-[420px] animate-fade-up [animation-delay:120ms] sm:h-[480px]">
            {/* Glow halo */}
            <div className="absolute left-1/2 top-1/2 h-[460px] w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-festive-gradient opacity-20 blur-3xl" />

            {/* Circular image */}
            <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full border-8 border-white shadow-festive-lg sm:h-80 sm:w-80">
              <img
                src={HERO_IMAGE}
                alt="Premium birthday party setup with cake, champagne and confetti"
                className="h-full w-full object-cover"
                loading="eager"
              />
              {/* Confetti overlay */}
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.25),transparent_40%)]" />
            </div>

            {/* Floating chips */}
            <div className="hero-chip left-2 top-6 animate-float-slow">
              <span className="text-lg">🎉</span>
              Parties
            </div>
            <div className="hero-chip right-4 top-2 animate-float" style={{ animationDelay: '0.5s' }}>
              <span className="text-lg">👗</span>
              Bridal Showers
            </div>
            <div className="hero-chip left-0 bottom-16 animate-float" style={{ animationDelay: '1s' }}>
              <span className="text-lg">💍</span>
              Engagement
            </div>
            <div className="hero-chip right-2 bottom-8 animate-float-slow" style={{ animationDelay: '1.5s' }}>
              <span className="text-lg">🎂</span>
              Birthday
            </div>

            {/* Floating stat card */}
            <div className="absolute bottom-0 left-1/2 z-20 -translate-x-1/2 animate-fade-up [animation-delay:400ms]">
              <div className="flex items-center gap-3 rounded-2xl border border-white/70 bg-white/95 px-5 py-3 shadow-card backdrop-blur">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                  <CheckCircle2 className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">All settled</p>
                  <p className="font-display text-base font-extrabold text-ink-900">
                    {'\u20B9'}
                    <CountUp to={18900} /> split fairly
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MARQUEE OF CELEBRATIONS */}
      <div className="marquee-mask relative mt-14 overflow-hidden py-3">
        <div className="marquee-track">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, index) => (
            <span
              key={`${item}-${index}`}
              className="chip shrink-0 border border-festive-100 bg-white px-4 py-2 text-sm text-ink-700 shadow-soft"
            >
              {item}
            </span>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-lavender-50 to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-lavender-50 to-transparent" />
      </div>

      {/* PARTIES WE PLAN */}
      <section ref={partyRef} className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="reveal mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-extrabold text-ink-900 sm:text-4xl">
            Parties we <span className="text-festive-gradient">plan</span>
          </h2>
          <p className="mt-3 text-ink-500">
            From the first balloon to the final settlement — SplitEasy handles every celebration.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PARTY_TYPES.map((item, index) => (
            <div
              key={item.title}
              className="party-card sheen group reveal"
              style={{ transitionDelay: `${index * 70}ms` }}
            >
              <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-festive-50 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-festive-50 text-3xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
                {item.emoji}
              </span>
              <h3 className="relative mt-5 text-lg font-bold text-ink-900">{item.title}</h3>
              <p className="relative mt-2 text-sm leading-relaxed text-ink-500">{item.text}</p>
              <Link
                to="/register"
                className="relative mt-4 inline-flex items-center gap-1 text-sm font-bold text-festive-600 hover:text-festive-700"
              >
                Plan now <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section ref={featureRef} className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="reveal mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-extrabold text-ink-900 sm:text-4xl">
            Everything a party host needs
          </h2>
          <p className="mt-3 text-ink-500">
            Premium tools that keep your celebrations joyful and the maths perfect.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature, index) => (
            <div
              key={feature.title}
              className="surface reveal group p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-card"
              style={{ transitionDelay: `${index * 70}ms` }}
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 transition-transform duration-300 group-hover:scale-110">
                <feature.icon className="h-6 w-6" />
              </span>
              <h3 className="mt-4 text-base font-bold text-ink-900">{feature.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-500">{feature.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section ref={stepRef} className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="reveal mx-auto max-w-2xl text-center">
          <span className="chip bg-white text-festive-600 shadow-soft ring-1 ring-festive-100">
            <Sparkles className="h-3.5 w-3.5" />
            How it works
          </span>
          <h2 className="mt-4 font-display text-3xl font-extrabold text-ink-900 sm:text-4xl">
            Three steps to a <span className="text-festive-gradient">worry-free</span> party
          </h2>
          <p className="mt-3 text-ink-500">Set up in minutes — settle without a single awkward conversation.</p>
        </div>

        <div className="relative mt-14 grid gap-6 md:grid-cols-3">
          <div className="pointer-events-none absolute left-0 right-0 top-12 hidden h-px bg-gradient-to-r from-transparent via-festive-200 to-transparent md:block" />
          {STEPS.map((step, index) => (
            <div
              key={step.number}
              className="reveal relative rounded-3xl border border-festive-100 bg-white p-7 shadow-soft"
              style={{ transitionDelay: `${index * 110}ms` }}
            >
              <div className="flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-festive-gradient text-white shadow-festive">
                  <step.icon className="h-6 w-6" />
                </span>
                <span className="font-display text-4xl font-extrabold text-festive-100">{step.number}</span>
              </div>
              <h3 className="mt-5 text-lg font-bold text-ink-900">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-500">{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* TRENDING PARTIES */}
      <section ref={trendingRef} className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="reveal flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-3xl font-extrabold text-ink-900 sm:text-4xl">
              Trending <span className="text-festive-gradient">parties</span>
            </h2>
            <p className="mt-2 text-ink-500">Real celebrations, split with zero drama.</p>
          </div>
          <Link to="/register" className="btn-secondary">
            Start yours <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {TRENDING.map((party, index) => (
            <div
              key={party.title}
              className="party-card sheen group reveal"
              style={{ transitionDelay: `${index * 80}ms` }}
            >
              <div className="flex items-center justify-between">
                <span className="chip bg-festive-50 text-festive-600">
                  <Users className="h-3.5 w-3.5" />
                  {party.people} people
                </span>
                <span className="flex items-center gap-1 text-xs font-bold text-gold-500">
                  <Star className="h-3.5 w-3.5 fill-gold-500" /> 4.9
                </span>
              </div>
              <h3 className="mt-4 font-display text-lg font-extrabold text-ink-900">{party.title}</h3>
              <div className="mt-4 flex items-end justify-between border-t border-festive-50 pt-4">
                <span className="font-display text-2xl font-extrabold text-festive-600">{party.amount}</span>
                <span className="text-xs font-semibold text-ink-400">total spent</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section ref={testimonialRef} className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="reveal mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-extrabold text-ink-900 sm:text-4xl">
            Hear what our <span className="text-festive-gradient">hosts</span> say
          </h2>
          <p className="mt-3 text-ink-500">Loved by party planners, best friends and families everywhere.</p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {TESTIMONIALS.map((t, index) => (
            <div key={t.name} className="surface reveal relative p-6" style={{ transitionDelay: `${index * 90}ms` }}>
              <Quote className="h-8 w-8 text-festive-200" />
              <p className="mt-3 text-sm leading-relaxed text-ink-600">&ldquo;{t.quote}&rdquo;</p>
              <div className="mt-5 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-festive-gradient text-sm font-bold text-white">
                  {t.avatar}
                </span>
                <div>
                  <p className="text-sm font-bold text-ink-900">{t.name}</p>
                  <p className="text-xs text-ink-400">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section ref={ctaRef} className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
        <div className="reveal relative overflow-hidden rounded-3xl bg-festive-gradient px-8 py-14 text-center shadow-festive-lg sm:px-12">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.25),transparent_45%)]" />
          <span className="absolute left-10 top-8 h-6 w-6 rounded-full bg-white/40 animate-float-slow" />
          <span className="absolute right-12 top-12 h-3 w-3 rounded-full bg-gold-300 animate-sparkle" />
          <span
            className="absolute bottom-10 left-1/4 h-4 w-4 rounded-full bg-white/50 animate-float"
            style={{ animationDelay: '0.7s' }}
          />
          <div className="relative">
            <span className="chip bg-white/20 text-white backdrop-blur">
              <Smartphone className="h-3.5 w-3.5" />
              Desktop, tablet &amp; mobile
            </span>
            <h2 className="mx-auto mt-5 max-w-2xl font-display text-3xl font-extrabold text-white sm:text-4xl">
              Ready to make your next birthday stress-free?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-white/85">
              Join SplitEasy and keep the celebrations joyful — leave the maths to us.
            </p>
            <Link
              to="/register"
              className="btn mt-8 bg-white px-7 py-3.5 text-base text-festive-600 hover:bg-brand-50"
            >
              Get started — it&apos;s free
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/70 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-sm text-ink-400 sm:flex-row sm:px-6 lg:px-8">
          <p>SplitEasy &middot; Celebrate Together. Split Expenses Easily.</p>
          <p>Built with the MERN stack.</p>
        </div>
      </footer>
    </div>
  );
}
