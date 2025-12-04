const mongoose = require('mongoose');

const articleSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters'],
    minlength: [5, 'Title must be at least 5 characters']
  },
  content: {
    type: String,
    required: [true, 'Content is required'],
    minlength: [100, 'Content must be at least 100 characters']
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false,
    index: true
  },
  category: {
    type: String,
    required: true,
    enum: [
      'mental-health', 
      'self-care', 
      'anxiety', 
      'depression',
      'mindfulness', 
      'relationships',
      'productivity', 
      'sleep',
      'stress-management',
      'general-wellness'
    ],
    default: 'mental-health'
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  excerpt: {
    type: String,
    maxlength: [300, 'Excerpt cannot exceed 300 characters'],
    trim: true
  },
  featuredImage: {
    type: String,
    default: ''
  },
  views: {
    type: Number,
    default: 0,
    min: 0
  },
  likes: {
    type: Number,
    default: 0,
    min: 0
  },
  isPublished: {
    type: Boolean,
    default: true,
    index: true
  },
  isFeatured: {
    type: Boolean,
    default: false,
    index: true
  },
  readingTime: {
    type: Number,
    default: 5,
    min: 1
  },
  publishedAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Middleware
articleSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Auto-generate excerpt if not provided
  if (!this.excerpt && this.content) {
    this.excerpt = this.content.substring(0, 150).trim();
    if (this.content.length > 150) {
      this.excerpt += '...';
    }
  }
  
  // Calculate reading time (200 words per minute)
  if (this.content) {
    const wordCount = this.content.split(/\s+/).length;
    this.readingTime = Math.max(1, Math.ceil(wordCount / 200));
  }
  
  next();
});

// Virtual properties
articleSchema.virtual('formattedDate').get(function() {
  return this.publishedAt.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
});

articleSchema.virtual('slug').get(function() {
  return this.title
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
});

// Instance methods
articleSchema.methods.getExcerpt = function(length = 150) {
  if (this.excerpt && this.excerpt.length <= length) {
    return this.excerpt;
  }
  const excerpt = this.content.substring(0, length).trim();
  return this.content.length > length ? excerpt + '...' : excerpt;
};

articleSchema.methods.incrementViews = async function() {
  this.views += 1;
  return this.save();
};

articleSchema.methods.incrementLikes = async function() {
  this.likes += 1;
  return this.save();
};

// Static methods
articleSchema.statics.findByCategory = function(category, limit = 10) {
  return this.find({ 
    category, 
    isPublished: true 
  })
  .sort({ publishedAt: -1 })
  .limit(limit)
  .populate('author', 'name anonymousName avatar');
};

articleSchema.statics.findFeatured = function(limit = 5) {
  return this.find({ 
    isFeatured: true, 
    isPublished: true 
  })
  .sort({ publishedAt: -1 })
  .limit(limit)
  .populate('author', 'name anonymousName avatar');
};

// Indexes
articleSchema.index({ title: 'text', content: 'text', tags: 'text' });
articleSchema.index({ isPublished: 1, publishedAt: -1 });
articleSchema.index({ category: 1, publishedAt: -1 });
articleSchema.index({ author: 1, publishedAt: -1 });
articleSchema.index({ isFeatured: 1, publishedAt: -1 });
articleSchema.index({ tags: 1 });
articleSchema.index({ views: -1 });
articleSchema.index({ likes: -1 });

// Validation
articleSchema.path('tags').validate(function(tags) {
  return tags && tags.length > 0;
}, 'At least one tag is required');

module.exports = mongoose.model('Article', articleSchema);