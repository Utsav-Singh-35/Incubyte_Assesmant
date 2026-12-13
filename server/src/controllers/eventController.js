const eventService = require('../services/eventService');

async function createEvent(req, res, next) {
  try {
    const event = await eventService.createEvent(req.body || {}, req.user.id);
    return res.status(201).json({ event });
  } catch (error) {
    return next(error);
  }
}

async function getUpcomingEvents(req, res, next) {
  try {
    const events = await eventService.getUpcomingEvents();
    return res.status(200).json({ events });
  } catch (error) {
    return next(error);
  }
}

async function searchEvents(req, res, next) {
  try {
    const events = await eventService.searchEvents(req.query);
    return res.status(200).json({ events });
  } catch (error) {
    return next(error);
  }
}

async function getEventById(req, res, next) {
  try {
    const result = await eventService.getEventById(req.params.id);
    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}

async function updateEvent(req, res, next) {
  try {
    const event = await eventService.updateEvent(req.params.id, req.body || {});
    return res.status(200).json({ event });
  } catch (error) {
    return next(error);
  }
}

async function deleteEvent(req, res, next) {
  try {
    await eventService.deleteEvent(req.params.id);
    return res.status(200).json({ message: 'Event deleted successfully' });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createEvent,
  getUpcomingEvents,
  searchEvents,
  getEventById,
  updateEvent,
  deleteEvent
};
