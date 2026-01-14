const mongoose = require('mongoose');

// Ideally, put this URL in a .env file later!
const mongoURI = process.env.MDB_CONN; 

const connectDB = async () => {
  try {
    if (!mongoURI) console.error('MongoDB Connection: MDB connection string not set in .env');
    await mongoose.connect(mongoURI);
    console.log('MongoDB Connected Successfully');
  } catch (err) {
    console.error('MongoDB connection error:', err);
    process.exit(1); // Exit process with failure
  }
};

module.exports = connectDB;