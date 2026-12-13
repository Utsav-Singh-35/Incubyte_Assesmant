const Event = require('../models/Event');
const Booking = require('../models/Booking');
const AppError = require('../utils/AppError');

function parsePositiveWholeNumber(raw, fieldName) {
  if (raw === undefined || raw === null || raw === '' || typeof raw === 'boolean') {
    throw new AppError(`${fieldName} must be a whole number of at least 1`, 400);
  }
  const num = Number(raw);
  if (!Number.isInteger(num) || num < 1) {
    throw new AppError(`${fieldName} must be a whole number of at least 1`, 400);
  }
  return num;
}

/**
 * Books tickets for an upcoming event using an atomic seat decrement.
 */
async function bookTickets({ eventId, userId, tickets }) {
  const ticketCount = parsePositiveWholeNumber(tickets, 'Ticket count');

  const existingEvent = await Event.findById(eventId);
  if (!existingEvent) {
    throw new AppError('Event not found', 404);
  }

  const now = new Date();
  if (existingEvent.dateTime <= now) {
    throw new AppError('Cannot book tickets for an event that has already started or passed', 400);
  }

  if (existingEvent.seatsAvailable < ticketCount) {
    throw new AppError('Not enough seats available for this event', 400);
  }

  const updatedEvent = await Event.findOneAndUpdate(
    {
      _id: eventId,
      dateTime: { $gt: now },
      seatsAvailable: { $gte: ticketCount }
    },
    { $inc: { seatsAvailable: -ticketCount } },
    { new: true }
  );

  if (!updatedEvent) {
    throw new AppError('Not enough seats available or event has already started', 400);
  }

  const totalPrice = Number((updatedEvent.ticketPrice * ticketCount).toFixed(2));

  let booking;
  try {
    booking = await Booking.create({
      user: userId,
      event: eventId,
      tickets: ticketCount,
      totalPrice,
      bookedAt: new Date(),
      status: 'confirmed'
    });
  } catch (error) {
    // Roll back seat decrement if booking persistence fails.
    await Event.findByIdAndUpdate(eventId, { $inc: { seatsAvailable: ticketCount } });
    throw error;
  }

  return {
    booking: booking.toPublicJSON(),
    event: updatedEvent.toPublicJSON()
  };
}

/**
 * Adds seats to an existing event (Admin only).
 */
async function addSeats({ eventId, seats }) {
  const seatsToAdd = parsePositiveWholeNumber(seats, 'Seats');

  const updatedEvent = await Event.findByIdAndUpdate(
    eventId,
    { $inc: { seatsAvailable: seatsToAdd } },
    { new: true }
  );

  if (!updatedEvent) {
    throw new AppError('Event not found', 404);
  }

  return { event: updatedEvent.toPublicJSON() };
}

/**
 * Retrieves all bookings belonging to the authenticated user.
 */
async function getMyBookings(userId) {
  const bookings = await Booking.find({ user: userId })
    .populate('event')
    .sort({ bookedAt: -1, _id: -1 });

  return bookings.map((booking) => booking.toPublicJSON());
}

/**
 * Cancels a booking owned by the user before the event starts and returns seats.
 */
async function cancelBooking({ bookingId, userId }) {
  const existingBooking = await Booking.findById(bookingId);
  if (!existingBooking) {
    throw new AppError('Booking not found', 404);
  }

  if (existingBooking.user.toString() !== userId) {
    throw new AppError('You are not authorized to cancel this booking', 403);
  }

  if (existingBooking.status === 'cancelled') {
    throw new AppError('Booking is already cancelled', 400);
  }

  const event = await Event.findById(existingBooking.event);
  if (event && event.dateTime <= new Date()) {
    throw new AppError('Cannot cancel a booking after the event has started', 400);
  }

  const cancelledBooking = await Booking.findOneAndUpdate(
    { _id: bookingId, user: userId, status: 'confirmed' },
    { $set: { status: 'cancelled', cancelledAt: new Date() } },
    { new: true }
  );

  if (!cancelledBooking) {
    throw new AppError('Booking is already cancelled', 400);
  }

  const updatedEvent = await Event.findByIdAndUpdate(
    existingBooking.event,
    { $inc: { seatsAvailable: existingBooking.tickets } },
    { new: true }
  );

  return {
    booking: cancelledBooking.toPublicJSON(),
    event: updatedEvent ? updatedEvent.toPublicJSON() : null
  };
}

/**
 * Retrieves full detail for a single booking belonging to the authenticated user.
 */
async function getBookingById({ bookingId, userId }) {
  const booking = await Booking.findById(bookingId).populate('event');
  if (!booking) {
    throw new AppError('Booking not found', 404);
  }

  if (booking.user.toString() !== userId) {
    throw new AppError('You are not authorized to view this booking', 403);
  }

  return { booking: booking.toPublicJSON() };
}

/**
 * Aggregates confirmed booking sales and revenue across all events (Admin only).
 */
async function getBookingAnalytics() {
  const [confirmedBookings, cancelledBookings, groupedSales, events] = await Promise.all([
    Booking.countDocuments({ status: 'confirmed' }),
    Booking.countDocuments({ status: 'cancelled' }),
    Booking.aggregate([
      { $match: { status: 'confirmed' } },
      {
        $group: {
          _id: '$event',
          ticketsSold: { $sum: '$tickets' },
          revenue: { $sum: '$totalPrice' },
          confirmedBookings: { $sum: 1 }
        }
      }
    ]),
    Event.find().select('eventCode name city seatsAvailable ticketPrice dateTime').sort({ dateTime: 1 })
  ]);

  const salesByEventId = new Map(
    groupedSales.map((row) => [
      row._id.toString(),
      {
        ticketsSold: row.ticketsSold,
        revenue: Number(row.revenue.toFixed(2)),
        confirmedBookings: row.confirmedBookings
      }
    ])
  );

  let totalTicketsSold = 0;
  let totalRevenue = 0;

  const byEvent = events.map((evt) => {
    const id = evt._id.toString();
    const stats = salesByEventId.get(id) || {
      ticketsSold: 0,
      revenue: 0,
      confirmedBookings: 0
    };
    totalTicketsSold += stats.ticketsSold;
    totalRevenue += stats.revenue;

    return {
      eventId: id,
      eventCode: evt.eventCode,
      name: evt.name,
      city: evt.city || '',
      seatsAvailable: evt.seatsAvailable,
      ticketPrice: evt.ticketPrice,
      ticketsSold: stats.ticketsSold,
      revenue: stats.revenue,
      confirmedBookings: stats.confirmedBookings
    };
  });

  return {
    summary: {
      confirmedBookings,
      cancelledBookings,
      totalTicketsSold,
      totalRevenue: Number(totalRevenue.toFixed(2))
    },
    byEvent
  };
}

module.exports = {
  bookTickets,
  addSeats,
  getMyBookings,
  getBookingById,
  getBookingAnalytics,
  cancelBooking
};
