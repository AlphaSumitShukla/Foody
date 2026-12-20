/**
 * Frontend API Service Layer for Foody
 * Handles communication with the Node.js / Express backend
 */

function resolveApiBaseUrl() {
  const raw = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
  if (!raw) return '/api';

  if (/^https?:\/\//i.test(raw)) {
    try {
      const parsed = new URL(raw);
      // Avoid Vercel deployment-specific preview URLs that enforce SSO HTML login walls
      if (/^foody-[a-z0-9-]+-[a-z0-9]{7,}-[a-z0-9-]+\.vercel\.app$/i.test(parsed.hostname)) {
        return '/api';
      }
      if (!parsed.pathname || parsed.pathname === '/') {
        return `${raw}/api`;
      }
    } catch {
      // Keep raw value if URL parsing fails
    }
  }

  return raw;
}

const API_BASE_URL = resolveApiBaseUrl();

// Initial fallback products if backend is not started
const fallbackProducts = [
  { id: 1, name: 'Double Beef Burger', price: '$200', numericPrice: 200, category: 'Burgers', isVeg: false, description: 'Juicy double grilled beef patty with cheddar cheese, crisp lettuce, tomato, and signature secret sauce.', image: 'images/burger.png', rating: 4.8, isPopular: true },
  { id: 2, name: 'Veggie Pizza', price: '$10.99', numericPrice: 10.99, category: 'Pizza', isVeg: true, description: 'Crispy oven-baked thin crust pizza loaded with bell peppers, olives, mushrooms, sweet corn, and mozzarella.', image: 'images/pizza.png', rating: 4.6, isPopular: true },
  { id: 3, name: 'Fried Chicken', price: '$13.45', numericPrice: 13.45, category: 'Chicken', isVeg: false, description: 'Crispy golden spiced fried chicken drumsticks served with honey mustard and garlic dip.', image: 'images/fried-chicken.png', rating: 4.9, isPopular: true },
  { id: 4, name: 'Chicken Roll', price: '$7.50', numericPrice: 7.50, category: 'Rolls', isVeg: false, description: 'Tender tandoori chicken chunks wrapped in a soft flaky paratha with mint mayonnaise and sliced onions.', image: 'images/chicken-roll.png', rating: 4.5, isPopular: true },
  { id: 5, name: 'Sub Sandwich', price: '$6.99', numericPrice: 6.99, category: 'Sandwiches', isVeg: true, description: 'Fresh Italian herb toasted sub bread stuffed with fresh veggies, herbs, melted cheese, and chipotle mayo.', image: 'images/lasagna.png', rating: 4.7, isPopular: true },
  { id: 7, name: 'Italian Spaghetti', price: '$7.65', numericPrice: 7.65, category: 'Pasta', isVeg: true, description: 'Authentic al dente spaghetti tossed in rich herb marinara sauce, topped with aged parmesan and fresh basil.', image: 'images/spaghetti.png', rating: 4.7, isPopular: true },
  { id: 8, name: 'Crispy Spring Roll', price: '$9.31', numericPrice: 9.31, category: 'Rolls', isVeg: true, description: 'Crispy golden fried Asian rolls filled with shredded seasonal vegetables and glass noodles, served with sweet chili sauce.', image: 'images/spring-roll.png', rating: 4.4, isPopular: true },
  { id: 9, name: 'Special Platter Roll', price: '$9.31', numericPrice: 9.31, category: 'Rolls', isVeg: true, description: 'Chef special gourmet platter rolls infused with smoked spices and aromatic herbs.', image: 'images/spring-roll.png', rating: 4.6, isPopular: true },

  // 1. Rice & Biryani
  { id: 10, name: 'Chicken Biryani', price: '$13.99', numericPrice: 13.99, category: 'Rice & Biryani', isVeg: false, description: 'Authentic Hyderabadi dum biryani with saffron basmati rice, tender spiced chicken, caramelized onions, and mint.', image: 'images/chicken-biryani.png', rating: 4.9, isPopular: true },
  { id: 11, name: 'Veg Biryani', price: '$11.49', numericPrice: 11.49, category: 'Rice & Biryani', isVeg: true, description: 'Fragrant long-grain basmati rice layered with spiced seasonal vegetables, paneer cubes, cashews, and saffron.', image: 'images/veg-biryani.png', rating: 4.7, isPopular: true },
  { id: 12, name: 'Jeera Rice', price: '$6.49', numericPrice: 6.49, category: 'Rice & Biryani', isVeg: true, description: 'Fluffy steamed basmati rice tempered with roasted whole cumin seeds, pure desi ghee, and fresh coriander.', image: 'images/jeera-rice.png', rating: 4.6, isPopular: false },

  // 2. Roti & Chapati
  { id: 13, name: 'Tandoori Roti', price: '$2.49', numericPrice: 2.49, category: 'Roti & Chapati', isVeg: true, description: 'Crisp whole-wheat flatbread baked fresh in a clay tandoor oven and lightly brushed with melted butter.', image: 'images/tandoori-roti.png', rating: 4.7, isPopular: false },
  { id: 14, name: 'Butter Naan', price: '$3.49', numericPrice: 3.49, category: 'Roti & Chapati', isVeg: true, description: 'Soft, pillowy tandoor-baked leavened flatbread glazed with rich salted butter and fresh chopped cilantro.', image: 'images/butter-naan.png', rating: 4.9, isPopular: true },
  { id: 15, name: 'Tawa Chapati', price: '$2.29', numericPrice: 2.29, category: 'Roti & Chapati', isVeg: true, description: 'Soft homestyle whole-wheat phulka rotis puffed on an iron griddle and finished with a touch of ghee.', image: 'images/tawa-chapati.png', rating: 4.6, isPopular: false },

  // 3. Chicken Specials
  { id: 16, name: 'Butter Chicken', price: '$14.99', numericPrice: 14.99, category: 'Chicken Specials', isVeg: false, description: 'Succulent tandoori chicken simmered in a rich, velvety tomato-butter gravy with cream and kasuri methi.', image: 'images/butter-chicken.png', rating: 4.9, isPopular: true },
  { id: 17, name: 'Chicken Curry', price: '$13.49', numericPrice: 13.49, category: 'Chicken Specials', isVeg: false, description: 'Traditional homestyle chicken slow-cooked in spiced onion-tomato masala gravy with ginger and fresh coriander.', image: 'images/chicken-curry.png', rating: 4.8, isPopular: true },
  { id: 18, name: 'Chicken Tikka Masala', price: '$14.49', numericPrice: 14.49, category: 'Chicken Specials', isVeg: false, description: 'Char-grilled smoky chicken tikka chunks folded into a bold, creamy spiced tomato-onion masala.', image: 'images/chicken-tikka-masala.png', rating: 4.8, isPopular: false },

  // 4. Veg Thali
  { id: 19, name: 'Veg Thali', price: '$13.99', numericPrice: 13.99, category: 'Veg Thali', isVeg: true, description: 'Complete Indian meal with paneer curry, dal tadka, veg sabzi, raita, basmati rice, 2 rotis, papad, and gulab jamun.', image: 'images/veg-thali.png', rating: 4.9, isPopular: true },
  { id: 20, name: 'Maharaja Veg Thali', price: '$16.99', numericPrice: 16.99, category: 'Veg Thali', isVeg: true, description: 'Grand royal vegetarian platter with two rich curries, dal makhani, farsan, rotis, pulao, raita, chutney, and sweet.', image: 'images/maharaja-veg-thali.png', rating: 4.8, isPopular: false },

  // 5. Non-Veg Thali
  { id: 21, name: 'Special Non-Veg Thali', price: '$16.99', numericPrice: 16.99, category: 'Non-Veg Thali', isVeg: false, description: 'Hearty platter featuring butter chicken, spiced curry, dal, steamed basmati rice, warm naan, raita, and salad.', image: 'images/non-veg-thali.png', rating: 4.9, isPopular: true },
  { id: 22, name: 'Royal Tandoori Chicken Thali', price: '$18.49', numericPrice: 18.49, category: 'Non-Veg Thali', isVeg: false, description: 'Deluxe feast pairing smoky tandoori chicken with chicken masala, dal makhani, butter naan, and mint chutney.', image: 'images/royal-chicken-thali.png', rating: 4.8, isPopular: false },

  // 6. Dal & Curry
  { id: 23, name: 'Dal Tadka', price: '$9.49', numericPrice: 9.49, category: 'Dal & Curry', isVeg: true, description: 'Creamy yellow lentils simmered with turmeric and finished with a sizzling tempering of cumin, garlic, and red chilies.', image: 'images/dal-tadka.png', rating: 4.8, isPopular: true },
  { id: 24, name: 'Dal Makhani', price: '$10.99', numericPrice: 10.99, category: 'Dal & Curry', isVeg: true, description: 'Whole black urad lentils and kidney beans slow-cooked with butter, rich tomato puree, and fresh cream.', image: 'images/dal-makhani.png', rating: 4.9, isPopular: true },
  { id: 25, name: 'Punjabi Chana Masala', price: '$9.99', numericPrice: 9.99, category: 'Dal & Curry', isVeg: true, description: 'Tender chickpeas simmered in a tangy, aromatic North Indian onion-tomato gravy with roasted spices.', image: 'images/chana-masala.png', rating: 4.7, isPopular: false },

  // 7. Paneer Specials
  { id: 26, name: 'Paneer Butter Masala', price: '$12.99', numericPrice: 12.99, category: 'Paneer Specials', isVeg: true, description: 'Soft cottage cheese cubes simmered in a luscious, mildly spiced buttery tomato and cashew cream gravy.', image: 'images/paneer-butter-masala.png', rating: 4.9, isPopular: true },
  { id: 27, name: 'Kadai Paneer', price: '$12.49', numericPrice: 12.49, category: 'Paneer Specials', isVeg: true, description: 'Fresh paneer cubes tossed with crisp bell peppers, onions, and freshly ground kadai spices in thick masala.', image: 'images/kadai-paneer.png', rating: 4.7, isPopular: false },
  { id: 28, name: 'Palak Paneer', price: '$12.49', numericPrice: 12.49, category: 'Paneer Specials', isVeg: true, description: 'Velvety spiced spinach gravy tempered with garlic and cumin, folded with soft golden paneer cubes.', image: 'images/palak-paneer.png', rating: 4.8, isPopular: false },

  // 8. South Indian
  { id: 29, name: 'Masala Dosa', price: '$9.99', numericPrice: 9.99, category: 'South Indian', isVeg: true, description: 'Crispy golden rice-lentil crepe stuffed with spiced potato masala, served with hot sambar and coconut chutney.', image: 'images/masala-dosa.png', rating: 4.9, isPopular: true },
  { id: 30, name: 'Idli Sambar', price: '$7.99', numericPrice: 7.99, category: 'South Indian', isVeg: true, description: 'Fluffy steamed rice cakes served with flavorful lentil-vegetable sambar and freshly ground coconut chutney.', image: 'images/idli-sambar.png', rating: 4.7, isPopular: false },
  { id: 31, name: 'Crispy Medu Vada', price: '$7.49', numericPrice: 7.49, category: 'South Indian', isVeg: true, description: 'Golden crunchy urad dal donuts seasoned with crushed black pepper and curry leaves, served with chutney.', image: 'images/medu-vada.png', rating: 4.6, isPopular: false },

  // 9. Chinese Food
  { id: 32, name: 'Veg Hakka Noodles', price: '$9.49', numericPrice: 9.49, category: 'Chinese Food', isVeg: true, description: 'Wok-tossed Indo-Chinese noodles stir-fried with crunchy cabbage, carrots, capsicum, and soy-garlic sauce.', image: 'images/hakka-noodles.png', rating: 4.7, isPopular: true },
  { id: 33, name: 'Veg Manchurian', price: '$9.99', numericPrice: 9.99, category: 'Chinese Food', isVeg: true, description: 'Crispy mixed-vegetable dumplings tossed in a savory, tangy Indo-Chinese garlic, soy, and spring onion sauce.', image: 'images/veg-manchurian.png', rating: 4.8, isPopular: true },
  { id: 34, name: 'Schezwan Fried Rice', price: '$9.99', numericPrice: 9.99, category: 'Chinese Food', isVeg: true, description: 'Fiery wok-fried rice tossed with aromatic Schezwan chili-garlic paste, spring onions, and crisp vegetables.', image: 'images/schezwan-fried-rice.png', rating: 4.6, isPopular: false },

  // 10. Snacks & Starters
  { id: 35, name: 'Punjabi Samosa (2 pcs)', price: '$4.99', numericPrice: 4.99, category: 'Snacks & Starters', isVeg: true, description: 'Flaky golden pastry triangles filled with spiced potatoes and green peas, served with mint & tamarind chutney.', image: 'images/punjabi-samosa.png', rating: 4.9, isPopular: true },
  { id: 36, name: 'Tandoori Paneer Tikka', price: '$10.99', numericPrice: 10.99, category: 'Snacks & Starters', isVeg: true, description: 'Spiced yogurt-marinated paneer cubes, bell peppers, and onions char-grilled in a tandoor with chaat masala.', image: 'images/paneer-tikka.png', rating: 4.8, isPopular: true },
  { id: 37, name: 'Aloo Tikki Chaat', price: '$6.49', numericPrice: 6.49, category: 'Snacks & Starters', isVeg: true, description: 'Crisp spiced potato patties topped with chilled curd, sweet tamarind glaze, and zesty mint chutney.', image: 'images/aloo-tikki-chaat.png', rating: 4.7, isPopular: false },

  // 11. Desserts
  { id: 38, name: 'Gulab Jamun (3 pcs)', price: '$4.99', numericPrice: 4.99, category: 'Desserts', isVeg: true, description: 'Warm, melt-in-the-mouth golden khoya dumplings soaked in fragrant cardamom and rose-water sugar syrup.', image: 'images/gulab-jamun.png', rating: 4.9, isPopular: true },
  { id: 39, name: 'Royal Rasmalai', price: '$5.99', numericPrice: 5.99, category: 'Desserts', isVeg: true, description: 'Soft cottage cheese medallions soaked in chilled saffron-cardamom milk and topped with pistachios.', image: 'images/rasmalai.png', rating: 4.9, isPopular: false },
  { id: 40, name: 'Kesar Badam Kheer', price: '$5.49', numericPrice: 5.49, category: 'Desserts', isVeg: true, description: 'Slow-simmered traditional Indian rice pudding infused with saffron, cardamom, sliced almonds, and raisins.', image: 'images/kesar-kheer.png', rating: 4.7, isPopular: false },

  // 12. Beverages
  { id: 41, name: 'Kulhad Masala Chai', price: '$3.49', numericPrice: 3.49, category: 'Beverages', isVeg: true, description: 'Steaming Indian spiced milk tea brewed with crushed ginger, green cardamom, cloves, and bold Assam leaves.', image: 'images/masala-chai.png', rating: 4.9, isPopular: true },
  { id: 42, name: 'Punjabi Sweet Lassi', price: '$4.49', numericPrice: 4.49, category: 'Beverages', isVeg: true, description: 'Thick, frothy churned yogurt drink sweetened to perfection with a hint of cardamom and crushed nuts.', image: 'images/sweet-lassi.png', rating: 4.8, isPopular: true },
  { id: 43, name: 'Kesar Badam Thandai', price: '$4.99', numericPrice: 4.99, category: 'Beverages', isVeg: true, description: 'Chilled festive milk drink blended with saffron strands, almonds, pistachios, fennel seeds, and rose petals.', image: 'images/kesar-thandai.png', rating: 4.8, isPopular: false },
  { id: 44, name: 'Rose Falooda Shake', price: '$5.49', numericPrice: 5.49, category: 'Beverages', isVeg: true, description: 'Refreshing chilled rose-flavored milk layered with sweet basil seeds and silky vermicelli.', image: 'images/rose-lassi.png', rating: 4.7, isPopular: false }
];

