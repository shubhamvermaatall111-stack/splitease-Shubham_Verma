import { CURRENCIES } from './constants.js';

const fallback = CURRENCIES.INR;

/** Format an integer minor amount as a currency string, e.g. 125050 -> "\u20B91,250.50". */
export function formatMinor(amountMinor, currency = 'INR') {
  const meta = CURRENCIES[currency] || fallback;
  const value = (Number(amountMinor) || 0) / 10 ** meta.exponent;
  try {
    return new Intl.NumberFormat(meta.locale, {
      style: 'currency',
      currency: meta.code,
      minimumFractionDigits: meta.exponent,
      maximumFractionDigits: meta.exponent,
    }).format(value);
  } catch {
    return `${meta.symbol}${value.toFixed(meta.exponent)}`;
  }
}

/** Compact currency for chart axes / dense UI, e.g. 125000 -> "\u20B91.3K". */
export function formatMinorCompact(amountMinor, currency = 'INR') {
  const meta = CURRENCIES[currency] || fallback;
  const value = (Number(amountMinor) || 0) / 10 ** meta.exponent;
  const abs = Math.abs(value);
  const symbol = meta.symbol;
  if (abs >= 1_00_00_000) return `${symbol}${(value / 1_00_00_000).toFixed(1)}Cr`;
  if (abs >= 1_00_000) return `${symbol}${(value / 1_00_000).toFixed(1)}L`;
  if (abs >= 1_000) return `${symbol}${(value / 1_000).toFixed(1)}K`;
  return `${symbol}${value.toFixed(0)}`;
}

/** Convert a human amount (e.g. 1250.5) into integer minor units. */
export function toMinorUnits(amount, currency = 'INR') {
  const meta = CURRENCIES[currency] || fallback;
  return Math.round((Number(amount) || 0) * 10 ** meta.exponent);
}

/** Convert integer minor units back into a human decimal number. */
export function fromMinorUnits(amountMinor, currency = 'INR') {
  const meta = CURRENCIES[currency] || fallback;
  return (Number(amountMinor) || 0) / 10 ** meta.exponent;
}

export function currencySymbol(currency = 'INR') {
  return (CURRENCIES[currency] || fallback).symbol;
}

export function formatDate(value, options = {}) {
  if (!value) return '\u2014';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '\u2014';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...options,
  });
}

export function formatDateTime(value) {
  if (!value) return '\u2014';
  const date = new Date(value);
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/** "in 5 days", "3 days ago", "Today". */
export function relativeDay(value) {
  if (!value) return '';
  const date = new Date(value);
  const now = new Date();
  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diffDays = Math.round((startOfDay(date) - startOfDay(now)) / 86400000);

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays === -1) return 'Yesterday';
  if (diffDays > 1 && diffDays < 30) return `in ${diffDays} days`;
  if (diffDays < -1 && diffDays > -30) return `${Math.abs(diffDays)} days ago`;
  return formatDate(date);
}

/** "AV" from "Aarav Verma". */
export function initials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function toDateInputValue(value) {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) return '';
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 10);
}

export function pluralize(count, singular, plural) {
  return count === 1 ? singular : plural || `${singular}s`;
}
