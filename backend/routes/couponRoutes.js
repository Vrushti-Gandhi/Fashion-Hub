const express = require('express');
const router = express.Router();
const { createCoupon, getCoupons, applyCoupon } = require('../controllers/couponController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.post('/', protect, adminOnly, createCoupon);
router.get('/', protect, getCoupons);
router.post('/apply', protect, applyCoupon);

module.exports = router;
