import mongoose from 'mongoose';
import { DEFAULT_CURRENCY, isSupportedCurrency, isValidMinor } from '../utils/money.js';

const settlementSchema = new mongoose.Schema(
  {
    party: { type: mongoose.Schema.Types.ObjectId, ref: 'Party', required: true, index: true },
    fromParticipant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Participant',
      required: true,
      index: true,
    },
    toParticipant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Participant',
      required: true,
      index: true,
    },
    amountMinor: {
      type: Number,
      required: true,
      validate: [
        { validator: isValidMinor, message: 'Amount must be a positive integer in minor units' },
        { validator: (v) => v > 0, message: 'Settlement amount must be greater than zero' },
      ],
    },
    currency: {
      type: String,
      default: DEFAULT_CURRENCY,
      validate: { validator: isSupportedCurrency, message: 'Unsupported currency' },
    },
    method: {
      type: String,
      enum: ['cash', 'upi', 'bank_transfer', 'card', 'other'],
      default: 'upi',
    },
    status: { type: String, enum: ['pending', 'completed'], default: 'completed' },
    note: { type: String, default: '', trim: true, maxlength: 300 },
    completedAt: { type: Date, default: Date.now },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

settlementSchema.index({ party: 1, createdAt: -1 });

settlementSchema.pre('validate', function guardSelfSettlement(next) {
  if (
    this.fromParticipant &&
    this.toParticipant &&
    String(this.fromParticipant) === String(this.toParticipant)
  ) {
    this.invalidate('toParticipant', 'A participant cannot settle with themselves');
  }
  next();
});

export const Settlement = mongoose.model('Settlement', settlementSchema);
