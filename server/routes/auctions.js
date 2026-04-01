const express = require('express');
const router = express.Router();
const {
  getAuctions,
  getAuctionById,
  createAuction,
  deleteAuction,
} = require('../controllers/auctionController');
const { protect } = require('../middleware/auth');

router.get('/', getAuctions);
router.get('/:id', getAuctionById);
router.post('/', protect, createAuction);
router.delete('/:id', protect, deleteAuction);

module.exports = router;
