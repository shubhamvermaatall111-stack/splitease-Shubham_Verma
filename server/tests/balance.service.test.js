import { computeBalances, minimizeTransfers, buildSettlementPlan } from '../src/services/balance.service.js';

const participants = [{ _id: 'a' }, { _id: 'b' }, { _id: 'c' }];

function equalExpense(paidBy, amountMinor, ids) {
  const base = Math.floor(amountMinor / ids.length);
  const remainder = amountMinor - base * ids.length;
  return {
    amountMinor,
    paidBy,
    splits: ids.map((id, index) => ({ participant: id, shareMinor: base + (index < remainder ? 1 : 0) })),
  };
}

describe('balance.service', () => {
  it('credits the payer and debits every share', () => {
    const balances = computeBalances({
      participants,
      expenses: [equalExpense('a', 3000, ['a', 'b', 'c'])],
    });

    expect(balances.get('a')).toBe(2000);
    expect(balances.get('b')).toBe(-1000);
    expect(balances.get('c')).toBe(-1000);
  });

  it('nets to zero across all participants', () => {
    const balances = computeBalances({
      participants,
      expenses: [equalExpense('a', 3000, ['a', 'b', 'c']), equalExpense('b', 1500, ['a', 'b', 'c'])],
    });
    const total = [...balances.values()].reduce((sum, v) => sum + v, 0);
    expect(total).toBe(0);
  });

  it('applies completed settlements and ignores pending ones', () => {
    const base = { participants, expenses: [equalExpense('a', 3000, ['a', 'b', 'c'])] };

    const withCompleted = computeBalances({
      ...base,
      settlements: [{ fromParticipant: 'b', toParticipant: 'a', amountMinor: 500, status: 'completed' }],
    });
    expect(withCompleted.get('b')).toBe(-500);
    expect(withCompleted.get('a')).toBe(1500);

    const withPending = computeBalances({
      ...base,
      settlements: [{ fromParticipant: 'b', toParticipant: 'a', amountMinor: 500, status: 'pending' }],
    });
    expect(withPending.get('b')).toBe(-1000);
  });

  it('produces transfers that fully settle every balance', () => {
    const balances = computeBalances({
      participants,
      expenses: [equalExpense('a', 3000, ['a', 'b', 'c'])],
    });

    const transfers = minimizeTransfers(balances);

    // Apply the transfers back and confirm everything reaches zero.
    const after = new Map(balances);
    for (const t of transfers) {
      after.set(t.from, (after.get(t.from) || 0) + t.amountMinor);
      after.set(t.to, (after.get(t.to) || 0) - t.amountMinor);
    }
    for (const value of after.values()) {
      expect(value).toBe(0);
    }
  });

  it('uses at most n-1 transfers', () => {
    const balances = computeBalances({
      participants,
      expenses: [equalExpense('a', 3000, ['a', 'b', 'c'])],
    });
    const transfers = minimizeTransfers(balances);
    expect(transfers.length).toBeLessThanOrEqual(participants.length - 1);
  });

  it('buildSettlementPlan returns balances and transfers together', () => {
    const plan = buildSettlementPlan({
      participants,
      expenses: [equalExpense('a', 3000, ['a', 'b', 'c'])],
    });
    expect(plan.balances.get('a')).toBe(2000);
    expect(plan.transfers).toHaveLength(2);
  });
});
