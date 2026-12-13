const { connectDB } = require('../server/src/config/db');
const app = require('../server/src/app');

/**
 * Vercel Serverless Function entry point.
 * Ensures MongoDB connection is established (and cached) before handling requests.
 */
module.exports = async function handler(req, res) {
  await connectDB();
  return app(req, res);
};
