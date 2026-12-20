import React, { useState, useEffect, useRef } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

const PAYMENT_METHODS = [
  {
    id: 'gpay',
    name: 'Google Pay',
    description: 'Instant & secure UPI payment via Google Pay',
    icon: 'fa-brands fa-google-pay'
  },
  {
    id: 'upi',
    name: 'UPI / QR Code',
    description: 'Pay via PhonePe, Paytm, BHIM, or Scan QR Code',
    icon: 'fa-solid fa-qrcode'
  },
  {
    id: 'card',
    name: 'Credit / Debit Card',
    description: 'Visa, MasterCard, RuPay, Maestro',
    icon: 'fa-regular fa-credit-card'
  },
  {
    id: 'netbanking',
    name: 'Net Banking',
    description: 'All major Indian banks supported',
    icon: 'fa-solid fa-building-columns'
  },
  {
    id: 'cod',
    name: 'Cash on Delivery',
    description: 'Pay with cash upon delivery at your doorstep',
    icon: 'fa-solid fa-money-bill-wave'
  },
  {
    id: 'razorpay',
    name: 'Razorpay Online Gateway',
    description: 'Complete online suite with Cards, UPI, Netbanking & Wallets',
    icon: 'fa-solid fa-shield-halved'
  }
];

const POPULAR_BANKS = ['HDFC Bank', 'State Bank of India', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra', 'Punjab National Bank'];

export const CheckoutModal = ({ isOpen, onClose, onPaymentComplete }) => {
  const { cartItems, subtotal } = useCart();
  const { user, updateUserLocal } = useAuth();

  const [step, setStep] = useState('details'); // 'details' | 'payment'
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const prevUserKeyRef = useRef(user?.id || user?.email || null);

  // Customer Form (pre-filled from MongoDB user profile if available)
  const [customer, setCustomer] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address?.street || '',
    city: user?.address?.city || 'Mumbai',
    pincode: user?.address?.pincode || '',
    notes: ''
  });

  // Reset form cleanly when user switches account or logs out; fill missing fields if profile hydrates
  useEffect(() => {
    const currentUserKey = user?.id || user?.email || null;
    if (prevUserKeyRef.current !== currentUserKey) {
      setCustomer({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
        address: user?.address?.street || '',
        city: user?.address?.city || 'Mumbai',
        pincode: user?.address?.pincode || '',
        notes: ''
      });
      setStep('details');
      setErrorMsg('');
      prevUserKeyRef.current = currentUserKey;
      return;
    }

    if (user) {
      setCustomer(prev => ({
        ...prev,
        name: prev.name || user.name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
        address: prev.address || user.address?.street || '',
        city: prev.city === 'Mumbai' && user.address?.city ? user.address.city : prev.city,
        pincode: prev.pincode || user.address?.pincode || ''
      }));
    }
  }, [user]);

  // Reset to step 1 whenever modal opens
  useEffect(() => {
    if (isOpen) {
      setStep('details');
      setErrorMsg('');
    }
  }, [isOpen]);

  // Payment Selection
  const [selectedMethod, setSelectedMethod] = useState('gpay');

  // Sub-method Details
  const [upiDetails, setUpiDetails] = useState({ upiId: '', app: 'Google Pay', showQR: false });
  const [cardDetails, setCardDetails] = useState({ number: '', name: '', expiry: '', cvv: '' });
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');

  // Coupon & Pricing
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [pricing, setPricing] = useState({
    subtotal: subtotal,
    deliveryFee: subtotal > 40 ? 0 : 3.50,
    discount: 0,
    tax: 0,
    total: subtotal
  });

  // Calculate pricing when items or coupon changes
  useEffect(() => {
    const calc = async () => {
      try {
        const res = await api.calculateCheckoutSummary(cartItems, appliedCoupon?.code);
        setPricing(res);
      } catch (err) {
        console.warn('Calculation fallback:', err);
      }
    };
    if (cartItems.length > 0) {
      calc();
    }
  }, [cartItems, appliedCoupon]);

  if (!isOpen) return null;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCustomer(prev => ({ ...prev, [name]: value }));
  };

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    try {
      setCouponLoading(true);
      setErrorMsg('');
      const res = await api.applyCoupon(couponCode, subtotal);
      setAppliedCoupon(res.data);
      alert(`Coupon "${res.data.code}" applied successfully!`);
    } catch (err) {
      setErrorMsg(err.message || 'Invalid coupon code. Try FOODY20 or WELCOME5');
    } finally {
      setCouponLoading(false);
    }
  };

  const validateDetails = () => {
    if (!customer.name.trim()) return 'Please enter your full name';
    if (!customer.phone.trim() || customer.phone.length < 10) return 'Please enter a valid 10-digit phone number';
    if (!customer.address.trim()) return 'Please enter your full delivery address';
    return null;
  };

  const handleProceedToPayment = () => {
    const err = validateDetails();
    if (err) {
      setErrorMsg(err);
      return;
    }
    setErrorMsg('');
    setStep('payment');
  };

  const handlePayNow = async () => {
    setErrorMsg('');
    setLoading(true);

    try {
      // 1. If Razorpay is chosen, handle official Razorpay flow
      if (selectedMethod === 'razorpay') {
        const orderData = await api.createPaymentOrder(pricing.total, 'INR');

        if (!orderData.data.isMock && window.Razorpay) {
          // Live Razorpay SDK checkout
          const options = {
            key: orderData.data.keyId,
            amount: orderData.data.amount,
            currency: orderData.data.currency,
            name: 'Foody Delivery',
            description: `Order Payment for ${customer.name}`,
            image: '/images/burger.png',
            order_id: orderData.data.id,
            prefill: {
              name: customer.name,
              email: customer.email,
              contact: customer.phone
            },
            theme: { color: '#F2BD12' },
            handler: async (response) => {
              try {
                // Create confirmed order first so transaction links to orderId in MongoDB
                const newOrder = await api.createOrder({
                  customer,
                  items: cartItems,
                  paymentMethod: 'razorpay',
                  couponCode: appliedCoupon?.code,
                  paymentStatus: 'Successful',
                  razorpayOrderId: response.razorpay_order_id,
                  razorpayPaymentId: response.razorpay_payment_id
                });

                // Verify with backend and record transaction
                await api.verifyPayment({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                  orderId: newOrder.data?.id
                });

                if (user) {
                  updateUserLocal({
                    ...user,
                    phone: customer.phone,
                    address: {
                      street: customer.address,
                      city: customer.city,
                      pincode: customer.pincode
                    }
                  });
                }

                setLoading(false);
                onPaymentComplete({
                  status: 'Successful',
                  order: newOrder.data,
                  paymentMethod: 'Razorpay',
                  transactionId: response.razorpay_payment_id
                });
              } catch (verifyErr) {
                setLoading(false);
                onPaymentComplete({
                  status: 'Failed',
                  reason: verifyErr.message || 'Signature verification failed'
                });
              }
            },
            modal: {
              ondismiss: () => {
                setLoading(false);
              }
            }
          };

          const rzp = new window.Razorpay(options);
          rzp.open();
          return;
        }
      }

      // 2. Direct methods: GPay, UPI, Card, Net Banking, COD
      // Create order with 'Pending' status
      const createdOrderRes = await api.createOrder({
        customer,
        items: cartItems,
        paymentMethod: selectedMethod,
        couponCode: appliedCoupon?.code,
        paymentStatus: selectedMethod === 'cod' ? 'Pending' : 'Pending'
      });

      const order = createdOrderRes.data;

      // Process payment through backend API
      let details = {};
      if (selectedMethod === 'gpay' || selectedMethod === 'upi') {
        details = { upiId: upiDetails.upiId || `${customer.phone}@okhdfcbank`, app: upiDetails.app };
      } else if (selectedMethod === 'card') {
        details = { ...cardDetails, cardNumber: cardDetails.number };
      } else if (selectedMethod === 'netbanking') {
        details = { bank: selectedBank };
      }

      const processRes = await api.processDirectPayment({
        orderId: order.id,
        method: selectedMethod,
        details,
        amount: pricing.total
      });

      if (user) {
        updateUserLocal({
          ...user,
          phone: customer.phone,
          address: {
            street: customer.address,
            city: customer.city,
            pincode: customer.pincode
          }
        });
      }

      setLoading(false);
      onPaymentComplete({
        status: processRes.status || 'Successful',
        order: processRes.data.order || order,
        paymentMethod: selectedMethod.toUpperCase(),
        transactionId: processRes.data.transactionId
      });
    } catch (err) {
      console.error('Payment error:', err);
      setLoading(false);
      onPaymentComplete({
        status: 'Failed',
        reason: err.message || 'Payment processing failed. Please try again.'
      });
    }
  };

  return (
    <div className="modal-backdrop" onClick={(e) => e.target.classList.contains('modal-backdrop') && onClose()}>
      <div className="checkout-modal-card">
        {/* Header */}
        <div className="checkout-header">
          <h3>
            <i className="fa-solid fa-lock" style={{ color: 'var(--lead)' }}></i>
            Secure Checkout
          </h3>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close Checkout">
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        {/* Steps Nav */}
        <div style={{ padding: '1rem 2rem 0 2rem' }}>
          <div className="checkout-steps">
            <button
              type="button"
              className={`step-tab ${step === 'details' ? 'active' : ''}`}
              onClick={() => setStep('details')}
            >
              <span className="step-badge">1</span> Delivery Details
            </button>
            <button
              type="button"
              className={`step-tab ${step === 'payment' ? 'active' : ''}`}
              onClick={() => {
                const err = validateDetails();
                if (!err) setStep('payment');
                else setErrorMsg(err);
              }}
            >
              <span className="step-badge">2</span> Payment Method
            </button>
          </div>
        </div>

        {errorMsg && (
          <div style={{ margin: '0 2rem', padding: '0.8rem 1rem', background: '#ffebee', color: 'var(--danger)', borderRadius: '0.8rem', fontWeight: 600 }}>
            <i className="fa-solid fa-circle-exclamation"></i> &nbsp; {errorMsg}
          </div>
        )}

        {/* Modal Body */}
        <div className="checkout-body">
          {/* Left Column: Details or Payment */}
          <div>
            {step === 'details' ? (
              <div className="checkout-form-container">
                <h4 style={{ marginBottom: '1.2rem', fontSize: '1.3rem' }}>Contact & Delivery Address</h4>

                <div className="form-row">
                  <div className="form-group">
                    <label>Full Name *</label>
                    <input
                      type="text"
                      className="form-input"
                      name="name"
                      placeholder="e.g. Sumit Shukla"
                      value={customer.name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Phone Number *</label>
                    <input
                      type="tel"
                      className="form-input"
                      name="phone"
                      placeholder="e.g. 9876543210"
                      value={customer.phone}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Email Address (For receipt)</label>
                  <input
                    type="email"
                    className="form-input"
                    name="email"
                    placeholder="e.g. sumit@example.com"
                    value={customer.email}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label>Delivery Address *</label>
                  <input
                    type="text"
                    className="form-input"
                    name="address"
                    placeholder="House/Flat No., Building, Street Name"
                    value={customer.address}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>City</label>
                    <input
                      type="text"
                      className="form-input"
                      name="city"
                      value={customer.city}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>Pincode / Zip</label>
                    <input
                      type="text"
                      className="form-input"
                      name="pincode"
                      placeholder="e.g. 400001"
                      value={customer.pincode}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Delivery Instructions (Optional)</label>
                  <input
                    type="text"
                    className="form-input"
                    name="notes"
                    placeholder="e.g. Ring the bell, leave at door"
                    value={customer.notes}
                    onChange={handleInputChange}
                  />
                </div>

                <button
                  type="button"
                  className="btn"
                  style={{ width: '100%', marginTop: '1rem', padding: '0.9rem' }}
                  onClick={handleProceedToPayment}
                >
                  Proceed to Payment &nbsp;<i className="fa-solid fa-arrow-right"></i>
                </button>
              </div>
            ) : (
              <div className="checkout-payment-container">
                <h4 style={{ marginBottom: '1.2rem', fontSize: '1.3rem' }}>Select Payment Option</h4>

                <div className="payment-methods-grid">
                  {PAYMENT_METHODS.map((method) => {
                    const isSelected = selectedMethod === method.id;
                    return (
                      <div
                        key={method.id}
                        className={`payment-method-card ${isSelected ? 'selected' : ''}`}
                        onClick={() => setSelectedMethod(method.id)}
                      >
                        <input
                          type="radio"
                          name="payment_method"
                          checked={isSelected}
                          onChange={() => setSelectedMethod(method.id)}
                        />
                        <div className="method-icon">
                          <i className={method.icon}></i>
                        </div>
                        <div className="method-info">
                          <div className="method-title">{method.name}</div>
                          <div className="method-desc">{method.description}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Sub-method conditional details */}
                {selectedMethod === 'gpay' && (
                  <div className="method-details-box">
                    <label style={{ fontWeight: 600, fontSize: '0.95rem' }}>GPay Phone / UPI ID</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. 9876543210@okaxis or sumit@okhdfcbank"
                      value={upiDetails.upiId}
                      onChange={(e) => setUpiDetails(prev => ({ ...prev, upiId: e.target.value }))}
                      style={{ marginTop: '0.4rem' }}
                    />
                    <p style={{ fontSize: '0.85rem', color: '#666', marginTop: '0.4rem' }}>
                      <i className="fa-solid fa-shield-halved" style={{ color: 'var(--gold-finger)' }}></i>
                      &nbsp;You will approve payment inside your Google Pay App.
                    </p>
                  </div>
                )}

                {selectedMethod === 'upi' && (
                  <div className="method-details-box">
                    <div className="upi-apps-row">
                      {['Google Pay', 'PhonePe', 'Paytm', 'BHIM'].map(app => (
                        <button
                          key={app}
                          type="button"
                          className={`upi-app-btn ${upiDetails.app === app ? 'selected' : ''}`}
                          onClick={() => setUpiDetails(prev => ({ ...prev, app }))}
                        >
                          {app}
                        </button>
                      ))}
                    </div>

                    <div style={{ marginTop: '1rem' }}>
                      <label style={{ fontWeight: 600, fontSize: '0.95rem' }}>Enter UPI VPA ID</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="yourname@bank"
                        value={upiDetails.upiId}
                        onChange={(e) => setUpiDetails(prev => ({ ...prev, upiId: e.target.value }))}
                        style={{ marginTop: '0.4rem' }}
                      />
                    </div>

                    <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                      <button
                        type="button"
                        style={{ background: 'none', border: 'none', color: '#8a5a00', fontWeight: 700, cursor: 'pointer' }}
                        onClick={() => setUpiDetails(prev => ({ ...prev, showQR: !prev.showQR }))}
                      >
                        <i className="fa-solid fa-qrcode"></i> &nbsp;
                        {upiDetails.showQR ? 'Hide UPI QR Code' : 'Or Scan UPI QR Code'}
                      </button>

                      {upiDetails.showQR && (
                        <div style={{ marginTop: '0.8rem', padding: '1rem', background: '#fff', display: 'inline-block', borderRadius: '1rem', border: '1px solid #ddd' }}>
                          <img
                            src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=upi://pay?pa=foody@upi%26pn=Foody%26am=200"
                            alt="UPI QR Code"
                            style={{ width: '130px', height: '130px', margin: 'auto' }}
                          />
                          <p style={{ fontSize: '0.8rem', marginTop: '0.4rem', color: '#666' }}>Scan with any UPI app</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {selectedMethod === 'card' && (
                  <div className="method-details-box">
                    <div className="form-group">
                      <label style={{ fontSize: '0.9rem' }}>Card Number</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="4532 •••• •••• 8892"
                        maxLength="19"
                        value={cardDetails.number}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, '').replace(/(\d{4})/g, '$1 ').trim();
                          setCardDetails(prev => ({ ...prev, number: val }));
                        }}
                      />
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label style={{ fontSize: '0.9rem' }}>Expiry (MM/YY)</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="MM/YY"
                          maxLength="5"
                          value={cardDetails.expiry}
                          onChange={(e) => setCardDetails(prev => ({ ...prev, expiry: e.target.value }))}
                        />
                      </div>
                      <div className="form-group">
                        <label style={{ fontSize: '0.9rem' }}>CVV</label>
                        <input
                          type="password"
                          className="form-input"
                          placeholder="123"
                          maxLength="4"
                          value={cardDetails.cvv}
                          onChange={(e) => setCardDetails(prev => ({ ...prev, cvv: e.target.value }))}
                        />
                      </div>
                    </div>
                    <div className="form-group">
                      <label style={{ fontSize: '0.9rem' }}>Name on Card</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. SUMIT SHUKLA"
                        value={cardDetails.name}
                        onChange={(e) => setCardDetails(prev => ({ ...prev, name: e.target.value }))}
                      />
                    </div>
                  </div>
                )}

                {selectedMethod === 'netbanking' && (
                  <div className="method-details-box">
                    <label style={{ fontWeight: 600, fontSize: '0.95rem' }}>Popular Banks</label>
                    <div className="bank-grid" style={{ marginTop: '0.5rem' }}>
                      {POPULAR_BANKS.map(bank => (
                        <button
                          key={bank}
                          type="button"
                          className={`bank-btn ${selectedBank === bank ? 'selected' : ''}`}
                          onClick={() => setSelectedBank(bank)}
                        >
                          {bank}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {selectedMethod === 'cod' && (
                  <div className="method-details-box" style={{ background: '#fffde7' }}>
                    <p style={{ fontSize: '0.95rem', color: '#5d4037', lineHeight: '1.4' }}>
                      <i className="fa-solid fa-hand-holding-dollar" style={{ color: 'var(--gold-finger)', marginRight: '6px' }}></i>
                      Please keep exact cash ready: <strong>${pricing.total.toFixed(2)}</strong> upon delivery.
                    </p>
                  </div>
                )}

                {selectedMethod === 'razorpay' && (
                  <div className="method-details-box" style={{ background: '#f5f5f5' }}>
                    <p style={{ fontSize: '0.9rem', color: '#424242' }}>
                      <i className="fa-solid fa-lock" style={{ color: '#2e7d32', marginRight: '6px' }}></i>
                      Razorpay 256-bit encrypted checkout. Backend signature verification enabled.
                    </p>
                  </div>
                )}

                <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ flex: 1 }}
                    onClick={() => setStep('details')}
                    disabled={loading}
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    className="btn"
                    style={{ flex: 2 }}
                    onClick={handlePayNow}
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <i className="fa-solid fa-spinner fa-spin"></i> &nbsp; Processing...
                      </>
                    ) : selectedMethod === 'cod' ? (
                      <>
                        <i className="fa-solid fa-check"></i> &nbsp; Confirm COD Order (${pricing.total.toFixed(2)})
                      </>
                    ) : (
                      <>
                        <i className="fa-solid fa-lock"></i> &nbsp; Pay ${pricing.total.toFixed(2)}
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Order Summary & Coupon */}
          <div>
            <div className="order-summary-box">
              <h4>
                <i className="fa-solid fa-receipt" style={{ marginRight: '8px' }}></i>
                Order Summary
              </h4>

              {/* Items List */}
              <div className="summary-items-list">
                {cartItems.map(item => (
                  <div key={item.id} className="summary-item-row">
                    <div>
                      <strong>{item.name}</strong>
                      <span style={{ color: '#757575', fontSize: '0.9rem' }}> &times; {item.quantity}</span>
                    </div>
                    <div>
                      ${((item.numericPrice || parseFloat(String(item.price).replace('$', '')) || 0) * item.quantity).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Coupon Box */}
              <form onSubmit={handleApplyCoupon} className="coupon-box">
                <input
                  type="text"
                  placeholder="PROMO CODE"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                />
                <button type="submit" className="btn" disabled={couponLoading}>
                  {couponLoading ? '...' : 'Apply'}
                </button>
              </form>

              {appliedCoupon && (
                <div style={{ fontSize: '0.85rem', color: 'var(--success)', marginBottom: '0.8rem', fontWeight: 600 }}>
                  <i className="fa-solid fa-circle-check"></i> &nbsp;
                  {appliedCoupon.description || `Coupon ${appliedCoupon.code} active`}
                </div>
              )}

              {/* Pricing Breakdown */}
              <div className="summary-calc-row">
                <span>Subtotal:</span>
                <span>${pricing.subtotal.toFixed(2)}</span>
              </div>
              <div className="summary-calc-row">
                <span>Delivery Fee:</span>
                <span>{pricing.deliveryFee === 0 ? <strong style={{ color: 'var(--success)' }}>FREE</strong> : `$${pricing.deliveryFee.toFixed(2)}`}</span>
              </div>
              {pricing.discount > 0 && (
                <div className="summary-calc-row discount">
                  <span>Discount:</span>
                  <span>-${pricing.discount.toFixed(2)}</span>
                </div>
              )}
              <div className="summary-calc-row">
                <span>Taxes & GST (5%):</span>
                <span>${pricing.tax.toFixed(2)}</span>
              </div>
              <div className="summary-calc-row total">
                <span>Total Amount:</span>
                <span>${pricing.total.toFixed(2)}</span>
              </div>
            </div>

            <div style={{ marginTop: '1.2rem', textAlign: 'center', fontSize: '0.85rem', color: '#757575' }}>
              <i className="fa-solid fa-shield-halved" style={{ color: 'var(--gold-finger)', marginRight: '6px' }}></i>
              100% Safe & Secure Payment with Instant Confirmation
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
