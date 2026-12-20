const OrderService = require('../services/orderService');
const db = require('../config/db');

exports.calculateSummary = (req, res, next) => {
  try {
    const { items, couponCode } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Items array is required for checkout calculation'
      });
    }

    const summary = OrderService.calculatePricing({ items, couponCode });

    res.json({
      success: true,
      data: summary
    });
  } catch (error) {
    next(error);
  }
};

exports.applyCoupon = (req, res, next) => {
  try {
    const { code, subtotal } = req.body;

    if (!code) {
      return res.status(400).json({
        success: false,
        message: 'Coupon code is required'
      });
    }

    const coupon = db.coupons.find(c => c.code.toUpperCase() === code.trim().toUpperCase());

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: 'Invalid coupon code. Try FOODY20 or WELCOME5'
      });
    }

    if (coupon.minOrder && subtotal && subtotal < coupon.minOrder) {
      return res.status(400).json({
        success: false,
        message: `This coupon requires a minimum order of $${coupon.minOrder}`
      });
    }

    res.json({
      success: true,
      message: `Coupon ${coupon.code} applied!`,
      data: coupon
    });
  } catch (error) {
    next(error);
  }
};

exports.getAvailableCoupons = (req, res) => {
  res.json({
    success: true,
    data: db.coupons
  });
};
