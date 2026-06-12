const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer = null;

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI;

    if (mongoURI) {
      console.log('Attempting to connect to external MongoDB...');
      await mongoose.connect(mongoURI);
      console.log('MongoDB Connected successfully to external instance.');
      return;
    }

    console.log('No MONGODB_URI found in environment. Starting in-memory MongoDB server...');
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    
    console.log(`In-memory MongoDB started at: ${uri}`);
    await mongoose.connect(uri);
    console.log('Connected to In-Memory MongoDB successfully.');
  } catch (error) {
    console.error('Database connection failed:', error.message);
    
    // If external connection fails, attempt in-memory fallback immediately
    if (!mongoServer) {
      try {
        console.log('Attempting emergency in-memory MongoDB fallback...');
        mongoServer = await MongoMemoryServer.create();
        const uri = mongoServer.getUri();
        await mongoose.connect(uri);
        console.log('Connected to fallback In-Memory MongoDB.');
      } catch (innerError) {
        console.error('Critical: In-Memory DB fallback failed:', innerError.message);
        process.exit(1);
      }
    } else {
      process.exit(1);
    }
  }
};

const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
      console.log('In-memory MongoDB server stopped.');
    }
  } catch (error) {
    console.error('Error during database disconnection:', error.message);
  }
};

module.exports = { connectDB, disconnectDB };
