const express = require('express');
const eventController = require('../controllers/eventController');
const bookingController = require('../controllers/bookingController');
const commentController = require('../controllers/commentController');
const { protect, requireAdmin } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', eventController.getUpcomingEvents);
router.get('/search', eventController.searchEvents);
router.get('/:id', eventController.getEventById);
router.post('/', requireAdmin, eventController.createEvent);
router.put('/:id', requireAdmin, eventController.updateEvent);
router.delete('/:id', requireAdmin, eventController.deleteEvent);
router.post('/:id/book', bookingController.bookTickets);
router.post('/:id/add-seats', requireAdmin, bookingController.addSeats);
router.get('/:id/comments', commentController.getComments);
router.post('/:id/comments', commentController.createComment);
router.delete('/:id/comments/:commentId', commentController.deleteComment);

module.exports = router;
