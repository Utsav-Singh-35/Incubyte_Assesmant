const express = require('express');
const bookingController = require('../controllers/bookingController');
const { protect, requireAdmin } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/me', bookingController.getMyBookings);
router.get('/analytics', requireAdmin, bookingController.getAnalytics);
router.get('/:id', bookingController.getBookingById);
router.post('/:id/cancel', bookingController.cancelBooking);

module.exports = router;
