import React from 'react';

export const Hero = () => {
  const scrollToMenu = (e) => {
    e.preventDefault();
    const menuEl = document.getElementById('menu');
    if (menuEl) {
      menuEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="home">
      <div className="hero-section flex wrapper gap-4">
        <div className="content">
          <h1>
            Enjoy Your Delicious <span>Food</span>
          </h1>
          <p className="para">
            We will fill your tummy with delicious{' '}
            <br className="mobile-break-hide" />
            food with fast delivery.
          </p>
          <div className="flex gap-2">
            <a href="#menu" className="btn" onClick={scrollToMenu}>
              Order Now &nbsp;<i className="fa-solid fa-arrow-right"></i>
            </a>

            <div className="flex gap-2 social-row">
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
        </div>

        <div className="image-container hero-image-wrapper">
          <img src="/images/delivery-boy.png" alt="Fast Food Delivery Boy" />
        </div>
      </div>
    </section>
  );
};
