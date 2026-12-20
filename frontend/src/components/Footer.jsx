import React from 'react';

export const Footer = () => {
  const scrollToTop = (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (e, sectionId) => {
    e.preventDefault();
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer id="contact">
      <div className="footer-container">
        <div className="flex wrapper gap-4">
          {/* Brand Info */}
          <div className="footer-wrapper">
            <a href="#home" className="logo" onClick={scrollToTop}>
              Foody.
            </a>
            <p className="mt-one-half">
              We will fill your tummy with delicious
              <br />
              food with fast delivery.
            </p>
            <div className="flex gap-2 mt-one-half">
              <a href="https://twitter.com" target="_blank" rel="noreferrer" className="social-icons" aria-label="Twitter">
                <i className="fa-brands fa-x-twitter"></i>
              </a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" className="social-icons" aria-label="Instagram">
                <i className="fa-brands fa-instagram"></i>
              </a>
              <a href="https://facebook.com" target="_blank" rel="noreferrer" className="social-icons" aria-label="Facebook">
                <i className="fa-brands fa-facebook-f"></i>
              </a>
              <a href="https://google.com" target="_blank" rel="noreferrer" className="social-icons" aria-label="Google">
                <i className="fa-brands fa-google-plus-g"></i>
              </a>
            </div>
          </div>

          {/* Menu Column */}
          <ul className="footer-wrapper">
            <li>
              <h4>Our Menu</h4>
            </li>
            <li className="mt-one-half">
              <a href="#menu" className="footer-link" onClick={(e) => scrollToSection(e, 'menu')}>
                Special Offers
              </a>
            </li>
            <li className="mt-one-half">
              <a href="#menu" className="footer-link" onClick={(e) => scrollToSection(e, 'menu')}>
                Popular Dishes
              </a>
            </li>
            <li className="mt-one-half">
              <a href="#menu" className="footer-link" onClick={(e) => scrollToSection(e, 'menu')}>
                Categories
              </a>
            </li>
          </ul>

          {/* Company Column */}
          <ul className="footer-wrapper">
            <li>
              <h4>Company</h4>
            </li>
            <li className="mt-one-half">
              <a href="#services" className="footer-link" onClick={(e) => scrollToSection(e, 'services')}>
                Why Foody
              </a>
            </li>
            <li className="mt-one-half">
              <a href="#services" className="footer-link" onClick={(e) => scrollToSection(e, 'services')}>
                Partner with us
              </a>
            </li>
            <li className="mt-one-half">
              <a href="#about" className="footer-link" onClick={(e) => scrollToSection(e, 'about')}>
                About Us
              </a>
            </li>
            <li className="mt-one-half">
              <a href="#about" className="footer-link" onClick={(e) => scrollToSection(e, 'about')}>
                Customer Reviews
              </a>
            </li>
          </ul>

          {/* Support Column */}
          <ul className="footer-wrapper">
            <li>
              <h4>Support</h4>
            </li>
            <li className="mt-one-half">
              <a href="#home" className="footer-link">
                My Account
              </a>
            </li>
            <li className="mt-one-half">
              <a href="#contact" className="footer-link">
                Support Center
              </a>
            </li>
            <li className="mt-one-half">
              <a href="#contact" className="footer-link">
                Feedback
              </a>
            </li>
            <li className="mt-one-half">
              <a href="tel:+1800123456" className="footer-link">
                Call: 1800-FOODY-NOW
              </a>
            </li>
          </ul>
        </div>

        <div style={{ textAlign: 'center', marginTop: '3.5rem', borderTop: '1px solid rgba(0,0,0,0.06)', paddingTop: '1.5rem', color: '#757575', fontSize: '0.95rem' }}>
          &copy; {new Date().getFullYear()} Foody Food Delivery Inc. All rights reserved.
        </div>
      </div>
    </footer>
  );
};
