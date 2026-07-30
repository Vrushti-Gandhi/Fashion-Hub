const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  getAdminOrders,
  updateOrderStatus
} = require('../controllers/orderController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router
  .route('/')
  .post(protect, createOrder)
  .get(protect, adminOnly, getAdminOrders);

router.route('/my-orders').get(protect, getMyOrders);

router
  .route('/:id')
  .get(protect, getOrderById);

router
  .route('/:id/cancel')
  .put(protect, cancelOrder);

router
  .route('/:id/status')
  .put(protect, adminOnly, updateOrderStatus);

module.exports = router;
