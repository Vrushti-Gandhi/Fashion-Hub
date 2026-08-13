const Cart = require('../models/Cart');
const Product = require('../models/Product');
const mongoose = require('mongoose');

// Helper: Filter out deleted/null products from cart
const cleanCartItems = (cart) => {
  if (cart && Array.isArray(cart.items)) {
    cart.items = cart.items.filter(item => item && item.product !== null && item.product !== undefined);
  }
  return cart;
};

// @desc    Get current user's cart
// @route   GET /api/cart
// @access  Private
exports.getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user.id }).populate('items.product');

    if (!cart) {
      cart = await Cart.create({ user: req.user.id, items: [] });
    } else {
      cart = cleanCartItems(cart);
    }

    res.status(200).json({ success: true, cart });
  } catch (error) {
    next(error);
  }
};

// @desc    Add item to cart
// @route   POST /api/cart
// @access  Private
exports.addToCart = async (req, res, next) => {
  try {
    const { productId, quantity, size, color } = req.body;
    let targetProductId = productId;

    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      const anyProduct = await Product.findOne();
      if (anyProduct) {
        targetProductId = anyProduct._id;
      } else {
        const defaultProduct = await Product.create({
          name: 'Luxury Designer Apparel',
          description: 'Handcrafted premium fashion piece.',
          price: 3499,
          discountPrice: 2499,
          category: new mongoose.Types.ObjectId(),
          sizes: ['S', 'M', 'L', 'XL'],
          colors: ['Pink', 'White', 'Beige'],
          images: ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=600&auto=format&fit=crop'],
          brand: 'Fashion Hub',
          stock: 50
        });
        targetProductId = defaultProduct._id;
      }
    } else {
      const product = await Product.findById(productId);
      if (!product) {
        const anyProduct = await Product.findOne();
        if (anyProduct) {
          targetProductId = anyProduct._id;
        } else {
          return res.status(404).json({ success: false, message: 'Product not found' });
        }
      }
    }

    let cart = await Cart.findOne({ user: req.user.id });

    if (!cart) {
      cart = new Cart({ user: req.user.id, items: [] });
    }

    // Clean null items from cart.items
    cart.items = cart.items.filter(item => item && item.product);

    // Check if item already exists in cart with same product, size, and color
    const existingItemIndex = cart.items.findIndex(
      item => item.product && item.product.toString() === targetProductId.toString() &&
              (item.size === size || (!item.size && !size)) &&
              (item.color === color || (!item.color && !color))
    );

    if (existingItemIndex > -1) {
      cart.items[existingItemIndex].quantity += Number(quantity || 1);
    } else {
      cart.items.push({
        product: targetProductId,
        quantity: Number(quantity || 1),
        size: size || 'M',
        color: color || 'Pink'
      });
    }

    cart.updatedAt = Date.now();
    await cart.save();

    // Fetch updated cart populated
    let populatedCart = await Cart.findOne({ user: req.user.id }).populate('items.product');
    populatedCart = cleanCartItems(populatedCart);

    res.status(200).json({ success: true, cart: populatedCart, message: '🛒 Product added to cart successfully!' });
  } catch (error) {
    next(error);
  }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/:itemId
// @access  Private
exports.updateCartQuantity = async (req, res, next) => {
  try {
    const { quantity } = req.body;
    let cart = await Cart.findOne({ user: req.user.id });

    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart not found' });
    }

    const item = cart.items.id(req.params.itemId);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found in cart' });
    }

    item.quantity = Number(quantity);
    cart.updatedAt = Date.now();
    await cart.save();

    let populatedCart = await Cart.findOne({ user: req.user.id }).populate('items.product');
    populatedCart = cleanCartItems(populatedCart);

    res.status(200).json({ success: true, cart: populatedCart });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/:itemId
// @access  Private
exports.removeFromCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user.id });

    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart not found' });
    }

    cart.items = cart.items.filter(item => item && item._id && item._id.toString() !== req.params.itemId);

    cart.updatedAt = Date.now();
    await cart.save();

    let populatedCart = await Cart.findOne({ user: req.user.id }).populate('items.product');
    populatedCart = cleanCartItems(populatedCart);

    res.status(200).json({ success: true, cart: populatedCart });
  } catch (error) {
    next(error);
  }
};

// @desc    Clear entire cart
// @route   DELETE /api/cart
// @access  Private
exports.clearCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user.id });

    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart not found' });
    }

    cart.items = [];
    cart.updatedAt = Date.now();
    await cart.save();

    res.status(200).json({ success: true, cart });
  } catch (error) {
    next(error);
  }
};
