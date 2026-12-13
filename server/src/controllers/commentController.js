const commentService = require('../services/commentService');

async function getComments(req, res, next) {
  try {
    const comments = await commentService.getCommentsForEvent(req.params.id);
    return res.status(200).json({ comments });
  } catch (error) {
    return next(error);
  }
}

async function createComment(req, res, next) {
  try {
    const comment = await commentService.createComment({
      eventId: req.params.id,
      userId: req.user.id,
      text: req.body ? req.body.text : undefined,
      rating: req.body ? req.body.rating : undefined
    });
    return res.status(201).json({ comment });
  } catch (error) {
    return next(error);
  }
}

async function deleteComment(req, res, next) {
  try {
    await commentService.deleteComment({
      eventId: req.params.id,
      commentId: req.params.commentId,
      user: req.user
    });
    return res.status(200).json({ message: 'Comment deleted successfully' });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getComments,
  createComment,
  deleteComment
};
