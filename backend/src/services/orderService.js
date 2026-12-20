const Order = require('../models/Order');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const db = require('../config/db');

class OrderService {
  /**
   * Calculate checkout totals with delivery fee, discount, and tax
   */
  static calculatePricing({ items, couponCode = null }) {
    const subtotal = items.reduce((sum, item) => {
      const price = item.numericPrice ||
                    (item.product && item.product.numericPrice) ||
                    parseFloat(String(item.price || (item.product && item.product.price) || 0).replace('$', '')) || 0;
      return sum + (price * item.quantity);
    }, 0);

    let deliveryFee = subtotal > 40 || subtotal === 0 ? 0 : 3.50; // Free delivery over $40
    let discount = 0;
    let appliedCoupon = null;

    if (couponCode) {
      const coupon = db.coupons.find(c => c.code.toUpperCase() === couponCode.trim().toUpperCase());
      if (coupon) {
        if (coupon.freeDelivery) {
          deliveryFee = 0;
          appliedCoupon = coupon;
        } else if (coupon.discountPercent) {
          discount = (subtotal * coupon.discountPercent) / 100;
          if (coupon.maxDiscount && discount > coupon.maxDiscount) {
            discount = coupon.maxDiscount;
          }
          appliedCoupon = coupon;
        } else if (coupon.discountAmount && subtotal >= (coupon.minOrder || 0)) {
          discount = coupon.discountAmount;
          appliedCoupon = coupon;
        }
      }
    }

    const taxableAmount = Math.max(0, subtotal - discount);
    const tax = taxableAmount > 0 ? parseFloat((taxableAmount * 0.05).toFixed(2)) : 0; // 5% tax
    const total = parseFloat((taxableAmount + deliveryFee + tax).toFixed(2));

    return {
      subtotal: parseFloat(subtotal.toFixed(2)),
      deliveryFee: parseFloat(deliveryFee.toFixed(2)),
      discount: parseFloat(discount.toFixed(2)),
      tax: parseFloat(tax.toFixed(2)),
      total: Math.max(0, total),
      couponCode: appliedCoupon ? appliedCoupon.code : null,
      couponDescription: appliedCoupon ? appliedCoupon.description : null
    };
  }

  static async placeOrder(orderData) {
    const pricing = this.calculatePricing({
      items: orderData.items,
      couponCode: orderData.couponCode
    });

    const order = await Order.create({
      userId: orderData.userId,
      customer: orderData.customer,
      items: orderData.items,
      pricing,
      paymentMethod: orderData.paymentMethod,
      paymentStatus: orderData.paymentStatus || 'Pending',
      razorpayOrderId: orderData.razorpayOrderId,
      razorpayPaymentId: orderData.razorpayPaymentId,
      transactionId: orderData.razorpayPaymentId || null
    });

    // Save latest contact & delivery address to user profile if signed in
    if (orderData.userId && orderData.customer) {
      try {
        await User.updateProfile(orderData.userId, {
          phone: orderData.customer.phone,
          address: {
            street: orderData.customer.address,
            city: orderData.customer.city || '',
            pincode: orderData.customer.pincode || ''
          }
        });
      } catch (err) {
        console.warn('[OrderService] User profile sync skipped:', err.message);
      }
    }

    // If order already carries a completed gateway payment (e.g., Razorpay handler), log transaction
    if (orderData.razorpayPaymentId && orderData.paymentStatus === 'Successful') {
      await Transaction.create({
        transactionId: orderData.razorpayPaymentId,
        orderId: order.id,
        userId: order.userId,
        customerEmail: order.customer.email,
        customerName: order.customer.name,
        customerPhone: order.customer.phone,
        method: orderData.paymentMethod,
        amount: order.pricing.total,
        currency: 'INR',
        status: 'Successful',
        gatewayOrderId: orderData.razorpayOrderId,
        gatewayPaymentId: orderData.razorpayPaymentId
      });
    }

    return order;
  }
}

module.exports = OrderService;
