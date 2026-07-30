const mongoose = require('mongoose');

const OTPSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, 'Please provide an email address'],
      lowercase: true,
      trim: true
    },
    otp: {
      type: String,
      required: [true, 'Please provide an OTP code']
    },
    createdAt: {
      type: Date,
      default: Date.now,
      expires: 300 // 300 seconds = 5 minutes auto-expiry (MongoDB TTL Index)
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('OTP', OTPSchema);
