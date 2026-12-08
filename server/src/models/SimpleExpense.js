import mongoose from 'mongoose';

/**
 * Week 2 "Expense" model — a flat expense (description, amount, paidBy, date)
 * backing the simple /api/expenses routes.
 *
 * Registered as `SimpleExpense` and stored in the `simple_expenses` collection
 * so it can coexist with the party-scoped `Expense` model without a Mongoose
 * model-name/collection collision.
 */
const simpleExpenseSchema = new mongoose.Schema(
  {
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
    // Stored as the person's name (the canonical `Person.name`).
    paidBy: {
      type: String,
      required: [true, 'paidBy is required'],
      trim: true,
    },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

simpleExpenseSchema.index({ date: -1 });

export const SimpleExpense = mongoose.model('SimpleExpense', simpleExpenseSchema, 'simple_expenses');
