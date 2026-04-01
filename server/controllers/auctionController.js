const Auction = require('../models/Auction');
const Bid = require('../models/Bid');

// @desc    Get all auctions (with optional status filter)
// @route   GET /api/auctions?status=active
const getAuctions = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) {
      filter.status = req.query.status;
    }

    const auctions = await Auction.find(filter)
      .populate('creator', 'username')
      .populate('highestBidder', 'username')
      .sort({ createdAt: -1 });

    res.json(auctions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get single auction with its bid history
// @route   GET /api/auctions/:id
const getAuctionById = async (req, res) => {
  try {
    const auction = await Auction.findById(req.params.id)
      .populate('creator', 'username email')
      .populate('highestBidder', 'username');

    if (!auction) {
      return res.status(404).json({ message: 'Auction not found' });
    }

    const bids = await Bid.find({ auction: req.params.id })
      .populate('bidder', 'username')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ auction, bids });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create a new auction
// @route   POST /api/auctions
const createAuction = async (req, res) => {
  try {
    const { title, description, startingPrice, startTime, endTime } = req.body;

    // Validate times
    const start = new Date(startTime);
    const end = new Date(endTime);

    if (end <= start) {
      return res.status(400).json({ message: 'End time must be after start time' });
    }

    const auction = await Auction.create({
      title,
      description,
      startingPrice,
      currentPrice: startingPrice,
      creator: req.user._id,
      startTime: start,
      endTime: end,
      status: start <= new Date() ? 'active' : 'pending',
    });

    const populated = await auction.populate('creator', 'username');

    res.status(201).json(populated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete an auction (owner or admin)
// @route   DELETE /api/auctions/:id
const deleteAuction = async (req, res) => {
  try {
    const auction = await Auction.findById(req.params.id);

    if (!auction) {
      return res.status(404).json({ message: 'Auction not found' });
    }

    // Only creator or admin can delete
    if (
      auction.creator.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ message: 'Not authorized to delete this auction' });
    }

    // Don't allow deleting active auctions with bids
    if (auction.status === 'active' && auction.bidCount > 0) {
      return res.status(400).json({ message: 'Cannot delete an active auction with bids' });
    }

    await Bid.deleteMany({ auction: auction._id });
    await Auction.findByIdAndDelete(req.params.id);

    res.json({ message: 'Auction deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getAuctions, getAuctionById, createAuction, deleteAuction };
