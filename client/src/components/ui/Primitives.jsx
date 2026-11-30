import clsx from 'clsx';
import { Loader2 } from 'lucide-react';
import { initials } from '../../lib/format.js';
import { avatarColor } from '../../lib/constants.js';

/* -------------------------------------------------------------------------- */
/*  Button                                                                    */
/* -------------------------------------------------------------------------- */
export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  className,
  children,
  disabled,
  ...props
}) {
  const variants = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    ghost: 'btn-ghost',
    danger: 'btn-danger',
  };
  const sizes = {
    sm: 'btn-sm',
    md: '',
    lg: 'px-5 py-3 text-base',
  };

  return (
    <button
      type="button"
      disabled={disabled || loading}
      className={clsx(variants[variant], sizes[size], className)}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        LeftIcon && <LeftIcon className="h-4 w-4" />
      )}
      {children}
      {!loading && RightIcon && <RightIcon className="h-4 w-4" />}
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/*  Badge / Chip                                                              */
/* -------------------------------------------------------------------------- */
const BADGE_TONES = {
  brand: 'bg-brand-100 text-brand-700',
  lavender: 'bg-lavender-200 text-brand-800',
  festive: 'bg-festive-100 text-festive-700',
  gold: 'bg-gold-100 text-gold-600',
  coral: 'bg-coral-100 text-coral-600',
  emerald: 'bg-emerald-100 text-emerald-700',
  amber: 'bg-amber-100 text-amber-700',
  rose: 'bg-rose-100 text-rose-700',
  danger: 'bg-danger-100 text-danger-600',
  ink: 'bg-ink-100 text-ink-600',
  white: 'bg-white/90 text-brand-700 ring-1 ring-brand-100',
};

export function Badge({ tone = 'ink', className, children, icon: Icon }) {
  return (
    <span className={clsx('chip', BADGE_TONES[tone] || BADGE_TONES.ink, className)}>
      {Icon && <Icon className="h-3 w-3" />}
      {children}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  Avatar                                                                    */
/* -------------------------------------------------------------------------- */
const AVATAR_SIZES = {
  xs: 'h-7 w-7 text-[10px]',
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-14 w-14 text-base',
  xl: 'h-20 w-20 text-xl',
};

export function Avatar({ name, color = 'violet', size = 'md', className, ring = false }) {
  return (
    <span
      className={clsx(
        'inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white shadow-sm',
        AVATAR_SIZES[size],
        ring && 'ring-4 ring-white',
        className
      )}
      style={{ backgroundColor: avatarColor(color) }}
      title={name}
      aria-label={name}
    >
      {initials(name)}
    </span>
  );
}

/** Overlapping avatar stack used for participant groups. */
export function AvatarStack({ people = [], max = 4, size = 'sm' }) {
  const shown = people.slice(0, max);
  const rest = people.length - shown.length;
  return (
    <div className="flex items-center">
      {shown.map((person, index) => (
        <Avatar
          key={person._id || person.name || index}
          name={person.name}
          color={person.avatarColor}
          size={size}
          ring
          className={index > 0 ? '-ml-3' : ''}
        />
      ))}
      {rest > 0 && (
        <span
          className={clsx(
            '-ml-3 inline-flex items-center justify-center rounded-full bg-ink-800 font-bold text-white ring-4 ring-white',
            AVATAR_SIZES[size]
          )}
        >
          +{rest}
        </span>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Spinner / Loading                                                         */
/* -------------------------------------------------------------------------- */
export function Spinner({ className, size = 'md' }) {
  const sizes = { sm: 'h-4 w-4', md: 'h-6 w-6', lg: 'h-10 w-10' };
  return <Loader2 className={clsx('animate-spin text-brand-500', sizes[size], className)} />;
}

/* -------------------------------------------------------------------------- */
/*  Skeleton                                                                  */
/* -------------------------------------------------------------------------- */
export function Skeleton({ className }) {
  return <div className={clsx('skeleton', className)} aria-hidden="true" />;
}

export function SkeletonCard() {
  return (
    <div className="surface p-5">
      <Skeleton className="h-4 w-2/5" />
      <Skeleton className="mt-3 h-8 w-3/5" />
      <Skeleton className="mt-4 h-24 w-full" />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  ProgressBar                                                               */
/* -------------------------------------------------------------------------- */
export function ProgressBar({ value = 0, tone = 'brand', className }) {
  const clamped = Math.max(0, Math.min(100, value));
  const tones = {
    brand: 'bg-brand-500',
    emerald: 'bg-emerald-500',
    amber: 'bg-amber-500',
    danger: 'bg-danger-500',
    rose: 'bg-rose-500',
  };
  return (
    <div className={clsx('h-2 w-full overflow-hidden rounded-full bg-brand-100', className)}>
      <div
        className={clsx('h-full rounded-full transition-all duration-500', tones[tone] || tones.brand)}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
