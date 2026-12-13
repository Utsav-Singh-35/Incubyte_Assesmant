const express = require('express');
const bookingController = require('../controllers/bookingController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/me', bookingController.getMyBookings);
router.post('/:id/cancel', bookingController.cancelBooking);

module.exports = router;
