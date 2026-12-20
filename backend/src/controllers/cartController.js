const Cart = require('../models/Cart');

const getSessionId = (req) => {
  return req.headers['x-session-id'] || req.user?.id || 'guest_default_session';
};

exports.getCart = async (req, res, next) => {
  try {
    const sessionId = getSessionId(req);
    const cart = await Cart.getCart(sessionId, req.user?.id || null);
    const totals = Cart.calculateTotals(cart);
    res.json({
      success: true,
      data: totals
    });
  } catch (error) {
    next(error);
  }
};

exports.addToCart = async (req, res, next) => {
  try {
    const sessionId = getSessionId(req);
    const { productId, quantity = 1 } = req.body;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: 'Product ID is required'
      });
    }

    const updated = await Cart.addItem(sessionId, productId, quantity, req.user?.id || null);
    res.status(200).json({
      success: true,
      message: 'Item added to cart',
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

exports.updateQuantity = async (req, res, next) => {
  try {
    const sessionId = getSessionId(req);
    const { productId, quantity } = req.body;

    if (!productId || quantity === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Product ID and quantity are required'
      });
    }

    const updated = await Cart.updateQuantity(sessionId, productId, parseInt(quantity, 10));
    res.json({
      success: true,
      message: 'Cart updated',
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

exports.removeFromCart = async (req, res, next) => {
  try {
    const sessionId = getSessionId(req);
    const { productId } = req.params;

    const updated = await Cart.removeItem(sessionId, productId);
    res.json({
      success: true,
      message: 'Item removed from cart',
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

exports.clearCart = async (req, res, next) => {
  try {
    const sessionId = getSessionId(req);
    const updated = await Cart.clearCart(sessionId);
    res.json({
      success: true,
      message: 'Cart cleared',
      data: updated
    });
  } catch (error) {
    next(error);
  }
};
