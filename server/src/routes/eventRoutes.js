const express = require('express');
const eventController = require('../controllers/eventController');
const { protect, requireAdmin } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', eventController.getUpcomingEvents);
router.get('/search', eventController.searchEvents);
router.post('/', requireAdmin, eventController.createEvent);
router.put('/:id', requireAdmin, eventController.updateEvent);
router.delete('/:id', requireAdmin, eventController.deleteEvent);

module.exports = router;
