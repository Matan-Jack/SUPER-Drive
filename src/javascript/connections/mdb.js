const mongoose = require('mongoose');
require('dotenv').config();

const mongoURI = process.env.MDB_CONN;
// Retry parameters
const MAX_RETRIES = 4;
const RETRY_DELAY = 2000;
const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const connectDB = async (retry = 0) => {
  try {
    if (!mongoURI) {
      console.error('MongoDB Connection: MDB connection string not set in .env');
      process.exit(1);
    }

    await mongoose.connect(mongoURI);
    console.log('MongoDB Connected Successfully');
  } catch (err) {
    if (retry >= MAX_RETRIES) {
      console.error('MongoDB connection error:', err.message);
      process.exit(1);
    }

    console.warn(`MongoDB not worked ${retry}/${MAX_RETRIES} times, retrying...`);
    await wait(RETRY_DELAY);
    return connectDB(retry + 1);
  }
};

module.exports = connectDB;
