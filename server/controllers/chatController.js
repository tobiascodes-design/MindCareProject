const Chat = require('../models/Chat');
const Message = require('../models/Message');

// @desc    Get or create chat
// @route   POST /api/chats
// @access  Private
const accessChat = async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required'
      });
    }

    let chat = await Chat.findOne({
      isGroupChat: false,
      users: {
        $all: [req.user.id, userId]
      }
    }).populate('users', '-password').populate('latestMessage');

    if (chat) {
      await Message.populate(chat, {
        path: 'latestMessage.sender',
        select: 'username email'
      });
      
      return res.json({
        success: true,
        data: chat
      });
    }

    const chatData = {
      chatName: 'sender',
      isGroupChat: false,
      users: [req.user.id, userId],
    };

    const createdChat = await Chat.create(chatData);
    const fullChat = await Chat.findOne({ _id: createdChat._id })
      .populate('users', '-password');

    res.status(201).json({
      success: true,
      data: fullChat
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get user chats
// @route   GET /api/chats
// @access  Private
const getChats = async (req, res) => {
  try {
    const chats = await Chat.find({ 
      users: { $elemMatch: { $eq: req.user.id } }
    })
    .populate('users', '-password')
    .populate('groupAdmin', '-password')
    .populate('latestMessage')
    .sort({ updatedAt: -1 });

    await Message.populate(chats, {
      path: 'latestMessage.sender',
      select: 'username email'
    });

    res.json({
      success: true,
      data: chats
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Send message
// @route   POST /api/chats/message
// @access  Private
const sendMessage = async (req, res) => {
  try {
    const { content, chatId } = req.body;

    if (!content || !chatId) {
      return res.status(400).json({
        success: false,
        message: 'Content and chat ID are required'
      });
    }

    const messageData = {
      sender: req.user.id,
      content,
      chat: chatId,
    };

    let message = await Message.create(messageData);
    message = await message.populate('sender', 'username');
    message = await message.populate('chat');
    message = await Message.populate(message, {
      path: 'chat.users',
      select: 'username email'
    });

    await Chat.findByIdAndUpdate(chatId, {
      latestMessage: message
    });

    res.status(201).json({
      success: true,
      data: message
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get messages for a chat
// @route   GET /api/chats/:chatId/messages
// @access  Private
const getMessages = async (req, res) => {
  try {
    const messages = await Message.find({ chat: req.params.chatId })
      .populate('sender', 'username email')
      .populate('chat')
      .sort({ createdAt: 1 });

    res.json({
      success: true,
      data: messages
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  accessChat,
  getChats,
  sendMessage,
  getMessages
};