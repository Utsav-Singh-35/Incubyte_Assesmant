const mongoose = require('mongoose');

/**
 * Global connection cache to prevent opening multiple connections
 * across serverless function invocations (e.g., Vercel).
 */
let cached = global.__mongooseCache;
if (!cached) {
  cached = global.__mongooseCache = { conn: null, promise: null };
}

/**
 * Connects to MongoDB using Mongoose and caches the connection.
 * @param {string} [uri] - Optional MongoDB connection string; defaults to process.env.MONGODB_URI.
 * @returns {Promise<typeof mongoose>} Connected Mongoose instance.
 */
async function connectDB(uri) {
  const mongoUri = (uri !== undefined ? uri : process.env.MONGODB_URI || '').trim();

  if (!mongoUri) {
    throw new Error('MONGODB_URI is not defined');
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(mongoUri, {
      bufferCommands: false
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    cached.conn = null;
    throw error;
  }

  return cached.conn;
}

/**
 * Disconnects from MongoDB and clears the connection cache.
 */
async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  cached.conn = null;
  cached.promise = null;
}

module.exports = { connectDB, disconnectDB };
