const Bid = require('../models/Bid');
const Auction = require('../models/Auction');

/**
 * Rule-based fraud detection engine.
 * Checks bids against a set of rules and returns a result.
 *
 * @param {Object} params
 * @param {string} params.auctionId
 * @param {string} params.bidderId
 * @param {number} params.amount
 * @returns {Promise<{ suspicious: boolean, reasons: string[] }>}
 */
const checkBid = async ({ auctionId, bidderId, amount }) => {
  const reasons = [];

  // ---------- Rule 1: Self-bidding ----------
  const auction = await Auction.findById(auctionId);
  if (auction && auction.creator.toString() === bidderId.toString()) {
    reasons.push('Self-bidding: bidder is the auction creator');
    return { suspicious: true, reasons, reject: true };
  }

  // ---------- Rule 2: Rapid bids (>5 within 10 seconds) ----------
  const tenSecondsAgo = new Date(Date.now() - 10_000);
  const recentBids = await Bid.countDocuments({
    bidder: bidderId,
    auction: auctionId,
    createdAt: { $gte: tenSecondsAgo },
  });

  if (recentBids >= 5) {
    reasons.push('Rapid bidding: more than 5 bids in 10 seconds');
  }

  // ---------- Rule 3: Unusual price jump ----------
  // If bid > 3× the average increment, flag it
  const lastBids = await Bid.find({ auction: auctionId })
    .sort({ createdAt: -1 })
    .limit(10);

  if (lastBids.length >= 2) {
    const increments = [];
    for (let i = 0; i < lastBids.length - 1; i++) {
      increments.push(lastBids[i].amount - lastBids[i + 1].amount);
    }
    const avgIncrement = increments.reduce((a, b) => a + b, 0) / increments.length;

    const currentIncrement = amount - (auction ? auction.currentPrice : 0);
    if (avgIncrement > 0 && currentIncrement > avgIncrement * 3) {
      reasons.push(
        `Unusual jump: bid increment ($${currentIncrement.toFixed(2)}) is >3× average ($${avgIncrement.toFixed(2)})`
      );
    }
  }

  return {
    suspicious: reasons.length > 0,
    reasons,
    reject: false, // Only self-bidding is an outright rejection
  };
};

module.exports = { checkBid };
