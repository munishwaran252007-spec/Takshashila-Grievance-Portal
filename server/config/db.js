const mongoose = require('mongoose');

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri || mongoUri.trim() === '') {
    console.error('ERROR: MONGO_URI is not set in your .env file.');
    console.error('Copy .env.example to .env and configure a valid MongoDB connection string.');
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    console.error('Make sure MongoDB is running locally or your MongoDB Atlas URI is valid.');
    process.exit(1);
  }
};

module.exports = connectDB;
