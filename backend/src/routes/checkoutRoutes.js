const express = require('express');
const router = express.Router();
const checkoutController = require('../controllers/checkoutController');

router.post('/summary', checkoutController.calculateSummary);
router.post('/apply-coupon', checkoutController.applyCoupon);
router.get('/coupons', checkoutController.getAvailableCoupons);

module.exports = router;
