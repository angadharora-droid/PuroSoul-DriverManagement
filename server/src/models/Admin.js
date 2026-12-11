import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { LOGIN_ID_MESSAGE, LOGIN_ID_PATTERN, dropEmptyLoginId } from '../utils/loginId.js';

const adminSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email address'],
    },
    // Optional contact number. Cash handovers go to Receivers, not admins.
    mobile: {
      type: String,
      trim: true,
      default: '',
      validate: {
        validator: (v) => !v || /^\d{10}$/.test(v),
        message: 'Admin mobile must be a 10-digit number',
      },
    },
    // Optional sign-in name set by an admin (utils/loginId.js); unset when blank.
    loginId: { type: String, trim: true, lowercase: true, set: dropEmptyLoginId, match: [LOGIN_ID_PATTERN, LOGIN_ID_MESSAGE] },
    passwordHash: { type: String, required: true },
    // Wrong-try lock on sign-in (utils/lockout.js).
    failedAttempts: { type: Number, default: 0 },
    lockedUntil: { type: Date, default: null },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.passwordHash;
        delete ret.failedAttempts;
        delete ret.lockedUntil;
        return ret;
      },
    },
  }
);

// Unique among admins that have a login ID ($gt: '' works on MongoDB and DocumentDB).
adminSchema.index({ loginId: 1 }, { unique: true, partialFilterExpression: { loginId: { $gt: '' } } });

adminSchema.methods.setPassword = async function (plain) {
  this.passwordHash = await bcrypt.hash(plain, 10);
  // A new PIN/password (e.g. an admin reset) also lifts any wrong-try lock.
  this.failedAttempts = 0;
  this.lockedUntil = null;
};

adminSchema.methods.verifyPassword = function (plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

export default mongoose.model('Admin', adminSchema);
