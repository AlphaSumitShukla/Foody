import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { useAuth } from './AuthContext';
import { api } from '../services/api';

const CartContext = createContext();

const getCartSessionId = (currentUser) => {
  if (currentUser?.id) return `user_${currentUser.id}`;
  if (currentUser?.email) return `user_${currentUser.email.toLowerCase().trim()}`;
  let guestId = localStorage.getItem('foody_guest_session_id');
  if (!guestId) {
    guestId = `guest_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem('foody_guest_session_id', guestId);
  }
  return guestId;
};

const getCartStorageKey = (currentUser) => {
  if (currentUser) {
    const identifier = (currentUser.email || currentUser.name || 'user').toLowerCase().trim();
    return `foody_cart_user_${identifier}`;
  }
  return 'foody_cart_guest';
};

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const prevUserRef = useRef(user);

  // Initialize cart based on whether a user is logged in
  const [cartItems, setCartItems] = useState(() => {
    try {
      const savedUser = localStorage.getItem('userName') || localStorage.getItem('userEmail');
      const key = savedUser ? getCartStorageKey({ name: savedUser, email: localStorage.getItem('userEmail') }) : 'foody_cart_guest';
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  const [badgePulse, setBadgePulse] = useState(false);

  // Save current cart whenever cartItems or user changes
  useEffect(() => {
    const currentKey = getCartStorageKey(user);
    localStorage.setItem(currentKey, JSON.stringify(cartItems));
  }, [cartItems, user]);

  // Handle Login and Logout transitions for Cart
  useEffect(() => {
    const prevUser = prevUserRef.current;

    // Case 1: User Logged Out (was logged in, now null)
    if (prevUser && !user) {
      // Save the previous user's cart safely before clearing
      const prevKey = getCartStorageKey(prevUser);
      localStorage.setItem(prevKey, JSON.stringify(cartItems));

      // Clear the cart for logged-out state
      setCartItems([]);
      showToast('Logged out: Your cart items have been saved for when you log in again.');
    }

    // Case 2: User Logged In (was null, now logged in, or changed user)
    if (user && (!prevUser || prevUser.name !== user.name || prevUser.email !== user.email)) {
      const userKey = getCartStorageKey(user);
      const savedCart = localStorage.getItem(userKey);

      if (savedCart) {
        try {
          const parsed = JSON.parse(savedCart);
          setCartItems(parsed);
          if (parsed.length > 0) {
            showToast(`Restored your saved cart (${parsed.length} items)!`);
            triggerBadgePulse();
          }
        } catch {
          setCartItems([]);
        }
      } else {
        // If user has no previous saved cart, start fresh
        setCartItems([]);
      }
    }

    // Update ref
    prevUserRef.current = user;
  }, [user]);

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  const triggerBadgePulse = () => {
    setBadgePulse(true);
    setTimeout(() => setBadgePulse(false), 500);
  };

  const addToCart = (product, quantity = 1) => {
    const sessionId = getCartSessionId(user);
    api.addToServerCart(product.id, quantity, sessionId).catch(() => {});

    setCartItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        showToast(`Updated quantity of ${product.name}`);
        return prev.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        const numericPrice = product.numericPrice || parseFloat(String(product.price).replace('$', '')) || 0;
        showToast(`Added ${product.name} to cart!`);
        triggerBadgePulse();
        return [...prev, {
          id: product.id,
          name: product.name,
          price: product.price,
          numericPrice,
          image: product.image,
          quantity
        }];
      }
    });
  };

  const updateQuantity = (productId, newQuantity) => {
    const sessionId = getCartSessionId(user);
    if (newQuantity <= 0) {
      removeFromCart(productId);
    } else {
      api.updateServerCartQuantity(productId, newQuantity, sessionId).catch(() => {});
      setCartItems(prev =>
        prev.map(item =>
          item.id === productId ? { ...item, quantity: newQuantity } : item
        )
      );
    }
  };

  const removeFromCart = (productId) => {
    const sessionId = getCartSessionId(user);
    api.removeFromServerCart(productId, sessionId).catch(() => {});
    setCartItems(prev => prev.filter(item => item.id !== productId));
    showToast('Item removed from cart');
  };

  const clearCart = () => {
    const sessionId = getCartSessionId(user);
    api.clearServerCart(sessionId).catch(() => {});
    setCartItems([]);
    const currentKey = getCartStorageKey(user);
    localStorage.removeItem(currentKey);
  };

  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);
  const toggleCart = () => setIsCartOpen(prev => !prev);

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const subtotal = cartItems.reduce((sum, item) => {
    const price = item.numericPrice || parseFloat(String(item.price).replace('$', '')) || 0;
    return sum + (price * item.quantity);
  }, 0);

  const formattedSubtotal = `$${subtotal.toFixed(2)}`;

  return (
    <CartContext.Provider
      value={{
        cartItems,
        isCartOpen,
        openCart,
        closeCart,
        toggleCart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        totalItems,
        subtotal: parseFloat(subtotal.toFixed(2)),
        formattedSubtotal,
        toastMessage,
        badgePulse
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
