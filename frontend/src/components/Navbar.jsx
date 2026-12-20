import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useOrders } from '../context/OrderContext';

const NAV_LINKS = [
  { name: 'Home', href: '#home' },
  { name: 'Services', href: '#services' },
  { name: 'Menu', href: '#menu' },
  { name: 'About us', href: '#about' },
  { name: 'Contacts', href: '#contact' },
];

export const Navbar = ({ activeSection }) => {
  const { totalItems, openCart, badgePulse } = useCart();
  const { user, logout, openAuthModal } = useAuth();
  const { orders, activeOrders, openOrdersModal } = useOrders();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (e, href) => {
    e.preventDefault();
    setIsMobileMenuOpen(false);

    const targetId = href.replace('#', '');
    const element = document.getElementById(targetId);
    if (element) {
      const headerOffset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(prev => !prev);
  };

  return (
    <header className={isScrolled ? 'scrolled' : ''}>
      <nav className="navbar flex between wrapper">
        {/* Logo / User greeting */}
        <div className="logo-container" style={{ textAlign: 'center' }}>
          {user ? (
            <div className="user-greeting" title={`Logged in as ${user.name}`}>
              <i className="fa-solid fa-circle-user"></i>
              <span>👋 {user.name}</span>
            </div>
          ) : (
            <a
              href="#home"
              className="logo"
              id="logo-text"
              onClick={(e) => handleNavClick(e, '#home')}
            >
              Foody.
            </a>
          )}
        </div>

        {/* Desktop Menu */}
        <ul className="navlist flex gap">
          {NAV_LINKS.map(link => {
            const sectionId = link.href.replace('#', '');
            const isActive = activeSection === sectionId;
            return (
              <li key={link.name}>
                <a
                  href={link.href}
                  className={isActive ? 'active' : ''}
                  onClick={(e) => handleNavClick(e, link.href)}
                >
                  {link.name}
                </a>
              </li>
            );
          })}
        </ul>

        {/* Desktop Actions */}
        <div className="desktop-action flex gap-2">
          {/* Orders History / Tracking Button */}
          <button
            type="button"
            className="cart-icon"
            onClick={() => openOrdersModal()}
            aria-label="View Orders and Live Tracking"
            title="My Orders & Live Tracking"
            style={{ background: 'none', border: 'none' }}
          >
            <i className="fa-solid fa-clock-rotate-left"></i>
            {orders.length > 0 && (
              <span
                className="cart-value"
                style={{
                  background: activeOrders.length > 0 ? '#2e7d32' : 'var(--lead)',
                  color: '#fff'
                }}
              >
                {orders.length}
              </span>
            )}
          </button>

          {/* Cart Icon */}
          <button
            type="button"
            className="cart-icon"
            onClick={openCart}
            aria-label="View Cart"
            style={{ background: 'none', border: 'none' }}
          >
            <i className="fa-solid fa-bag-shopping"></i>
            <span className={`cart-value ${badgePulse ? 'pulse' : ''}`}>
              {totalItems}
            </span>
          </button>

          {/* Sign In / Log Out button */}
          {user ? (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={logout}
              title="Log out of Foody"
            >
              <i className="fa-solid fa-arrow-right-from-bracket"></i>
              &nbsp; Log Out
            </button>
          ) : (
            <button
              type="button"
              className="btn"
              onClick={openAuthModal}
            >
              Sign in
              &nbsp;
              <i className="fa-solid fa-arrow-right-from-bracket"></i>
            </button>
          )}

          {/* Hamburger Button */}
          <button
            type="button"
            className="hambugur"
            onClick={toggleMobileMenu}
            aria-label="Toggle Navigation Menu"
          >
            <i className={`fa-solid ${isMobileMenuOpen ? 'fa-xmark' : 'fa-bars'}`}></i>
          </button>
        </div>

        {/* Mobile Menu Backdrop */}
        <div
          className={`mobile-menu-backdrop ${isMobileMenuOpen ? 'active' : ''}`}
          onClick={() => setIsMobileMenuOpen(false)}
        />

        {/* Mobile Menu */}
        <ul className={`mobile-menu ${isMobileMenuOpen ? 'mobile-menu-active' : ''}`}>
          {NAV_LINKS.map(link => {
            const sectionId = link.href.replace('#', '');
            const isActive = activeSection === sectionId;
            return (
              <li key={link.name}>
                <a
                  href={link.href}
                  className={isActive ? 'active' : ''}
                  onClick={(e) => handleNavClick(e, link.href)}
                >
                  {link.name}
                </a>
              </li>
            );
          })}

          {/* Orders link in Mobile Menu */}
          <li>
            <a
              href="#orders"
              onClick={(e) => {
                e.preventDefault();
                setIsMobileMenuOpen(false);
                openOrdersModal();
              }}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            >
              <i className="fa-solid fa-clock-rotate-left" style={{ color: 'var(--gold-finger)' }}></i>
              My Orders {orders.length > 0 && `(${orders.length})`}
            </a>
          </li>

          <li style={{ width: '100%', marginTop: '0.5rem' }}>
            {user ? (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  logout();
                  setIsMobileMenuOpen(false);
                }}
              >
                <i className="fa-solid fa-arrow-right-from-bracket"></i>
                &nbsp; Log Out
              </button>
            ) : (
              <button
                type="button"
                className="btn"
                onClick={() => {
                  openAuthModal();
                  setIsMobileMenuOpen(false);
                }}
              >
                Sign in
                &nbsp;
                <i className="fa-solid fa-arrow-right-from-bracket"></i>
              </button>
            )}
          </li>
        </ul>
      </nav>
    </header>
  );
};
