const Coupon = require('../models/Coupon');

// @desc    Create a Coupon (Admin only)
// @route   POST /api/coupons
// @access  Private/Admin
exports.createCoupon = async (req, res, next) => {
  try {
    const { code, discountType, discountAmount, minPurchase, expiryDate } = req.body;

    const couponExists = await Coupon.findOne({ code: code.toUpperCase() });
    if (couponExists) {
      return res.status(400).json({ success: false, message: 'Coupon code already exists' });
    }

    const coupon = await Coupon.create({
      code,
      discountType,
      discountAmount,
      minPurchase: minPurchase || 0,
      expiryDate: new Date(expiryDate)
    });

    res.status(201).json({ success: true, coupon });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all Coupons (Admin/User list)
// @route   GET /api/coupons
// @access  Private
exports.getCoupons = async (req, res, next) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: coupons.length, coupons });
  } catch (error) {
    next(error);
  }
};

// @desc    Apply coupon and get discount (User)
// @route   POST /api/coupons/apply
// @access  Private
exports.applyCoupon = async (req, res, next) => {
  try {
    const { code, subtotal } = req.body;

    if (!code) {
      return res.status(400).json({ success: false, message: 'Please provide coupon code' });
    }

    const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });

    if (!coupon) {
      return res.status(400).json({ success: false, message: 'Invalid coupon code' });
    }

    // Check expiry
    if (new Date(coupon.expiryDate) < new Date()) {
      return res.status(400).json({ success: false, message: 'Coupon code has expired' });
    }

    // Check min purchase
    if (Number(subtotal) < coupon.minPurchase) {
      return res.status(400).json({
        success: false,
        message: `Minimum purchase of ₹${coupon.minPurchase} required to apply this coupon.`
      });
    }

    // Calculate discount
    let discount = 0;
    if (coupon.discountType === 'percentage') {
      discount = (Number(subtotal) * coupon.discountAmount) / 100;
    } else {
      discount = coupon.discountAmount;
    }

    // Cap discount to subtotal
    if (discount > subtotal) {
      discount = subtotal;
    }

    res.status(200).json({
      success: true,
      message: 'Coupon applied successfully!',
      couponCode: coupon.code,
      discount: Math.round(discount)
    });
  } catch (error) {
    next(error);
  }
};
