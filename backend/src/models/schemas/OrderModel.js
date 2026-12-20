const mongoose = require('mongoose');

const orderItemSubSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true },
    name: { type: String, required: true },
    price: { type: String, required: true },
    numericPrice: { type: Number, required: true },
    image: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    userId: {
      type: String,
      default: null,
      index: true
    },
    customer: {
      name: { type: String, required: true },
      email: { type: String, default: '' },
      phone: { type: String, required: true },
      address: { type: String, required: true },
      city: { type: String, default: 'Local Delivery' },
      pincode: { type: String, default: '' },
      notes: { type: String, default: '' }
    },
    items: {
      type: [orderItemSubSchema],
      required: true
    },
    pricing: {
      subtotal: { type: Number, required: true },
      deliveryFee: { type: Number, default: 0 },
      discount: { type: Number, default: 0 },
      tax: { type: Number, default: 0 },
      total: { type: Number, required: true },
      couponCode: { type: String, default: null }
    },
    payment: {
      method: { type: String, required: true },
      status: {
        type: String,
        enum: ['Pending', 'Successful', 'Failed'],
        default: 'Pending'
      },
      razorpayOrderId: { type: String, default: null },
      razorpayPaymentId: { type: String, default: null },
      transactionId: { type: String, default: null },
      failureReason: { type: String, default: null },
      paidAt: { type: Date, default: null }
    },
    orderStatus: {
      type: String,
      default: 'Pending Payment'
    },
    estimatedDeliveryMinutes: {
      type: Number,
      default: 30
    },
    deliveredAt: {
      type: Date,
      default: null
    },
    confirmationEmailSent: {
      type: Boolean,
      default: false
    },
    confirmationEmailSentAt: {
      type: Date,
      default: null
    },
    confirmationEmailError: {
      type: String,
      default: null
    },
    deliveryEmailSent: {
      type: Boolean,
      default: false
    },
    deliveryEmailSentAt: {
      type: Date,
      default: null
    },
    deliveryEmailError: {
      type: String,
      default: null
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Order', orderSchema);
