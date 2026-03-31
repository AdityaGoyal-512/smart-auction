const mongoose = require('mongoose');

const bidSchema = new mongoose.Schema({
  auction: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Auction',
    required: true,
  },
  bidder: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  flagged: {
    type: Boolean,
    default: false,
  },
  reason: {
    type: String, // Reason for flagging as suspicious
  },
}, { timestamps: true });

// Ensure bid amount is greater than currentPrice in application logic/validators
module.exports = mongoose.model('Bid', bidSchema);
