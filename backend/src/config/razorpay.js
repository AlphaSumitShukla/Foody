const Razorpay = require('razorpay');
const crypto = require('crypto');
require('dotenv').config();

const keyId = process.env.RAZORPAY_KEY_ID;
const keySecret = process.env.RAZORPAY_KEY_SECRET;
const mockKeySecret = crypto.randomBytes(16).toString('hex');

let razorpayInstance = null;

try {
  if (keyId && keySecret && !keyId.includes('mockkey')) {
    razorpayInstance = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });
    console.log('[Payment] Razorpay instance initialized with provided credentials.');
  } else {
    console.log('[Payment] Using Mock Razorpay service for local testing (No live keys set).');
  }
} catch (error) {
  console.warn('[Payment] Warning: Could not initialize Razorpay SDK. Fallback mode enabled.', error.message);
}

module.exports = {
  razorpayInstance,
  keyId: keyId || 'rzp_test_placeholder',
  keySecret: keySecret || mockKeySecret,
  isMockMode: !razorpayInstance,
};
