const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.post('/create-order', authMiddleware, paymentController.createPaymentOrder);
router.post('/verify', authMiddleware, paymentController.verifyPayment);
router.post('/process-direct', authMiddleware, paymentController.processDirectPayment);
router.get('/transactions', authMiddleware, paymentController.getTransactions);
router.get('/status/:orderId', paymentController.getPaymentStatus);
router.get('/methods', paymentController.getSupportedMethods);

module.exports = router;
