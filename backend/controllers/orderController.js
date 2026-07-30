const Order = require('../models/Order');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Coupon = require('../models/Coupon');
const User = require('../models/User');
const { sendOrderNotificationEmail } = require('../utils/orderEmail');

/**
 * Generate Unique Order ID: FH-YYYYMMDD-XXXX
 */
const generateOrderId = async () => {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, ''); // YYYYMMDD
  const prefix = `FH-${dateStr}-`;

  // Find count of orders created today to generate sequential 4-digit number
  const countToday = await Order.countDocuments({
    orderId: { $regex: `^${prefix}` }
  });

  const nextSeq = (countToday + 1).toString().padStart(4, '0');
  return `${prefix}${nextSeq}`;
};

/**
 * Format Date & Time for Tracking Timeline
 */
const formatDateTime = (dateObj = new Date(), offsetMinutes = 0) => {
  const target = new Date(dateObj.getTime() + offsetMinutes * 60 * 1000);
  const date = target.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
  const time = target.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
  return { date, time };
};

/**
 * Build Amazon/Flipkart/Meesho style Tracking Timeline array
 */
const buildTrackingTimeline = (orderStatus, shippingAddress, createdAt = new Date(), customReason = '') => {
  const baseTime = new Date(createdAt);
  const city = shippingAddress?.city || 'Ahmedabad';
  const street = shippingAddress?.street || 'Customer Address';

  // Determine local hub name (e.g., South Bopal Hub if street/city includes Bopal)
  let localHub = `${city} Delivery Hub`;
  if (street.toLowerCase().includes('bopal') || city.toLowerCase().includes('bopal')) {
    localHub = 'South Bopal Delivery Hub';
  } else if (street.toLowerCase().includes('satellite')) {
    localHub = 'Satellite Delivery Hub';
  }

  const stepsDef = [
    {
      key: 'placed',
      title: 'Order Placed',
      location: 'Fashion Hub Online Store',
      description: 'Your order has been placed successfully.',
      offset: 0
    },
    {
      key: 'paid',
      title: 'Payment Successful',
      location: 'Payment Gateway',
      description: 'Payment authorization confirmed.',
      offset: 5
    },
    {
      key: 'packed',
      title: 'Packed',
      location: 'Central Warehouse, Ahmedabad',
      description: 'Item packed in protective box with quality checks.',
      offset: 120
    },
    {
      key: 'picked',
      title: 'Picked by Courier',
      location: 'Ahmedabad Logistics Hub',
      description: 'Handed over to delivery courier partner.',
      offset: 240
    },
    {
      key: 'left_warehouse',
      title: 'Left Warehouse',
      location: 'Ahmedabad Sorting Center',
      description: 'Package departed from sorting warehouse.',
      offset: 360
    },
    {
      key: 'reached_sorting',
      title: 'Reached Sorting Center',
      location: 'SG Highway Hub, Ahmedabad',
      description: 'Arrived at regional transit hub.',
      offset: 540
    },
    {
      key: 'reached_hub',
      title: 'Reached Delivery Hub',
      location: localHub,
      description: `Package arrived at ${localHub}.`,
      offset: 720
    },
    {
      key: 'out_for_delivery',
      title: 'Out For Delivery',
      location: `${localHub} - Courier Executive Assigned`,
      description: 'Courier agent is out to deliver your package.',
      offset: 840
    },
    {
      key: 'delivered',
      title: 'Delivered',
      location: `${street}, ${city}`,
      description: 'Package delivered safely to recipient.',
      offset: 960
    }
  ];

  // Map order status to stage index
  const statusStageMap = {
    Placed: 1, // Order Placed & Payment Successful
    Confirmed: 1,
    Packed: 2,
    Processing: 2,
    Shipped: 4,
    'Reached Hub': 6,
    'Out for Delivery': 7,
    Delivered: 8,
    Cancelled: -1
  };

  const currentStageIndex = statusStageMap[orderStatus] !== undefined ? statusStageMap[orderStatus] : 1;

  if (orderStatus === 'Cancelled') {
    const { date, time } = formatDateTime(new Date());
    return [
      {
        key: 'placed',
        title: 'Order Placed',
        status: 'completed',
        location: 'Fashion Hub Online Store',
        date: formatDateTime(baseTime, 0).date,
        time: formatDateTime(baseTime, 0).time,
        description: 'Order placed.',
        completed: true
      },
      {
        key: 'cancelled',
        title: 'Cancelled Successfully',
        status: 'completed',
        location: 'Customer Request',
        date,
        time,
        description: customReason || 'Order was cancelled by customer.',
        completed: true
      }
    ];
  }

  return stepsDef.map((step, idx) => {
    const { date, time } = formatDateTime(baseTime, step.offset);
    let status = 'pending';
    let completed = false;

    if (idx <= currentStageIndex) {
      status = idx === currentStageIndex ? 'current' : 'completed';
      completed = true;
    }

    return {
      key: step.key,
      title: step.title,
      status,
      location: step.location,
      date,
      time,
      description: step.description,
      completed
    };
  });
};

