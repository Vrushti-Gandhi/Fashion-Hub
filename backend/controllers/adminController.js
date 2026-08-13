/**
 * adminController.js
 * ──────────────────────────────────────────────────────────
 * Complete Admin Panel Controller for Fashion Hub.
 * All routes are protected by `protect` + `adminOnly` middleware.
 * ──────────────────────────────────────────────────────────
 */

const mongoose   = require('mongoose');
const Order      = require('../models/Order');
const Product    = require('../models/Product');
const User       = require('../models/User');
const Category   = require('../models/Category');
const Banner     = require('../models/Banner');
const Review     = require('../models/Review');
const Coupon     = require('../models/Coupon');
const Newsletter = require('../models/Newsletter');
const Contact    = require('../models/Contact');

// ─────────────────────────────────────────────────────────
// DASHBOARD
// ─────────────────────────────────────────────────────────

// @desc    Get full Admin Dashboard stats
// @route   GET /api/admin/dashboard
exports.getDashboardStats = async (req, res, next) => {
  try {
    const today = new Date();
    const startOfToday = new Date(today.setHours(0, 0, 0, 0));
    const endOfToday   = new Date(today.setHours(23, 59, 59, 999));

    const [
      totalOrders,
      totalProducts,
      totalUsers,
      pendingOrders,
      confirmedOrders,
      processingOrders,
      shippedOrders,
      deliveredOrders,
      cancelledOrders,
      todayOrders,
      lowStockProducts,
      recentOrders,
      salesData,
      monthlySales,
      topProducts
    ] = await Promise.all([
      Order.countDocuments(),
      Product.countDocuments(),
      User.countDocuments({ role: 'user' }),
      Order.countDocuments({ orderStatus: 'Placed' }),
      Order.countDocuments({ orderStatus: 'Confirmed' }),
      Order.countDocuments({ orderStatus: 'Processing' }),
      Order.countDocuments({ orderStatus: 'Shipped' }),
      Order.countDocuments({ orderStatus: 'Delivered' }),
      Order.countDocuments({ orderStatus: 'Cancelled' }),
      Order.countDocuments({ createdAt: { $gte: startOfToday, $lte: endOfToday } }),
      Product.find({ stock: { $lte: 10 }, status: 'Active' }).select('name stock images brand').limit(10),
      Order.find()
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .limit(8),
      Order.aggregate([
        { $match: { orderStatus: { $nin: ['Cancelled', 'Refunded'] } } },
        { $group: { _id: null, totalRevenue: { $sum: '$grandTotal' }, count: { $sum: 1 } } }
      ]),
      Order.aggregate([
        { $match: { orderStatus: { $nin: ['Cancelled', 'Refunded'] } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
            revenue: { $sum: '$grandTotal' },
            orders: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } },
        { $limit: 12 }
      ]),
      Order.aggregate([
        { $match: { orderStatus: 'Delivered' } },
        { $unwind: '$items' },
        { $group: { _id: '$items.product', totalSold: { $sum: '$items.quantity' }, name: { $first: '$items.name' }, image: { $first: '$items.image' } } },
        { $sort: { totalSold: -1 } },
        { $limit: 5 }
      ])
    ]);

    const totalRevenue = salesData.length > 0 ? salesData[0].totalRevenue : 0;

    res.status(200).json({
      success: true,
      stats: {
        totalOrders,
        totalProducts,
        totalUsers,
        totalRevenue,
        pendingOrders,
        confirmedOrders,
        processingOrders,
        shippedOrders,
        deliveredOrders,
        cancelledOrders,
        todayOrders,
        lowStockProducts,
        recentOrders,
        monthlySales,
        topProducts
      }
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────
// USER MANAGEMENT
// ─────────────────────────────────────────────────────────

// @desc    Get all users with search & pagination
// @route   GET /api/admin/users
exports.getAllUsers = async (req, res, next) => {
  try {
    const page     = parseInt(req.query.page)  || 1;
    const limit    = parseInt(req.query.limit) || 20;
    const search   = req.query.search || '';
    const skip     = (page - 1) * limit;

    const query = { role: 'user' };
    if (search) {
      query.$or = [
        { name:  { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const [users, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      count: users.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      users
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single user with order history
// @route   GET /api/admin/users/:id
exports.getUserDetails = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const orders = await Order.find({ user: req.params.id }).sort({ createdAt: -1 });
    const totalSpent = orders
      .filter(o => o.orderStatus === 'Delivered')
      .reduce((acc, o) => acc + o.grandTotal, 0);

    res.status(200).json({ success: true, user, orders, totalSpent });
  } catch (error) {
    next(error);
  }
};

// @desc    Block / Unblock a user
// @route   PUT /api/admin/users/:id/block
exports.toggleBlockUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ success: false, message: 'You cannot block yourself' });
    }
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.isBlocked = !user.isBlocked;
    await user.save();

    res.status(200).json({
      success: true,
      message: user.isBlocked ? 'User blocked successfully' : 'User unblocked successfully',
      isBlocked: user.isBlocked
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user role
// @route   PUT /api/admin/users/:id
exports.updateUserRole = async (req, res, next) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ success: false, message: 'You cannot update your own role' });
    }
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.role = req.body.role || user.role;
    await user.save();

    res.status(200).json({ success: true, message: 'User role updated', user });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
exports.deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own account' });
    }
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    await User.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────
// ORDER MANAGEMENT
// ─────────────────────────────────────────────────────────

// @desc    Get all orders with search, filter & pagination
// @route   GET /api/admin/orders
exports.getAllOrders = async (req, res, next) => {
  try {
    const page   = parseInt(req.query.page)  || 1;
    const limit  = parseInt(req.query.limit) || 20;
    const skip   = (page - 1) * limit;
    const status = req.query.status || '';
    const search = req.query.search || '';

    const query = {};
    if (status) query.orderStatus = status;
    if (search) {
      const users = await User.find({
        $or: [
          { name:  { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ]
      }).select('_id');
      const userIds = users.map(u => u._id);
      query.$or = [{ user: { $in: userIds } }, { _id: search.match(/^[0-9a-fA-F]{24}$/) ? search : null }];
    }

    const [orders, total] = await Promise.all([
      Order.find(query)
        .populate('user', 'name email')
        .populate('items.product', 'name images')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Order.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      count: orders.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      orders
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single order details
// @route   GET /api/admin/orders/:id
exports.getOrderDetails = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('items.product', 'name images price');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.status(200).json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status & tracking
// @route   PUT /api/admin/orders/:id
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus, trackingNumber, notes, refundStatus } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    if (orderStatus)     order.orderStatus     = orderStatus;
    if (trackingNumber)  order.trackingNumber   = trackingNumber;
    if (notes)           order.notes            = notes;
    if (refundStatus)    order.refundStatus     = refundStatus;

    if (orderStatus === 'Delivered') order.paymentStatus = 'Completed';
    if (orderStatus === 'Refunded')  order.paymentStatus = 'Refunded';

    await order.save();

    res.status(200).json({ success: true, message: 'Order updated successfully', order });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────
// PRODUCT MANAGEMENT
// ─────────────────────────────────────────────────────────

// @desc    Get all products (admin view) with search, filter, pagination
// @route   GET /api/admin/products
exports.getAllProducts = async (req, res, next) => {
  try {
    const page     = parseInt(req.query.page)  || 1;
    const limit    = parseInt(req.query.limit) || 20;
    const skip     = (page - 1) * limit;
    const search   = req.query.search   || '';
    const category = req.query.category || '';
    const status   = req.query.status   || '';

    const query = {};
    if (search)   query.name     = { $regex: search, $options: 'i' };
    if (category) query.category = category;
    if (status)   query.status   = status;

    const [products, total] = await Promise.all([
      Product.find(query)
        .populate('category', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Product.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      count: products.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      products
    });
  } catch (error) {
    next(error);
  }
};

// Helper to resolve category ID from string name or ObjectId
const resolveCategoryDocId = async (catInput) => {
  if (!catInput) return null;
  if (mongoose.Types.ObjectId.isValid(catInput) && String(catInput).length === 24) {
    return catInput;
  }
  const strCat = String(catInput).trim();
  let catDoc = await Category.findOne({
    $or: [
      { name: { $regex: `^${strCat}$`, $options: 'i' } },
      { slug: { $regex: `^${strCat}$`, $options: 'i' } }
    ]
  });
  if (!catDoc) {
    catDoc = await Category.create({
      name: strCat,
      image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=600&auto=format&fit=crop'
    });
  }
  return catDoc._id;
};

// @desc    Create product
// @route   POST /api/admin/products
exports.createProduct = async (req, res, next) => {
  try {
    const { name, description, price, discountPrice, category, sizes, colors, stock, sku, brand,
            status, isFeatured, isTrending, isBestSeller, isNewArrival } = req.body;

    if (!name || !description || price === undefined || !category) {
      return res.status(400).json({ success: false, message: 'Please provide required fields: Name, Description, Price, and Category.' });
    }

    const categoryId = await resolveCategoryDocId(category);

    // Handle uploaded images (multer gives req.files)
    let images = [];
    if (req.files && req.files.length > 0) {
      images = req.files.map(f => `/uploads/${f.filename}`);
    } else if (req.body.images) {
      images = Array.isArray(req.body.images) ? req.body.images : [req.body.images];
    }
    if (images.length === 0) {
      images = ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=600&auto=format&fit=crop'];
    }

    const product = await Product.create({
      name,
      description,
      price: parseFloat(price),
      discountPrice: parseFloat(discountPrice) || 0,
      images,
      category: categoryId,
      brand: brand || 'Fashion Hub',
      sku: sku || '',
      sizes:  sizes  ? (Array.isArray(sizes)  ? sizes  : String(sizes).split(',').map(s => s.trim()).filter(Boolean))  : ['S', 'M', 'L', 'XL'],
      colors: colors ? (Array.isArray(colors) ? colors : String(colors).split(',').map(c => c.trim()).filter(Boolean)) : ['Pink', 'White', 'Black'],
      stock:  stock !== undefined ? parseInt(stock) : 10,
      status:       status       || 'Active',
      isFeatured:   isFeatured   === 'true' || isFeatured   === true,
      isTrending:   isTrending   === 'true' || isTrending   === true,
      isBestSeller: isBestSeller === 'true' || isBestSeller === true,
      isNewArrival: isNewArrival === 'true' || isNewArrival === true
    });

    res.status(201).json({ success: true, message: 'Product created successfully', product });
  } catch (error) {
    next(error);
  }
};

// @desc    Update product
// @route   PUT /api/admin/products/:id
exports.updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    const { name, description, price, discountPrice, category, sizes, colors,
            stock, sku, brand, status, isFeatured, isTrending, isBestSeller, isNewArrival } = req.body;

    let categoryId = product.category;
    if (category) {
      categoryId = await resolveCategoryDocId(category);
    }

    let images = product.images;
    if (req.files && req.files.length > 0) {
      images = req.files.map(f => `/uploads/${f.filename}`);
    } else if (req.body.images) {
      images = Array.isArray(req.body.images) ? req.body.images : [req.body.images];
    }

    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      {
        name: name || product.name,
        description: description || product.description,
        images,
        category: categoryId,
        brand: brand !== undefined ? brand : product.brand,
        sku: sku !== undefined ? sku : product.sku,
        price: price ? parseFloat(price) : product.price,
        discountPrice: discountPrice !== undefined ? parseFloat(discountPrice) : product.discountPrice,
        stock: stock !== undefined ? parseInt(stock) : product.stock,
        sizes:  sizes  ? (Array.isArray(sizes)  ? sizes  : String(sizes).split(',').map(s => s.trim()).filter(Boolean))  : product.sizes,
        colors: colors ? (Array.isArray(colors) ? colors : String(colors).split(',').map(c => c.trim()).filter(Boolean)) : product.colors,
        status:       status       !== undefined ? status                              : product.status,
        isFeatured:   isFeatured   !== undefined ? (isFeatured   === 'true' || isFeatured   === true) : product.isFeatured,
        isTrending:   isTrending   !== undefined ? (isTrending   === 'true' || isTrending   === true) : product.isTrending,
        isBestSeller: isBestSeller !== undefined ? (isBestSeller === 'true' || isBestSeller === true) : product.isBestSeller,
        isNewArrival: isNewArrival !== undefined ? (isNewArrival === 'true' || isNewArrival === true) : product.isNewArrival
      },
      { new: true, runValidators: true }
    );

    res.status(200).json({ success: true, message: 'Product updated successfully', product: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete product
// @route   DELETE /api/admin/products/:id
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    await Product.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────
// CATEGORY MANAGEMENT
// ─────────────────────────────────────────────────────────

// @desc    Get all categories
// @route   GET /api/admin/categories
exports.getAllCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: categories.length, categories });
  } catch (error) {
    next(error);
  }
};

// @desc    Create category
// @route   POST /api/admin/categories
exports.createCategory = async (req, res, next) => {
  try {
    const { name, description, status } = req.body;
    let image = req.body.image || '';
    if (req.file) image = `/uploads/${req.file.filename}`;

    const category = await Category.create({ name, description: description || '', image, status: status || 'Active' });
    res.status(201).json({ success: true, message: 'Category created', category });
  } catch (error) {
    next(error);
  }
};

// @desc    Update category
// @route   PUT /api/admin/categories/:id
exports.updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ success: false, message: 'Category not found' });

    let image = category.image;
    if (req.file) image = `/uploads/${req.file.filename}`;

    const updated = await Category.findByIdAndUpdate(
      req.params.id,
      { ...req.body, image },
      { new: true, runValidators: true }
    );
    res.status(200).json({ success: true, message: 'Category updated', category: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete category
// @route   DELETE /api/admin/categories/:id
exports.deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ success: false, message: 'Category not found' });
    await Category.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Category deleted' });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────
// BANNER MANAGEMENT
// ─────────────────────────────────────────────────────────

// @desc    Get all banners
// @route   GET /api/admin/banners
exports.getAllBanners = async (req, res, next) => {
  try {
    const banners = await Banner.find().sort({ displayOrder: 1 });
    res.status(200).json({ success: true, count: banners.length, banners });
  } catch (error) {
    next(error);
  }
};

// @desc    Create banner
// @route   POST /api/admin/banners
exports.createBanner = async (req, res, next) => {
  try {
    const { title, subtitle, link, isActive, displayOrder, startDate, endDate } = req.body;
    let image = req.body.image || '';
    if (req.file) image = `/uploads/${req.file.filename}`;

    const banner = await Banner.create({
      title, subtitle: subtitle || '', image, link: link || '/',
      isActive: isActive !== undefined ? (isActive === 'true' || isActive === true) : true,
      displayOrder: parseInt(displayOrder) || 0,
      startDate: startDate || null,
      endDate: endDate || null
    });

    res.status(201).json({ success: true, message: 'Banner created', banner });
  } catch (error) {
    next(error);
  }
};

// @desc    Update banner
// @route   PUT /api/admin/banners/:id
exports.updateBanner = async (req, res, next) => {
  try {
    const banner = await Banner.findById(req.params.id);
    if (!banner) return res.status(404).json({ success: false, message: 'Banner not found' });

    let image = banner.image;
    if (req.file) image = `/uploads/${req.file.filename}`;

    const updated = await Banner.findByIdAndUpdate(
      req.params.id,
      { ...req.body, image },
      { new: true }
    );
    res.status(200).json({ success: true, message: 'Banner updated', banner: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete banner
// @route   DELETE /api/admin/banners/:id
exports.deleteBanner = async (req, res, next) => {
  try {
    const banner = await Banner.findById(req.params.id);
    if (!banner) return res.status(404).json({ success: false, message: 'Banner not found' });
    await Banner.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Banner deleted' });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────
// REVIEW MANAGEMENT
// ─────────────────────────────────────────────────────────

// @desc    Get all reviews with pagination
// @route   GET /api/admin/reviews
exports.getAllReviews = async (req, res, next) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip  = (page - 1) * limit;

    const query = {};
    if (req.query.status) query.status = req.query.status;

    const [reviews, total] = await Promise.all([
      Review.find(query)
        .populate('user', 'name email')
        .populate('product', 'name images')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Review.countDocuments(query)
    ]);

    res.status(200).json({ success: true, count: reviews.length, total, page, pages: Math.ceil(total / limit), reviews });
  } catch (error) {
    next(error);
  }
};

// @desc    Update review status (approve/reject)
// @route   PUT /api/admin/reviews/:id
exports.updateReviewStatus = async (req, res, next) => {
  try {
    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
    res.status(200).json({ success: true, message: `Review ${req.body.status}`, review });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete review
// @route   DELETE /api/admin/reviews/:id
exports.deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
    await Review.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Review deleted' });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────
// COUPON MANAGEMENT
// ─────────────────────────────────────────────────────────

// @desc    Get all coupons
// @route   GET /api/admin/coupons
exports.getAllCoupons = async (req, res, next) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: coupons.length, coupons });
  } catch (error) {
    next(error);
  }
};

// @desc    Create coupon
// @route   POST /api/admin/coupons
exports.createCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.create(req.body);
    res.status(201).json({ success: true, message: 'Coupon created', coupon });
  } catch (error) {
    next(error);
  }
};

// @desc    Update coupon
// @route   PUT /api/admin/coupons/:id
exports.updateCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!coupon) return res.status(404).json({ success: false, message: 'Coupon not found' });
    res.status(200).json({ success: true, message: 'Coupon updated', coupon });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete coupon
// @route   DELETE /api/admin/coupons/:id
exports.deleteCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) return res.status(404).json({ success: false, message: 'Coupon not found' });
    await Coupon.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Coupon deleted' });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────
// INVENTORY MANAGEMENT
// ─────────────────────────────────────────────────────────

// @desc    Get low stock & out-of-stock products
// @route   GET /api/admin/inventory
exports.getInventory = async (req, res, next) => {
  try {
    const threshold = parseInt(req.query.threshold) || 10;

    const [lowStock, outOfStock, allProducts] = await Promise.all([
      Product.find({ stock: { $gt: 0, $lte: threshold } }).populate('category', 'name').sort({ stock: 1 }),
      Product.find({ stock: 0 }).populate('category', 'name'),
      Product.find().select('name stock status').sort({ stock: 1 })
    ]);

    res.status(200).json({
      success: true,
      lowStock,
      outOfStock,
      totalLow: lowStock.length,
      totalOut: outOfStock.length
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update product stock
// @route   PUT /api/admin/inventory/:id
exports.updateStock = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { stock: parseInt(req.body.stock) },
      { new: true }
    );
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.status(200).json({ success: true, message: 'Stock updated', product });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────
// NEWSLETTER MANAGEMENT
// ─────────────────────────────────────────────────────────

// @desc    Get all newsletter subscribers
// @route   GET /api/admin/newsletter
exports.getNewsletterSubscribers = async (req, res, next) => {
  try {
    const subscribers = await Newsletter.find({ isSubscribed: true }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: subscribers.length, subscribers });
  } catch (error) {
    next(error);
  }
};

// @desc    Subscribe email to newsletter (public)
// @route   POST /api/admin/newsletter/subscribe
exports.subscribeNewsletter = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: 'Email is required' });

    const existing = await Newsletter.findOne({ email: email.toLowerCase() });
    if (existing) {
      existing.isSubscribed = true;
      await existing.save();
      return res.status(200).json({ success: true, message: 'Subscribed successfully' });
    }

    await Newsletter.create({ email: email.toLowerCase() });
    res.status(201).json({ success: true, message: 'Subscribed successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete subscriber
// @route   DELETE /api/admin/newsletter/:id
exports.deleteSubscriber = async (req, res, next) => {
  try {
    await Newsletter.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Subscriber removed' });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────
// CONTACT MESSAGES
// ─────────────────────────────────────────────────────────

// @desc    Get all contact messages
// @route   GET /api/admin/contacts
exports.getAllContacts = async (req, res, next) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: contacts.length, contacts });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit contact message (public)
// @route   POST /api/admin/contacts
exports.submitContact = async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }
    const contact = await Contact.create({ name, email, subject, message });
    res.status(201).json({ success: true, message: 'Message sent successfully', contact });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark contact as replied
// @route   PUT /api/admin/contacts/:id
exports.replyContact = async (req, res, next) => {
  try {
    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      { isReplied: true, reply: req.body.reply, repliedAt: new Date() },
      { new: true }
    );
    if (!contact) return res.status(404).json({ success: false, message: 'Contact not found' });
    res.status(200).json({ success: true, message: 'Marked as replied', contact });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete contact message
// @route   DELETE /api/admin/contacts/:id
exports.deleteContact = async (req, res, next) => {
  try {
    await Contact.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Contact deleted' });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────
// REPORTS & ANALYTICS
// ─────────────────────────────────────────────────────────

// @desc    Get sales report with date range filter
// @route   GET /api/admin/reports/sales
exports.getSalesReport = async (req, res, next) => {
  try {
    const { startDate, endDate, groupBy = 'day' } = req.query;

    const matchQuery = { orderStatus: { $nin: ['Cancelled', 'Refunded'] } };
    if (startDate && endDate) {
      matchQuery.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const formatMap = { day: '%Y-%m-%d', month: '%Y-%m', year: '%Y' };
    const format = formatMap[groupBy] || '%Y-%m-%d';

    const report = await Order.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id:     { $dateToString: { format, date: '$createdAt' } },
          revenue: { $sum: '$grandTotal' },
          orders:  { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const totalRevenue = report.reduce((acc, r) => acc + r.revenue, 0);
    const totalOrders  = report.reduce((acc, r) => acc + r.orders, 0);

    res.status(200).json({ success: true, report, totalRevenue, totalOrders });
  } catch (error) {
    next(error);
  }
};
