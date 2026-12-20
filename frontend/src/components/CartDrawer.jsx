import React, { useState } from 'react';
import { useCart } from '../context/CartContext';

export const CartDrawer = ({ onProceedToCheckout }) => {
  const {
    cartItems,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
    formattedSubtotal,
    totalItems
  } = useCart();

  const [slidingIds, setSlidingIds] = useState({});

  const handleDecrease = (item) => {
    if (item.quantity > 1) {
      updateQuantity(item.id, item.quantity - 1);
    } else {
      // Trigger slide-out animation before removing
      setSlidingIds(prev => ({ ...prev, [item.id]: true }));
      setTimeout(() => {
        removeFromCart(item.id);
        setSlidingIds(prev => {
          const next = { ...prev };
          delete next[item.id];
          return next;
        });
      }, 300);
    }
  };

  const handleIncrease = (item) => {
    updateQuantity(item.id, item.quantity + 1);
  };

  const handleCheckoutClick = () => {
    if (cartItems.length === 0) {
      alert('Your cart is empty! Please add some delicious food items first.');
      return;
    }
    closeCart();
    if (onProceedToCheckout) {
      onProceedToCheckout();
    }
  };

  return (
    <>
      {/* Backdrop overlay */}
      <div
        className={`cart-overlay ${isCartOpen ? 'active' : ''}`}
        onClick={closeCart}
      />

      {/* Cart Drawer */}
      <aside className={`cart-tab ${isCartOpen ? 'cart-tab-active' : ''}`}>
        <div className="cart-tab-header">
          <h3>
            <i className="fa-solid fa-bag-shopping" style={{ color: 'var(--gold-finger)', marginRight: '8px' }}></i>
            Your Cart ({totalItems})
          </h3>
          <button
            type="button"
            className="cart-close-icon"
            onClick={closeCart}
            aria-label="Close Cart"
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        {/* Cart items list */}
        <div className="cart-list">
          {cartItems.length === 0 ? (
            <div className="cart-empty">
              <i className="fa-solid fa-basket-shopping"></i>
              <h4>Your cart is empty</h4>
              <p>Add some tasty food from our popular menu!</p>
            </div>
          ) : (
            cartItems.map((item) => {
              const isSliding = !!slidingIds[item.id];
              const itemTotal = (
                (item.numericPrice || parseFloat(String(item.price).replace('$', '')) || 0) *
                item.quantity
              ).toFixed(2);

              return (
                <div
                  key={item.id}
                  className={`item ${isSliding ? 'slide-out' : ''}`}
                >
                  <div className="item-image">
                    <img
                      src={item.image.startsWith('/') ? item.image : `/${item.image}`}
                      alt={item.name}
                    />
                  </div>
                  <div className="detail">
                    <h4>{item.name}</h4>
                    <h4 className="item-total">${itemTotal}</h4>
                  </div>
                  <div className="flex">
                    <button
                      type="button"
                      className="quantity-btn minus"
                      onClick={() => handleDecrease(item)}
                      aria-label="Decrease quantity"
                    >
                      <i className="fa-solid fa-minus"></i>
                    </button>
                    <h4 className="quantity-value">{item.quantity}</h4>
                    <button
                      type="button"
                      className="quantity-btn plus"
                      onClick={() => handleIncrease(item)}
                      aria-label="Increase quantity"
                    >
                      <i className="fa-solid fa-plus"></i>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Total price */}
        <div className="total-container">
          <h4>Total: &nbsp;</h4>
          <h4 className="cart-total">{formattedSubtotal}</h4>
        </div>

        {/* Buttons */}
        <div className="btn-container">
          <button
            type="button"
            className="btn close-btn"
            onClick={closeCart}
          >
            Close
          </button>
          <button
            type="button"
            className="btn"
            onClick={handleCheckoutClick}
            disabled={cartItems.length === 0}
            style={{ opacity: cartItems.length === 0 ? 0.6 : 1 }}
          >
            Check out &nbsp;<i className="fa-solid fa-arrow-right"></i>
          </button>
        </div>
      </aside>
    </>
  );
};
