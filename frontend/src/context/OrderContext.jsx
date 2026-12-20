import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { useAuth } from './AuthContext';
import { api } from '../services/api';

const OrderContext = createContext();

const getOrdersStorageKey = (currentUser) => {
  if (currentUser) {
    const identifier = (currentUser.email || currentUser.name || 'user').toLowerCase().trim();
    return `foody_orders_user_${identifier}`;
  }
  return 'foody_orders_guest';
};

export const OrderProvider = ({ children }) => {
  const { user } = useAuth();
  const prevUserRef = useRef(user);

  const [orders, setOrders] = useState(() => {
    try {
      const savedUser = localStorage.getItem('userName') || localStorage.getItem('userEmail');
      const key = savedUser ? getOrdersStorageKey({ name: savedUser, email: localStorage.getItem('userEmail') }) : 'foody_orders_guest';
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isOrdersModalOpen, setIsOrdersModalOpen] = useState(false);
  const [selectedTrackingOrder, setSelectedTrackingOrder] = useState(null);

  // Sync to localStorage
  useEffect(() => {
    const currentKey = getOrdersStorageKey(user);
    localStorage.setItem(currentKey, JSON.stringify(orders));
  }, [orders, user]);

  // Hydrate latest orders from backend on initial mount if user is already signed in
  useEffect(() => {
    if (!user) return;
    api.getUserOrders(user.id || user.email || user.name).then(serverOrders => {
      if (serverOrders && serverOrders.length > 0) {
        setOrders(prev => {
          const seen = new Set(serverOrders.map(o => o.id));
          return [...serverOrders, ...prev.filter(o => !seen.has(o.id))];
        });
      }
    });
  }, []);

  // Handle user login and logout transitions
  useEffect(() => {
    const prevUser = prevUserRef.current;

    // Case 1: User Logged Out -> hide orders from screen, keep them saved in storage
    if (prevUser && !user) {
      const prevKey = getOrdersStorageKey(prevUser);
      localStorage.setItem(prevKey, JSON.stringify(orders));
      setOrders([]);
    }

    // Case 2: User Logged In -> load their specific order history from local + MongoDB backend
    if (user && (!prevUser || prevUser.name !== user.name || prevUser.email !== user.email || prevUser.id !== user.id)) {
      const userKey = getOrdersStorageKey(user);
      const saved = localStorage.getItem(userKey);
      let localOrders = [];
      if (saved) {
        try {
          localOrders = JSON.parse(saved);
          setOrders(localOrders);
        } catch {
          localOrders = [];
          setOrders([]);
        }
      }

      // Always fetch persisted orders from backend MongoDB and merge without duplicates
      api.getUserOrders(user.id || user.email || user.name).then(serverOrders => {
        if (serverOrders && serverOrders.length > 0) {
          const seen = new Set(serverOrders.map(o => o.id));
          const merged = [...serverOrders, ...localOrders.filter(o => !seen.has(o.id))];
          setOrders(merged);
        } else if (!saved) {
          setOrders([]);
        }
      });
    }

    prevUserRef.current = user;
  }, [user]);

  const addOrder = (newOrder) => {
    setOrders(prev => [newOrder, ...prev]);
    setSelectedTrackingOrder(newOrder);
  };

  const openOrdersModal = (order = null) => {
    if (order) {
      setSelectedTrackingOrder(order);
    } else if (orders.length > 0) {
      setSelectedTrackingOrder(orders[0]);
    }
    setIsOrdersModalOpen(true);
  };

  const closeOrdersModal = () => {
    setIsOrdersModalOpen(false);
  };

  // Check if there is an active (under 35 mins) order
  const activeOrders = orders.filter(o => {
    const createdTime = new Date(o.createdAt).getTime();
    const elapsedMinutes = (Date.now() - createdTime) / (1000 * 60);
    return elapsedMinutes < 35 && o.payment?.status !== 'Failed';
  });

  return (
    <OrderContext.Provider
      value={{
        orders,
        activeOrders,
        addOrder,
        isOrdersModalOpen,
        openOrdersModal,
        closeOrdersModal,
        selectedTrackingOrder,
        setSelectedTrackingOrder
      }}
    >
      {children}
    </OrderContext.Provider>
  );
};

export const useOrders = () => {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error('useOrders must be used within an OrderProvider');
  }
  return context;
};
