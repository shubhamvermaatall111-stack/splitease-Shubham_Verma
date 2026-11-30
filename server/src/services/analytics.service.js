import { Party } from '../models/Party.js';
import { Participant } from '../models/Participant.js';
import { Expense } from '../models/Expense.js';
import { Settlement } from '../models/Settlement.js';
import { computeBalances } from './balance.service.js';
import { sumMinor } from '../utils/money.js';

/**
 * Party-level analytics: spend by category, spend by participant, a daily
 * timeline and headline totals.
 */
export function buildPartyAnalytics({ party, participants, expenses, settlements }) {
  const totalSpentMinor = sumMinor(expenses.map((e) => e.amountMinor));
  const expenseCount = expenses.length;
  const avgExpenseMinor = expenseCount ? Math.round(totalSpentMinor / expenseCount) : 0;

  const participantById = new Map(participants.map((p) => [String(p._id), p]));

  // --- Spend by category -----------------------------------------------------
  const categoryMap = new Map();
  for (const expense of expenses) {
    const current = categoryMap.get(expense.category) || { category: expense.category, totalMinor: 0, count: 0 };
    current.totalMinor += expense.amountMinor;
    current.count += 1;
    categoryMap.set(expense.category, current);
  }
  const byCategory = [...categoryMap.values()].sort((a, b) => b.totalMinor - a.totalMinor);

  // --- Who paid vs who consumed ---------------------------------------------
  const paidMap = new Map();
  const shareMap = new Map();
  for (const expense of expenses) {
    const payer = String(expense.paidBy);
    paidMap.set(payer, (paidMap.get(payer) || 0) + expense.amountMinor);
    for (const split of expense.splits || []) {
      const key = String(split.participant);
      shareMap.set(key, (shareMap.get(key) || 0) + split.shareMinor);
    }
  }

  const balances = computeBalances({ participants, expenses, settlements });
  const byParticipant = participants.map((participant) => {
    const key = String(participant._id);
    return {
      participantId: key,
      name: participant.name,
      avatarColor: participant.avatarColor,
      paidMinor: paidMap.get(key) || 0,
      shareMinor: shareMap.get(key) || 0,
      netMinor: balances.get(key) || 0,
    };
  });

  // --- Timeline (daily totals) ----------------------------------------------
  const timelineMap = new Map();
  for (const expense of expenses) {
    const day = new Date(expense.date).toISOString().slice(0, 10);
    timelineMap.set(day, (timelineMap.get(day) || 0) + expense.amountMinor);
  }
  const timeline = [...timelineMap.entries()]
    .map(([date, totalMinor]) => ({ date, totalMinor }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const topExpense = expenses.reduce(
    (top, e) => (!top || e.amountMinor > top.amountMinor ? e : top),
    null
  );

  return {
    party: {
      id: String(party._id),
      title: party.title,
      currency: party.currency,
      date: party.date,
      status: party.status,
    },
    totals: {
      totalSpentMinor,
      expenseCount,
      participantCount: participants.length,
      avgExpenseMinor,
      settledCount: settlements.filter((s) => s.status === 'completed').length,
    },
    byCategory,
    byParticipant,
    timeline,
    topExpense: topExpense
      ? { id: String(topExpense._id), title: topExpense.title, amountMinor: topExpense.amountMinor }
      : null,
    participantNames: Object.fromEntries(participants.map((p) => [String(p._id), p.name])),
    _participantById: participantById,
  };
}

/**
 * User-level dashboard overview across every party they can access.
 */
export async function buildUserOverview(userId) {
  const parties = await Party.find({
    $or: [{ createdBy: userId }, { memberIds: userId }],
  })
    .sort({ date: -1 })
    .lean();

  if (parties.length === 0) {
    return {
      totals: { parties: 0, activeParties: 0, totalSpentMinor: 0, youAreOwedMinor: 0, youOweMinor: 0 },
      recentParties: [],
      categoryBreakdown: [],
    };
  }

  const partyIds = parties.map((p) => p._id);
  const [participants, expenses, settlements] = await Promise.all([
    Participant.find({ party: { $in: partyIds } }).lean(),
    Expense.find({ party: { $in: partyIds } }).lean(),
    Settlement.find({ party: { $in: partyIds } }).lean(),
  ]);

  const expensesByParty = groupBy(expenses, (e) => String(e.party));
  const settlementsByParty = groupBy(settlements, (s) => String(s.party));
  const participantsByParty = groupBy(participants, (p) => String(p.party));

  let totalSpentMinor = 0;
  let youAreOwedMinor = 0;
  let youOweMinor = 0;
  const categoryTotals = new Map();

  const recentParties = [];

  for (const party of parties) {
    const key = String(party._id);
    const partyParticipants = participantsByParty.get(key) || [];
    const partyExpenses = expensesByParty.get(key) || [];
    const partySettlements = settlementsByParty.get(key) || [];

    totalSpentMinor += sumMinor(partyExpenses.map((e) => e.amountMinor));
    for (const e of partyExpenses) {
      categoryTotals.set(e.category, (categoryTotals.get(e.category) || 0) + e.amountMinor);
    }

    // Figure out which participant (if any) maps to this user.
    const myParticipant = partyParticipants.find((p) => p.user && String(p.user) === String(userId));
    let myNetMinor = 0;
    if (myParticipant) {
      const balances = computeBalances({
        participants: partyParticipants,
        expenses: partyExpenses,
        settlements: partySettlements,
      });
      myNetMinor = balances.get(String(myParticipant._id)) || 0;
      if (myNetMinor > 0) youAreOwedMinor += myNetMinor;
      else youOweMinor += -myNetMinor;
    }

    recentParties.push({
      id: key,
      title: party.title,
      theme: party.theme,
      date: party.date,
      status: party.status,
      currency: party.currency,
      coverColor: party.coverColor,
      participantCount: partyParticipants.length,
      totalSpentMinor: sumMinor(partyExpenses.map((e) => e.amountMinor)),
      myNetMinor,
      isHost: String(party.createdBy) === String(userId),
    });
  }

  const activeParties = parties.filter((p) => p.status === 'planning' || p.status === 'active').length;

  return {
    totals: {
      parties: parties.length,
      activeParties,
      totalSpentMinor,
      youAreOwedMinor,
      youOweMinor,
    },
    recentParties: recentParties.slice(0, 6),
    categoryBreakdown: [...categoryTotals.entries()]
      .map(([category, totalMinor]) => ({ category, totalMinor }))
      .sort((a, b) => b.totalMinor - a.totalMinor),
  };
}

function groupBy(list, keyFn) {
  const map = new Map();
  for (const item of list) {
    const key = keyFn(item);
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(item);
  }
  return map;
}
