const express = require('express');
const router = express.Router();
const Mood = require('../models/Mood');
const { authMiddleware } = require('../middleware/authMiddleware');

// GET /api/moods — get all mood entries for the logged-in user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const moods = await Mood.find({ userId: req.user._id })
      .sort({ date: -1 })
      .select('mood note date createdAt');

    res.json({ success: true, data: moods });
  } catch (error) {
    console.error('Error fetching moods:', error);
    res.status(500).json({ success: false, message: 'Server error fetching moods' });
  }
});

// POST /api/moods — create or update mood for a given date
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { mood, note, date } = req.body;

    if (!mood || !date) {
      return res.status(400).json({ success: false, message: 'mood and date are required' });
    }

    const entry = await Mood.findOneAndUpdate(
      { userId: req.user._id, date },
      { mood, note: note || '' },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.json({ success: true, data: entry });
  } catch (error) {
    console.error('Error saving mood:', error);
    res.status(500).json({ success: false, message: 'Server error saving mood' });
  }
});

module.exports = router;