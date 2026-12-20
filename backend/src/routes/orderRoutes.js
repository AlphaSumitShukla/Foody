const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.post('/', authMiddleware, orderController.createOrder);
router.get('/', authMiddleware, orderController.getOrders);
router.get('/:id', orderController.getOrderById);
router.patch('/:id/status', authMiddleware, orderController.updateOrderStatus);
router.put('/:id/status', authMiddleware, orderController.updateOrderStatus);

module.exports = router;
