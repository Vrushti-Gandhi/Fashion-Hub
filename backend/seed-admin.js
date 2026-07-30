/**
 * seed-admin.js — Run this ONCE to create the admin account
 * Usage: node seed-admin.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const MONGODB_URL = process.env.MONGODB_URL || process.env.MONGO_URI || 'mongodb://localhost:27017/fashionhub';

async function seedAdmin() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URL);
    console.log('✅ Connected to MongoDB');

    // Use the User model
    const User = require('./models/User');

    const email = 'admin@fashionhub.com';
    let admin = await User.findOne({ email });

    if (admin) {
      // Update existing user to admin role
      admin.role       = 'admin';
      admin.isVerified = true;
      admin.password   = 'Admin@123';   // will be hashed by pre-save hook
      admin.name       = 'Fashion Hub Admin';
      admin.isBlocked  = false;
      await admin.save();
      console.log('✅ Admin account updated!');
    } else {
      // Create new admin
      admin = await User.create({
        name      : 'Fashion Hub Admin',
        email     : email,
        password  : 'Admin@123',
        role      : 'admin',
        isVerified: true,
        isBlocked : false
      });
      console.log('✅ Admin account created!');
    }

    console.log('');
    console.log('=================================');
    console.log('  Admin Login Credentials:');
    console.log('  Email:    admin@fashionhub.com');
    console.log('  Password: Admin@123');
    console.log('  URL:      http://localhost:3001');
    console.log('=================================');

  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected.');
    process.exit(0);
  }
}

seedAdmin();
