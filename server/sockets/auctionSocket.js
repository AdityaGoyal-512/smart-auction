const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Auction = require('../models/Auction');
const Bid = require('../models/Bid');
const { checkBid } = require('../services/fraudDetection');

/**
 * Initialise Socket.IO event handlers.
 * @param {import('socket.io').Server} io
 */
const initSocketHandlers = (io) => {
  io.on('connection', (socket) => {
    console.log(`[Socket] Connected: ${socket.id}`);

    // ——— Authenticate on connection (optional token handshake) ———
    let currentUser = null;

    socket.on('authenticate', async (token) => {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
        currentUser = await User.findById(decoded.id).select('-password');
        socket.emit('authenticated', { userId: currentUser._id, username: currentUser.username });
      } catch {
        socket.emit('authError', { message: 'Invalid token' });
      }
    });

    // ——— Join an auction room ———
    socket.on('joinAuction', (auctionId) => {
      socket.join(auctionId);
      console.log(`[Socket] ${socket.id} joined room ${auctionId}`);
    });

    // ——— Leave an auction room ———
    socket.on('leaveAuction', (auctionId) => {
      socket.leave(auctionId);
      console.log(`[Socket] ${socket.id} left room ${auctionId}`);
    });

    // ——— Place a bid ———
    socket.on('placeBid', async ({ auctionId, amount, token }) => {
      try {
        // Authenticate if not already
        if (!currentUser && token) {
          const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
          currentUser = await User.findById(decoded.id).select('-password');
        }

        if (!currentUser) {
          return socket.emit('bidError', { message: 'Not authenticated' });
        }

        const auction = await Auction.findById(auctionId);
        if (!auction) {
          return socket.emit('bidError', { message: 'Auction not found' });
        }

        if (auction.status !== 'active') {
          return socket.emit('bidError', { message: 'Auction is not active' });
        }

        if (amount <= auction.currentPrice) {
          return socket.emit('bidError', { message: 'Bid must be higher than current price' });
        }

        // Fraud detection
        const fraudResult = await checkBid({
          auctionId,
          bidderId: currentUser._id,
          amount,
        });

        if (fraudResult.reject) {
          return socket.emit('bidError', { message: fraudResult.reasons.join('; ') });
        }

        // Atomic update
        const previousBidder = auction.highestBidder;
        const updated = await Auction.findOneAndUpdate(
          { _id: auctionId, currentPrice: { $lt: amount } },
          {
            currentPrice: amount,
            highestBidder: currentUser._id,
            $inc: { bidCount: 1 },
          },
          { new: true }
        ).populate('highestBidder', 'username');

        if (!updated) {
          return socket.emit('bidError', { message: 'Bid was outpaced by another bidder' });
        }

        // Create bid record
        const bid = await Bid.create({
          auction: auctionId,
          bidder: currentUser._id,
          amount,
          flagged: fraudResult.suspicious,
          reason: fraudResult.suspicious ? fraudResult.reasons.join('; ') : undefined,
        });

        const populatedBid = await bid.populate('bidder', 'username');

        // Broadcast to all in the room
        io.to(auctionId).emit('newBid', {
          bid: populatedBid,
          currentPrice: updated.currentPrice,
          highestBidder: {
            _id: currentUser._id,
            username: currentUser.username,
          },
          bidCount: updated.bidCount,
        });

        // Notify previous highest bidder that they've been outbid
        if (previousBidder && previousBidder.toString() !== currentUser._id.toString()) {
          io.to(auctionId).emit('outbid', {
            auctionId,
            auctionTitle: updated.title,
            outbidUserId: previousBidder.toString(),
            newAmount: amount,
            newBidder: currentUser.username,
          });
        }

        // If suspicious, notify admins
        if (fraudResult.suspicious) {
          io.emit('suspiciousActivity', {
            auctionId,
            bidId: bid._id,
            reasons: fraudResult.reasons,
            bidder: currentUser.username,
          });
        }
      } catch (error) {
        console.error('[Socket] Bid error:', error.message);
        socket.emit('bidError', { message: 'Server error processing bid' });
      }
    });

    // ——— Request server time (for countdown sync) ———
    socket.on('getServerTime', () => {
      socket.emit('serverTime', { time: new Date().toISOString() });
    });

    socket.on('disconnect', () => {
      console.log(`[Socket] Disconnected: ${socket.id}`);
    });
  });
};

module.exports = { initSocketHandlers };
