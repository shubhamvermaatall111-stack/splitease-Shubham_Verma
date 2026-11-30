// Currency metadata (mirrors the backend so both sides agree on minor units).
export const CURRENCIES = {
  INR: { code: 'INR', symbol: '\u20B9', exponent: 2, locale: 'en-IN' },
  USD: { code: 'USD', symbol: '$', exponent: 2, locale: 'en-US' },
  EUR: { code: 'EUR', symbol: '\u20AC', exponent: 2, locale: 'de-DE' },
  GBP: { code: 'GBP', symbol: '\u00A3', exponent: 2, locale: 'en-GB' },
  AED: { code: 'AED', symbol: 'AED', exponent: 2, locale: 'en-AE' },
  JPY: { code: 'JPY', symbol: '\u00A5', exponent: 0, locale: 'ja-JP' },
};

export const SUPPORTED_CURRENCIES = Object.keys(CURRENCIES);

export const EXPENSE_CATEGORIES = [
  'cake',
  'food',
  'drinks',
  'decorations',
  'gifts',
  'venue',
  'entertainment',
  'transport',
  'other',
];

// Presentation metadata for each expense category.
export const CATEGORY_META = {
  cake: { label: 'Cake', emoji: '\uD83C\uDF82', color: '#a855f7' },
  food: { label: 'Food', emoji: '\uD83C\uDF55', color: '#f97316' },
  drinks: { label: 'Drinks', emoji: '\uD83E\uDD64', color: '#06b6d4' },
  decorations: { label: 'Decorations', emoji: '\uD83C\uDF88', color: '#ec4899' },
  gifts: { label: 'Gifts', emoji: '\uD83C\uDF81', color: '#f43f5e' },
  venue: { label: 'Venue', emoji: '\uD83C\uDFDB\uFE0F', color: '#8b5cf6' },
  entertainment: { label: 'Entertainment', emoji: '\uD83C\uDFB6', color: '#22c55e' },
  transport: { label: 'Transport', emoji: '\uD83D\uDE95', color: '#eab308' },
  other: { label: 'Other', emoji: '\u2728', color: '#64748b' },
};

export const categoryMeta = (category) => CATEGORY_META[category] || CATEGORY_META.other;

// Participant avatar palettes.
export const AVATAR_COLORS = [
  { name: 'violet', hex: '#8b5cf6' },
  { name: 'pink', hex: '#ec4899' },
  { name: 'sky', hex: '#0ea5e9' },
  { name: 'amber', hex: '#f59e0b' },
  { name: 'emerald', hex: '#10b981' },
  { name: 'rose', hex: '#f43f5e' },
  { name: 'indigo', hex: '#6366f1' },
  { name: 'teal', hex: '#14b8a6' },
];

export const avatarColor = (name) =>
  AVATAR_COLORS.find((c) => c.name === name)?.hex || '#8b5cf6';

// Party cover gradients.
export const COVER_GRADIENTS = {
  violet: 'from-brand-500 via-purple-500 to-fuchsia-500',
  sunset: 'from-orange-400 via-pink-500 to-purple-600',
  ocean: 'from-sky-400 via-cyan-500 to-indigo-500',
  mint: 'from-emerald-400 via-teal-500 to-cyan-500',
  candy: 'from-pink-400 via-rose-500 to-purple-500',
  royal: 'from-indigo-500 via-violet-600 to-purple-700',
};

export const coverGradient = (name) => COVER_GRADIENTS[name] || COVER_GRADIENTS.violet;

export const PARTY_STATUS_META = {
  planning: { label: 'Planning', tone: 'bg-amber-100 text-amber-700' },
  active: { label: 'Active', tone: 'bg-brand-100 text-brand-700' },
  settled: { label: 'Settled', tone: 'bg-emerald-100 text-emerald-700' },
  archived: { label: 'Archived', tone: 'bg-ink-100 text-ink-600' },
};

export const PARTICIPANT_STATUS_META = {
  invited: { label: 'Invited', tone: 'bg-amber-100 text-amber-700' },
  confirmed: { label: 'Confirmed', tone: 'bg-emerald-100 text-emerald-700' },
  declined: { label: 'Declined', tone: 'bg-danger-100 text-danger-600' },
};

export const SETTLEMENT_METHODS = [
  { value: 'upi', label: 'UPI' },
  { value: 'cash', label: 'Cash' },
  { value: 'bank_transfer', label: 'Bank transfer' },
  { value: 'card', label: 'Card' },
  { value: 'other', label: 'Other' },
];
