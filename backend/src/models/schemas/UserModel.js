const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true
    },
    password: {
      type: String,
      required: true
    },
    phone: {
      type: String,
      default: ''
    },
    address: {
      street: { type: String, default: '' },
      city: { type: String, default: '' },
      pincode: { type: String, default: '' }
    },
    role: {
      type: String,
      enum: ['customer', 'admin'],
      default: 'customer'
    },
    lastLoginAt: {
      type: Date,
      default: null
    },
    welcomeEmailSent: {
      type: Boolean,
      default: false
    },
    welcomeEmailSentAt: {
      type: Date,
      default: null
    },
    welcomeEmailError: {
      type: String,
      default: null
    }
  },
  {
    timestamps: true
  }
);

userSchema.methods.toSafeObject = function () {
  return {
    id: this._id.toString(),
    name: this.name,
    email: this.email,
    phone: this.phone || '',
    address: this.address || { street: '', city: '', pincode: '' },
    role: this.role,
    lastLoginAt: this.lastLoginAt,
    createdAt: this.createdAt
  };
};

module.exports = mongoose.model('User', userSchema);
