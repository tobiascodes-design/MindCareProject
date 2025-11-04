const express = require('express');
const router = express.Router();
const Article = require('../models/Article');

// Middleware for admin protection (you'll need to implement this based on your auth system)
const adminAuth = require('../middleware/adminAuth'); // Adjust path as needed

// GET /api/articles - Get all articles (public route)
router.get('/articles', async (req, res) => {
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

// POST /api/articles - Create new article (admin protected)
router.post('/articles', adminAuth, async (req, res) => {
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

module.exports = router;