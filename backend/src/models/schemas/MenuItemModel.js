const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema(
  {
    itemId: {
      type: Number,
      required: true,
      unique: true,
      index: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    price: {
      type: String,
      required: true
    },
    numericPrice: {
      type: Number,
      required: true
    },
    category: {
      type: String,
      required: true,
      index: true
    },
    isVeg: {
      type: Boolean,
      default: true
    },
    description: {
      type: String,
      default: ''
    },
    image: {
      type: String,
      required: true
    },
    rating: {
      type: Number,
      default: 4.5
    },
    isPopular: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('MenuItem', menuItemSchema);
