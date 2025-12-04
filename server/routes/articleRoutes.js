const express = require('express');
const router = express.Router();
const Article = require('../models/Article');

// Middleware for authentication
const {authMiddleware} = require('../middleware/authMiddleware');
const adminAuth = require('../middleware/adminAuth');

// GET /api/articles - Get all articles with pagination and filtering
router.get('/', async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      category, 
      featured, 
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build query
    const query = { isPublished: true };
    
    if (category) query.category = category;
    if (featured === 'true') query.isFeatured = true;
    
    // Text search
    if (search) {
      query.$text = { $search: search };
    }

    // Sort
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Execute query with pagination
    const articles = await Article.find(query)
      .populate('author', 'name anonymousName avatar role')
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .select('-__v');

    const total = await Article.countDocuments(query);

    res.json({
      success: true,
      count: articles.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      data: articles
    });
  } catch (error) {
    console.error('Error fetching articles:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching articles'
    });
  }
});

// GET /api/articles/featured - Get featured articles
router.get('/featured', async (req, res) => {
  try {
    const articles = await Article.findFeatured();
    
    res.json({
      success: true,
      count: articles.length,
      data: articles
    });
  } catch (error) {
    console.error('Error fetching featured articles:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching featured articles'
    });
  }
});

// GET /api/articles/category/:category - Get articles by category
router.get('/category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const { limit = 10 } = req.query;
    
    const articles = await Article.findByCategory(category, parseInt(limit));
    
    res.json({
      success: true,
      count: articles.length,
      data: articles
    });
  } catch (error) {
    console.error('Error fetching articles by category:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching articles by category'
    });
  }
});

// GET /api/articles/search/:query - Search articles
router.get('/search/:query', async (req, res) => {
  try {
    const { query } = req.params;
    const { limit = 20 } = req.query;
    
    const articles = await Article.search(query, parseInt(limit));
    
    res.json({
      success: true,
      count: articles.length,
      data: articles
    });
  } catch (error) {
    console.error('Error searching articles:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while searching articles'
    });
  }
});

// GET /api/articles/trending - Get trending articles
router.get('/trending', async (req, res) => {
  try {
    const { limit = 5 } = req.query;
    
    const articles = await Article.getTrending(parseInt(limit));
    
    res.json({
      success: true,
      count: articles.length,
      data: articles
    });
  } catch (error) {
    console.error('Error fetching trending articles:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching trending articles'
    });
  }
});

// GET /api/articles/stats - Get article statistics
router.get('/stats/summary', async (req, res) => {
  try {
    const totalArticles = await Article.countDocuments();
    const totalViews = await Article.aggregate([
      { $group: { _id: null, totalViews: { $sum: "$views" } } }
    ]);
    const totalLikes = await Article.aggregate([
      { $group: { _id: null, totalLikes: { $sum: "$likes" } } }
    ]);
    const articlesByCategory = await Article.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } }
    ]);

    res.json({
      success: true,
      data: {
        totalArticles,
        totalViews: totalViews[0]?.totalViews || 0,
        totalLikes: totalLikes[0]?.totalLikes || 0,
        articlesByCategory
      }
    });
  } catch (error) {
    console.error('Error fetching article stats:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching article statistics'
    });
  }
});

// GET /api/articles/:id - Get single article by ID
router.get('/:id', async (req, res) => {
  try {
    const article = await Article.findById(req.params.id)
      .populate('author', 'name anonymousName avatar role')
      .select('-__v');
    
    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }

    // Increment views
    await article.incrementViews();

    res.json({
      success: true,
      data: article
    });
  } catch (error) {
    console.error('Error fetching article:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid article ID'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error while fetching article'
    });
  }
});

// POST /api/articles/:id/like - Like an article
router.post('/:id/like', authMiddleware, async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);
    
    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }
    
    await article.incrementLikes();
    
    res.json({
      success: true,
      message: 'Article liked successfully',
      likes: article.likes
    });
  } catch (error) {
    console.error('Error liking article:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while liking article'
    });
  }
});

// POST /api/articles - Create new article (admin/counselor only)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const user = req.user;
    
    // Check if user is authorized to create articles
    if (user.role !== 'counselor' && user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only counselors and admins can create articles'
      });
    }

    const { 
      title, 
      content, 
      category, 
      tags, 
      excerpt, 
      featuredImage,
      isFeatured = false 
    } = req.body;

    // Validation
    if (!title || !content || !category) {
      return res.status(400).json({
        success: false,
        message: 'Title, content, and category are required'
      });
    }

    // Create article
    const article = new Article({
      title,
      content,
      author: user._id,
      category,
      tags: tags || [],
      excerpt,
      featuredImage,
      isFeatured,
      isPublished: true
    });

    const savedArticle = await article.save();
    const populatedArticle = await Article.findById(savedArticle._id)
      .populate('author', 'name anonymousName avatar role');

    res.status(201).json({
      success: true,
      message: 'Article created successfully',
      data: populatedArticle
    });
  } catch (error) {
    console.error('Error creating article:', error);
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: Object.values(error.errors).map(e => e.message)
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error while creating article'
    });
  }
});

// PUT /api/articles/:id - Update article (author or admin only)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const user = req.user;
    const article = await Article.findById(req.params.id);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }

    // Check if user is authorized to update
    if (article.author.toString() !== user._id.toString() && user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this article'
      });
    }

    const updates = req.body;
    
    // Don't allow changing author
    if (updates.author) {
      delete updates.author;
    }

    // Update article
    Object.keys(updates).forEach(key => {
      if (key in article) {
        article[key] = updates[key];
      }
    });

    article.updatedAt = new Date();
    const updatedArticle = await article.save();
    const populatedArticle = await Article.findById(updatedArticle._id)
      .populate('author', 'name anonymousName avatar role');

    res.json({
      success: true,
      message: 'Article updated successfully',
      data: populatedArticle
    });
  } catch (error) {
    console.error('Error updating article:', error);
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: Object.values(error.errors).map(e => e.message)
      });
    }
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid article ID'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error while updating article'
    });
  }
});

// DELETE /api/articles/:id - Delete article (author or admin only)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const user = req.user;
    const article = await Article.findById(req.params.id);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }

    // Check if user is authorized to delete
    if (article.author.toString() !== user._id.toString() && user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this article'
      });
    }

    await Article.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Article deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting article:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid article ID'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error while deleting article'
    });
  }
});

// GET /api/articles/user/:userId - Get articles by specific user
router.get('/user/:userId', async (req, res) => {
  try {
    const articles = await Article.find({ author: req.params.userId, isPublished: true })
      .populate('author', 'name anonymousName avatar role')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: articles.length,
      data: articles
    });
  } catch (error) {
    console.error('Error fetching user articles:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user articles'
    });
  }
});

module.exports = router;