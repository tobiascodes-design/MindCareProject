const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  content: {
    type: String,
    required: [true, 'Content is required'],
    maxlength: [1000, 'Content cannot exceed 1000 characters'],
    trim: true
  },
  author: {
    type: String,
    maxlength: [100, 'Author name cannot exceed 100 characters'],
    trim: true,
    default: 'Anonymous'
  },
  likes: {
    type: Number,
    default: 0,
    min: [0, 'Likes cannot be negative']
  },
  likedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  supportReactions: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    type: { type: String, enum: ['hug', 'strength', 'heart', 'prayer', 'star', 'rainbow'] }
  }],
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  }
}, { timestamps: true });

// Indexes
postSchema.index({ createdAt: -1 });
postSchema.index({ userId: 1, createdAt: -1 });

// Like a post
postSchema.methods.like = function(userId) {
  if (!this.likedBy.includes(userId)) {
    this.likedBy.push(userId);
    this.likes = this.likedBy.length;
  }
};

// Unlike a post
postSchema.methods.unlike = function(userId) {
  const index = this.likedBy.indexOf(userId);
  if (index > -1) {
    this.likedBy.splice(index, 1);
    this.likes = this.likedBy.length;
  }
};

module.exports = mongoose.model('Post', postSchema);
