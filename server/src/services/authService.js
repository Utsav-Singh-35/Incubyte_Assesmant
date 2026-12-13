const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new AppError('JWT_SECRET is not configured', 500);
  }
  return secret;
}

function signToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      email: user.email
    },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

/**
 * Registers a standard user account and returns a signed JWT + user profile.
 */
async function registerUser({ name, email, password }) {
  const trimmedName = typeof name === 'string' ? name.trim() : '';
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const rawPassword = typeof password === 'string' ? password : '';

  if (!trimmedName || !normalizedEmail || !rawPassword) {
    throw new AppError('Name, email, and password are required', 400);
  }
  if (!EMAIL_REGEX.test(normalizedEmail)) {
    throw new AppError('Please provide a valid email address', 400);
  }
  if (rawPassword.length < 6) {
    throw new AppError('Password must be at least 6 characters long', 400);
  }

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new AppError('An account with this email already exists', 409);
  }

  const passwordHash = await bcrypt.hash(rawPassword, 10);
  const user = await User.create({
    name: trimmedName,
    email: normalizedEmail,
    passwordHash,
    role: 'user'
  });

  const token = signToken(user);
  return { token, user: user.toPublicJSON() };
}

/**
 * Authenticates an existing user and returns a signed JWT + user profile.
 */
async function loginUser({ email, password }) {
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const rawPassword = typeof password === 'string' ? password : '';

  if (!normalizedEmail || !rawPassword) {
    throw new AppError('Email and password are required', 400);
  }

  const user = await User.findOne({ email: normalizedEmail });
  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const isPasswordValid = await bcrypt.compare(rawPassword, user.passwordHash);
  if (!isPasswordValid) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = signToken(user);
  return { token, user: user.toPublicJSON() };
}

/**
 * Fetches a user's public profile by ID.
 */
async function getUserById(userId) {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 401);
  }
  return user.toPublicJSON();
}

module.exports = {
  registerUser,
  loginUser,
  getUserById
};
