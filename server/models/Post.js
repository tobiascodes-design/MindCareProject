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
        required: [true, 'Author\'s name is required'],
        maxlength: [100, 'Author\'s name cannot exceed 100 characters'],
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
    createdAt: {
        type: Date,
        default: Date.now
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User ID is required']
    }
}, {timestamps: true});

// Index to optimize queries by userId and createdAt
postSchema.index({createdAt: -1});
postSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Post', postSchema);