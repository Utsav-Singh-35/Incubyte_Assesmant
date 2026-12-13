const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');

/**
 * Verifies the Bearer JWT and attaches the authenticated user to req.user.
 */
async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return next(new AppError('Authentication token is required', 401));
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return next(new AppError('Authentication token is required', 401));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.sub);
    if (!user) {
      return next(new AppError('User belonging to this token no longer exists', 401));
    }

    req.user = user.toPublicJSON();
    return next();
  } catch (error) {
    return next(new AppError('Invalid or expired authentication token', 401));
  }
}

/**
 * Restricts route access to users with the admin role.
 */
function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return next(new AppError('Admin access required', 403));
  }
  return next();
}

module.exports = { protect, requireAdmin };
