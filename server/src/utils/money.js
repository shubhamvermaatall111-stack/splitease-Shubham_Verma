/**
 * Money helpers.
 *
 * RULE: every monetary value in the database and API is an INTEGER in the
 * currency's minor unit (paise for INR, cents for USD/EUR/GBP, yen for JPY).
 * This avoids floating point rounding errors entirely.
 *
 *   ₹1,250.50  ->  125050 minor units  (exponent 2)
 *   $99        ->    9900 minor units  (exponent 2)
 *   ¥500       ->     500 minor units  (exponent 0)
 */

export const CURRENCIES = {
  INR: { code: 'INR', symbol: '\u20B9', exponent: 2 },
  USD: { code: 'USD', symbol: '$', exponent: 2 },
  EUR: { code: 'EUR', symbol: '\u20AC', exponent: 2 },
  GBP: { code: 'GBP', symbol: '\u00A3', exponent: 2 },
  AED: { code: 'AED', symbol: '\u062F.\u0625', exponent: 2 },
  JPY: { code: 'JPY', symbol: '\u00A5', exponent: 0 },
};

export const SUPPORTED_CURRENCIES = Object.keys(CURRENCIES);
export const DEFAULT_CURRENCY = 'INR';

export function currencyMeta(code) {
  return CURRENCIES[code] || CURRENCIES[DEFAULT_CURRENCY];
}

export function isSupportedCurrency(code) {
  return Object.prototype.hasOwnProperty.call(CURRENCIES, code);
}

/** True when `value` is a non-negative safe integer (a valid minor amount). */
export function isValidMinor(value) {
  return Number.isInteger(value) && value >= 0 && Number.isSafeInteger(value);
}

export function sumMinor(values) {
  return values.reduce((total, value) => total + value, 0);
}

/** Format a minor amount into a human readable string, e.g. 125050 -> "₹1,250.50" */
export function formatMinor(amountMinor, currency = DEFAULT_CURRENCY) {
  const { symbol, exponent } = currencyMeta(currency);
  const factor = 10 ** exponent;
  const value = amountMinor / factor;
  const formatted = value.toLocaleString('en-IN', {
    minimumFractionDigits: exponent,
    maximumFractionDigits: exponent,
  });
  return `${symbol}${formatted}`;
}
