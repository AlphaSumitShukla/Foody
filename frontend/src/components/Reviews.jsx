import React, { useState } from 'react';

const REVIEWS = [
  {
    id: 1,
    name: 'Sumit Shukla',
    avatar: '/images/profile1.jpeg',
    stars: 4,
    comment:
      '"Good food, good service. The pizza was crispy and loaded with toppings. Will try more items soon."'
  },
  {
    id: 2,
    name: 'Kirti Deware',
    avatar: '/images/profile2.jpeg',
    stars: 4,
    comment:
      '"Super fast delivery and the packaging was very neat. Loved the biryani—smelled heavenly and tasted even better!"'
  },
  {
    id: 3,
    name: 'Roshni Choudhary',
    avatar: '/images/profile3.jpeg',
    stars: 3,
    comment:
      '"Food was good but delivery took a little longer than expected during peak dinner hours. Taste was great though!"'
  }
];

export const Reviews = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const prevReview = () => {
    setCurrentIndex(prev => (prev === 0 ? REVIEWS.length - 1 : prev - 1));
  };

  const nextReview = () => {
    setCurrentIndex(prev => (prev === REVIEWS.length - 1 ? 0 : prev + 1));
  };

  const current = REVIEWS[currentIndex];

  return (
    <section id="about">
      <div className="wrapper p-top flex gap-2" style={{ alignItems: 'center' }}>
        <div className="image-container">
          <img src="/images/delivery-boy-with-phone.png" alt="Customer reviews delivery" />
        </div>

        <div className="review-container">
          <h5>Our reviews</h5>
          <h2>What they say?</h2>

          <div className="review-card-wrapper" style={{ marginTop: '2.5rem' }}>
            <div>
              <div className="flex gap-2">
                <div className="profile">
                  <img src={current.avatar} alt={current.name} />
                </div>
                <div>
                  <h4>{current.name}</h4>
                  <div className="mt-helf">
                    {[...Array(5)].map((_, i) => (
                      <i
                        key={i}
                        className={`fa-solid fa-star ${i < current.stars ? '' : 'fa-star-half-stroke'}`}
                        style={{ color: i < current.stars ? 'var(--gold-finger)' : '#e0e0e0', marginRight: '4px' }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <p className="para" style={{ fontStyle: 'italic', marginTop: '1.5rem', color: '#424242' }}>
                {current.comment}
              </p>
            </div>

            <div className="review-nav">
              <span style={{ fontSize: '0.95rem', color: '#9e9e9e', fontWeight: 600 }}>
                {currentIndex + 1} / {REVIEWS.length}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="arrow"
                  onClick={prevReview}
                  aria-label="Previous Review"
                >
                  <i className="fa-solid fa-arrow-left"></i>
                </button>
                <button
                  type="button"
                  className="arrow"
                  onClick={nextReview}
                  aria-label="Next Review"
                >
                  <i className="fa-solid fa-arrow-right"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
