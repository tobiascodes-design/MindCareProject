const mongoose = require('mongoose');

const chatSchema = mongoose.Schema({
  chatName: {
    type: String,
    trim: true
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters'],
    default: ''
  },
  isGroupChat: {
    type: Boolean,
    default: false
  },
  users: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }],
  latestMessage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message'
  },
  groupAdmin: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  category: {
    type: String,
    enum: ['anxiety', 'depression', 'stress', 'mindfulness', 'relationships', 'self-care', 'trauma', 'addiction', 'parenting', 'work-life', 'general'],
    default: 'general'
  },
  tags: [{
    type: String,
    trim: true
  }],
  rules: {
    type: String,
    default: 'Be respectful and supportive of all members.'
  },
  privacy: {
    type: String,
    enum: ['public', 'private'],
    default: 'public'
  },
  maxMembers: {
    type: Number,
    default: 100,
    min: 2
  },
  isPermanent: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

chatSchema.index({ users: 1 });
chatSchema.index({ latestMessage: -1 });
chatSchema.index({ isGroupChat: 1, isPermanent: 1 });

module.exports = mongoose.model('Chat', chatSchema);