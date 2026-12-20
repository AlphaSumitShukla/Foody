const db = require('../config/db');
const { isDbConnected } = require('../config/mongo');
const MenuItem = require('./MenuItem');
const CartModel = require('./schemas/CartModel');

class Cart {
  static async getCart(sessionId, userId = null) {
    if (isDbConnected()) {
      let cart = await CartModel.findOne({ sessionId });
      if (!cart) {
        cart = await CartModel.create({ sessionId, userId, items: [] });
      } else if (userId && !cart.userId) {
        cart.userId = userId;
        await cart.save();
      }
      return cart;
    }

    if (!db.carts.has(sessionId)) {
      db.carts.set(sessionId, { items: [], userId, updatedAt: new Date().toISOString() });
    }
    return db.carts.get(sessionId);
  }

  static async addItem(sessionId, productId, quantity = 1, userId = null) {
    const product = await MenuItem.getById(productId);
    if (!product) {
      throw new Error('Product not found');
    }

    const qty = Math.max(1, parseInt(quantity, 10) || 1);

    if (isDbConnected()) {
      const cart = await this.getCart(sessionId, userId);
      const existingIndex = cart.items.findIndex(item => item.product.id === product.id);
      if (existingIndex > -1) {
        cart.items[existingIndex].quantity += qty;
      } else {
        cart.items.push({
          product: {
            id: product.id,
            name: product.name,
            price: product.price,
            numericPrice: product.numericPrice,
            image: product.image
          },
          quantity: qty
        });
      }
      await cart.save();
      return this.calculateTotals(cart);
    }

    const cart = await this.getCart(sessionId, userId);
    const existingIndex = cart.items.findIndex(item => item.product.id === product.id);
    if (existingIndex > -1) {
      cart.items[existingIndex].quantity += qty;
    } else {
      cart.items.push({
        product: {
          id: product.id,
          name: product.name,
          price: product.price,
          numericPrice: product.numericPrice,
          image: product.image
        },
        quantity: qty
      });
    }

    cart.updatedAt = new Date().toISOString();
    return this.calculateTotals(cart);
  }

  static async updateQuantity(sessionId, productId, quantity) {
    const numericId = parseInt(productId, 10);
    const cart = await this.getCart(sessionId);
    const existingIndex = cart.items.findIndex(item => item.product.id === numericId);

    if (existingIndex === -1) {
      throw new Error('Item not found in cart');
    }

    if (quantity <= 0) {
      cart.items.splice(existingIndex, 1);
    } else {
      cart.items[existingIndex].quantity = quantity;
    }

    if (isDbConnected()) {
      await cart.save();
    } else {
      cart.updatedAt = new Date().toISOString();
    }
    return this.calculateTotals(cart);
  }

  static async removeItem(sessionId, productId) {
    const numericId = parseInt(productId, 10);
    const cart = await this.getCart(sessionId);
    cart.items = cart.items.filter(item => item.product.id !== numericId);

    if (isDbConnected()) {
      await cart.save();
    } else {
      cart.updatedAt = new Date().toISOString();
    }
    return this.calculateTotals(cart);
  }

  static async clearCart(sessionId) {
    const cart = await this.getCart(sessionId);
    cart.items = [];

    if (isDbConnected()) {
      await cart.save();
    } else {
      cart.updatedAt = new Date().toISOString();
    }
    return this.calculateTotals(cart);
  }

  static calculateTotals(cart) {
    const items = cart.items || [];
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => {
      const price = item.product.numericPrice || parseFloat(String(item.product.price).replace('$', '')) || 0;
      return sum + (price * item.quantity);
    }, 0);

    return {
      items,
      totalItems,
      subtotal: parseFloat(subtotal.toFixed(2)),
      formattedSubtotal: `$${subtotal.toFixed(2)}`
    };
  }
}

module.exports = Cart;
