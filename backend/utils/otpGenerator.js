const crypto = require('crypto');

/**
 * Generates a secure 6-digit numeric OTP string
 * @returns {string} 6-digit OTP string (e.g., '583920')
 */
const generateOTP = () => {
  const otp = crypto.randomInt(100000, 1000000).toString();
  return otp;
};

module.exports = generateOTP;
