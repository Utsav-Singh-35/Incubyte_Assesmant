const Comment = require('../models/Comment');
const Event = require('../models/Event');
const AppError = require('../utils/AppError');

/**
 * Lists all comments for an event, newest first.
 */
async function getCommentsForEvent(eventId) {
  const eventExists = await Event.exists({ _id: eventId });
  if (!eventExists) {
    throw new AppError('Event not found', 404);
  }

  const comments = await Comment.find({ event: eventId })
    .populate('user', 'name')
    .sort({ createdAt: -1, _id: -1 });

  return comments.map((comment) => comment.toPublicJSON());
}

/**
 * Adds a comment (and optional 1-5 rating) to an event.
 */
async function createComment({ eventId, userId, text, rating }) {
  const eventExists = await Event.exists({ _id: eventId });
  if (!eventExists) {
    throw new AppError('Event not found', 404);
  }

  const trimmedText = typeof text === 'string' ? text.trim() : '';
  if (trimmedText.length < 2) {
    throw new AppError('Comment must be at least 2 characters long', 400);
  }

  let parsedRating = null;
  if (rating !== undefined && rating !== null && rating !== '') {
    const numRating = Number(rating);
    if (!Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
      throw new AppError('Rating must be a whole number between 1 and 5', 400);
    }
    parsedRating = numRating;
  }

  const comment = await Comment.create({
    event: eventId,
    user: userId,
    text: trimmedText,
    rating: parsedRating
  });

  await comment.populate('user', 'name');
  return comment.toPublicJSON();
}

/**
 * Deletes a comment if requested by its author or an admin.
 */
async function deleteComment({ eventId, commentId, user }) {
  const comment = await Comment.findOne({ _id: commentId, event: eventId });
  if (!comment) {
    throw new AppError('Comment not found', 404);
  }

  const isOwner = comment.user.toString() === user.id;
  const isAdmin = user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new AppError('You are not authorized to delete this comment', 403);
  }

  await comment.deleteOne();
}

module.exports = {
  getCommentsForEvent,
  createComment,
  deleteComment
};
