import React from 'react';

export const AppBanner = () => {
  return (
    <section>
      <div className="wrapper p-top">
        <div className="app-container flex between">
          <div className="image-container">
            <img src="/images/mobile-app.png" alt="Foody Mobile App" />
          </div>
          <div className="content">
            <h5>Our Application</h5>
            <h2>
              Simple Way To
              <br />
              <span>Order Your Foods</span>
            </h2>
            <p className="para">
              Discover food wherever and whenever{' '}
              <br className="mobile-break-hide" />
              and get your food delivery quickly.
            </p>
            <div className="flex gap-2">
              <a href="#menu" className="btn">
                <i className="fa-brands fa-google-play"></i>&nbsp; Google Play
              </a>
              <a href="#menu" className="btn btn-secondary">
                <i className="fa-brands fa-apple"></i>&nbsp; App Store
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