async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(localStorage.getItem('token') && {
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    }),
    ...options.headers
  };

  try {
    const res = await fetch(url, { ...options, headers });
    const rawText = await res.text();
    const contentType = res.headers.get('content-type') || '';

    let data = null;
    if (rawText) {
      const trimmed = rawText.trim();
      if (contentType.includes('application/json') || trimmed.startsWith('{') || trimmed.startsWith('[')) {
        try {
          data = JSON.parse(trimmed);
        } catch {
          data = null;
        }
      }
    }

    if (!res.ok) {
      const message =
        data?.message ||
        `Server returned HTTP ${res.status} for ${endpoint}. Please ensure the backend API is deployed and reachable.`;
      const apiError = new Error(message);
      apiError.status = res.status;
      apiError.isNonJsonResponse = !data;
      throw apiError;
    }

    if (data === null) {
      throw new Error(`Invalid response format from ${endpoint} (expected JSON, received ${contentType || 'unknown'}).`);
    }

    return data;
  } catch (error) {
    console.warn(`[API] Network or backend error on ${endpoint}:`, error.message);
    throw error;
  }
}

export const api = {
  // Menu APIs
  async getMenuItems(params = {}) {
    try {
      const query = new URLSearchParams(params).toString();
      const res = await apiRequest(`/menu${query ? `?${query}` : ''}`);
      return res.data;
    } catch {
      // Fallback
      let items = [...fallbackProducts];
      if (params.category && params.category !== 'All') {
        items = items.filter(p => p.category.toLowerCase() === params.category.toLowerCase());
      }
      return items;
    }
  },

  async getCategories() {
    try {
      const res = await apiRequest('/menu/categories');
      return res.data;
    } catch {
      return [
        'All',
        'Burgers',
        'Pizza',
        'Chicken',
        'Rolls',
        'Sandwiches',
        'Pasta',
        'Rice & Biryani',
        'Roti & Chapati',
        'Chicken Specials',
        'Veg Thali',
        'Non-Veg Thali',
        'Dal & Curry',
        'Paneer Specials',
        'South Indian',
        'Chinese Food',
        'Snacks & Starters',
        'Desserts',
        'Beverages'
      ];
    }
  },

  // Checkout calculation
  async calculateCheckoutSummary(items, couponCode = null) {
    try {
      const res = await apiRequest('/checkout/summary', {
        method: 'POST',
        body: JSON.stringify({ items, couponCode })
      });
      return res.data;
    } catch {
      // Local calculation fallback
      const subtotal = items.reduce((sum, item) => {
        const price = item.numericPrice || parseFloat(String(item.price).replace('$', '')) || 0;
        return sum + (price * item.quantity);
      }, 0);
      const deliveryFee = subtotal > 40 || subtotal === 0 ? 0 : 3.50;
      let discount = 0;
      if (couponCode?.toUpperCase() === 'FOODY20') discount = subtotal * 0.2;
      if (couponCode?.toUpperCase() === 'WELCOME5' && subtotal >= 15) discount = 5;
      const tax = (subtotal - discount) * 0.05;
      const total = Math.max(0, subtotal - discount + deliveryFee + tax);
      return {
        subtotal: parseFloat(subtotal.toFixed(2)),
        deliveryFee: parseFloat(deliveryFee.toFixed(2)),
        discount: parseFloat(discount.toFixed(2)),
        tax: parseFloat(tax.toFixed(2)),
        total: parseFloat(total.toFixed(2)),
        couponCode
      };
    }
  },

  async applyCoupon(code, subtotal) {
    return apiRequest('/checkout/apply-coupon', {
      method: 'POST',
      body: JSON.stringify({ code, subtotal })
    });
  },

  // Cart APIs (MongoDB persistence)
  async getCart(sessionId) {
    return apiRequest('/cart', {
      headers: sessionId ? { 'x-session-id': sessionId } : {}
    });
  },

  async addToServerCart(productId, quantity = 1, sessionId) {
    return apiRequest('/cart/add', {
      method: 'POST',
      headers: sessionId ? { 'x-session-id': sessionId } : {},
      body: JSON.stringify({ productId, quantity })
    });
  },

  async updateServerCartQuantity(productId, quantity, sessionId) {
    return apiRequest('/cart/update', {
      method: 'PUT',
      headers: sessionId ? { 'x-session-id': sessionId } : {},
      body: JSON.stringify({ productId, quantity })
    });
  },

  async removeFromServerCart(productId, sessionId) {
    return apiRequest(`/cart/remove/${productId}`, {
      method: 'DELETE',
      headers: sessionId ? { 'x-session-id': sessionId } : {}
    });
  },

  async clearServerCart(sessionId) {
    return apiRequest('/cart/clear', {
      method: 'DELETE',
      headers: sessionId ? { 'x-session-id': sessionId } : {}
    });
  },

  // Payment APIs
  async createPaymentOrder(amount, currency = 'INR') {
    return apiRequest('/payment/create-order', {
      method: 'POST',
      body: JSON.stringify({ amount, currency })
    });
  },

  async verifyPayment(verificationData) {
    return apiRequest('/payment/verify', {
      method: 'POST',
      body: JSON.stringify(verificationData)
    });
  },

  async processDirectPayment(paymentData) {
    return apiRequest('/payment/process-direct', {
      method: 'POST',
      body: JSON.stringify(paymentData)
    });
  },

  async getPaymentStatus(orderId) {
    return apiRequest(`/payment/status/${orderId}`);
  },

  async getTransactions(params = {}) {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/payment/transactions${query ? `?${query}` : ''}`);
  },

  // Order APIs
  async createOrder(orderData) {
    return apiRequest('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData)
    });
  },

  async getOrderById(orderId) {
    return apiRequest(`/orders/${orderId}`);
  },

  async getUserOrders(userId) {
    try {
      const res = await apiRequest(`/orders${userId ? `?userId=${encodeURIComponent(userId)}` : ''}`);
      return res.data || [];
    } catch {
      return [];
    }
  },

  // Auth APIs
  async signin(email, password) {
    return apiRequest('/auth/signin', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
  },

  async signup(name, email, password) {
    return apiRequest('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ name, email, password })
    });
  },

  async getMe() {
    return apiRequest('/auth/me');
  },

  async updateProfile(profileData) {
    return apiRequest('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData)
    });
  }
};
