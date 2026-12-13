const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    eventCode: {
      type: String,
      required: [true, 'Event code is required'],
      unique: true,
      uppercase: true,
      trim: true
    },
    name: {
      type: String,
      required: [true, 'Event name is required'],
      trim: true
    },
    venue: {
      type: String,
      required: [true, 'Venue is required'],
      trim: true
    },
    city: {
      type: String,
      trim: true,
      default: ''
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      lowercase: true,
      trim: true
    },
    description: {
      type: String,
      trim: true,
      default: ''
    },
    organizer: {
      name: { type: String, trim: true, default: '' },
      organization: { type: String, trim: true, default: '' },
      email: { type: String, trim: true, default: '' },
      phone: { type: String, trim: true, default: '' },
      bio: { type: String, trim: true, default: '' }
    },
    dateTime: {
      type: Date,
      required: [true, 'Event date and time are required']
    },
    ticketPrice: {
      type: Number,
      required: [true, 'Ticket price is required'],
      min: [0, 'Ticket price cannot be negative']
    },
    seatsAvailable: {
      type: Number,
      required: [true, 'Seats available is required'],
      min: [0, 'Seats available cannot be negative'],
      validate: {
        validator: Number.isInteger,
        message: 'Seats available must be a whole number'
      }
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  {
    timestamps: true
  }
);

eventSchema.methods.toPublicJSON = function toPublicJSON() {
  return {
    id: this._id.toString(),
    eventCode: this.eventCode,
    name: this.name,
    venue: this.venue,
    city: this.city || '',
    category: this.category,
    description: this.description || '',
    organizer: {
      name: this.organizer?.name || '',
      organization: this.organizer?.organization || '',
      email: this.organizer?.email || '',
      phone: this.organizer?.phone || '',
      bio: this.organizer?.bio || ''
    },
    dateTime: this.dateTime,
    ticketPrice: this.ticketPrice,
    seatsAvailable: this.seatsAvailable,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt
  };
};

module.exports = mongoose.model('Event', eventSchema);
