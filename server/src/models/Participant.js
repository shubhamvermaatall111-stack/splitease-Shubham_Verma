import mongoose from 'mongoose';

const participantSchema = new mongoose.Schema(
  {
    party: { type: mongoose.Schema.Types.ObjectId, ref: 'Party', required: true, index: true },
    // Linked SplitEasy account, when the participant is a registered user.
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    name: { type: String, required: [true, 'Participant name is required'], trim: true, maxlength: 80 },
    email: { type: String, default: '', lowercase: true, trim: true },
    role: { type: String, enum: ['host', 'guest'], default: 'guest' },
    status: { type: String, enum: ['invited', 'confirmed', 'declined'], default: 'invited' },
    avatarColor: { type: String, default: 'violet', trim: true },
  },
  { timestamps: true }
);

participantSchema.index({ party: 1, name: 1 });
// A registered user can appear at most once per party.
participantSchema.index(
  { party: 1, user: 1 },
  { unique: true, partialFilterExpression: { user: { $type: 'objectId' } } }
);

export const Participant = mongoose.model('Participant', participantSchema);
