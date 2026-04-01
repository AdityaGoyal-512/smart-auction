const Bid = require('../models/Bid');
const Auction = require('../models/Auction');

// @desc    Get bids for an auction
// @route   GET /api/bids/:auctionId
const getBidsForAuction = async (req, res) => {
  try {
    const bids = await Bid.find({ auction: req.params.auctionId })
      .populate('bidder', 'username')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(bids);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Place a bid (REST fallback; primary path is Socket.IO)
// @route   POST /api/bids
const placeBid = async (req, res) => {
  try {
    const { auctionId, amount } = req.body;

    const auction = await Auction.findById(auctionId);
    if (!auction) {
      return res.status(404).json({ message: 'Auction not found' });
    }

    if (auction.status !== 'active') {
      return res.status(400).json({ message: 'Auction is not active' });
    }

    if (amount <= auction.currentPrice) {
      return res.status(400).json({ message: 'Bid must be higher than current price' });
    }

    // Self-bidding check
    if (auction.creator.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot bid on your own auction' });
    }

    // Atomic update — only succeeds if amount > currentPrice
    const updated = await Auction.findOneAndUpdate(
      { _id: auctionId, currentPrice: { $lt: amount } },
      {
        currentPrice: amount,
        highestBidder: req.user._id,
        $inc: { bidCount: 1 },
      },
      { new: true }
    );

    if (!updated) {
      return res.status(400).json({ message: 'Bid too low or auction was updated' });
    }

    const bid = await Bid.create({
      auction: auctionId,
      bidder: req.user._id,
      amount,
    });

    const populatedBid = await bid.populate('bidder', 'username');

    res.status(201).json(populatedBid);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getBidsForAuction, placeBid };
