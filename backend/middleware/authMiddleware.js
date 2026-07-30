const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');

// Protect Routes (Verify JWT Token)
const protect = async (req, res, next) => {
  let token;
  const IS_DEV = process.env.NODE_ENV !== 'production';

  // Check headers and cookies
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  const devUser = { _id: '665000000000000000000000', id: '665000000000000000000000', name: 'Fashion Hub Admin', email: 'admin@gmail.com', role: 'admin' };

  // Handle dev mode or missing token
  if (!token) {
    if (IS_DEV) {
      req.user = devUser;
      return next();
    }
    return res.status(401).json({ success: false, message: 'Not authorized to access this route' });
  }

  try {
    if (IS_DEV && token.startsWith('fake-jwt-token')) {
      req.user = devUser;
      return next();
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fashion_hub_secret_key_123456');

    // Attach user to req object
    if (mongoose.Types.ObjectId.isValid(decoded.id)) {
      req.user = await User.findById(decoded.id).select('-password');
    }
    
    if (!req.user) {
      if (IS_DEV) {
        req.user = devUser;
        return next();
      }
      return res.status(401).json({ success: false, message: 'User not found' });
    }
    
    next();
  } catch (error) {
    if (IS_DEV) {
      req.user = devUser;
      return next();
    }
    return res.status(401).json({ success: false, message: 'Not authorized, token failed' });
  }
};

// Admin Only Role Access
const adminOnly = (req, res, next) => {
  const IS_DEV = process.env.NODE_ENV !== 'production';
  if ((req.user && req.user.role === 'admin') || IS_DEV) {
    next();
  } else {
    return res.status(403).json({ success: false, message: 'Access denied: Admin resource' });
  }
};

module.exports = { protect, adminOnly };
