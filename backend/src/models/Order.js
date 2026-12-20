const db = require('../config/db');
const { isDbConnected } = require('../config/mongo');
const OrderModel = require('./schemas/OrderModel');

const ALLOWED_ORDER_STATUSES = [
  'Pending Payment',
  'Confirmed',
  'Preparing',
  'Packed',
  'Out for Delivery',
  'Delivered',
  'Cancelled'
];

function normalizeOrderStatus(status) {
  if (!status) return null;
  const match = ALLOWED_ORDER_STATUSES.find(
    s => s.toLowerCase() === String(status).trim().toLowerCase()
  );
  return match || null;
}

function formatOrderDoc(doc) {
  if (!doc) return null;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  return {
    id: obj.orderId,
    userId: obj.userId || null,
    customer: obj.customer,
    items: obj.items,
    pricing: obj.pricing,
    payment: obj.payment,
    orderStatus: obj.orderStatus,
    estimatedDeliveryMinutes: obj.estimatedDeliveryMinutes,
    deliveredAt: obj.deliveredAt instanceof Date ? obj.deliveredAt.toISOString() : (obj.deliveredAt || null),
    createdAt: obj.createdAt instanceof Date ? obj.createdAt.toISOString() : obj.createdAt,
    updatedAt: obj.updatedAt instanceof Date ? obj.updatedAt.toISOString() : obj.updatedAt
  };
}

