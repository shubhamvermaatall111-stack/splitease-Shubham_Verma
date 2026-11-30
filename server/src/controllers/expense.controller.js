import { Expense } from '../models/Expense.js';
import { Participant } from '../models/Participant.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { findAccessibleParty } from '../services/party.service.js';
import { buildSplits } from '../services/split.service.js';

/** Ensure every referenced participant id belongs to the party. */
async function assertParticipantsBelong(partyId, ids) {
  const unique = [...new Set(ids.map(String))];
  const found = await Participant.find({ party: partyId, _id: { $in: unique } }).select('_id');
  if (found.length !== unique.length) {
    throw ApiError.badRequest('One or more participants do not belong to this party');
  }
  return unique;
}

/** GET /api/parties/:partyId/expenses */
export const listExpenses = asyncHandler(async (req, res) => {
  await findAccessibleParty(req.params.partyId, req.user._id);

  const filter = { party: req.params.partyId };
  if (req.query.category) filter.category = req.query.category;

  const expenses = await Expense.find(filter).sort({ date: -1 });
  res.json({ success: true, data: { expenses, count: expenses.length } });
});

/** POST /api/parties/:partyId/expenses */
export const createExpense = asyncHandler(async (req, res) => {
  const party = await findAccessibleParty(req.params.partyId, req.user._id);
  const { title, category, amountMinor, paidBy, splitType, participantIds, customShares, date, notes } =
    req.body;

  const referenced = [paidBy];
  if (splitType === 'custom') referenced.push(...customShares.map((s) => s.participant));
  else referenced.push(...(participantIds || []));
  await assertParticipantsBelong(party._id, referenced);

  const splits = buildSplits({ amountMinor, splitType, participantIds, customShares });

  const expense = await Expense.create({
    party: party._id,
    title,
    category: category || 'other',
    amountMinor,
    currency: party.currency,
    paidBy,
    splitType,
    splits,
    date: date || new Date(),
    notes: notes || '',
    createdBy: req.user._id,
  });

  res.status(201).json({ success: true, data: { expense } });
});

/** PATCH /api/parties/:partyId/expenses/:expenseId */
export const updateExpense = asyncHandler(async (req, res) => {
  const party = await findAccessibleParty(req.params.partyId, req.user._id);

  const expense = await Expense.findOne({ _id: req.params.expenseId, party: party._id });
  if (!expense) throw ApiError.notFound('Expense not found');

  const { title, category, amountMinor, paidBy, splitType, participantIds, customShares, date, notes } =
    req.body;

  const nextAmount = amountMinor ?? expense.amountMinor;
  const nextSplitType = splitType ?? expense.splitType;

  const existingParticipantIds = expense.splits.map((s) => String(s.participant));

  // Recompute splits only when the relevant inputs change.
  const splitsChanged =
    amountMinor !== undefined ||
    splitType !== undefined ||
    participantIds !== undefined ||
    customShares !== undefined;

  if (splitsChanged) {
    const referenced = [
      paidBy || expense.paidBy,
      ...(nextSplitType === 'custom'
        ? (customShares || expense.splits.map((s) => ({ participant: s.participant }))).map(
            (s) => s.participant
          )
        : participantIds || existingParticipantIds),
    ];
    await assertParticipantsBelong(party._id, referenced);

    expense.splits = buildSplits({
      amountMinor: nextAmount,
      splitType: nextSplitType,
      participantIds: participantIds || existingParticipantIds,
      customShares,
    });
  }

  if (title !== undefined) expense.title = title;
  if (category !== undefined) expense.category = category;
  if (amountMinor !== undefined) expense.amountMinor = amountMinor;
  if (paidBy !== undefined) expense.paidBy = paidBy;
  if (splitType !== undefined) expense.splitType = splitType;
  if (date !== undefined) expense.date = date;
  if (notes !== undefined) expense.notes = notes;

  await expense.save();
  res.json({ success: true, data: { expense } });
});

/** DELETE /api/parties/:partyId/expenses/:expenseId */
export const deleteExpense = asyncHandler(async (req, res) => {
  await findAccessibleParty(req.params.partyId, req.user._id);

  const expense = await Expense.findOneAndDelete({
    _id: req.params.expenseId,
    party: req.params.partyId,
  });
  if (!expense) throw ApiError.notFound('Expense not found');

  res.json({ success: true, data: { message: 'Expense deleted', id: String(expense._id) } });
});
