import mongoose from 'mongoose';
import { DEFAULT_CURRENCY, isSupportedCurrency, isValidMinor } from '../utils/money.js';

export const EXPENSE_CATEGORIES = [
  'cake',
  'food',
  'drinks',
  'decorations',
  'gifts',
  'venue',
  'entertainment',
  'transport',
  'other',
];

const splitSchema = new mongoose.Schema(
  {
    participant: { type: mongoose.Schema.Types.ObjectId, ref: 'Participant', required: true },
    shareMinor: {
      type: Number,
      required: true,
      min: 0,
      validate: { validator: isValidMinor, message: 'Share must be a non-negative integer (minor units)' },
    },
  },
  { _id: false }
);

const expenseSchema = new mongoose.Schema(
  {
    party: { type: mongoose.Schema.Types.ObjectId, ref: 'Party', required: true, index: true },
    title: { type: String, required: [true, 'Expense title is required'], trim: true, maxlength: 120 },
    category: {
      type: String,
      enum: { values: EXPENSE_CATEGORIES, message: 'Unknown expense category' },
      default: 'other',
      index: true,
    },
    amountMinor: {
      type: Number,
      required: [true, 'Expense amount is required'],
      validate: [
        { validator: isValidMinor, message: 'Amount must be a positive integer in minor units' },
        { validator: (v) => v > 0, message: 'Amount must be greater than zero' },
      ],
    },
    currency: {
      type: String,
      default: DEFAULT_CURRENCY,
      validate: { validator: isSupportedCurrency, message: 'Unsupported currency' },
    },
    paidBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Participant', required: true, index: true },
    splitType: { type: String, enum: ['equal', 'custom'], default: 'equal' },
    splits: {
      type: [splitSchema],
      validate: {
        validator: (splits) => Array.isArray(splits) && splits.length > 0,
        message: 'An expense must be split between at least one participant',
      },
    },
    date: { type: Date, default: Date.now, index: true },
    notes: { type: String, default: '', trim: true, maxlength: 500 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

expenseSchema.index({ party: 1, date: -1 });
expenseSchema.index({ party: 1, category: 1 });

/** Shares must add up to the exact expense amount (no money lost or created). */
expenseSchema.pre('validate', function validateSplits(next) {
  if (Array.isArray(this.splits) && this.splits.length > 0 && typeof this.amountMinor === 'number') {
    const total = this.splits.reduce((sum, split) => sum + (split.shareMinor || 0), 0);
    if (total !== this.amountMinor) {
      this.invalidate(
        'splits',
        `Split shares (${total}) must add up to the expense amount (${this.amountMinor})`
      );
    }
  }
  next();
});

export const Expense = mongoose.model('Expense', expenseSchema);
