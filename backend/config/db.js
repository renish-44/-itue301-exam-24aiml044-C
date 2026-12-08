const path = require('path');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables from backend/.env regardless of working directory
dotenv.config({ path: path.resolve(__dirname, '../.env') });

/**
 * Connects to MongoDB using the MONGO_URI environment variable.
 * Exits the Node process with failure code 1 if the connection fails
 * so the server does not start in a broken state without database access.
 */
async function connectDB() {
  try {
    const uri = process.env.MONGO_URI;
    if (!uri) {
      throw new Error('MONGO_URI is not defined in environment variables');
    }

    const conn = await mongoose.connect(uri);
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
}

module.exports = connectDB;
