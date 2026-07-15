import mongoose from 'mongoose';

global.useMemoryDb = false;

const connectDB = async () => {
  try {
    // Set a short timeout (3 seconds) so we don't hang indefinitely if MongoDB is not running
    mongoose.set('strictQuery', false);
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/task-manager', {
      serverSelectionTimeoutMS: 3000
    });
    console.log(`📡 MongoDB Connected: ${conn.connection.host}`);
    global.useMemoryDb = false;
  } catch (error) {
    console.warn('⚠️  MongoDB Connection Failed:', error.message);
    console.warn('🚀 Activating In-Memory Database Fallback! Tasks will be stored in server memory.');
    global.useMemoryDb = true;
  }
};

export default connectDB;
