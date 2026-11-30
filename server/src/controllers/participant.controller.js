import { Participant } from '../models/Participant.js';
import { Expense } from '../models/Expense.js';
import { User } from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { findAccessibleParty, findOwnedParty, syncPartyMembers } from '../services/party.service.js';

/** GET /api/parties/:partyId/participants */
export const listParticipants = asyncHandler(async (req, res) => {
  await findAccessibleParty(req.params.partyId, req.user._id);
  const participants = await Participant.find({ party: req.params.partyId }).sort({ role: 1, name: 1 });
  res.json({ success: true, data: { participants, count: participants.length } });
});

/** POST /api/parties/:partyId/participants */
export const createParticipant = asyncHandler(async (req, res) => {
  const party = await findAccessibleParty(req.params.partyId, req.user._id);
  const { name, email, userId, role, status, avatarColor } = req.body;

  // Resolve a linked registered account when an email or explicit userId is given.
  let linkedUserId = null;
  if (userId) {
    const account = await User.findById(userId);
    if (!account) throw ApiError.badRequest('The selected user account does not exist');
    linkedUserId = account._id;
  } else if (email) {
    const account = await User.findOne({ email });
    if (account) linkedUserId = account._id;
  }

  if (linkedUserId) {
    const alreadyIn = await Participant.findOne({ party: party._id, user: linkedUserId });
    if (alreadyIn) {
      throw ApiError.conflict('This person is already a participant of the party');
    }
  }

  const participant = await Participant.create({
    party: party._id,
    user: linkedUserId,
    name: name || undefined,
    email: email || '',
    role: role || 'guest',
    status: status || 'invited',
    avatarColor: avatarColor || 'lavender',
  });

  await syncPartyMembers(party);

  res.status(201).json({ success: true, data: { participant } });
});

/** PATCH /api/parties/:partyId/participants/:participantId */
export const updateParticipant = asyncHandler(async (req, res) => {
  await findAccessibleParty(req.params.partyId, req.user._id);

  const participant = await Participant.findOne({
    _id: req.params.participantId,
    party: req.params.partyId,
  });
  if (!participant) throw ApiError.notFound('Participant not found');

  const fields = ['name', 'email', 'role', 'status', 'avatarColor'];
  for (const field of fields) {
    if (req.body[field] !== undefined) participant[field] = req.body[field];
  }

  await participant.save();
  res.json({ success: true, data: { participant } });
});

/** DELETE /api/parties/:partyId/participants/:participantId */
export const deleteParticipant = asyncHandler(async (req, res) => {
  const party = await findOwnedParty(req.params.partyId, req.user._id);

  const participant = await Participant.findOne({
    _id: req.params.participantId,
    party: party._id,
  });
  if (!participant) throw ApiError.notFound('Participant not found');

  if (participant.role === 'host') {
    throw ApiError.badRequest('The host cannot be removed from the party');
  }

  // Block deletion while the participant is referenced by any expense.
  const referenced = await Expense.countDocuments({
    party: party._id,
    $or: [{ paidBy: participant._id }, { 'splits.participant': participant._id }],
  });
  if (referenced > 0) {
    throw ApiError.conflict(
      'This participant is part of existing expenses. Remove or reassign those expenses first.'
    );
  }

  await participant.deleteOne();
  await syncPartyMembers(party);

  res.json({ success: true, data: { message: 'Participant removed', id: String(participant._id) } });
});
