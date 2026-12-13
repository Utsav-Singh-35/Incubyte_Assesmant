const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: [true, 'Event is required'],
      index: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required']
    },
    text: {
      type: String,
      required: [true, 'Comment text is required'],
      trim: true,
      minlength: [2, 'Comment must be at least 2 characters'],
      maxlength: [1000, 'Comment cannot exceed 1000 characters']
    },
    rating: {
      type: Number,
      min: [1, 'Rating must be between 1 and 5'],
      max: [5, 'Rating must be between 1 and 5'],
      validate: {
        validator: (val) => val === null || val === undefined || Number.isInteger(val),
        message: 'Rating must be a whole number between 1 and 5'
      },
      default: null
    }
  },
  {
    timestamps: true
  }
);

commentSchema.methods.toPublicJSON = function toPublicJSON() {
  const populatedUser =
    this.user && typeof this.user === 'object' && this.user.name
      ? { id: this.user._id.toString(), name: this.user.name }
      : { id: this.user ? this.user.toString() : null, name: 'Attendee' };

  return {
    id: this._id.toString(),
    event: this.event ? this.event.toString() : null,
    user: populatedUser,
    text: this.text,
    rating: this.rating,
    createdAt: this.createdAt
  };
};

module.exports = mongoose.model('Comment', commentSchema);
