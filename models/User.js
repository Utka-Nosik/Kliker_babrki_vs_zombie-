const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema(
  {
    coins: { type: Number, default: 0, min: 0 },
    totalCoinsEarned: { type: Number, default: 0, min: 0 },
    zombiesKilled: { type: Number, default: 0, min: 0 },
    totalClicks: { type: Number, default: 0, min: 0 },
    wave: { type: Number, default: 1, min: 1 },
    clickDamage: { type: Number, default: 1, min: 1 },
    autoDamage: { type: Number, default: 0, min: 0 },
    upgrades: {
      type: Map,
      of: Number,
      default: {},
    },
    lastSavedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 24,
    },
    usernameLower: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    progress: {
      type: progressSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('User', userSchema);
