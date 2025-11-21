const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Message = require('../models/Message');
const Chat = require('../models/Chat');
const { authMiddleware } = require('../middleware/authMiddleware'); // Using your authMiddleware

// @desc    Get or create chat
// @route   POST /api/chat
// @access  Private
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required'
      });
    }

    // Check if chat already exists between users
    let chat = await Chat.findOne({
      isGroupChat: false,
      users: {
        $all: [req.user._id, userId]
      }
    })
    .populate('users', 'name email anonymousName role')
    .populate('latestMessage');

    if (chat) {
      await Message.populate(chat, {
        path: 'latestMessage.sender',
        select: 'name email anonymousName'
      });
      
      return res.json({
        success: true,
        data: chat
      });
    }

    // Create new chat
    const chatData = {
      chatName: 'Direct Chat',
      isGroupChat: false,
      users: [req.user._id, userId],
    };

    const createdChat = await Chat.create(chatData);
    const fullChat = await Chat.findById(createdChat._id)
      .populate('users', 'name email anonymousName role');

    res.status(201).json({
      success: true,
      data: fullChat
    });

  } catch (error) {
    console.error('Access chat error:', error);
    res.status(500).json({
      success: false,
      message: 'Error accessing chat',
      error: error.message
    });
  }
});

// @desc    Join a chat (for community/group chats)
// @route   POST /api/chat/:chatId/join
// @access  Private
router.post('/:chatId/join', authMiddleware, async (req, res) => {
  try {
    const { chatId } = req.params;
    const userId = req.user._id;

    // Find the chat
    const chat = await Chat.findById(chatId);
    
    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Chat not found'
      });
    }

    // Check if user is already in the chat
    if (chat.users.includes(userId)) {
      return res.status(200).json({
        success: true,
        message: 'User already in this chat',
        data: await Chat.findById(chatId)
          .populate('users', 'name email anonymousName role')
          .populate('groupAdmin', 'name email anonymousName')
      });
    }

    // Add user to chat
    chat.users.push(userId);
    await chat.save();

    const populatedChat = await Chat.findById(chatId)
      .populate('users', 'name email anonymousName role')
      .populate('groupAdmin', 'name email anonymousName');

    res.json({
      success: true,
      message: 'Successfully joined the chat',
      data: populatedChat
    });

  } catch (error) {
    console.error('Join chat error:', error);
    res.status(500).json({
      success: false,
      message: 'Error joining chat',
      error: error.message
    });
  }
});

// @desc    Get user's chats
// @route   GET /api/chat
// @access  Private
router.get('/', authMiddleware, async (req, res) => {
  try {
    const chats = await Chat.find({ 
      users: { $elemMatch: { $eq: req.user._id } }
    })
    .populate('users', 'name email anonymousName role')
    .populate('groupAdmin', 'name email anonymousName')
    .populate('latestMessage')
    .sort({ updatedAt: -1 });

    await Message.populate(chats, {
      path: 'latestMessage.sender',
      select: 'name email anonymousName'
    });

    res.json({
      success: true,
      data: chats
    });

  } catch (error) {
    console.error('Get chats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching chats',
      error: error.message
    });
  }
});

// @desc    Get messages for a chat
// @route   GET /api/chat/:chatId/messages
// @access  Private
router.get('/:chatId/messages', authMiddleware, async (req, res) => {
  try {
    const { chatId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    // Check if user is part of the chat
    const chat = await Chat.findOne({
      _id: chatId,
      users: { $elemMatch: { $eq: req.user._id } }
    });

    if (!chat) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this chat'
      });
    }

    const messages = await Message.find({ chat: chatId })
      .populate('sender', 'name email anonymousName role')
      .sort({ createdAt: 1 }) // chronological order
      .limit(limit)
      .skip(skip);

    const totalMessages = await Message.countDocuments({ chat: chatId });
    const totalPages = Math.ceil(totalMessages / limit);

    res.json({
      success: true,
      data: messages,
      pagination: {
        currentPage: page,
        totalPages,
        totalMessages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching messages',
      error: error.message
    });
  }
});

// @desc    Send a message
// @route   POST /api/chat/message
// @access  Private
router.post('/message', authMiddleware, async (req, res) => {
  try {
    const { content, chatId } = req.body;

    if (!content || !chatId) {
      return res.status(400).json({
        success: false,
        message: 'Content and chat ID are required'
      });
    }

    // Check if user is part of the chat
    const chat = await Chat.findOne({
      _id: chatId,
      users: { $elemMatch: { $eq: req.user._id } }
    });

    if (!chat) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to send messages in this chat'
      });
    }

    // Create message
    const messageData = {
      sender: req.user._id,
      content,
      chat: chatId,
    };

    let message = await Message.create(messageData);
    message = await message.populate('sender', 'name email anonymousName role');
    message = await message.populate('chat');
    message = await Message.populate(message, {
      path: 'chat.users',
      select: 'name email anonymousName role'
    });

    // Update chat's latest message
    await Chat.findByIdAndUpdate(chatId, {
      latestMessage: message
    });

    res.status(201).json({
      success: true,
      data: message
    });

  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      message: 'Error sending message',
      error: error.message
    });
  }
});

// @desc    Mark messages as read
// @route   PUT /api/chat/mark-read
// @access  Private
router.put('/mark-read', authMiddleware, async (req, res) => {
  try {
    const { chatId } = req.body;
    const userId = req.user._id;

    // Check if user is part of the chat
    const chat = await Chat.findOne({
      _id: chatId,
      users: { $elemMatch: { $eq: userId } }
    });

    if (!chat) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this chat'
      });
    }

    await Message.updateMany(
      {
        chat: chatId,
        sender: { $ne: userId },
        readBy: { $ne: userId }
      },
      { 
        $addToSet: { readBy: userId },
        readAt: new Date()
      }
    );

    res.json({
      success: true,
      message: 'Messages marked as read'
    });

  } catch (error) {
    console.error('Mark read error:', error);
    res.status(500).json({
      success: false,
      message: 'Error marking messages as read',
      error: error.message
    });
  }
});

// @desc    Create group chat
// @route   POST /api/chat/group
// @access  Private
router.post('/group', authMiddleware, async (req, res) => {
  try {
    const { chatName, users } = req.body;

    if (!chatName || !users || !Array.isArray(users) || users.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Chat name and users array are required'
      });
    }

    const allUsers = [...users, req.user._id];

    const groupChat = await Chat.create({
      chatName,
      users: allUsers,
      isGroupChat: true,
      groupAdmin: req.user._id
    });

    const fullGroupChat = await Chat.findById(groupChat._id)
      .populate('users', 'name email anonymousName role')
      .populate('groupAdmin', 'name email anonymousName');

    res.status(201).json({
      success: true,
      data: fullGroupChat
    });

  } catch (error) {
    console.error('Create group chat error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating group chat',
      error: error.message
    });
  }
});

module.exports = router;
