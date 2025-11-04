const mongoose = require('mongoose');
const { MONGODB_URI, NODE_ENV } = require('./dotenv.config');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(MONGODB_URI);
    console.log(`MongoDB Connected: ${conn.connection.host} (${NODE_ENV})`);
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

module.exports = connectDB;