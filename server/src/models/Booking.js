const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required']
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: [true, 'Event is required']
    },
    tickets: {
      type: Number,
      required: [true, 'Number of tickets is required'],
      min: [1, 'At least 1 ticket must be booked'],
      validate: {
        validator: Number.isInteger,
        message: 'Ticket count must be a whole number'
      }
    },
    totalPrice: {
      type: Number,
      required: [true, 'Total price is required'],
      min: [0, 'Total price cannot be negative']
    },
    bookedAt: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['confirmed', 'cancelled'],
      default: 'confirmed'
    },
    cancelledAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

bookingSchema.methods.toPublicJSON = function toPublicJSON() {
  const serializedEvent =
    this.event && typeof this.event.toPublicJSON === 'function'
      ? this.event.toPublicJSON()
      : this.event
        ? this.event.toString()
        : null;

  return {
    id: this._id.toString(),
    user: this.user ? this.user.toString() : null,
    event: serializedEvent,
    tickets: this.tickets,
    totalPrice: this.totalPrice,
    bookedAt: this.bookedAt,
    status: this.status,
    cancelledAt: this.cancelledAt
  };
};

module.exports = mongoose.model('Booking', bookingSchema);
