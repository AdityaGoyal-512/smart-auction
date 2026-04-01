const express = require('express');
const router = express.Router();
const { getAnalytics, getSuspicious, toggleUserFlag } = require('../controllers/adminController');
const { protect, admin } = require('../middleware/auth');

router.get('/analytics', protect, admin, getAnalytics);
router.get('/suspicious', protect, admin, getSuspicious);
router.put('/users/:id/flag', protect, admin, toggleUserFlag);

module.exports = router;
