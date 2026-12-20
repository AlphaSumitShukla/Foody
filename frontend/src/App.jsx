import React, { useState, useEffect, useRef } from 'react';
import { useScrollSpy } from './hooks/useScrollSpy';
import { useCart } from './context/CartContext';
import { useAuth } from './context/AuthContext';
import { useOrders } from './context/OrderContext';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Services } from './components/Services';
import { Menu } from './components/Menu';
import { Reviews } from './components/Reviews';
import { AppBanner } from './components/AppBanner';
import { Newsletter } from './components/Newsletter';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { PaymentStatusModal } from './components/PaymentStatusModal';
import { AuthModal } from './components/AuthModal';
import { OrderHistoryModal } from './components/OrderHistoryModal';

export const App = () => {
  const activeSection = useScrollSpy(['home', 'services', 'menu', 'about', 'contact']);
  const { toastMessage, clearCart } = useCart();
  const { user, authNotification, openAuthModal, showAuthToast } = useAuth();
  const { addOrder, openOrdersModal } = useOrders();

  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [paymentResult, setPaymentResult] = useState(null);
  const pendingOpenOrdersRef = useRef(false);

  // Open My Orders modal when navigating via email links (/#orders)
  useEffect(() => {
    const handleOrdersHash = () => {
      if (window.location.hash === '#orders') {
        // Consume the hash so subsequent logouts don't re-trigger the prompt
        window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
        if (user) {
          openOrdersModal();
        } else {
          pendingOpenOrdersRef.current = true;
          openAuthModal();
          showAuthToast('Please sign in to view your orders.');
        }
      }
    };

    handleOrdersHash();
    window.addEventListener('hashchange', handleOrdersHash);
    return () => window.removeEventListener('hashchange', handleOrdersHash);
  }, [user]);

  // If user signed in after arriving at #orders, open My Orders automatically
  useEffect(() => {
    if (user && pendingOpenOrdersRef.current) {
      pendingOpenOrdersRef.current = false;
      openOrdersModal();
    }
  }, [user]);

  const handleOpenCheckout = () => {
    setIsCheckoutOpen(true);
  };

  const handleCloseCheckout = () => {
    setIsCheckoutOpen(false);
  };

  const handlePaymentComplete = (result) => {
    setIsCheckoutOpen(false);
    setPaymentResult(result);
    if (result.status === 'Successful' || result.status === 'Confirmed') {
      clearCart();
      if (result.order) {
        addOrder(result.order);
      }
    }
  };

  const handleClosePaymentStatus = () => {
    setPaymentResult(null);
  };

  const handleRetryPayment = () => {
    setPaymentResult(null);
    setIsCheckoutOpen(true);
  };

  const handleTrackOrderFromStatus = (order) => {
    setPaymentResult(null);
    openOrdersModal(order);
  };

  return (
    <div className="foody-app">
      {/* Fixed/Sticky Navbar */}
      <Navbar activeSection={activeSection} />

      {/* Main Sections */}
      <main>
        <Hero />
        <Services />
        <Menu />
        <Reviews />
        <AppBanner />
        <Newsletter />
      </main>

      {/* Footer */}
      <Footer />

      {/* Slide-in Cart Drawer */}
      <CartDrawer onProceedToCheckout={handleOpenCheckout} />

      {/* Checkout & Payment Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={handleCloseCheckout}
        onPaymentComplete={handlePaymentComplete}
      />

      {/* Payment Result Modal (Success / Failed / Pending) */}
      <PaymentStatusModal
        paymentResult={paymentResult}
        onClose={handleClosePaymentStatus}
        onRetry={handleRetryPayment}
        onTrackOrder={handleTrackOrderFromStatus}
      />

      {/* Order History & Live Tracking Modal */}
      <OrderHistoryModal />

      {/* Sign In / Sign Up Modal */}
      <AuthModal />

      {/* Toast Notification */}
      {(toastMessage || authNotification) && (
        <div className="toast-popup">
          <i className="fa-solid fa-circle-info" style={{ color: 'var(--gold-finger)' }}></i>
          <span>{toastMessage || authNotification}</span>
        </div>
      )}
    </div>
  );
};

export default App;