class Order {
  static async create({
    userId = null,
    customer,
    items,
    pricing,
    paymentMethod,
    paymentStatus = 'Pending',
    razorpayOrderId = null,
    razorpayPaymentId = null,
    transactionId = null
  }) {
    const orderId = `ORD-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const orderStatus =
      paymentStatus === 'Successful'
        ? 'Preparing'
        : paymentStatus === 'Pending' && paymentMethod === 'cod'
        ? 'Confirmed'
        : 'Pending Payment';

    const orderPayload = {
      orderId,
      userId,
      customer: {
        name: customer.name,
        email: customer.email || '',
        phone: customer.phone,
        address: customer.address,
        city: customer.city || 'Local Delivery',
        pincode: customer.pincode || '',
        notes: customer.notes || ''
      },
      items: items.map(item => ({
        id: item.product ? item.product.id : item.id,
        name: item.product ? item.product.name : item.name,
        price: item.product ? item.product.price : item.price,
        numericPrice: item.product ? item.product.numericPrice : item.numericPrice,
        image: item.product ? item.product.image : item.image,
        quantity: item.quantity
      })),
      pricing: {
        subtotal: pricing.subtotal,
        deliveryFee: pricing.deliveryFee || 0,
        discount: pricing.discount || 0,
        tax: pricing.tax || 0,
        total: pricing.total,
        couponCode: pricing.couponCode || null
      },
      payment: {
        method: paymentMethod,
        status: paymentStatus,
        razorpayOrderId,
        razorpayPaymentId,
        transactionId,
        paidAt: paymentStatus === 'Successful' ? new Date() : null
      },
      orderStatus,
      estimatedDeliveryMinutes: 30
    };

    if (isDbConnected()) {
      const doc = await OrderModel.create(orderPayload);
      return formatOrderDoc(doc);
    }

    const memOrder = {
      ...orderPayload,
      id: orderId,
      payment: {
        ...orderPayload.payment,
        paidAt: paymentStatus === 'Successful' ? new Date().toISOString() : null
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    delete memOrder.orderId;
    db.orders.unshift(memOrder);
    return memOrder;
  }

  static async getById(orderId) {
    if (isDbConnected()) {
      const doc = await OrderModel.findOne({ orderId }).lean();
      return formatOrderDoc(doc);
    }
    return db.orders.find(o => o.id === orderId) || null;
  }

  static async getByRazorpayOrderId(razorpayOrderId) {
    if (isDbConnected()) {
      const doc = await OrderModel.findOne({ 'payment.razorpayOrderId': razorpayOrderId }).lean();
      return formatOrderDoc(doc);
    }
    return db.orders.find(o => o.payment.razorpayOrderId === razorpayOrderId) || null;
  }

  static async getAll({ userId, email, limit = 50 } = {}) {
    if (isDbConnected()) {
      const filter = {};
      if (userId && email) {
        filter.$or = [{ userId }, { 'customer.email': email.toLowerCase() }];
      } else if (userId) {
        filter.userId = userId;
      } else if (email) {
        filter['customer.email'] = email.toLowerCase();
      }
      const docs = await OrderModel.find(filter).sort({ createdAt: -1 }).limit(limit).lean();
      return docs.map(formatOrderDoc);
    }

    let list = [...db.orders];
    if (userId || email) {
      list = list.filter(
        o =>
          (userId && o.userId === userId) ||
          (email && o.customer?.email?.toLowerCase() === email.toLowerCase())
      );
    }
    return list.slice(0, limit);
  }

  static async updatePaymentStatus(orderId, { status, paymentId, transactionId = null, failureReason = null }) {
    if (isDbConnected()) {
      const update = {
        'payment.status': status
      };
      if (paymentId) {
        update['payment.razorpayPaymentId'] = paymentId;
      }
      if (transactionId) {
        update['payment.transactionId'] = transactionId;
      }
      if (failureReason) {
        update['payment.failureReason'] = failureReason;
      }
      if (status === 'Successful') {
        update['payment.paidAt'] = new Date();
        update.orderStatus = 'Preparing';
      } else if (status === 'Failed') {
        update.orderStatus = 'Payment Failed';
      }

      const doc = await OrderModel.findOneAndUpdate(
        { orderId },
        { $set: update },
        { returnDocument: 'after' }
      ).lean();

      if (!doc) {
        throw new Error(`Order ${orderId} not found`);
      }
      return formatOrderDoc(doc);
    }

    const order = db.orders.find(o => o.id === orderId);
    if (!order) {
      throw new Error(`Order ${orderId} not found`);
    }

    order.payment.status = status;
    if (paymentId) {
      order.payment.razorpayPaymentId = paymentId;
    }
    if (transactionId) {
      order.payment.transactionId = transactionId;
    }
    if (failureReason) {
      order.payment.failureReason = failureReason;
    }
    if (status === 'Successful') {
      order.payment.paidAt = new Date().toISOString();
      order.orderStatus = 'Preparing';
    } else if (status === 'Failed') {
      order.orderStatus = 'Payment Failed';
    }

    order.updatedAt = new Date().toISOString();
    return order;
  }

  static async claimConfirmationEmail(orderId) {
    if (!orderId) return false;
    if (isDbConnected()) {
      try {
        const claimed = await OrderModel.findOneAndUpdate(
          { orderId, confirmationEmailSent: { $ne: true } },
          { $set: { confirmationEmailSent: true, confirmationEmailSentAt: new Date(), confirmationEmailError: null } },
          { returnDocument: 'after' }
        );
        return Boolean(claimed);
      } catch {
        return false;
      }
    }

    const order = db.orders.find(o => o.id === orderId);
    if (!order || order.confirmationEmailSent) return false;
    order.confirmationEmailSent = true;
    order.confirmationEmailSentAt = new Date().toISOString();
    order.confirmationEmailError = null;
    return true;
  }

  static async recordConfirmationEmailResult(orderId, { sent, error = null }) {
    if (!orderId) return;
    if (isDbConnected()) {
      try {
        await OrderModel.findOneAndUpdate(
          { orderId },
          {
            $set: {
              confirmationEmailSentAt: sent ? new Date() : null,
              confirmationEmailError: error ? String(error) : null
            }
          }
        );
      } catch {
        // non-fatal
      }
      return;
    }

    const order = db.orders.find(o => o.id === orderId);
    if (order) {
      order.confirmationEmailError = error ? String(error) : null;
      if (sent) order.confirmationEmailSentAt = new Date().toISOString();
    }
  }

  static async updateStatus(orderId, rawStatus) {
    const normalizedStatus = normalizeOrderStatus(rawStatus);
    if (!normalizedStatus) {
      throw new Error(`Invalid order status "${rawStatus}". Allowed: ${ALLOWED_ORDER_STATUSES.join(', ')}`);
    }

    const existing = await this.getById(orderId);
    if (!existing) {
      return null;
    }

    const previousStatus = existing.orderStatus;
    const transitionedToDelivered =
      previousStatus !== 'Delivered' && normalizedStatus === 'Delivered';

    if (isDbConnected()) {
      const update = { orderStatus: normalizedStatus };
      if (normalizedStatus === 'Delivered' && !existing.deliveredAt) {
        update.deliveredAt = new Date();
      }
      const doc = await OrderModel.findOneAndUpdate(
        { orderId },
        { $set: update },
        { returnDocument: 'after' }
      ).lean();
      return {
        order: formatOrderDoc(doc),
        previousStatus,
        transitionedToDelivered
      };
    }

    const memOrder = db.orders.find(o => o.id === orderId);
    if (!memOrder) return null;
    memOrder.orderStatus = normalizedStatus;
    if (normalizedStatus === 'Delivered' && !memOrder.deliveredAt) {
      memOrder.deliveredAt = new Date().toISOString();
    }
    memOrder.updatedAt = new Date().toISOString();
    return {
      order: memOrder,
      previousStatus,
      transitionedToDelivered
    };
  }

  static async claimDeliveryEmail(orderId) {
    if (!orderId) return false;
    if (isDbConnected()) {
      try {
        const claimed = await OrderModel.findOneAndUpdate(
          { orderId, orderStatus: 'Delivered', deliveryEmailSent: { $ne: true } },
          { $set: { deliveryEmailSent: true, deliveryEmailSentAt: new Date(), deliveryEmailError: null } },
          { returnDocument: 'after' }
        );
        return Boolean(claimed);
      } catch {
        return false;
      }
    }

    const order = db.orders.find(o => o.id === orderId);
    if (!order || order.orderStatus !== 'Delivered' || order.deliveryEmailSent) return false;
    order.deliveryEmailSent = true;
    order.deliveryEmailSentAt = new Date().toISOString();
    order.deliveryEmailError = null;
    return true;
  }

  static async recordDeliveryEmailResult(orderId, { sent, error = null }) {
    if (!orderId) return;
    if (isDbConnected()) {
      try {
        await OrderModel.findOneAndUpdate(
          { orderId },
          {
            $set: {
              deliveryEmailSentAt: sent ? new Date() : null,
              deliveryEmailError: error ? String(error) : null
            }
          }
        );
      } catch {
        // non-fatal
      }
      return;
    }

    const order = db.orders.find(o => o.id === orderId);
    if (order) {
      order.deliveryEmailError = error ? String(error) : null;
      if (sent) order.deliveryEmailSentAt = new Date().toISOString();
    }
  }
}

module.exports = Order;
