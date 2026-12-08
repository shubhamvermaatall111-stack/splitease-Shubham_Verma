import mongoose from 'mongoose';

/**
 * Week 2 "Person" model — a flat list of people backing the simple
 * /api/people and /api/expenses routes.
 *
 * Kept separate from the party-scoped `Participant` model so the advanced
 * party feature is completely unaffected.
 */
const personSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [80, 'Name is too long'],
    },
  },
  { timestamps: true }
);

// A person's name is unique (duplicates are rejected by the API).
personSchema.index({ name: 1 }, { unique: true });

export const Person = mongoose.model('Person', personSchema);
