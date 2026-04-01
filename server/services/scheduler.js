const cron = require('node-cron');
const Auction = require('../models/Auction');

/**
 * Start the auction scheduler.
 * Runs every 10 seconds to transition auction states:
 *   pending → active   (when startTime ≤ now)
 *   active  → ended    (when endTime ≤ now)
 *
 * @param {import('socket.io').Server} io - Socket.IO server instance
 */
const startScheduler = (io) => {
  // Every 10 seconds
  cron.schedule('*/10 * * * * *', async () => {
    const now = new Date();

    try {
      // Activate pending auctions
      const activated = await Auction.updateMany(
        { status: 'pending', startTime: { $lte: now } },
        { $set: { status: 'active' } }
      );

      if (activated.modifiedCount > 0) {
        console.log(`[Scheduler] Activated ${activated.modifiedCount} auction(s)`);
        // Notify all clients
        io.emit('auctionStatusChange', { type: 'activated', count: activated.modifiedCount });
      }

      // End active auctions
      const endedAuctions = await Auction.find({
        status: 'active',
        endTime: { $lte: now },
      }).populate('highestBidder', 'username');

      if (endedAuctions.length > 0) {
        const ids = endedAuctions.map((a) => a._id);
        await Auction.updateMany(
          { _id: { $in: ids } },
          { $set: { status: 'ended' } }
        );

        console.log(`[Scheduler] Ended ${endedAuctions.length} auction(s)`);

        // Emit per-auction end events
        for (const auction of endedAuctions) {
          io.to(auction._id.toString()).emit('auctionEnded', {
            auctionId: auction._id,
            finalPrice: auction.currentPrice,
            winner: auction.highestBidder
              ? {
                  _id: auction.highestBidder._id,
                  username: auction.highestBidder.username,
                }
              : null,
          });
        }

        io.emit('auctionStatusChange', { type: 'ended', count: endedAuctions.length });
      }
    } catch (error) {
      console.error('[Scheduler] Error:', error.message);
    }
  });

  console.log('[Scheduler] Auction scheduler started (every 10s)');
};

module.exports = { startScheduler };
