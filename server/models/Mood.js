const mongoose = require('mongoose');

const moodSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    mood: {
      type: String,
      enum: ['happy', 'neutral', 'sad'],
      required: true,
    },
    note: {
      type: String,
      default: '',
      trim: true,
      maxlength: 500,
    },
    date: {
      type: String, // stored as 'YYYY-MM-DD'
      required: true,
    },
  },
  { timestamps: true }
);

// One mood entry per user per day
moodSchema.index({ userId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Mood', moodSchema);