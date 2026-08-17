const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const User = require('../models/User');
const { authMiddleware } = require('../middleware/authMiddleware');

// @desc    Send private encouragement to post author
// @route   POST /api/encouragement/:postId
// @access  Private
router.post('/:postId', authMiddleware, async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || message.trim() === '') {
      return res.status(400).json({ success: false, message: 'Encouragement message is required' });
    }

    const post = await Post.findById(req.params.postId).populate('userId', 'anonymousName');
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    if (post.userId._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot send encouragement to your own post' });
    }

    res.json({
      success: true,
      message: 'Encouragement sent',
      data: {
        recipientName: post.userId.anonymousName,
        sentAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Send encouragement error:', error);
    res.status(500).json({ success: false, message: 'Server error sending encouragement' });
  }
});

module.exports = router;
