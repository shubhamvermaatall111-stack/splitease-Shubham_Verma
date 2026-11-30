import { ApiError } from '../utils/ApiError.js';
import { isValidMinor } from '../utils/money.js';

/**
 * Split an integer amount equally across participants, distributing any
 * remainder one minor unit at a time so the shares always sum back to exactly
 * the original amount (deterministic, no money lost or created).
 *
 * e.g. 1000 across 3  -> [334, 333, 333]
 */
export function computeEqualShares(amountMinor, participantIds) {
  if (!isValidMinor(amountMinor) || amountMinor <= 0) {
    throw ApiError.badRequest('Expense amount must be a positive integer in minor units');
  }
  if (!Array.isArray(participantIds) || participantIds.length === 0) {
    throw ApiError.badRequest('At least one participant is required to split an expense');
  }

  const count = participantIds.length;
  const base = Math.floor(amountMinor / count);
  const remainder = amountMinor - base * count;

  return participantIds.map((participant, index) => ({
    participant,
    shareMinor: base + (index < remainder ? 1 : 0),
  }));
}

/**
 * Validate a caller supplied custom split: shares must be non-negative
 * integers that sum exactly to the expense amount.
 */
export function validateCustomShares(amountMinor, splits) {
  if (!isValidMinor(amountMinor) || amountMinor <= 0) {
    throw ApiError.badRequest('Expense amount must be a positive integer in minor units');
  }
  if (!Array.isArray(splits) || splits.length === 0) {
    throw ApiError.badRequest('Custom split requires at least one share');
  }

  const seen = new Set();
  let total = 0;

  for (const split of splits) {
    if (!split || !split.participant) {
      throw ApiError.badRequest('Every custom share needs a participant');
    }
    const key = String(split.participant);
    if (seen.has(key)) {
      throw ApiError.badRequest('A participant can only appear once in a custom split');
    }
    seen.add(key);

    if (!isValidMinor(split.shareMinor)) {
      throw ApiError.badRequest('Each custom share must be a non-negative integer in minor units');
    }
    total += split.shareMinor;
  }

  if (total !== amountMinor) {
    throw ApiError.badRequest(
      `Custom split shares (${total}) must add up to the expense amount (${amountMinor})`
    );
  }

  return splits.map((split) => ({ participant: split.participant, shareMinor: split.shareMinor }));
}

/**
 * Resolve the final list of `{ participant, shareMinor }` for an expense,
 * regardless of whether it is an equal or custom split.
 */
export function buildSplits({ amountMinor, splitType, participantIds, customShares }) {
  if (splitType === 'custom') {
    return validateCustomShares(amountMinor, customShares);
  }
  return computeEqualShares(amountMinor, participantIds);
}
