const bookingService = require('../services/bookingService');

async function bookTickets(req, res, next) {
  try {
    const result = await bookingService.bookTickets({
      eventId: req.params.id,
      userId: req.user.id,
      tickets: req.body ? req.body.tickets : undefined
    });
    return res.status(201).json(result);
  } catch (error) {
    return next(error);
  }
}

async function addSeats(req, res, next) {
  try {
    const result = await bookingService.addSeats({
      eventId: req.params.id,
      seats: req.body ? req.body.seats : undefined
    });
    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}

async function getMyBookings(req, res, next) {
  try {
    const bookings = await bookingService.getMyBookings(req.user.id);
    return res.status(200).json({ bookings });
  } catch (error) {
    return next(error);
  }
}

async function getBookingById(req, res, next) {
  try {
    const result = await bookingService.getBookingById({
      bookingId: req.params.id,
      userId: req.user.id
    });
    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}

async function getAnalytics(req, res, next) {
  try {
    const analytics = await bookingService.getBookingAnalytics();
    return res.status(200).json(analytics);
  } catch (error) {
    return next(error);
  }
}

async function cancelBooking(req, res, next) {
  try {
    const result = await bookingService.cancelBooking({
      bookingId: req.params.id,
      userId: req.user.id
    });
    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  bookTickets,
  addSeats,
  getMyBookings,
  getBookingById,
  getAnalytics,
  cancelBooking
};
