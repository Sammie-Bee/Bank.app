const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Receiver is required'],
    },
    amount: {
      type: Number,
      required: [true, 'Transaction amount is required'],
      min: [0.01, 'Amount must be greater than 0.00'],
      validate: {
        validator: (v) => v > 0,
        message: 'Amount must be a positive number',
      },
    },
    type: {
      type: String,
      enum: {
        values: ['transfer', 'withdrawal', 'deposit'],
        message:
          '{VALUE} is not a valid transaction type. Use "transfer", "withdrawal" or "deposit".',
      },
      required: [true, 'Transaction type is required'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [255, 'Description cannot exceed 255 characters'],
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed'],
      default: 'completed',
    },
    meta: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index compound query for user transaction history
transactionSchema.index({ sender: 1, timestamp: -1 });
transactionSchema.index({ receiver: 1, timestamp: -1 });
transactionSchema.index({ type: 1, status: 1 });

// Ensure sender and receiver are different when both are present
transactionSchema.pre('save', function (next) {
  if (this.sender && this.receiver && this.sender.equals && this.receiver.equals) {
    if (this.sender.equals(this.receiver)) {
      return next(new Error('Sender and receiver cannot be the same'));
    }
  }
  next();
});

// Populate sender and receiver on find
transactionSchema.pre(/^find/, function (next) {
  this.populate('sender', 'name email accountNumber').populate(
    'receiver',
    'name email accountNumber'
  );
  next();
});

// Virtual for formatted timestamp
transactionSchema.virtual('formattedDate').get(function () {
  return this.timestamp.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
});

module.exports = mongoose.model('Transaction', transactionSchema);
