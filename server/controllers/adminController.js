const Auction = require('../models/Auction');
const Bid = require('../models/Bid');
const User = require('../models/User');

// @desc    Get analytics data
// @route   GET /api/admin/analytics
const getAnalytics = async (req, res) => {
  try {
    const totalAuctions = await Auction.countDocuments();
    const activeAuctions = await Auction.countDocuments({ status: 'active' });
    const endedAuctions = await Auction.countDocuments({ status: 'ended' });
    const totalBids = await Bid.countDocuments();
    const totalUsers = await User.countDocuments();
    const flaggedUsers = await User.countDocuments({ flagged: true });
    const flaggedBids = await Bid.countDocuments({ flagged: true });

    // Top 5 auctions by bid count
    const topAuctions = await Auction.find()
      .sort({ bidCount: -1 })
      .limit(5)
      .populate('creator', 'username')
      .select('title bidCount currentPrice status');

    // Bid volume per day (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const bidTrends = await Bid.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
          totalAmount: { $sum: '$amount' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      totalAuctions,
      activeAuctions,
      endedAuctions,
      totalBids,
      totalUsers,
      flaggedUsers,
      flaggedBids,
      topAuctions,
      bidTrends,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get suspicious / flagged bids
// @route   GET /api/admin/suspicious
const getSuspicious = async (req, res) => {
  try {
    const flaggedBidsList = await Bid.find({ flagged: true })
      .populate('bidder', 'username email flagged')
      .populate('auction', 'title')
      .sort({ createdAt: -1 })
      .limit(100);

    const flaggedUsersList = await User.find({ flagged: true }).select(
      'username email flagged createdAt'
    );

    res.json({ flaggedBids: flaggedBidsList, flaggedUsers: flaggedUsersList });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Toggle user flag
// @route   PUT /api/admin/users/:id/flag
const toggleUserFlag = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.flagged = !user.flagged;
    await user.save();

    res.json({ _id: user._id, username: user.username, flagged: user.flagged });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getAnalytics, getSuspicious, toggleUserFlag };
