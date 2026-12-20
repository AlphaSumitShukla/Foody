import React from 'react';

const SERVICES = [
  {
    id: 'easy-to-order',
    image: '/images/easy-to-order.png',
    title: 'Easy to order',
    description: 'You only need a few steps in ordering food.'
  },
  {
    id: 'fast-delivery',
    image: '/images/fast-delivery.png',
    title: 'Fast Delivery',
    description: 'Delivery that is always on time even faster'
  },
  {
    id: 'best-quality',
    image: '/images/best-quality.png',
    title: 'Best Quality',
    description: 'Not only fast for us in quality is also number one.'
  }
];

export const Services = () => {
  return (
    <section id="services">
      <div className="wrapper p-top">
        <div className="text-center">
          <h5>Our Services</h5>
          <h2>How does it work?</h2>
        </div>

        <div className="services-grid">
          {SERVICES.map((service) => (
            <div key={service.id} className="service-card">
              <div className="image-container">
                <img src={service.image} alt={service.title} />
              </div>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
