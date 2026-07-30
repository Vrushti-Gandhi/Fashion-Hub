const express  = require('express');
const router   = express.Router();
const bcrypt   = require('bcryptjs');
const User     = require('../models/User');
const OTP      = require('../models/OTP');

/**
 * POST /api/setup/promote-admin
 * One-time endpoint to promote a user to admin role.
 * Protected by a secret key from .env
 * Body: { email, setupKey }
 */
router.post('/promote-admin', async (req, res) => {
  try {
    const { email, setupKey } = req.body;

    // Guard with secret key
    const SECRET = process.env.SETUP_SECRET || 'fashionhub_setup_2026';
    if (setupKey !== SECRET) {
      return res.status(403).json({ success: false, message: 'Invalid setup key.' });
    }

    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found. Register first.' });
    }

    user.role       = 'admin';
    user.isVerified = true;
    user.isBlocked  = false;
    await user.save();

    return res.status(200).json({
      success: true,
      message: `✅ User "${user.email}" has been promoted to admin and verified.`,
      user: { _id: user._id, name: user.name, email: user.email, role: user.role }
    });

  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * POST /api/setup/create-admin
 * Create the admin user from scratch with a known password.
 * Body: { setupKey, name, email, password }
 */
router.post('/create-admin', async (req, res) => {
  try {
    const { setupKey, name, email, password } = req.body;

    const SECRET = process.env.SETUP_SECRET || 'fashionhub_setup_2026';
    if (setupKey !== SECRET) {
      return res.status(403).json({ success: false, message: 'Invalid setup key.' });
    }

    const recipientEmail = (email || 'admin@fashionhub.com').toLowerCase().trim();
    const adminName      = name     || 'Fashion Hub Admin';
    const adminPassword  = password || 'Admin@123';

    let user = await User.findOne({ email: recipientEmail });

    if (user) {
      user.name       = adminName;
      user.password   = adminPassword;   // pre-save hook hashes this
      user.role       = 'admin';
      user.isVerified = true;
      user.isBlocked  = false;
      await user.save();
    } else {
      user = await User.create({
        name      : adminName,
        email     : recipientEmail,
        password  : adminPassword,
        role      : 'admin',
        isVerified: true
      });
    }

    // Clean up any OTPs for this user
    await OTP.deleteMany({ email: recipientEmail });

    return res.status(200).json({
      success: true,
      message: '✅ Admin account created/updated successfully!',
      credentials: { email: recipientEmail, password: adminPassword, role: 'admin' }
    });

  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
