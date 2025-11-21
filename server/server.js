const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const socketIo = require('socket.io');
const jwt = require('jsonwebtoken');

// Load config - UPDATED
const { PORT, MONGODB_URI, JWT_SECRET, CLIENT_URL } = require('./config/dotenv.config');
const connectDB = require('./config/db');

// Import models - UPDATED
const Message = require('./models/Message');
const Chat = require('./models/Chat');

// Import routes - UPDATED
const authRoutes = require('./routes/auth');
const postRoutes = require('./routes/postRoutes');
const chatRoutes = require('./routes/chatRoutes');
const articleRoutes = require('./routes/articleRoutes');
const aiChatRoutes = require('./routes/aiChat');

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors());
app.use(express.json());

// Routes - UPDATED
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/articles', articleRoutes);
app.use('/api/ai', aiChatRoutes);

// Basic health check route - UPDATED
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
      health: '/api/health'
    }
  });
});

// Socket.IO setup - UPDATED
const io = socketIo(server, {
  cors: {
    origin: CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Store online users
const onlineUsers = new Map();

// Socket authentication middleware - UPDATED
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (token) {
    // Verify token using your JWT_SECRET from config
    jwt.verify(token, JWT_SECRET, (err, decoded) => {
      if (err) return next(new Error('Authentication error'));
      socket.userId = decoded.userId; // UPDATED: Using userId from your token structure
      next();
    });
  } else {
    next(new Error('Authentication error'));
  }
});

io.on('connection', (socket) => {
  console.log(`User ${socket.userId} connected`);

  // Add user to online users
  onlineUsers.set(socket.userId, socket.id);
  io.emit('onlineUsers', Array.from(onlineUsers.keys()));

  // Join user to their personal room
  socket.join(socket.userId);

  // Handle joining chat rooms - NEW
  socket.on('joinChat', (chatId) => {
    socket.join(chatId);
    console.log(`User ${socket.userId} joined chat: ${chatId}`);
  });

  // Handle sending messages - UPDATED for chat structure
  socket.on('sendMessage', async (data) => {
    try {
      const { chatId, content } = data; // UPDATED: using chatId instead of receiverId

      // Save message to database - UPDATED
      const message = new Message({
        sender: socket.userId,
        content: content,
        chat: chatId
      });

      await message.save();

      // Populate message with sender info - UPDATED
      await message.populate('sender', 'name email anonymousName');
      await message.populate('chat');

      // Update chat's latest message - NEW
      await Chat.findByIdAndUpdate(chatId, {
        latestMessage: message._id
      });

      // Send to all users in the chat room
      io.to(chatId).emit('newMessage', message);

      // Send confirmation to sender
      socket.emit('messageSent', message);

    } catch (error) {
      socket.emit('messageError', { error: 'Failed to send message' });
      console.error('Message send error:', error);
    }
  });

  // Handle typing indicators - UPDATED for chat structure
  socket.on('typingStart', (data) => {
    const { chatId } = data; // UPDATED
    socket.to(chatId).emit('userTyping', {
      userId: socket.userId,
      typing: true
    });
  });

  socket.on('typingStop', (data) => {
    const { chatId } = data; // UPDATED
    socket.to(chatId).emit('userTyping', {
      userId: socket.userId,
      typing: false
    });
  });

  // Handle message read receipts - UPDATED
  socket.on('markMessagesRead', async (data) => {
    try {
      const { chatId } = data; // UPDATED
      
      await Message.updateMany(
        {
          chat: chatId,
          sender: { $ne: socket.userId }, // Messages not sent by current user
          readBy: { $ne: socket.userId } // Messages not already read by user
        },
        { 
          $addToSet: { readBy: socket.userId },
          readAt: new Date()
        }
      );

      // Notify other users in chat that messages were read
      socket.to(chatId).emit('messagesRead', {
        readerId: socket.userId,
        chatId: chatId
      });
    } catch (error) {
      console.error('Mark messages read error:', error);
    }
  });

  // Handle creating new chats - NEW
  socket.on('createChat', async (data) => {
    try {
      const { userIds, chatName, isGroupChat = false } = data;
      
      const chatData = {
        chatName: chatName || 'Direct Chat',
        isGroupChat,
        users: [...userIds, socket.userId] // Include current user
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

      // Notify all users in the new chat
      populatedChat.users.forEach(user => {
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

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log(`User ${socket.userId} disconnected`);
    onlineUsers.delete(socket.userId);
    io.emit('onlineUsers', Array.from(onlineUsers.keys()));
  });
});

// MongoDB connection - UPDATED to use config function
const startServer = async () => {
  try {
    console.log(' Starting server...');
    console.log(' Current directory:', __dirname);
    console.log(' MONGODB_URI loaded:', MONGODB_URI ? 'Yes' : 'No');
    console.log(' PORT:', PORT);
    console.log(' Environment:', process.env.NODE_ENV || 'development');
    
    await connectDB(); // Using the imported function from config/db.js
    
    server.listen(PORT, '0.0.0.0', () => {
      console.log(` Server is running on http://localhost:${PORT}`);
      console.log(` Available endpoints:`);
      console.log(` Health check: http://localhost:${PORT}/api/health`);
      console.log(` Auth routes: http://localhost:${PORT}/api/auth`);
      console.log(` Post routes: http://localhost:${PORT}/api/posts`);
      console.log(` Chat routes: http://localhost:${PORT}/api/chat`);
      console.log(` Article routes: http://localhost:${PORT}/api/articles`);
      console.log(` Socket.IO: ws://localhost:${PORT}`);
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