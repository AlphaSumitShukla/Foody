import React, { useState, useEffect } from 'react';
import { useOrders } from '../context/OrderContext';
import { useAuth } from '../context/AuthContext';

export const OrderHistoryModal = () => {
  const {
    orders,
    isOrdersModalOpen,
    closeOrdersModal,
    selectedTrackingOrder,
    setSelectedTrackingOrder
  } = useOrders();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState('tracking'); // 'tracking' | 'history'
  const [currentTime, setCurrentTime] = useState(Date.now());

  // Update live countdown every 10 seconds
  useEffect(() => {
    if (!isOrdersModalOpen) return;
    const interval = setInterval(() => setCurrentTime(Date.now()), 10000);
    return () => clearInterval(interval);
  }, [isOrdersModalOpen]);

  if (!isOrdersModalOpen) return null;

  // Selected order or latest order
  const currentOrder = selectedTrackingOrder || orders[0];

  // Calculate live ETA
  const calculateETA = (order) => {
    if (!order) return { remainingMinutes: 0, statusStep: 1, statusText: 'Preparing' };

    const createdAt = new Date(order.createdAt).getTime();
    const elapsedMinutes = Math.floor((currentTime - createdAt) / (1000 * 60));
    const totalDeliveryTime = order.estimatedDeliveryMinutes || 30;
    const remainingMinutes = Math.max(0, totalDeliveryTime - elapsedMinutes);

    let statusStep = 1;
    let statusText = 'Kitchen is Preparing Food';
    let statusSubtext = 'Our chefs are crafting your fresh hot meal.';

    if (elapsedMinutes >= totalDeliveryTime) {
      statusStep = 4;
      statusText = 'Delivered to your Doorstep';
      statusSubtext = 'Enjoy your delicious meal! Bon appétit.';
    } else if (elapsedMinutes >= 15) {
      statusStep = 3;
      statusText = 'Out for Delivery';
      statusSubtext = 'Our delivery partner is on the way to your address.';
    } else if (elapsedMinutes >= 5) {
      statusStep = 2;
      statusText = 'Packed & Waiting for Pickup';
      statusSubtext = 'Food is cooked and packed with neat hygiene packaging.';
    }

    return {
      elapsedMinutes,
      remainingMinutes,
      statusStep,
      statusText,
      statusSubtext
    };
  };

  const eta = calculateETA(currentOrder);

  const formatDate = (isoString) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'Just now';
    }
  };

  return (
    <div className="modal-backdrop" onClick={(e) => e.target.classList.contains('modal-backdrop') && closeOrdersModal()}>
      <div className="checkout-modal-card" style={{ maxWidth: '850px' }}>
        {/* Header */}
        <div className="checkout-header">
          <h3>
            <i className="fa-solid fa-clock-rotate-left" style={{ color: 'var(--lead)' }}></i>
            My Orders & Live Tracking
          </h3>
          <button type="button" className="modal-close-btn" onClick={closeOrdersModal} aria-label="Close">
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        {/* Tab Selection */}
        <div style={{ padding: '1rem 2rem 0 2rem', display: 'flex', gap: '1rem', borderBottom: '2px solid #eee' }}>
          <button
            type="button"
            className={`step-tab ${activeTab === 'tracking' ? 'active' : ''}`}
            onClick={() => setActiveTab('tracking')}
          >
            <i className="fa-solid fa-motorcycle"></i> &nbsp; Live Order Tracking
          </button>
          <button
            type="button"
            className={`step-tab ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => setActiveTab('history')}
          >
            <i className="fa-solid fa-receipt"></i> &nbsp; Order History ({orders.length})
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ padding: '1.5rem 2rem', overflowY: 'auto', flex: 1 }}>
          {orders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3.5rem 1rem', color: '#757575' }}>
              <i className="fa-solid fa-box-open" style={{ fontSize: '3.5rem', color: 'var(--gold-finger)', marginBottom: '1rem' }}></i>
              <h3 style={{ color: 'var(--lead)', fontSize: '1.6rem' }}>No orders yet!</h3>
              <p style={{ marginTop: '0.4rem' }}>When you place an order, you can track delivery time and see history here.</p>
              <button
                type="button"
                className="btn"
                style={{ marginTop: '1.5rem' }}
                onClick={() => {
                  closeOrdersModal();
                  const menuEl = document.getElementById('menu');
                  if (menuEl) menuEl.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Browse Menu
              </button>
            </div>
          ) : activeTab === 'tracking' ? (
            /* ================= LIVE TRACKING TAB ================= */
            <div>
              {/* Order selector dropdown if multiple orders exist */}
              {orders.length > 1 && (
                <div style={{ marginBottom: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                  <label style={{ fontWeight: 600, fontSize: '0.95rem' }}>Select Order:</label>
                  <select
                    className="form-input"
                    style={{ height: '38px', width: 'auto', flex: 1 }}
                    value={currentOrder?.id}
                    onChange={(e) => {
                      const selected = orders.find(o => o.id === e.target.value);
                      if (selected) setSelectedTrackingOrder(selected);
                    }}
                  >
                    {orders.map(o => (
                      <option key={o.id} value={o.id}>
                        {o.id} — ${(o.pricing?.total || 0).toFixed(2)} ({formatDate(o.createdAt)})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* ETA Highlight Card */}
              <div style={{
                background: eta.statusStep === 4 ? '#e8f5e9' : 'var(--hint-yellow)',
                border: `2px solid ${eta.statusStep === 4 ? 'var(--success)' : 'var(--gold-finger)'}`,
                borderRadius: '1.5rem',
                padding: '1.5rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '1rem',
                marginBottom: '1.5rem'
              }}>
                <div>
                  <span style={{
                    display: 'inline-block',
                    background: eta.statusStep === 4 ? 'var(--success)' : 'var(--gold-finger)',
                    color: eta.statusStep === 4 ? '#fff' : 'var(--lead)',
                    padding: '0.3rem 0.8rem',
                    borderRadius: '2rem',
                    fontWeight: 800,
                    fontSize: '0.85rem',
                    textTransform: 'uppercase'
                  }}>
                    {eta.statusText}
                  </span>
                  <h3 style={{ fontSize: '1.6rem', marginTop: '0.5rem', color: 'var(--lead)' }}>
                    {eta.statusStep === 4 ? 'Order Delivered!' : `Arriving in ~${eta.remainingMinutes} minutes`}
                  </h3>
                  <p style={{ color: '#555', fontSize: '0.95rem', marginTop: '0.2rem' }}>
                    {eta.statusSubtext}
                  </p>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.85rem', color: '#666' }}>Order ID:</div>
                  <strong style={{ fontSize: '1.05rem', color: 'var(--lead)' }}>{currentOrder?.id}</strong>
                  <div style={{ fontSize: '0.85rem', color: '#666', marginTop: '0.2rem' }}>
                    Placed at: {formatDate(currentOrder?.createdAt)}
                  </div>
                </div>
              </div>

              {/* Stepper Progress Bar */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '0.5rem',
                marginBottom: '2rem',
                textAlign: 'center'
              }}>
                {[
                  { step: 1, title: 'Confirmed', icon: 'fa-check' },
                  { step: 2, title: 'Preparing', icon: 'fa-fire-burner' },
                  { step: 3, title: 'On the Way', icon: 'fa-motorcycle' },
                  { step: 4, title: 'Delivered', icon: 'fa-house-chimney-user' }
                ].map(s => {
                  const isDone = eta.statusStep >= s.step;
                  const isCurrent = eta.statusStep === s.step;

                  return (
                    <div key={s.step} style={{ position: 'relative' }}>
                      <div style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: '50%',
                        margin: '0 auto 0.5rem auto',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: isDone ? 'var(--gold-finger)' : '#e0e0e0',
                        color: isDone ? 'var(--lead)' : '#757575',
                        fontWeight: 800,
                        fontSize: '1rem',
                        boxShadow: isCurrent ? '0 0 0 6px rgba(242, 189, 18, 0.3)' : 'none',
                        transition: 'all 0.3s ease'
                      }}>
                        <i className={`fa-solid ${s.icon}`}></i>
                      </div>
                      <span style={{
                        fontSize: '0.85rem',
                        fontWeight: isCurrent ? 800 : 600,
                        color: isDone ? 'var(--lead)' : '#9e9e9e'
                      }}>
                        {s.title}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Delivery Details & Items Breakdown */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
                {/* Items Ordered */}
                <div style={{ background: '#fafafa', padding: '1.2rem', borderRadius: '1.2rem', border: '1px solid #e0e0e0' }}>
                  <h4 style={{ fontSize: '1.15rem', marginBottom: '0.8rem', borderBottom: '1px solid #ddd', paddingBottom: '0.4rem' }}>
                    <i className="fa-solid fa-burger" style={{ marginRight: '6px', color: 'var(--gold-finger)' }}></i>
                    Items in this Order ({currentOrder?.items?.length})
                  </h4>
                  <div style={{ maxHeight: '180px', overflowY: 'auto' }}>
                    {currentOrder?.items?.map((item, idx) => (
                      <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '0.6rem' }}>
                        <img
                          src={item.image?.startsWith('/') ? item.image : `/${item.image}`}
                          alt={item.name}
                          style={{ width: '38px', height: '38px', objectFit: 'contain', borderRadius: '0.4rem' }}
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{item.name}</div>
                          <div style={{ fontSize: '0.85rem', color: '#666' }}>Qty: {item.quantity} &times; {item.price}</div>
                        </div>
                        <div style={{ fontWeight: 700 }}>
                          ${((item.numericPrice || parseFloat(String(item.price).replace('$', '')) || 0) * item.quantity).toFixed(2)}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div style={{ borderTop: '1px dashed #ccc', marginTop: '0.8rem', paddingTop: '0.8rem', display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1.15rem' }}>
                    <span>Total Amount Paid:</span>
                    <span style={{ color: 'rgb(28, 180, 28)' }}>${(currentOrder?.pricing?.total || 0).toFixed(2)}</span>
                  </div>
                </div>

                {/* Delivery Address & Rider */}
                <div style={{ background: '#fafafa', padding: '1.2rem', borderRadius: '1.2rem', border: '1px solid #e0e0e0' }}>
                  <h4 style={{ fontSize: '1.15rem', marginBottom: '0.8rem', borderBottom: '1px solid #ddd', paddingBottom: '0.4rem' }}>
                    <i className="fa-solid fa-location-dot" style={{ marginRight: '6px', color: 'var(--gold-finger)' }}></i>
                    Delivery Details
                  </h4>
                  <p style={{ fontSize: '0.95rem', marginBottom: '0.4rem' }}>
                    <strong>Recipient:</strong> {currentOrder?.customer?.name}
                  </p>
                  <p style={{ fontSize: '0.95rem', marginBottom: '0.4rem' }}>
                    <strong>Phone:</strong> {currentOrder?.customer?.phone}
                  </p>
                  <p style={{ fontSize: '0.95rem', marginBottom: '0.4rem' }}>
                    <strong>Address:</strong> {currentOrder?.customer?.address}, {currentOrder?.customer?.city}
                  </p>
                  <p style={{ fontSize: '0.95rem', marginBottom: '0.4rem' }}>
                    <strong>Payment Method:</strong> {currentOrder?.payment?.method?.toUpperCase()} (
                    <span style={{ color: currentOrder?.payment?.status === 'Successful' ? 'var(--success)' : '#e65100', fontWeight: 600 }}>
                      {currentOrder?.payment?.status}
                    </span>)
                  </p>

                  <div style={{ marginTop: '0.8rem', padding: '0.6rem 0.8rem', background: '#fff', borderRadius: '0.8rem', border: '1px solid #ddd', display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                    <i className="fa-solid fa-helmet-safety" style={{ fontSize: '1.8rem', color: 'var(--gold-finger)' }}></i>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Fast Delivery Boy</div>
                      <div style={{ fontSize: '0.8rem', color: '#666' }}>Standard 30-min express delivery</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* ================= ORDER HISTORY TAB ================= */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {orders.map((order) => {
                const orderEta = calculateETA(order);
                return (
                  <div
                    key={order.id}
                    style={{
                      background: '#fff',
                      border: '1.5px solid #e0e0e0',
                      borderRadius: '1.2rem',
                      padding: '1.2rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '1rem',
                      transition: 'all 0.2s ease',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.3rem' }}>
                        <strong style={{ fontSize: '1.15rem' }}>{order.id}</strong>
                        <span style={{
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          padding: '0.2rem 0.6rem',
                          borderRadius: '1rem',
                          background: orderEta.statusStep === 4 ? '#e8f5e9' : 'var(--hint-yellow)',
                          color: orderEta.statusStep === 4 ? 'var(--success)' : '#8a5a00'
                        }}>
                          {orderEta.statusText}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.85rem', color: '#757575', marginBottom: '0.5rem' }}>
                        Placed on {formatDate(order.createdAt)} • {order.items?.length} items
                      </div>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        {order.items?.slice(0, 4).map((it, i) => (
                          <img
                            key={i}
                            src={it.image?.startsWith('/') ? it.image : `/${it.image}`}
                            alt={it.name}
                            style={{ width: '32px', height: '32px', objectFit: 'contain' }}
                            title={it.name}
                          />
                        ))}
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--lead)' }}>
                        ${(order.pricing?.total || 0).toFixed(2)}
                      </div>
                      <button
                        type="button"
                        className="btn"
                        style={{ padding: '0.5rem 1rem', fontSize: '0.9rem', marginTop: '0.4rem' }}
                        onClick={() => {
                          setSelectedTrackingOrder(order);
                          setActiveTab('tracking');
                        }}
                      >
                        <i className="fa-solid fa-location-crosshairs"></i> &nbsp; Track Order
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
