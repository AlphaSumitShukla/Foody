import React, { useState, useEffect, useMemo } from 'react';
import { useCart } from '../context/CartContext';
import { api } from '../services/api';

const CATEGORY_THUMBNAILS = {
  'All': '/images/veg-thali.png',
  'Burgers': '/images/burger.png',
  'Pizza': '/images/pizza.png',
  'Chicken': '/images/fried-chicken.png',
  'Rolls': '/images/chicken-roll.png',
  'Sandwiches': '/images/lasagna.png',
  'Pasta': '/images/spaghetti.png',
  'Rice & Biryani': '/images/chicken-biryani.png',
  'Roti & Chapati': '/images/tandoori-roti.png',
  'Chicken Specials': '/images/butter-chicken.png',
  'Veg Thali': '/images/veg-thali.png',
  'Non-Veg Thali': '/images/non-veg-thali.png',
  'Dal & Curry': '/images/dal-tadka.png',
  'Paneer Specials': '/images/paneer-butter-masala.png',
  'South Indian': '/images/masala-dosa.png',
  'Chinese Food': '/images/hakka-noodles.png',
  'Snacks & Starters': '/images/punjabi-samosa.png',
  'Desserts': '/images/gulab-jamun.png',
  'Beverages': '/images/masala-chai.png'
};

export const Menu = () => {
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [addedItems, setAddedItems] = useState({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [items, cats] = await Promise.all([
          api.getMenuItems(),
          api.getCategories()
        ]);
        setProducts(items);
        if (cats && cats.length > 0) {
          setCategories(cats);
        }
      } catch (err) {
        console.error('Failed to load menu products:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleAddToCart = (product) => {
    addToCart(product, 1);
    setAddedItems(prev => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedItems(prev => ({ ...prev, [product.id]: false }));
    }, 1200);
  };

  const categoryCounts = useMemo(() => {
    const counts = { All: products.length };
    products.forEach((p) => {
      if (p.category) {
        counts[p.category] = (counts[p.category] || 0) + 1;
      }
    });
    return counts;
  }, [products]);

  const getCategoryThumb = (cat) => {
    if (CATEGORY_THUMBNAILS[cat]) return CATEGORY_THUMBNAILS[cat];
    const match = products.find(p => p.category?.toLowerCase() === cat.toLowerCase());
    if (match?.image) {
      return match.image.startsWith('/') ? match.image : `/${match.image}`;
    }
    return '/images/veg-thali.png';
  };

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCategory =
        selectedCategory === 'All' ||
        p.category?.toLowerCase() === selectedCategory.toLowerCase();
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        p.name?.toLowerCase().includes(query) ||
        p.category?.toLowerCase().includes(query) ||
        p.description?.toLowerCase().includes(query)
      );
    });
  }, [products, selectedCategory, searchQuery]);

  return (
    <section id="menu">
      <div className="wrapper p-top">
        <div className="text-center">
          <h5>Our Menu</h5>
          <h2>The Most Popular</h2>
          <p className="menu-subtitle">
            Explore authentic Indian classics, thalis, biryanis, street favorites &amp; signature bites crafted fresh to order.
          </p>
        </div>

        {/* Search + Category Filter Strip */}
        <div className="menu-controls">
          <div className="menu-search-bar">
            <i className="fa-solid fa-magnifying-glass menu-search-icon"></i>
            <input
              type="text"
              placeholder="Search dishes like Chicken Biryani, Butter Naan, Paneer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search menu dishes"
            />
            {searchQuery && (
              <button
                type="button"
                className="menu-search-clear"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            )}
          </div>

          <div className="category-tabs" role="tablist" aria-label="Food Categories">
            {categories.map((cat) => {
              const count = categoryCounts[cat] ?? 0;
              const thumb = getCategoryThumb(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat}
                  className={`category-pill ${selectedCategory === cat ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  <span className="category-thumb-wrap">
                    <img src={thumb} alt={cat} loading="lazy" />
                  </span>
                  <span className="category-label">{cat}</span>
                  <span className="category-count">{count}</span>
                </button>
              );
            })}
          </div>

          <div className="menu-results-meta">
            <span>
              Showing <strong>{filteredProducts.length}</strong>{' '}
              {filteredProducts.length === 1 ? 'dish' : 'dishes'}
              {selectedCategory !== 'All' ? (
                <> in <strong>{selectedCategory}</strong></>
              ) : null}
            </span>
            {(selectedCategory !== 'All' || searchQuery) && (
              <button
                type="button"
                className="menu-reset-btn"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
              >
                <i className="fa-solid fa-rotate-left"></i> Show All Menu
              </button>
            )}
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="text-center" style={{ padding: '4rem 0' }}>
            <i className="fa-solid fa-spinner fa-spin" style={{ fontSize: '2.5rem', color: 'var(--gold-finger)' }}></i>
            <p style={{ marginTop: '1rem' }}>Loading menu items...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="menu-empty-state">
            <i className="fa-solid fa-utensils"></i>
            <h4>No matching dishes found</h4>
            <p>Try clearing your search or choosing another food category.</p>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="card-list">
            {filteredProducts.map((product) => {
              const isAdded = !!addedItems[product.id];
              const imgSrc = product.image.startsWith('/') ? product.image : `/${product.image}`;
              const isCutoutPng = imgSrc.toLowerCase().endsWith('.png');
              return (
                <div key={product.id} className="order-card">
                  <div className="card-top-badges">
                    <span className="card-category-tag">{product.category}</span>
                    <div className="card-meta-right">
                      {typeof product.isVeg === 'boolean' && (
                        <span
                          className={`diet-indicator ${product.isVeg ? 'veg' : 'non-veg'}`}
                          title={product.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
                          aria-label={product.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
                        >
                          <span className="diet-dot" />
                        </span>
                      )}
                      {product.rating && (
                        <span className="card-rating">
                          <i className="fa-solid fa-star"></i> {product.rating}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className={`card-image ${isCutoutPng ? 'is-cutout' : 'is-photo'}`}>
                    <img
                      src={imgSrc}
                      alt={product.name}
                      loading="lazy"
                    />
                  </div>

                  <h4>{product.name}</h4>
                  {product.description && (
                    <p className="desc">{product.description}</p>
                  )}
                  <h4 className="price">{product.price}</h4>
                  <button
                    type="button"
                    className={`btn card-btn ${isAdded ? 'added' : ''}`}
                    onClick={() => handleAddToCart(product)}
                  >
                    {isAdded ? (
                      <>
                        <i className="fa-solid fa-check"></i> &nbsp; Added!
                      </>
                    ) : (
                      <>
                        <i className="fa-solid fa-bag-shopping"></i> &nbsp; Add to Cart
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
