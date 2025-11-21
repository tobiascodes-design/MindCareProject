const express = require('express');
const router = express.Router();
const Article = require('../models/Article');

// Middleware for admin protection (you'll need to implement this based on your auth system)
const adminAuth = require('../middleware/adminAuth'); // Adjust path as needed

// GET /api/articles - Get all articles (public route)
router.get('/', async (req, res) => {
  try {
    const articles = await Article.find()
      .sort({ createdAt: -1 }) // Sort by newest first
      .select('-__v'); // Exclude version key

    res.json({
      success: true,
      count: articles.length,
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

// GET /api/articles/:id - Get single article by ID
router.get('/:id', async (req, res) => {
  try {
    const article = await Article.findById(req.params.id).select('-__v');
    
    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }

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

// POST /api/articles - Create new article (admin protected)
router.post('/', adminAuth, async (req, res) => {
  try {
    const { title, content, author } = req.body;

    // Validation
    if (!title || !content || !author) {
      return res.status(400).json({
        success: false,
        message: 'Title, content, and author are required'
      });
    }

    // Create article
    const article = new Article({
      title,
      content,
      author
      // createdAt will be set automatically
    });

    const savedArticle = await article.save();

    res.status(201).json({
      success: true,
      message: 'Article created successfully',
      data: savedArticle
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

// PUT /api/articles/:id - Update article (admin protected)
router.put('/:id', adminAuth, async (req, res) => {
  try {
    const { title, content, author } = req.body;

    const article = await Article.findByIdAndUpdate(
      req.params.id,
      { title, content, author },
      { new: true, runValidators: true }
    ).select('-__v');

    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }

    res.json({
      success: true,
      message: 'Article updated successfully',
      data: article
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

// DELETE /api/articles/:id - Delete article (admin protected)
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const article = await Article.findByIdAndDelete(req.params.id);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }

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

module.exports = router;