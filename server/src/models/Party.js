import mongoose from 'mongoose';
import { DEFAULT_CURRENCY, isSupportedCurrency } from '../utils/money.js';

const partySchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Party title is required'], trim: true, maxlength: 120 },
    theme: { type: String, default: 'Birthday Party', trim: true, maxlength: 120 },
    description: { type: String, default: '', trim: true, maxlength: 1000 },
    date: { type: Date, required: [true, 'Party date is required'] },
    currency: {
      type: String,
      default: DEFAULT_CURRENCY,
      validate: { validator: isSupportedCurrency, message: 'Unsupported currency' },
    },
    status: {
      type: String,
      enum: ['planning', 'active', 'settled', 'archived'],
      default: 'planning',
    },
    coverColor: { type: String, default: 'violet', trim: true },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    // Registered users who have access to this party (owner is implicitly a member).
    memberIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true }],
  },
  { timestamps: true }
);

partySchema.index({ createdBy: 1, date: -1 });
partySchema.index({ memberIds: 1, date: -1 });

/** A user may access a party when they created it or are an explicit member. */
partySchema.methods.isAccessibleBy = function isAccessibleBy(userId) {
  const id = String(userId);
  return String(this.createdBy) === id || this.memberIds.some((m) => String(m) === id);
};

export const Party = mongoose.model('Party', partySchema);
