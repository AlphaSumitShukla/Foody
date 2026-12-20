const db = require('../config/db');
const { isDbConnected } = require('../config/mongo');
const TransactionModel = require('./schemas/TransactionModel');

function sanitizePaymentDetails(method, details = {}) {
  if (!details) return {};
  const rawCard = details.cardNumber || details.number || '';
  const digits = String(rawCard).replace(/\D/g, '');
  return {
    upiId: details.upiId || null,
    upiApp: details.app || null,
    cardLast4: digits.length >= 4 ? digits.slice(-4) : null,
    cardHolder: details.name || null,
    bank: details.bank || null
  };
}

function formatTransactionDoc(doc) {
  if (!doc) return null;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  return {
    id: obj.transactionId,
    transactionId: obj.transactionId,
    orderId: obj.orderId,
    userId: obj.userId || null,
    customerEmail: obj.customerEmail || '',
    customerName: obj.customerName || '',
    customerPhone: obj.customerPhone || '',
    method: obj.method,
    amount: obj.amount,
    currency: obj.currency || 'USD',
    status: obj.status,
    gatewayOrderId: obj.gatewayOrderId || null,
    gatewayPaymentId: obj.gatewayPaymentId || null,
    paymentDetails: obj.paymentDetails || {},
    failureReason: obj.failureReason || null,
    paidAt: obj.paidAt instanceof Date ? obj.paidAt.toISOString() : obj.paidAt,
    createdAt: obj.createdAt instanceof Date ? obj.createdAt.toISOString() : obj.createdAt
  };
}

class Transaction {
  static async create({
    transactionId,
    orderId,
    userId = null,
    customerEmail = '',
    customerName = '',
    customerPhone = '',
    method,
    amount,
    currency = 'USD',
    status = 'Pending',
    gatewayOrderId = null,
    gatewayPaymentId = null,
    details = {},
    failureReason = null
  }) {
    const txnId = transactionId || `TXN-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const payload = {
      transactionId: txnId,
      orderId,
      userId,
      customerEmail: (customerEmail || '').toLowerCase(),
      customerName,
      customerPhone,
      method,
      amount: Number(amount) || 0,
      currency,
      status,
      gatewayOrderId,
      gatewayPaymentId,
      paymentDetails: sanitizePaymentDetails(method, details),
      failureReason,
      paidAt: status === 'Successful' ? new Date() : null
    };

    if (isDbConnected()) {
      const doc = await TransactionModel.findOneAndUpdate(
        { transactionId: txnId },
        { $set: payload },
        { upsert: true, returnDocument: 'after' }
      );
      return formatTransactionDoc(doc);
    }

    const memTxn = {
      ...payload,
      id: txnId,
      paidAt: status === 'Successful' ? new Date().toISOString() : null,
      createdAt: new Date().toISOString()
    };
    const idx = db.transactions.findIndex(t => t.transactionId === txnId);
    if (idx > -1) db.transactions[idx] = memTxn;
    else db.transactions.unshift(memTxn);
    return memTxn;
  }

  static async getAll({ userId, orderId, email, limit = 50 } = {}) {
    if (isDbConnected()) {
      const filter = {};
      if (orderId) filter.orderId = orderId;
      if (userId && email) {
        filter.$or = [{ userId }, { customerEmail: email.toLowerCase() }];
      } else if (userId) {
        filter.userId = userId;
      } else if (email) {
        filter.customerEmail = email.toLowerCase();
      }
      const docs = await TransactionModel.find(filter).sort({ createdAt: -1 }).limit(limit).lean();
      return docs.map(formatTransactionDoc);
    }

    let list = [...db.transactions];
    if (orderId) list = list.filter(t => t.orderId === orderId);
    if (userId || email) {
      list = list.filter(
        t =>
          (userId && t.userId === userId) ||
          (email && t.customerEmail?.toLowerCase() === email.toLowerCase())
      );
    }
    return list.slice(0, limit);
  }
}

module.exports = Transaction;
