import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { DEFAULT_CURRENCY, isSupportedCurrency } from '../utils/money.js';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 80 },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
    },
    passwordHash: { type: String, required: true, select: false },
    avatarUrl: { type: String, default: '', trim: true },
    defaultCurrency: {
      type: String,
      default: DEFAULT_CURRENCY,
      validate: { validator: isSupportedCurrency, message: 'Unsupported currency' },
    },
    notificationPrefs: {
      emailUpdates: { type: Boolean, default: true },
      pushUpdates: { type: Boolean, default: true },
    },
    lastActiveAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
      },
    },
  }
);

userSchema.methods.setPassword = async function setPassword(plainPassword) {
  this.passwordHash = await bcrypt.hash(plainPassword, 12);
};

userSchema.methods.verifyPassword = function verifyPassword(plainPassword) {
  if (!this.passwordHash) return Promise.resolve(false);
  return bcrypt.compare(plainPassword, this.passwordHash);
};

export const User = mongoose.model('User', userSchema);
