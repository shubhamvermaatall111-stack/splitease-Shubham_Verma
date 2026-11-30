import { Party } from '../models/Party.js';
import { Participant } from '../models/Participant.js';
import { Expense } from '../models/Expense.js';
import { Settlement } from '../models/Settlement.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { findAccessibleParty, findOwnedParty, buildPartySnapshot } from '../services/party.service.js';

/** GET /api/parties */
export const listParties = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const parties = await Party.find({
    $or: [{ createdBy: userId }, { memberIds: userId }],
  })
    .sort({ date: -1 })
    .lean();

  const partyIds = parties.map((p) => p._id);

  const [participantCounts, expenseTotals] = await Promise.all([
    Participant.aggregate([
      { $match: { party: { $in: partyIds } } },
      { $group: { _id: '$party', count: { $sum: 1 } } },
    ]),
    Expense.aggregate([
      { $match: { party: { $in: partyIds } } },
      { $group: { _id: '$party', total: { $sum: '$amountMinor' }, count: { $sum: 1 } } },
    ]),
  ]);

  const participantMap = new Map(participantCounts.map((r) => [String(r._id), r.count]));
  const expenseMap = new Map(expenseTotals.map((r) => [String(r._id), r]));

  const data = parties.map((party) => {
    const key = String(party._id);
    const expenseAgg = expenseMap.get(key) || { total: 0, count: 0 };
    return {
      id: key,
      title: party.title,
      theme: party.theme,
      description: party.description,
      date: party.date,
      currency: party.currency,
      status: party.status,
      coverColor: party.coverColor,
      isHost: String(party.createdBy) === String(userId),
      participantCount: participantMap.get(key) || 0,
      expenseCount: expenseAgg.count,
      totalSpentMinor: expenseAgg.total,
      createdAt: party.createdAt,
    };
  });

  res.json({ success: true, data: { parties: data, count: data.length } });
});

/** POST /api/parties */
export const createParty = asyncHandler(async (req, res) => {
  const { title, theme, description, date, currency, status, coverColor } = req.body;

  const party = await Party.create({
    title,
    theme,
    description,
    date,
    currency: currency || req.user.defaultCurrency,
    status,
    coverColor,
    createdBy: req.user._id,
    memberIds: [req.user._id],
  });

  // The host is automatically the first participant so expenses can be tracked.
  await Participant.create({
    party: party._id,
    user: req.user._id,
    name: req.user.name,
    email: req.user.email,
    role: 'host',
    status: 'confirmed',
    avatarColor: 'violet',
  });

  res.status(201).json({ success: true, data: { party: party.toJSON() } });
});

/** GET /api/parties/:partyId */
export const getParty = asyncHandler(async (req, res) => {
  const party = await findAccessibleParty(req.params.partyId, req.user._id, { withMembers: true });
  const snapshot = await buildPartySnapshot(party);

  res.json({
    success: true,
    data: {
      party: party.toJSON(),
      participants: snapshot.participants,
      expenses: snapshot.expenses,
      settlements: snapshot.settlements,
      balances: snapshot.balances,
      transfers: snapshot.transfers,
      totalSpentMinor: snapshot.totalSpentMinor,
    },
  });
});

/** PATCH /api/parties/:partyId */
export const updateParty = asyncHandler(async (req, res) => {
  const party = await findOwnedParty(req.params.partyId, req.user._id);

  const fields = ['title', 'theme', 'description', 'date', 'currency', 'status', 'coverColor'];
  for (const field of fields) {
    if (req.body[field] !== undefined) party[field] = req.body[field];
  }

  await party.save();
  res.json({ success: true, data: { party: party.toJSON() } });
});

/** DELETE /api/parties/:partyId */
export const deleteParty = asyncHandler(async (req, res) => {
  const party = await findOwnedParty(req.params.partyId, req.user._id);

  await Promise.all([
    Participant.deleteMany({ party: party._id }),
    Expense.deleteMany({ party: party._id }),
    Settlement.deleteMany({ party: party._id }),
  ]);
  await party.deleteOne();

  res.json({ success: true, data: { message: 'Party deleted', id: String(party._id) } });
});
