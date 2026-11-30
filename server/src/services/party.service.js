import { Party } from '../models/Party.js';
import { Participant } from '../models/Participant.js';
import { Expense } from '../models/Expense.js';
import { Settlement } from '../models/Settlement.js';
import { computeBalances, minimizeTransfers } from './balance.service.js';
import { ApiError } from '../utils/ApiError.js';
import { sumMinor } from '../utils/money.js';

/** Load a party and assert the requesting user may access it. */
export async function findAccessibleParty(partyId, userId, { withMembers = false } = {}) {
  const query = Party.findById(partyId);
  if (withMembers) query.populate('memberIds', 'name email avatarUrl');
  const party = await query;

  if (!party) {
    throw ApiError.notFound('Party not found');
  }
  if (!party.isAccessibleBy(userId)) {
    throw ApiError.forbidden('You do not have access to this party');
  }
  return party;
}

/** Assert a party exists and the user owns it (mutating operations). */
export async function findOwnedParty(partyId, userId) {
  const party = await Party.findById(partyId);
  if (!party) {
    throw ApiError.notFound('Party not found');
  }
  if (String(party.createdBy) !== String(userId)) {
    throw ApiError.forbidden('Only the party host can perform this action');
  }
  return party;
}

/**
 * Build a rich snapshot of a party: participants, expenses, settlements,
 * per-participant net balances and the suggested settlement plan.
 */
export async function buildPartySnapshot(party) {
  const [participants, expenses, settlements] = await Promise.all([
    Participant.find({ party: party._id }).sort({ role: 1, name: 1 }),
    Expense.find({ party: party._id }).sort({ date: -1 }),
    Settlement.find({ party: party._id }).sort({ createdAt: -1 }),
  ]);

  const balances = computeBalances({ participants, expenses, settlements });
  const transfers = minimizeTransfers(balances);

  const totalSpentMinor = sumMinor(expenses.map((e) => e.amountMinor));

  const balancesByParticipant = participants.map((participant) => ({
    participant,
    netMinor: balances.get(String(participant._id)) || 0,
  }));

  return {
    participants,
    expenses,
    settlements,
    balances: balancesByParticipant,
    transfers,
    totalSpentMinor,
  };
}

/** Replace the party's memberIds with every registered user linked to a participant. */
export async function syncPartyMembers(party) {
  const linked = await Participant.find({ party: party._id, user: { $ne: null } }).select('user');
  const memberIds = new Set([String(party.createdBy)]);
  for (const p of linked) memberIds.add(String(p.user));
  party.memberIds = [...memberIds];
  await party.save();
  return party;
}
