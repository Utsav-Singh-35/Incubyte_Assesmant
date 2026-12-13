const Event = require('../models/Event');
const AppError = require('../utils/AppError');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeAndValidateEventPayload(payload, { isUpdate = false } = {}) {
  const data = {};

  if (!isUpdate || payload.eventCode !== undefined) {
    const code = typeof payload.eventCode === 'string' ? payload.eventCode.trim().toUpperCase() : '';
    if (!code) {
      throw new AppError('Event code is required', 400);
    }
    data.eventCode = code;
  }

  if (!isUpdate || payload.name !== undefined) {
    const name = typeof payload.name === 'string' ? payload.name.trim() : '';
    if (!name) {
      throw new AppError('Event name is required', 400);
    }
    data.name = name;
  }

  if (!isUpdate || payload.venue !== undefined) {
    const venue = typeof payload.venue === 'string' ? payload.venue.trim() : '';
    if (!venue) {
      throw new AppError('Venue is required', 400);
    }
    data.venue = venue;
  }

  if (!isUpdate || payload.category !== undefined) {
    const category = typeof payload.category === 'string' ? payload.category.trim().toLowerCase() : '';
    if (!category) {
      throw new AppError('Category is required', 400);
    }
    data.category = category;
  }

  if (!isUpdate || payload.dateTime !== undefined) {
    const parsedDate = new Date(payload.dateTime);
    if (!payload.dateTime || Number.isNaN(parsedDate.getTime())) {
      throw new AppError('Valid event date and time are required', 400);
    }
    data.dateTime = parsedDate;
  }

  if (!isUpdate || payload.ticketPrice !== undefined) {
    const price = Number(payload.ticketPrice);
    if (payload.ticketPrice === undefined || payload.ticketPrice === '' || !Number.isFinite(price) || price < 0) {
      throw new AppError('Ticket price must be a non-negative number', 400);
    }
    data.ticketPrice = price;
  }

  if (!isUpdate || payload.seatsAvailable !== undefined) {
    const seats = Number(payload.seatsAvailable);
    if (
      payload.seatsAvailable === undefined ||
      payload.seatsAvailable === '' ||
      !Number.isInteger(seats) ||
      seats < 0
    ) {
      throw new AppError('Seats available must be a non-negative whole number', 400);
    }
    data.seatsAvailable = seats;
  }

  return data;
}

/**
 * Creates a new event with a unique event code.
 */
async function createEvent(payload, adminUserId) {
  const data = normalizeAndValidateEventPayload(payload, { isUpdate: false });

  const existing = await Event.findOne({ eventCode: data.eventCode });
  if (existing) {
    throw new AppError(`An event with event code '${data.eventCode}' already exists`, 409);
  }

  const event = await Event.create({
    ...data,
    createdBy: adminUserId
  });

  return event.toPublicJSON();
}

/**
 * Lists all upcoming events sorted ascending by date and time.
 */
async function getUpcomingEvents() {
  const events = await Event.find({ dateTime: { $gt: new Date() } }).sort({ dateTime: 1 });
  return events.map((event) => event.toPublicJSON());
}

/**
 * Searches upcoming events by name, venue, category, date range, and price range.
 */
async function searchEvents(query = {}) {
  const filter = {};

  if (query.includePast !== 'true') {
    filter.dateTime = { $gt: new Date() };
  }

  if (query.name && typeof query.name === 'string' && query.name.trim()) {
    filter.name = { $regex: escapeRegex(query.name.trim()), $options: 'i' };
  }

  if (query.venue && typeof query.venue === 'string' && query.venue.trim()) {
    filter.venue = { $regex: escapeRegex(query.venue.trim()), $options: 'i' };
  }

  if (query.category && typeof query.category === 'string' && query.category.trim()) {
    filter.category = query.category.trim().toLowerCase();
  }

  if (query.startDate || query.endDate) {
    filter.dateTime = filter.dateTime || {};
    if (query.startDate) {
      const start = new Date(query.startDate);
      if (Number.isNaN(start.getTime())) {
        throw new AppError('Invalid startDate parameter', 400);
      }
      filter.dateTime.$gte = start;
    }
    if (query.endDate) {
      const end = new Date(query.endDate);
      if (Number.isNaN(end.getTime())) {
        throw new AppError('Invalid endDate parameter', 400);
      }
      filter.dateTime.$lte = end;
    }
  }

  if (query.minPrice !== undefined && query.minPrice !== '') {
    const min = Number(query.minPrice);
    if (!Number.isFinite(min) || min < 0) {
      throw new AppError('Invalid minPrice parameter', 400);
    }
    filter.ticketPrice = { ...(filter.ticketPrice || {}), $gte: min };
  }

  if (query.maxPrice !== undefined && query.maxPrice !== '') {
    const max = Number(query.maxPrice);
    if (!Number.isFinite(max) || max < 0) {
      throw new AppError('Invalid maxPrice parameter', 400);
    }
    filter.ticketPrice = { ...(filter.ticketPrice || {}), $lte: max };
  }

  const events = await Event.find(filter).sort({ dateTime: 1 });
  return events.map((event) => event.toPublicJSON());
}

/**
 * Updates an event's details while enforcing unique eventCode.
 */
async function updateEvent(eventId, payload) {
  const event = await Event.findById(eventId);
  if (!event) {
    throw new AppError('Event not found', 404);
  }

  const updates = normalizeAndValidateEventPayload(payload, { isUpdate: true });

  if (updates.eventCode && updates.eventCode !== event.eventCode) {
    const conflict = await Event.findOne({
      eventCode: updates.eventCode,
      _id: { $ne: event._id }
    });
    if (conflict) {
      throw new AppError(`An event with event code '${updates.eventCode}' already exists`, 409);
    }
  }

  Object.assign(event, updates);
  await event.save();

  return event.toPublicJSON();
}

/**
 * Deletes an event by ID.
 */
async function deleteEvent(eventId) {
  const deleted = await Event.findByIdAndDelete(eventId);
  if (!deleted) {
    throw new AppError('Event not found', 404);
  }
  return deleted.toPublicJSON();
}

module.exports = {
  createEvent,
  getUpcomingEvents,
  searchEvents,
  updateEvent,
  deleteEvent
};
