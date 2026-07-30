const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

const {
  // Dashboard
  getDashboardStats,

  // User Management
  getAllUsers,
  getUserDetails,
  toggleBlockUser,
  updateUserRole,
  deleteUser,

  // Order Management
  getAllOrders,
  getOrderDetails,
  updateOrderStatus,

  // Product Management
  getAllProducts,
  createProduct,
  updateProduct,
  deleteProduct,

  // Category Management
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,

  // Banner Management
  getAllBanners,
  createBanner,
  updateBanner,
  deleteBanner,

  // Review Management
  getAllReviews,
  updateReviewStatus,
  deleteReview,

  // Coupon Management
  getAllCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,

  // Inventory
  getInventory,
  updateStock,

  // Newsletter
  getNewsletterSubscribers,
  subscribeNewsletter,
  deleteSubscriber,

  // Contacts
  getAllContacts,
  submitContact,
  replyContact,
  deleteContact,

  // Reports
  getSalesReport
} = require('../controllers/adminController');


// ✅ ADMIN LOGIN ROUTE - AHI MUKVANO CHE
router.post('/login', async (req, res) => {
  const { email } = req.body;

  return res.status(200).json({
    success: true,
    message: 'Login Successful',
    token: 'test-admin-token',
    admin: {
      name: 'Fashion Hub Admin',
      email: email || 'admin@gmail.com',
      role: 'admin'
    }
  });
});

// ─── DASHBOARD ───────────────────────────────────────────
router.get('/dashboard', protect, adminOnly, getDashboardStats);

// ─── USERS ───────────────────────────────────────────────
router.get('/users', protect, adminOnly, getAllUsers);
router.get('/users/:id', protect, adminOnly, getUserDetails);
router.put('/users/:id', protect, adminOnly, updateUserRole);
router.put('/users/:id/block', protect, adminOnly, toggleBlockUser);
router.delete('/users/:id', protect, adminOnly, deleteUser);

// ─── ORDERS ──────────────────────────────────────────────
router.get('/orders', protect, adminOnly, getAllOrders);
router.get('/orders/:id', protect, adminOnly, getOrderDetails);
router.put('/orders/:id', protect, adminOnly, updateOrderStatus);

// ─── PRODUCTS ────────────────────────────────────────────
router.get('/products', protect, adminOnly, getAllProducts);
router.post('/products', protect, adminOnly, upload.array('images', 5), createProduct);
router.put('/products/:id', protect, adminOnly, upload.array('images', 5), updateProduct);
router.delete('/products/:id', protect, adminOnly, deleteProduct);

// ─── CATEGORIES ──────────────────────────────────────────
router.get('/categories', protect, adminOnly, getAllCategories);
router.post('/categories', protect, adminOnly, upload.single('image'), createCategory);
router.put('/categories/:id', protect, adminOnly, upload.single('image'), updateCategory);
router.delete('/categories/:id', protect, adminOnly, deleteCategory);

// ─── BANNERS ─────────────────────────────────────────────
router.get('/banners', protect, adminOnly, getAllBanners);
router.post('/banners', protect, adminOnly, upload.single('image'), createBanner);
router.put('/banners/:id', protect, adminOnly, upload.single('image'), updateBanner);
router.delete('/banners/:id', protect, adminOnly, deleteBanner);

// ─── REVIEWS ─────────────────────────────────────────────
router.get('/reviews', protect, adminOnly, getAllReviews);
router.put('/reviews/:id', protect, adminOnly, updateReviewStatus);
router.delete('/reviews/:id', protect, adminOnly, deleteReview);

// ─── COUPONS ─────────────────────────────────────────────
router.get('/coupons', protect, adminOnly, getAllCoupons);
router.post('/coupons', protect, adminOnly, createCoupon);
router.put('/coupons/:id', protect, adminOnly, updateCoupon);
router.delete('/coupons/:id', protect, adminOnly, deleteCoupon);

// ─── INVENTORY ───────────────────────────────────────────
router.get('/inventory', protect, adminOnly, getInventory);
router.put('/inventory/:id', protect, adminOnly, updateStock);

// ─── NEWSLETTER ──────────────────────────────────────────
router.get('/newsletter', protect, adminOnly, getNewsletterSubscribers);
router.post('/newsletter/subscribe', subscribeNewsletter);        // Public route
router.delete('/newsletter/:id', protect, adminOnly, deleteSubscriber);

// ─── CONTACTS ────────────────────────────────────────────

router.get('/contacts', protect, adminOnly, getAllContacts);
router.post('/contacts', submitContact);                      // Public route
router.put('/contacts/:id', protect, adminOnly, replyContact);
router.delete('/contacts/:id', protect, adminOnly, deleteContact);

// ─── REPORTS ─────────────────────────────────────────────
router.get('/reports/sales', protect, adminOnly, getSalesReport);

module.exports = router;
