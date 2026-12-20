const mongoose = require('mongoose');

const cartItemSubSchema = new mongoose.Schema(
  {
    product: {
      id: { type: Number, required: true },
      name: { type: String, required: true },
      price: { type: String, required: true },
      numericPrice: { type: Number, required: true },
      image: { type: String, required: true }
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      default: 1
    }
  },
  { _id: false }
);

const cartSchema = new mongoose.Schema(
  {
    sessionId: {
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
    items: {
      type: [cartItemSubSchema],
      default: []
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Cart', cartSchema);
