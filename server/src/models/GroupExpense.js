import mongoose from 'mongoose';

/**
 * Week 3 "GroupExpense" — an expense that belongs to a single group.
 * `paidBy` is a plain member name and must match one of the group's members
 * (enforced by the controller).
 */
const groupExpenseSchema = new mongoose.Schema(
  {
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Group',
      required: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [200, 'Description is too long'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      validate: {
        validator: (value) => Number.isFinite(value) && value > 0,
        message: 'Amount must be greater than 0',
      },
    },
    paidBy: {
      type: String,
      required: [true, 'paidBy is required'],
      trim: true,
    },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

groupExpenseSchema.index({ group: 1, date: -1 });

export const GroupExpense = mongoose.model('GroupExpense', groupExpenseSchema, 'group_expenses');