// @desc    Create a new order (Checkout)
// @route   POST /api/orders
// @access  Private
exports.createOrder = async (req, res, next) => {
  try {
    const { items, shippingAddress, paymentMethod, couponCode, customerPhone } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'No items in order' });
    }

    if (!shippingAddress || !shippingAddress.street || !shippingAddress.city) {
      return res.status(400).json({ success: false, message: 'Please provide complete delivery address' });
    }

    let subtotal = 0;
    const orderItems = [];

    // Verify stock and decrement
    for (const item of items) {
      const product = await Product.findById(item.product || item._id);
      if (!product) {
        return res.status(404).json({ success: false, message: `Product ${item.name} not found` });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Sorry, "${product.name}" has only ${product.stock} left in stock.`
        });
      }

      // Atomically reduce stock
      product.stock -= item.quantity;
      await product.save();

      const itemPrice = product.discountPrice > 0 ? product.discountPrice : product.price;
      subtotal += itemPrice * item.quantity;

      orderItems.push({
        product: product._id,
        name: product.name,
        quantity: item.quantity,
        size: item.size || 'M',
        color: item.color || 'Standard',
        price: itemPrice,
        image: product.images?.[0] || ''
      });
    }

    // Apply coupon if provided
    let discount = 0;
    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), isActive: true });
      if (coupon && new Date(coupon.expiryDate) > new Date() && subtotal >= coupon.minPurchase) {
        if (coupon.discountType === 'percentage') {
          discount = (subtotal * coupon.discountAmount) / 100;
        } else {
          discount = coupon.discountAmount;
        }
        if (discount > subtotal) discount = subtotal;
        discount = Math.round(discount);
      }
    }

    const shippingFee = subtotal - discount > 1999 ? 0 : 99;
    const taxableAmount = subtotal - discount;
    const gst = Math.round(taxableAmount * 0.18);
    const grandTotal = taxableAmount + shippingFee + gst;

    const orderId = await generateOrderId();
    const trackingTimeline = buildTrackingTimeline('Placed', shippingAddress);

    const order = await Order.create({
      orderId,
      user: req.user.id,
      customerPhone: customerPhone || req.user.phone || '',
      items: orderItems,
      shippingAddress,
      paymentMethod: paymentMethod || 'COD',
      paymentStatus: paymentMethod === 'Card' || paymentMethod === 'UPI' ? 'Completed' : 'Pending',
      orderStatus: 'Placed',
      trackingTimeline,
      subtotal,
      discount,
      shippingFee,
      gst,
      grandTotal
    });

    // Clear user's cart
    await Cart.findOneAndUpdate({ user: req.user.id }, { items: [] });

    // Fetch user email details for notification
    const userDoc = await User.findById(req.user.id);
    if (userDoc) {
      sendOrderNotificationEmail({ order, user: userDoc, statusType: 'Placed' });
    }

    res.status(201).json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's logged-in orders
// @route   GET /api/orders/my-orders
// @access  Private
exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: orders.length, orders });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single order by ID or orderId
// @route   GET /api/orders/:id
// @access  Private
exports.getOrderById = async (req, res, next) => {
  try {
    let order;
    if (req.params.id.startsWith('FH-')) {
      order = await Order.findOne({ orderId: req.params.id }).populate('user', 'name email');
    } else {
      order = await Order.findById(req.params.id).populate('user', 'name email');
    }

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // User can access their own order, Admin can access any
    if (!order.user) {
      if (req.user.role !== 'admin') {
        return res.status(404).json({
          success: false,
          message: 'User not found for this order.'
        });
      }
    } else {
      const orderUserId = order.user._id ? order.user._id.toString() : order.user.toString();
      if (orderUserId !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }
    }

    res.status(200).json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

// @desc    Customer Order Cancellation
// @route   PUT /api/orders/:id/cancel
// @access  Private
exports.cancelOrder = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const order = await Order.findById(req.params.id).populate('user', 'name email');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (!order.user) {
      if (req.user.role !== 'admin') {
        return res.status(404).json({ success: false, message: 'User not found for this order.' });
      }
    } else {
      const orderUserId = order.user._id ? order.user._id.toString() : order.user.toString();
      if (orderUserId !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }
    }

    if (['Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'].includes(order.orderStatus)) {
      return res.status(400).json({
        success: false,
        message: `Order cannot be cancelled because it is already ${order.orderStatus}.`
      });
    }

    // Restore stock for all items
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity }
      });
    }

    order.orderStatus = 'Cancelled';
    order.cancelReason = reason || 'Cancelled by customer before shipping.';
    if (order.paymentStatus === 'Completed') {
      order.refundStatus = 'Processing';
    }
    order.trackingTimeline = buildTrackingTimeline('Cancelled', order.shippingAddress, order.createdAt, order.cancelReason);

    await order.save();

    // Send Cancellation Email Notification
    sendOrderNotificationEmail({ order, user: order.user, statusType: 'Cancelled' });

    res.status(200).json({
      success: true,
      message: 'Order cancelled successfully and stock restored.',
      order
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all orders (Admin only)
// @route   GET /api/orders
// @access  Private/Admin
exports.getAdminOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 15, search, status } = req.query;
    const query = {};

    if (status) query.orderStatus = status;

    let orders = await Order.find(query)
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    if (search) {
      const q = search.toLowerCase();
      orders = orders.filter(
        (o) =>
          (o.orderId && o.orderId.toLowerCase().includes(q)) ||
          (o.user && o.user.name && o.user.name.toLowerCase().includes(q)) ||
          (o.user && o.user.email && o.user.email.toLowerCase().includes(q))
      );
    }

    const total = orders.length;
    const pages = Math.ceil(total / Number(limit)) || 1;
    const paginated = orders.slice((Number(page) - 1) * Number(limit), Number(page) * Number(limit));

    res.status(200).json({
      success: true,
      count: paginated.length,
      total,
      page: Number(page),
      pages,
      orders: paginated
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status / payment status (Admin only)
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus, paymentStatus, trackingNumber } = req.body;
    const order = await Order.findById(req.params.id).populate('user', 'name email');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // If order gets cancelled, restore product stock
    if (orderStatus === 'Cancelled' && order.orderStatus !== 'Cancelled') {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stock: item.quantity }
        });
      }
    }

    if (orderStatus) {
      order.orderStatus = orderStatus;
      order.trackingTimeline = buildTrackingTimeline(orderStatus, order.shippingAddress, order.createdAt);
    }

    if (paymentStatus) order.paymentStatus = paymentStatus;
    if (trackingNumber !== undefined) order.trackingNumber = trackingNumber;

    await order.save();

    // Trigger Nodemailer Notification for status changes
    if (orderStatus && ['Packed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'].includes(orderStatus)) {
      sendOrderNotificationEmail({ order, user: order.user, statusType: orderStatus });
    }

    res.status(200).json({ success: true, message: 'Order status updated successfully', order });
  } catch (error) {
    next(error);
  }
};
