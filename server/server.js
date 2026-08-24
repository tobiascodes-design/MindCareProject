const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const socketIo = require('socket.io');
const jwt = require('jsonwebtoken');

// Load config
const { PORT, MONGODB_URI, JWT_SECRET, CLIENT_URL } = require('./config/dotenv.config');
const connectDB = require('./config/db');

// Import models
const Message = require('./models/Message');
const Chat = require('./models/Chat');

// Import routes
const authRoutes = require('./routes/auth');
const postRoutes = require('./routes/postRoutes');
const chatRoutes = require('./routes/chatRoutes');
const articleRoutes = require('./routes/articleRoutes');
const aiChatRoutes = require('./routes/aiChat');
const commentRoutes = require('./routes/commentRoutes');
const encouragementRoutes = require('./routes/encouragementRoutes');
const moodRoutes = require('./routes/moodRoutes');

const app = express();
const server = http.createServer(app);

// ----------- DEPLOYMENT-SAFE MIDDLEWARE -------------
const corsOptions = {
  origin: CLIENT_URL || 'http://localhost:3000',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  credentials: true,
};
app.use(cors(corsOptions));
app.use(express.json());
// ----------------------------------------------------

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/articles', articleRoutes);
app.use('/api/ai', aiChatRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/encouragement', encouragementRoutes);
app.use('/api/moods', moodRoutes);

// Basic health check route
app.get('/api/health', (_req, res) => {
  res.json({
    message: 'Server is running!',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    routes: {
      auth: '/api/auth',
      posts: '/api/posts',
      chat: '/api/chat',
      ai: '/api/ai',
      articles: '/api/articles',
      comments: '/api/comments',
      encouragement: '/api/encouragement',
      health: '/api/health',
    },
  });
});

// Socket.IO setup
const io = socketIo(server, {
  cors: {
    origin: CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
  },
});

// Store online users
const onlineUsers = new Map();

// Socket authentication middleware
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (token) {
    jwt.verify(token, JWT_SECRET, (err, decoded) => {
      if (err) return next(new Error('Authentication error'));
      socket.userId = decoded.userId;
      next();
    });
  } else {
    next(new Error('Authentication error'));
  }
});

io.on('connection', (socket) => {
  console.log(`User ${socket.userId} connected`);

  onlineUsers.set(socket.userId, socket.id);
  io.emit('onlineUsers', Array.from(onlineUsers.keys()));

  socket.join(socket.userId);

  socket.on('joinChat', (chatId) => {
    socket.join(chatId);
    console.log(`User ${socket.userId} joined chat: ${chatId}`);
  });

  socket.on('sendMessage', async (data) => {
    try {
      const { chatId, content, replyTo } = data;

      const messageData = {
        sender: socket.userId,
        content: content,
        chat: chatId,
      };

      if (replyTo) {
        messageData.replyTo = replyTo;
      }

      const message = new Message(messageData);

      await message.save();

      await message.populate('sender', 'name email anonymousName');
      if (replyTo) {
        await message.populate({
          path: 'replyTo',
          populate: { path: 'sender', select: 'anonymousName' }
        });
      }
      await message.populate('chat');

      await Chat.findByIdAndUpdate(chatId, {
        latestMessage: message._id,
      });

      io.to(chatId).emit('newMessage', message);

      socket.emit('messageSent', message);
    } catch (error) {
      socket.emit('messageError', { error: 'Failed to send message' });
      console.error('Message send error:', error);
    }
  });

  socket.on('typingStart', (data) => {
    const { chatId } = data;
    socket.to(chatId).emit('userTyping', {
      userId: socket.userId,
      typing: true,
    });
  });

  socket.on('typingStop', (data) => {
    const { chatId } = data;
    socket.to(chatId).emit('userTyping', {
      userId: socket.userId,
      typing: false,
    });
  });

  socket.on('markMessagesRead', async (data) => {
    try {
      const { chatId } = data;

      await Message.updateMany(
        {
          chat: chatId,
          sender: { $ne: socket.userId },
          readBy: { $ne: socket.userId },
        },
        {
          $addToSet: { readBy: socket.userId },
          readAt: new Date(),
        }
      );

      socket.to(chatId).emit('messagesRead', {
        readerId: socket.userId,
        chatId: chatId,
      });
    } catch (error) {
      console.error('Mark messages read error:', error);
    }
  });

  socket.on('createChat', async (data) => {
    try {
      const { userIds, chatName, isGroupChat = false } = data;

      const chatData = {
        chatName: chatName || 'Direct Chat',
        isGroupChat,
        users: [...userIds, socket.userId],
      };

      if (isGroupChat) {
        chatData.groupAdmin = socket.userId;
        if (!chatName) {
          return socket.emit('chatError', { error: 'Group chat name is required' });
        }
      }

      const chat = await Chat.create(chatData);
      const populatedChat = await Chat.findById(chat._id)
        .populate('users', 'name email anonymousName')
        .populate('groupAdmin', 'name email anonymousName');

      populatedChat.users.forEach((user) => {
        const userSocketId = onlineUsers.get(user._id.toString());
        if (userSocketId) {
          io.to(userSocketId).emit('newChat', populatedChat);
        }
      });

      socket.emit('chatCreated', populatedChat);
    } catch (error) {
      socket.emit('chatError', { error: 'Failed to create chat' });
      console.error('Create chat error:', error);
    }
  });

  socket.on('disconnect', () => {
    console.log(`User ${socket.userId} disconnected`);
    onlineUsers.delete(socket.userId);
    io.emit('onlineUsers', Array.from(onlineUsers.keys()));
  });
});

// MongoDB connection & server start
const startServer = async () => {
  try {
    console.log(' Starting server...');
    console.log(' Current directory:', __dirname);
    console.log(' MONGODB_URI loaded:', MONGODB_URI ? 'Yes' : 'No');
    console.log(' PORT:', PORT);
    console.log(' Environment:', process.env.NODE_ENV || 'development');

    await connectDB();

    server.listen(PORT, '0.0.0.0', () => {
      if (process.env.NODE_ENV === 'production') {
        console.log(` Server is running on port ${PORT}`);
      } else {
        console.log(` Server is running on http://localhost:${PORT}`);
        console.log(` Health check: http://localhost:${PORT}/api/health`);
        console.log(` Auth routes: http://localhost:${PORT}/api/auth`);
        console.log(` Post routes: http://localhost:${PORT}/api/posts`);
        console.log(` Chat routes: http://localhost:${PORT}/api/chat`);
        console.log(` Article routes: http://localhost:${PORT}/api/articles`);
        console.log(` Socket.IO: ws://localhost:${PORT}`);
      }
    });
  } catch (error) {
    console.error(' Failed to start server:', error);
    process.exit(1);
  }
};

// Global error handlers
process.on('unhandledRejection', (err, promise) => {
  console.log(' Unhandled Promise Rejection:', err.message);
  console.log(err.stack);
});

process.on('uncaughtException', (err) => {
  console.log('Uncaught Exception:', err.message);
  console.log(err.stack);
  process.exit(1);
});

startServer();

module.exports = { app, server };
