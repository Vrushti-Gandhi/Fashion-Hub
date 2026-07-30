const mongoose = require('mongoose');

const BannerSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a banner title'],
      trim: true
    },
    subtitle: {
      type: String,
      default: ''
    },
    image: {
      type: String,
      required: [true, 'Please provide a banner image']
    },
    link: {
      type: String,
      default: '/'
    },
    isActive: {
      type: Boolean,
      default: true
    },
    displayOrder: {
      type: Number,
      default: 0
    },
    startDate: {
      type: Date,
      default: null
    },
    endDate: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Banner', BannerSchema);
