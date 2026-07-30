const mongoose = require('mongoose');

const OrderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: { type: String, required: true },
  quantity: { type: Number, required: true },
  size: { type: String, default: '' },
  color: { type: String, default: '' },
  price: { type: Number, required: true },
  image: { type: String, default: '' }
});

const TrackingStepSchema = new mongoose.Schema({
  key: { type: String, required: true }, // e.g. 'placed', 'paid', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'
  title: { type: String, required: true }, // e.g. 'Order Placed'
  status: { type: String, enum: ['completed', 'current', 'pending'], default: 'pending' },
  location: { type: String, default: '' }, // e.g. 'Warehouse', 'Ahmedabad Hub', 'SG Highway Hub', 'South Bopal Delivery Hub'
  date: { type: String, default: '' },
  time: { type: String, default: '' },
  description: { type: String, default: '' },
  completed: { type: Boolean, default: false }
}, { _id: false });

const OrderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      unique: true,
      required: true,
      index: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    customerPhone: {
      type: String,
      default: ''
    },
    items: [OrderItemSchema],
    shippingAddress: {
      street:     { type: String, required: true },
      city:       { type: String, required: true },
      state:      { type: String, required: true },
      postalCode: { type: String, required: true },
      country:    { type: String, default: 'India' }
    },
    paymentMethod: {
      type: String,
      enum: ['COD', 'Card', 'UPI', 'NetBanking', 'Wallet'],
      default: 'COD'
    },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Completed', 'Failed', 'Refunded'],
      default: 'Pending'
    },
    orderStatus: {
      type: String,
      enum: [
        'Placed',
        'Confirmed',
        'Packed',
        'Processing',
        'Shipped',
        'Reached Hub',
        'Out for Delivery',
        'Delivered',
        'Cancelled',
        'Return Requested',
        'Refunded'
      ],
      default: 'Placed'
    },
    trackingNumber: {
      type: String,
      default: ''
    },
    trackingTimeline: [TrackingStepSchema],
    cancelReason: {
      type: String,
      default: ''
    },
    subtotal:    { type: Number, required: true },
    discount:    { type: Number, default: 0 },
    shippingFee: { type: Number, default: 0 },
    gst:         { type: Number, default: 0 },
    grandTotal:  { type: Number, required: true },
    notes:       { type: String, default: '' },
    refundStatus: {
      type: String,
      enum: ['None', 'Requested', 'Processing', 'Refunded'],
      default: 'None'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', OrderSchema);
