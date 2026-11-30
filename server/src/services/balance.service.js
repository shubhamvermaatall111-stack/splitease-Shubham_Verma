/**
 * Balance & settlement engine.
 *
 * Every value is an integer in minor units. A participant's net balance is:
 *
 *   net = (total they paid) - (total they owe from expense splits)
 *         + (settlements they sent out) - (settlements they received)
 *
 *  - net > 0  ->  they are owed money (a creditor)
 *  - net < 0  ->  they owe money      (a debtor)
 *  - net = 0  ->  settled up
 */

const toId = (value) => (value == null ? null : String(value));

/**
 * Compute net balances for a party.
 *
 * @param {object} params
 * @param {Array<{_id:any}>} params.participants
 * @param {Array<{amountMinor:number, paidBy:any, splits:Array<{participant:any, shareMinor:number}>}>} params.expenses
 * @param {Array<{fromParticipant:any, toParticipant:any, amountMinor:number, status:string}>} params.settlements
 * @returns {Map<string, number>} participantId -> net balance in minor units
 */
export function computeBalances({ participants, expenses = [], settlements = [] }) {
  const balances = new Map();
  for (const participant of participants) {
    balances.set(toId(participant._id), 0);
  }

  const adjust = (id, delta) => {
    const key = toId(id);
    if (key == null) return;
    balances.set(key, (balances.get(key) || 0) + delta);
  };

  for (const expense of expenses) {
    // Whoever paid gains a credit for the full amount...
    adjust(expense.paidBy, expense.amountMinor);
    // ...and each participant is debited their share.
    for (const split of expense.splits || []) {
      adjust(split.participant, -split.shareMinor);
    }
  }

  for (const settlement of settlements) {
    if (settlement.status && settlement.status !== 'completed') continue;
    // A completed settlement reduces the sender's debt / the receiver's credit.
    adjust(settlement.fromParticipant, settlement.amountMinor);
    adjust(settlement.toParticipant, -settlement.amountMinor);
  }

  return balances;
}

/**
 * Greedy debt-simplification: produces a minimal-ish set of transfers that
 * settles every balance using at most (n - 1) payments.
 *
 * @param {Map<string, number>} balances
 * @param {number} [tolerance=0] ignore balances with absolute value <= tolerance
 * @returns {Array<{from:string, to:string, amountMinor:number}>}
 */
export function minimizeTransfers(balances, tolerance = 0) {
  const creditors = [];
  const debtors = [];

  for (const [id, amount] of balances.entries()) {
    if (amount > tolerance) creditors.push({ id, amount });
    else if (amount < -tolerance) debtors.push({ id, amount: -amount });
  }

  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);

  const transfers = [];
  let i = 0;
  let j = 0;

  while (i < creditors.length && j < debtors.length) {
    const creditor = creditors[i];
    const debtor = debtors[j];
    const amount = Math.min(creditor.amount, debtor.amount);

    if (amount > 0) {
      transfers.push({ from: debtor.id, to: creditor.id, amountMinor: amount });
    }

    creditor.amount -= amount;
    debtor.amount -= amount;

    if (creditor.amount === 0) i += 1;
    if (debtor.amount === 0) j += 1;
  }

  return transfers;
}

/**
 * Convenience wrapper: compute balances then derive the suggested settlements.
 */
export function buildSettlementPlan(params) {
  const balances = computeBalances(params);
  return { balances, transfers: minimizeTransfers(balances) };
}
