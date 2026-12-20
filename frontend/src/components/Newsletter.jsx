import React, { useState } from 'react';

export const Newsletter = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      alert('Please enter a valid email address!');
      return;
    }
    setSubscribed(true);
    setTimeout(() => {
      setEmail('');
      setSubscribed(false);
    }, 4000);
  };

  return (
    <section>
      <div className="wrapper p-top">
        <div className="text-center">
          <h5>Our Subscribe</h5>
          <h2>
            Subscribe To Our <span>Newsletter</span>
          </h2>
          <p className="para m-auto">
            We recommend you to subscribe our newspaper, drop your email below to get daily update about us.
          </p>

          <form onSubmit={handleSubmit} className="input-container flex">
            <input
              type="email"
              name="email"
              id="newsletter-email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="off"
              required
            />
            <button type="submit" className="btn">
              {subscribed ? (
                <>
                  <i className="fa-solid fa-check"></i> &nbsp; Subscribed!
                </>
              ) : (
                'Subscribe'
              )}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
