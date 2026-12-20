const PaymentService = require('../services/paymentService');
const Order = require('../models/Order');
const Transaction = require('../models/Transaction');
const EmailService = require('../services/emailService');

/**
 * Create an online payment order (Razorpay)
 */
exports.createPaymentOrder = async (req, res, next) => {
  try {
    const { amount, currency = 'INR', receipt, notes } = req.body;

    if (!amount || Number(amount) <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid order amount is required'
      });
    }

    const orderData = await PaymentService.createOrder({
      amount,
      currency,
      receipt: receipt || `rcpt_${Date.now()}`,
      notes
    });

    res.json({
      success: true,
      message: 'Payment order created',
      data: orderData
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Verify Razorpay payment signature
 */
exports.verifyPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;

    const verification = PaymentService.verifySignature({
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    });

    const existingOrder = orderId ? await Order.getById(orderId) : null;

    if (!verification.verified) {
      if (orderId && existingOrder) {
        await Order.updatePaymentStatus(orderId, {
          status: 'Failed',
          failureReason: verification.reason || 'Payment verification failed'
        });

        await Transaction.create({
          transactionId: razorpay_payment_id || `TXN-FAIL-${Date.now()}`,
          orderId,
          userId: req.user?.id || existingOrder.userId,
          customerEmail: existingOrder.customer?.email || req.user?.email || '',
          customerName: existingOrder.customer?.name || req.user?.name || '',
          customerPhone: existingOrder.customer?.phone || '',
          method: 'razorpay',
          amount: existingOrder.pricing?.total || 0,
          currency: 'INR',
          status: 'Failed',
          gatewayOrderId: razorpay_order_id,
          gatewayPaymentId: razorpay_payment_id,
          failureReason: verification.reason || 'Payment verification failed'
        });
      }

      return res.status(400).json({
        success: false,
        status: 'Failed',
        message: verification.reason || 'Payment verification failed'
      });
    }

    let updatedOrder = null;
    if (orderId && existingOrder) {
      updatedOrder = await Order.updatePaymentStatus(orderId, {
        status: 'Successful',
        paymentId: razorpay_payment_id,
        transactionId: razorpay_payment_id
      });

      await Transaction.create({
        transactionId: razorpay_payment_id,
        orderId,
        userId: req.user?.id || existingOrder.userId,
        customerEmail: existingOrder.customer?.email || req.user?.email || '',
        customerName: existingOrder.customer?.name || req.user?.name || '',
        customerPhone: existingOrder.customer?.phone || '',
        method: 'razorpay',
        amount: existingOrder.pricing?.total || 0,
        currency: 'INR',
        status: 'Successful',
        gatewayOrderId: razorpay_order_id,
        gatewayPaymentId: razorpay_payment_id
      });

      try {
        await EmailService.sendOrderConfirmationEmailForOrder(orderId);
      } catch (emailError) {
        console.error('[PaymentController] Order confirmation email error:', emailError.message);
      }
    }

    res.json({
      success: true,
      status: 'Successful',
      message: 'Payment verified successfully',
      data: {
        paymentId: razorpay_payment_id,
        orderId: orderId,
        order: updatedOrder
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Process direct payment (GPay, UPI, Card, Net Banking, COD)
 */
exports.processDirectPayment = async (req, res, next) => {
  try {
    const { orderId, method, details, amount } = req.body;

    if (!orderId || !method) {
      return res.status(400).json({
        success: false,
        message: 'Order ID and payment method are required'
      });
    }

    const order = await Order.getById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: `Order ${orderId} not found`
      });
    }

    const result = PaymentService.processDirectPayment({ method, details, amount });

    if (!result.success) {
      await Order.updatePaymentStatus(orderId, {
        status: 'Failed',
        failureReason: result.message
      });

      await Transaction.create({
        transactionId: `TXN-FAIL-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`,
        orderId,
        userId: req.user?.id || order.userId,
        customerEmail: order.customer?.email || req.user?.email || '',
        customerName: order.customer?.name || req.user?.name || '',
        customerPhone: order.customer?.phone || '',
        method,
        amount: amount || order.pricing?.total || 0,
        currency: 'USD',
        status: 'Failed',
        details,
        failureReason: result.message
      });

      return res.status(400).json({
        success: false,
        status: 'Failed',
        message: result.message
      });
    }

    const updatedOrder = await Order.updatePaymentStatus(orderId, {
      status: result.status,
      paymentId: result.transactionId,
      transactionId: result.transactionId
    });

    const transaction = await Transaction.create({
      transactionId: result.transactionId,
      orderId,
      userId: req.user?.id || order.userId,
      customerEmail: order.customer?.email || req.user?.email || '',
      customerName: order.customer?.name || req.user?.name || '',
      customerPhone: order.customer?.phone || '',
      method,
      amount: amount || order.pricing?.total || 0,
      currency: 'USD',
      status: result.status,
      gatewayPaymentId: result.transactionId,
      details
    });

    try {
      await EmailService.sendOrderConfirmationEmailForOrder(orderId);
    } catch (emailError) {
      console.error('[PaymentController] Order confirmation email error:', emailError.message);
    }

    res.json({
      success: true,
      status: result.status,
      message: method === 'cod' ? 'Order confirmed! Pay on delivery.' : 'Payment successful!',
      data: {
        transactionId: result.transactionId,
        transaction,
        order: updatedOrder
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get payment status for an order
 */
exports.getPaymentStatus = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const order = await Order.getById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: `Order ${orderId} not found`
      });
    }

    res.json({
      success: true,
      data: {
        orderId: order.id,
        status: order.payment.status,
        method: order.payment.method,
        transactionId: order.payment.transactionId || order.payment.razorpayPaymentId,
        paidAt: order.payment.paidAt,
        failureReason: order.payment.failureReason || null,
        amount: order.pricing.total
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get transactions for the authenticated user or by orderId / email
 */
exports.getTransactions = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.query.userId || null;
    const email = req.user?.email || req.query.email || null;
    const orderId = req.query.orderId || null;

    const transactions = await Transaction.getAll({ userId, email, orderId });
    res.json({
      success: true,
      count: transactions.length,
      data: transactions
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get supported payment methods
 */
exports.getSupportedMethods = (req, res) => {
  res.json({
    success: true,
    data: [
      { id: 'gpay', name: 'Google Pay', description: 'Fast & secure UPI payment via Google Pay', icon: 'fa-brands fa-google-pay' },
      { id: 'upi', name: 'UPI', description: 'PhonePe, Paytm, BHIM, or any UPI App / QR', icon: 'fa-solid fa-qrcode' },
      { id: 'card', name: 'Credit / Debit Card', description: 'Visa, MasterCard, RuPay, Maestro', icon: 'fa-regular fa-credit-card' },
      { id: 'netbanking', name: 'Net Banking', description: 'All major Indian banks supported', icon: 'fa-solid fa-building-columns' },
      { id: 'cod', name: 'Cash on Delivery', description: 'Pay with cash upon delivery', icon: 'fa-solid fa-money-bill-wave' },
      { id: 'razorpay', name: 'Razorpay Gateway', description: 'Cards, Netbanking, Wallets & more', icon: 'fa-solid fa-shield-halved' }
    ]
  });
};
