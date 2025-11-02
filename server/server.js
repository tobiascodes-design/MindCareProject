const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

// Load .env file from current directory
require('dotenv').config({ path: path.join(__dirname, '.env') });

const authRoutes = require('./routes/auth');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);

// Basic health check route
app.get('/api/health', (req, res) => {
  res.json({ 
    message: 'Server is running!',
    timestamp: new Date().toISOString(),
    mongodbUri: process.env.MONGODB_URI ? 'Loaded from .env' : 'Not loaded'
  });
});

// MongoDB connection - Use ONLY the environment variable
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('❌ MONGODB_URI is not defined in .env file');
  process.exit(1);
}

const connectDB = async () => {
  try {
    console.log('🔗 Connecting to MongoDB Atlas...');
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 10000, // 10 seconds timeout
      socketTimeoutMS: 45000, // 45 seconds socket timeout
    });
    console.log(' Connected to MongoDB Atlas successfully');
  } catch (error) {
    console.error(' MongoDB connection error:', error.message);
    console.log(' Tips:');
    console.log('   - Check your internet connection');
    console.log('   - Verify your MongoDB Atlas credentials');
    console.log('   - Check if your IP is whitelisted in MongoDB Atlas');
    process.exit(1);
  }
};

// Start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    console.log(' Current directory:', __dirname);
    console.log(' MONGODB_URI loaded:', MONGODB_URI ? 'Yes' : 'No');
    
    await connectDB();
    
    app.listen(PORT, '0.0.0.0', () => {
      console.log(` Server is running on http://localhost:${PORT}`);
      console.log(` Health check: http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error(' Failed to start server:', error);
  }
};

startServer();