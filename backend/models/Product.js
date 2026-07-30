const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a product name'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Please provide a product description']
    },
    price: {
      type: Number,
      required: [true, 'Please provide a product price']
    },
    discountPrice: {
      type: Number,
      default: 0
    },
    images: {
      type: [String],
      default: []
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Please provide a product category']
    },
    sizes: {
      type: [String],
      default: ['S', 'M', 'L', 'XL', 'XXL']
    },
    colors: {
      type: [String],
      default: ['Pink', 'White', 'Black', 'Red', 'Blue']
    },
    stock: {
      type: Number,
      default: 10
    },
    sku: {
      type: String,
      trim: true,
      default: ''
    },
    brand: {
      type: String,
      required: [true, 'Please provide a product brand']
    },
    ratings: {
      type: Number,
      default: 0
    },
    reviewsCount: {
      type: Number,
      default: 0
    },
    status: {
      type: String,
      enum: ['Active', 'Inactive'],
      default: 'Active'
    },
    isFeatured: {
      type: Boolean,
      default: false
    },
    isTrending: {
      type: Boolean,
      default: false
    },
    isBestSeller: {
      type: Boolean,
      default: false
    },
    isNewArrival: {
      type: Boolean,
      default: false
    },
    flashSale: {
      isActive: { type: Boolean, default: false },
      discountPercent: { type: Number, default: 0 },
      expiryDate: { type: Date }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', ProductSchema);
