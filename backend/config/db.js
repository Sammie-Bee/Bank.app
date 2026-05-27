const mongoose = require('mongoose');

/**
 * Connect to MongoDB using Mongoose
 * Handles connection errors and provides detailed logging
 */
const connectDB = async () => {
  try {
    const options = {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 10000,
    };

    if (process.env.MONGO_URI && process.env.MONGO_URI.includes('127.0.0.1')) {
      options.directConnection = true;
    }

    const conn = await mongoose.connect(process.env.MONGO_URI, options);

    console.log(`✓ MongoDB Connected: ${conn.connection.host}`);
    console.log(`✓ Database: ${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error(`✗ MongoDB Connection Error: ${error.message}`);
    
    // Log additional error details
    if (error.name === 'MongoNetworkError') {
      console.error('Network Error: Cannot reach MongoDB server. Ensure MongoDB is running.');
    } else if (error.name === 'MongoAuthenticationError') {
      console.error('Authentication Error: Invalid MongoDB credentials.');
    } else if (error.name === 'MongoParseError') {
      console.error('Parse Error: Invalid connection string format.');
    }

    // Exit process with failure
    process.exit(1);
  }
};

module.exports = connectDB;
