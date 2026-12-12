const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoose = require('mongoose');

const app = express();

const DB_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting'
};

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || '*'
  })
);
app.use(express.json());

/**
 * Health check endpoint reporting API and MongoDB connection status.
 */
app.get('/api/health', (req, res) => {
  const dbState = DB_STATES[mongoose.connection.readyState] || 'unknown';
  res.status(200).json({
    status: 'ok',
    database: dbState,
    timestamp: new Date().toISOString()
  });
});

/**
 * 404 fallback for unmatched API routes.
 */
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

/**
 * Centralized Express error handler.
 */
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    message: err.message || 'Internal server error'
  });
});

module.exports = app;
