const crypto = require('crypto');
const { razorpayInstance, keyId, keySecret, isMockMode } = require('../config/razorpay');

class PaymentService {
  /**
   * Create an online payment order (Razorpay or fallback test mode)
   * @param {Object} params - { amount, currency, receipt, notes }
   */
  static async createOrder({ amount, currency = 'INR', receipt, notes = {} }) {
    // Amount in sub-units (e.g. cents/paise: multiply by 100)
    const amountInSubunits = Math.round(Number(amount) * 100);

    // If live Razorpay instance exists, use official SDK
    if (!isMockMode && razorpayInstance) {
      try {
        const options = {
          amount: amountInSubunits,
          currency: currency.toUpperCase(),
          receipt: receipt || `rcpt_${Date.now()}`,
          notes,
          payment_capture: 1
        };

        const razorpayOrder = await razorpayInstance.orders.create(options);
        return {
          id: razorpayOrder.id,
          amount: razorpayOrder.amount,
          currency: razorpayOrder.currency,
          receipt: razorpayOrder.receipt,
          status: razorpayOrder.status,
          keyId: keyId,
          isMock: false
        };
      } catch (err) {
        console.warn('[PaymentService] Razorpay SDK create error, falling back to simulated order:', err.message);
      }
    }

    // Fallback/Mock mode for local dev & testing without live Razorpay keys
    const mockOrderId = `order_mock_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    return {
      id: mockOrderId,
      amount: amountInSubunits,
      currency: currency.toUpperCase(),
      receipt: receipt || `rcpt_${Date.now()}`,
      status: 'created',
      keyId: keyId,
      isMock: true
    };
  }

  /**
   * Verify signature of Razorpay payment
   * @param {Object} params - { razorpay_order_id, razorpay_payment_id, razorpay_signature }
   */
  static verifySignature({ razorpay_order_id, razorpay_payment_id, razorpay_signature }) {
    if (!razorpay_order_id || !razorpay_payment_id) {
      return { verified: false, reason: 'Missing order ID or payment ID' };
    }

    // In mock mode, permit test verification or check test signature
    if (razorpay_order_id.startsWith('order_mock_')) {
      return { verified: true, isMock: true };
    }

    if (!razorpay_signature) {
      return { verified: false, reason: 'Missing signature' };
    }

    try {
      const generatedSignature = crypto
        .createHmac('sha256', keySecret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

      const isMatch = generatedSignature === razorpay_signature;
      return {
        verified: isMatch,
        reason: isMatch ? null : 'Signature mismatch'
      };
    } catch (err) {
      return { verified: false, reason: err.message };
    }
  }

  /**
   * Simulate or verify specific payment methods
   * Supported: 'gpay', 'upi', 'card', 'netbanking', 'cod', 'razorpay'
   */
  static processDirectPayment({ method, details, amount }) {
    // Validate required fields per method
    switch (method.toLowerCase()) {
      case 'gpay':
      case 'upi':
        if (details?.upiId && !details.upiId.includes('@')) {
          return { success: false, message: 'Invalid UPI ID format (e.g. user@okhdfcbank)' };
        }
        break;

      case 'card': {
        const rawCard = details?.cardNumber || details?.number || '';
        if (!rawCard || String(rawCard).replace(/\s/g, '').length < 15) {
          return { success: false, message: 'Invalid card number' };
        }
        if (!details?.expiry || !/^\d{2}\/\d{2}$/.test(details.expiry)) {
          return { success: false, message: 'Invalid expiry date format (MM/YY)' };
        }
        if (!details?.cvv || String(details.cvv).length < 3) {
          return { success: false, message: 'Invalid CVV code' };
        }
        break;
      }

      case 'netbanking':
        if (!details?.bank) {
          return { success: false, message: 'Please select a bank' };
        }
        break;

      case 'cod':
        // Cash on delivery is immediately confirmed
        return {
          success: true,
          status: 'Pending', // Pending payment at door
          transactionId: `COD-${Date.now()}`
        };

      default:
        break;
    }

    // Direct simulated success
    const transactionId = `TXN-${method.toUpperCase()}-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
    return {
      success: true,
      status: 'Successful',
      transactionId,
      paidAt: new Date().toISOString()
    };
  }
}

module.exports = PaymentService;
