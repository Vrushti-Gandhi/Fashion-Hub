const express = require('express');
const path = require('path');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

// Load environment variables
dotenv.config();

// Connect to MongoDB Atlas
connectDB().then(() => {
  ensureDefaultAdmin();
}).catch(() => {});

const ensureDefaultAdmin = async () => {
  try {
    const User = require('./models/User');
    const existingAdmin = await User.findOne({ role: 'admin' });
    if (!existingAdmin) {
      const devEmail = 'admin@gmail.com';
      let user = await User.findOne({ email: devEmail });
      if (user) {
        user.role = 'admin';
        user.isVerified = true;
        user.password = '123456';
        await user.save();
        console.log('✅ Default dev admin updated: admin@gmail.com / 123456');
      } else {
        await User.create({
          name: 'Fashion Hub Admin',
          email: devEmail,
          password: '123456',
          role: 'admin',
          isVerified: true
        });
        console.log('✅ Default dev admin created: admin@gmail.com / 123456');
      }
    }
  } catch (err) {
    console.warn('[Admin Seed Warning] Could not ensure default admin:', err.message);
  }
};

const app = express();

// CORS Configuration
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:3002',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:3001',
  'http://127.0.0.1:3002',
  process.env.ADMIN_URL    || 'http://localhost:3001'
];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      const isLocalhost = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
      if (isLocalhost || allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') {
        return callback(null, true);
      }
      return callback(new Error('CORS policy does not allow access from specified origin'), false);
    },
    credentials: true
  })
);

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Static Uploads Folder Serving
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes Imports
const authRoutes     = require('./routes/authRoutes');
const productRoutes  = require('./routes/productRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const cartRoutes     = require('./routes/cartRoutes');
const wishlistRoutes = require('./routes/wishlistRoutes');
const orderRoutes    = require('./routes/orderRoutes');
const reviewRoutes   = require('./routes/reviewRoutes');
const couponRoutes   = require('./routes/couponRoutes');
const adminRoutes    = require('./routes/adminRoutes');
const setupRoutes    = require('./routes/setupRoutes');

// Mount API Routes
app.use('/api/auth',       authRoutes);
app.use('/api/products',   productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/cart',       cartRoutes);
app.use('/api/wishlist',   wishlistRoutes);
app.use('/api/orders',     orderRoutes);
app.use('/api/reviews',    reviewRoutes);
app.use('/api/coupons',    couponRoutes);
app.use('/api/admin',      adminRoutes);
app.use('/api/setup',      setupRoutes);   // ⚠️ Remove in production

// Root Route
app.get('/', (req, res) => {
  res.json({ message: 'Fashion Hub E-Commerce REST API is running...' });
});

// Error Middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.log(`Error: ${err.message}`);
  server.close(() => process.exit(1));
});
