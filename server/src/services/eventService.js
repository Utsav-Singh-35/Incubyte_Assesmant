const Event = require('../models/Event');
const Comment = require('../models/Comment');
const AppError = require('../utils/AppError');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const STRING_FIELDS = [
  { key: 'eventCode', label: 'Event code', transform: (s) => s.toUpperCase() },
  { key: 'name', label: 'Event name', transform: (s) => s },
  { key: 'venue', label: 'Venue', transform: (s) => s },
  { key: 'category', label: 'Category', transform: (s) => s.toLowerCase() }
];

function requireNonEmptyString(value, label, transform) {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  if (!trimmed) {
    throw new AppError(`${label} is required`, 400);
  }
  return transform(trimmed);
}

function normalizeAndValidateEventPayload(payload, { isUpdate = false } = {}) {
  const data = {};

  for (const field of STRING_FIELDS) {
    if (!isUpdate || payload[field.key] !== undefined) {
      data[field.key] = requireNonEmptyString(payload[field.key], field.label, field.transform);
    }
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

  if (payload.city !== undefined) {
    data.city = typeof payload.city === 'string' ? payload.city.trim() : '';
  }

  if (payload.description !== undefined) {
    data.description = typeof payload.description === 'string' ? payload.description.trim() : '';
  }

  for (const textKey of ['duration', 'language', 'ageLimit']) {
    if (payload[textKey] !== undefined) {
      data[textKey] = typeof payload[textKey] === 'string' ? payload[textKey].trim() : '';
    }
  }

  if (Array.isArray(payload.highlights)) {
    data.highlights = payload.highlights
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter(Boolean);
  }

  if (Array.isArray(payload.schedule)) {
    data.schedule = payload.schedule
      .filter((item) => item && typeof item === 'object')
      .map((item) => ({
        time: typeof item.time === 'string' ? item.time.trim() : '',
        activity: typeof item.activity === 'string' ? item.activity.trim() : ''
      }))
      .filter((item) => item.time || item.activity);
  }

  if (payload.venueGuide && typeof payload.venueGuide === 'object') {
    data.venueGuide = {
      nearestTransit:
        typeof payload.venueGuide.nearestTransit === 'string'
          ? payload.venueGuide.nearestTransit.trim()
          : '',
      gatePolicy:
        typeof payload.venueGuide.gatePolicy === 'string'
          ? payload.venueGuide.gatePolicy.trim()
          : '',
      parking:
        typeof payload.venueGuide.parking === 'string' ? payload.venueGuide.parking.trim() : ''
    };
  }

  if (payload.organizer && typeof payload.organizer === 'object') {
    data.organizer = {
      name: typeof payload.organizer.name === 'string' ? payload.organizer.name.trim() : '',
      organization:
        typeof payload.organizer.organization === 'string' ? payload.organizer.organization.trim() : '',
      email: typeof payload.organizer.email === 'string' ? payload.organizer.email.trim() : '',
      phone: typeof payload.organizer.phone === 'string' ? payload.organizer.phone.trim() : '',
      bio: typeof payload.organizer.bio === 'string' ? payload.organizer.bio.trim() : ''
    };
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

  if (query.city && typeof query.city === 'string' && query.city.trim()) {
    filter.city = { $regex: escapeRegex(query.city.trim()), $options: 'i' };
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
 * Retrieves full details for a single event along with its attendee comments.
 */
async function getEventById(eventId) {
  const event = await Event.findById(eventId);
  if (!event) {
    throw new AppError('Event not found', 404);
  }

  const comments = await Comment.find({ event: eventId })
    .populate('user', 'name')
    .sort({ createdAt: -1, _id: -1 });

  return {
    event: event.toPublicJSON(),
    comments: comments.map((c) => c.toPublicJSON())
  };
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
  getEventById,
  updateEvent,
  deleteEvent
};
