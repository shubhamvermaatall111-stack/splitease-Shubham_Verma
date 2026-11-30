import { Settlement } from '../models/Settlement.js';
import { Participant } from '../models/Participant.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { findAccessibleParty, buildPartySnapshot } from '../services/party.service.js';

/** GET /api/parties/:partyId/settlements — recorded + suggested settlements. */
export const listSettlements = asyncHandler(async (req, res) => {
  const party = await findAccessibleParty(req.params.partyId, req.user._id);
  const snapshot = await buildPartySnapshot(party);

  const nameById = Object.fromEntries(
    snapshot.participants.map((p) => [String(p._id), p.name])
  );

  const suggested = snapshot.transfers.map((t) => ({
    fromParticipant: t.from,
    toParticipant: t.to,
    fromName: nameById[t.from] || 'Unknown',
    toName: nameById[t.to] || 'Unknown',
    amountMinor: t.amountMinor,
  }));

  res.json({
    success: true,
    data: {
      settlements: snapshot.settlements,
      suggested,
      balances: snapshot.balances,
      currency: party.currency,
    },
  });
});

async function assertBelong(partyId, ids) {
  const unique = [...new Set(ids.map(String))];
  const found = await Participant.find({ party: partyId, _id: { $in: unique } }).select('_id');
  if (found.length !== unique.length) {
    throw ApiError.badRequest('One or more participants do not belong to this party');
  }
}

/** POST /api/parties/:partyId/settlements */
export const createSettlement = asyncHandler(async (req, res) => {
  const party = await findAccessibleParty(req.params.partyId, req.user._id);
  const { fromParticipant, toParticipant, amountMinor, method, status, note } = req.body;

  await assertBelong(party._id, [fromParticipant, toParticipant]);
  if (String(fromParticipant) === String(toParticipant)) {
    throw ApiError.badRequest('A participant cannot settle with themselves');
  }

  const finalStatus = status || 'completed';

  const settlement = await Settlement.create({
    party: party._id,
    fromParticipant,
    toParticipant,
    amountMinor,
    currency: party.currency,
    method: method || 'upi',
    status: finalStatus,
    note: note || '',
    completedAt: finalStatus === 'completed' ? new Date() : null,
    createdBy: req.user._id,
  });

  res.status(201).json({ success: true, data: { settlement } });
});

/** PATCH /api/parties/:partyId/settlements/:settlementId */
export const updateSettlement = asyncHandler(async (req, res) => {
  await findAccessibleParty(req.params.partyId, req.user._id);

  const settlement = await Settlement.findOne({
    _id: req.params.settlementId,
    party: req.params.partyId,
  });
  if (!settlement) throw ApiError.notFound('Settlement not found');

  const { status, method, note } = req.body;
  if (status !== undefined) {
    settlement.status = status;
    settlement.completedAt = status === 'completed' ? settlement.completedAt || new Date() : null;
  }
  if (method !== undefined) settlement.method = method;
  if (note !== undefined) settlement.note = note;

  await settlement.save();
  res.json({ success: true, data: { settlement } });
});

/** DELETE /api/parties/:partyId/settlements/:settlementId */
export const deleteSettlement = asyncHandler(async (req, res) => {
  await findAccessibleParty(req.params.partyId, req.user._id);

  const settlement = await Settlement.findOneAndDelete({
    _id: req.params.settlementId,
    party: req.params.partyId,
  });
  if (!settlement) throw ApiError.notFound('Settlement not found');

  res.json({ success: true, data: { message: 'Settlement deleted', id: String(settlement._id) } });
});
