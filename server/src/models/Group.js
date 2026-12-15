import mongoose from 'mongoose';

/**
 * Week 3 "Group" model — a group belongs to exactly one user (its owner) and
 * holds a plain list of member names. Expenses live in their own collection
 * (see GroupExpense) and are always scoped to their group.
 */
const groupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Group name is required'],
      trim: true,
      maxlength: [120, 'Group name is too long'],
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    members: {
      type: [{ type: String, trim: true, maxlength: 80 }],
      validate: {
        validator: (members) =>
          Array.isArray(members) && members.length >= 2 && members.length <= 6,
        message: 'A group needs between 2 and 6 members',
      },
    },
  },
  { timestamps: true }
);

groupSchema.index({ owner: 1, createdAt: -1 });

export const Group = mongoose.model('Group', groupSchema);
