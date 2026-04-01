const express = require('express');
const router = express.Router();
const { getBidsForAuction, placeBid } = require('../controllers/bidController');
const { protect } = require('../middleware/auth');

router.get('/:auctionId', getBidsForAuction);
router.post('/', protect, placeBid);

module.exports = router;
