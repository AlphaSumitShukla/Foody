const OrderService = require('../services/orderService');
const Order = require('../models/Order');
const EmailService = require('../services/emailService');

exports.createOrder = async (req, res, next) => {
  try {
    const { customer, items, paymentMethod, couponCode, paymentStatus, razorpayOrderId, razorpayPaymentId } = req.body;

    if (!customer || !customer.name || !customer.phone || !customer.address) {
      return res.status(400).json({
        success: false,
        message: 'Customer name, phone, and delivery address are required'
      });
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one item is required to place an order'
      });
    }

    if (!paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Payment method is required'
      });
    }

    const order = await OrderService.placeOrder({
      userId: req.user?.id || null,
      customer,
      items,
      paymentMethod,
      couponCode,
      paymentStatus: paymentMethod === 'cod' ? 'Pending' : (paymentStatus || 'Pending'),
      razorpayOrderId,
      razorpayPaymentId
    });

    const isOrderConfirmed =
      order.payment?.method === 'cod' ||
      order.payment?.status === 'Successful' ||
      order.orderStatus === 'Confirmed' ||
      order.orderStatus === 'Preparing';

    if (isOrderConfirmed) {
      try {
        await EmailService.sendOrderConfirmationEmailForOrder(order.id);
      } catch (emailError) {
        console.error('[OrderController] Order confirmation email error:', emailError.message);
      }
    }

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: order
    });
  } catch (error) {
    next(error);
  }
};

exports.getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const order = await Order.getById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: `Order ${id} not found`
      });
    }

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    next(error);
  }
};

exports.getOrders = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.query.userId || null;
    const email = req.user?.email || req.query.email || null;
    const orders = await Order.getAll({ userId, email });

    res.json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (error) {
    next(error);
  }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const requestedStatus = req.body.status || req.body.orderStatus;

    if (!requestedStatus) {
      return res.status(400).json({
        success: false,
        message: 'Order status is required'
      });
    }

    const result = await Order.updateStatus(id, requestedStatus);
    if (!result) {
      return res.status(404).json({
        success: false,
        message: `Order ${id} not found`
      });
    }

    if (result.transitionedToDelivered) {
      try {
        await EmailService.sendOrderDeliveredEmailForOrder(result.order.id);
      } catch (emailError) {
        console.error('[OrderController] Order delivery email error:', emailError.message);
      }
    }

    res.json({
      success: true,
      message: `Order status updated to ${result.order.orderStatus}`,
      data: result.order
    });
  } catch (error) {
    if (error.message.includes('Invalid order status')) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
    next(error);
  }
};
