const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const { authMiddleware } = require('../middleware/authMiddleware'); 


// @desc    Create a new post
// @route   POST /api/posts
// @access  Private
router.post('/', authMiddleware, async (req, res) => { 
  try {
    const { content, author = 'Anonymous' } = req.body;

    // Validate input
    if (!content || content.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Post content is required'
      });
    }

    // Create post 
    const post = new Post({
      content: content.trim(),
      author: author.trim() || 'Anonymous',
      userId: req.user._id 
    });

    await post.save();

    // Populate user info - UPDATED: Using your User model fields
    await post.populate('userId', 'name email anonymousName role'); 

    res.status(201).json({
      success: true,
      message: 'Post created successfully',
      data: post
    });

  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating post',
      error: error.message
    });
  }
});

// @desc    Get all posts
// @route   GET /api/posts
// @access  Private
router.get('/', authMiddleware, async (req, res) => { // UPDATED: Using authMiddleware
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Get posts with pagination, sorted by newest first
    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('userId', 'name email anonymousName role'); // UPDATED: Using your User model fields

    // Get total count for pagination
    const totalPosts = await Post.countDocuments();
    const totalPages = Math.ceil(totalPosts / limit);

    res.json({
      success: true,
      data: posts,
      pagination: {
        currentPage: page,
        totalPages,
        totalPosts,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching posts',
      error: error.message
    });
  }
});

// @desc    Like/Unlike a post
// @route   PUT /api/posts/:id/like
// @access  Private
router.put('/:id/like', authMiddleware, async (req, res) => { // UPDATED: Using authMiddleware
  try {
    const postId = req.params.id;
    const userId = req.user._id; // UPDATED: Using req.user from authMiddleware

    // Find the post
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    const hasLiked = post.likedBy.includes(userId);
    let message = '';

    if (hasLiked) {
      // Unlike the post
      post.likes -= 1;
      post.likedBy.pull(userId);
      message = 'Post unliked successfully';
    } else {
      // Like the post
      post.likes += 1;
      post.likedBy.push(userId);
      message = 'Post liked successfully';
    }

    await post.save();
    await post.populate('userId', 'name email anonymousName role'); // UPDATED: Using your User model fields

    res.json({
      success: true,
      message,
      data: post,
      hasLiked: !hasLiked // Return new like status
    });

  } catch (error) {
    console.error('Like post error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(400).json({
        success: false,
        message: 'Invalid post ID'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error processing like',
      error: error.message
    });
  }
});

// @desc    Toggle support reaction on a post
// @route   PUT /api/posts/:id/reaction
// @access  Private
router.put('/:id/reaction', authMiddleware, async (req, res) => {
  try {
    const { type } = req.body;
    const validReactions = ['hug', 'strength', 'heart', 'prayer', 'star', 'rainbow'];

    if (!validReactions.includes(type)) {
      return res.status(400).json({ success: false, message: 'Invalid reaction type' });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const existingIndex = post.supportReactions.findIndex(
      r => r.user.toString() === req.user._id.toString() && r.type === type
    );

    if (existingIndex > -1) {
      post.supportReactions.splice(existingIndex, 1);
    } else {
      post.supportReactions.push({ user: req.user._id, type });
    }

    await post.save();
    await post.populate('userId', 'name email anonymousName role');

    const reactionsSummary = {};
    post.supportReactions.forEach(r => {
      if (!reactionsSummary[r.type]) {
        reactionsSummary[r.type] = { count: 0, users: [] };
      }
      reactionsSummary[r.type].count++;
      reactionsSummary[r.type].users.push(r.user);
    });

    res.json({
      success: true,
      data: post,
      reactions: reactionsSummary,
      userReactions: post.supportReactions
        .filter(r => r.user.toString() === req.user._id.toString())
        .map(r => r.type)
    });
  } catch (error) {
    console.error('Reaction error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(400).json({ success: false, message: 'Invalid post ID' });
    }
    res.status(500).json({ success: false, message: 'Server error processing reaction' });
  }
});

// @desc    Get a single post
// @route   GET /api/posts/:id
// @access  Private
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('userId', 'name email anonymousName role'); // UPDATED: Using your User model fields

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    res.json({
      success: true,
      data: post
    });

  } catch (error) {
    console.error('Get post error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(400).json({
        success: false,
        message: 'Invalid post ID'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error fetching post',
      error: error.message
    });
  }
});

// @desc    Update a post
// @route   PUT /api/posts/:id
// @access  Private
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { content } = req.body;
    const postId = req.params.id;
    const userId = req.user._id;

    // Validate input
    if (!content || content.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Post content is required'
      });
    }

    // Find post and check ownership
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    // Check if user owns the post
    if (post.userId.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this post'
      });
    }

    // Update post
    post.content = content.trim();
    await post.save();
    await post.populate('userId', 'name email anonymousName role');

    res.json({
      success: true,
      message: 'Post updated successfully',
      data: post
    });

  } catch (error) {
    console.error('Update post error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(400).json({
        success: false,
        message: 'Invalid post ID'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error updating post',
      error: error.message
    });
  }
});

// @desc    Delete a post
// @route   DELETE /api/posts/:id
// @access  Private
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const postId = req.params.id;
    const userId = req.user._id;

    // Find post and check ownership
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    // Check if user owns the post
    if (post.userId.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this post'
      });
    }

    await Post.findByIdAndDelete(postId);

    res.json({
      success: true,
      message: 'Post deleted successfully'
    });

  } catch (error) {
    console.error('Delete post error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(400).json({
        success: false,
        message: 'Invalid post ID'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error deleting post',
      error: error.message
    });
  }
});

module.exports = router;