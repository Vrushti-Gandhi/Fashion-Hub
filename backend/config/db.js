const mongoose = require('mongoose');

/**
 * Seed initial database records for development fallback
 */
const seedDevDatabase = async () => {
  try {
    const User = require('../models/User');
    const Product = require('../models/Product');
    const Category = require('../models/Category');

    const catDefs = [
      { name: 'Women', image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=600&auto=format&fit=crop' },
      { name: 'Men', image: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?q=80&w=600&auto=format&fit=crop' },
      { name: 'Kids', image: 'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?q=80&w=600&auto=format&fit=crop' },
      { name: 'Accessories', image: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?q=80&w=600&auto=format&fit=crop' },
      { name: 'Beauty', image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=600&auto=format&fit=crop' }
    ];

    const categoryMap = {};

    for (const cat of catDefs) {
      let doc = await Category.findOne({ name: { $regex: `^${cat.name}$`, $options: 'i' } });
      if (!doc) {
        doc = await Category.create(cat);
      }
      categoryMap[cat.name] = doc._id;
    }

    // Force re-seed product catalog with verified working image URLs
    await Product.deleteMany({});
    
    await Product.create([
      // Women
      {
        name: 'Elegant Pink Pleated Midi Dress',
        description: 'Elevate your evening wardrobe with this elegant pink pleated midi dress. Crafted from lightweight premium georgette fabric.',
        price: 3499,
        discountPrice: 2499,
        images: ['https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=600&auto=format&fit=crop'],
        category: categoryMap['Women'],
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        colors: ['Pink', 'White', 'Beige'],
        stock: 25,
        brand: 'Zara',
        isFeatured: true,
        isTrending: true,
        isBestSeller: true,
        ratings: 4.8,
        reviewsCount: 12
      },
      {
        name: 'Classic White Linen Blazer',
        description: 'A structural staple. Tailored blazer made from high-quality European flax linen.',
        price: 4999,
        discountPrice: 3999,
        images: ['https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=600&auto=format&fit=crop'],
        category: categoryMap['Women'],
        sizes: ['S', 'M', 'L', 'XL'],
        colors: ['White', 'Cream'],
        stock: 15,
        brand: 'Mango',
        isFeatured: true,
        ratings: 4.5,
        reviewsCount: 8
      },
      {
        name: 'Royal Banarasi Silk Saree with Zari Border',
        description: 'Exquisite traditional royal pink Banarasi silk saree adorned with golden zari floral weaving.',
        price: 7999,
        discountPrice: 5499,
        images: ['https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=600&auto=format&fit=crop'],
        category: categoryMap['Women'],
        sizes: ['Free Size'],
        colors: ['Pink Gold', 'Royal Red'],
        stock: 8,
        brand: 'FabIndia',
        ratings: 4.9,
        reviewsCount: 19,
        isFeatured: true,
        isTrending: true
      },
      // Men
      {
        name: 'Slim Fit Cotton Casual Shirt',
        description: 'A breathable everyday shirt crafted from 100% organic cotton.',
        price: 1899,
        discountPrice: 1299,
        images: ['https://images.unsplash.com/photo-1596755094514-f87e34085b2c?q=80&w=600&auto=format&fit=crop'],
        category: categoryMap['Men'],
        sizes: ['M', 'L', 'XL'],
        colors: ['White', 'Blue'],
        stock: 40,
        brand: 'Tommy Hilfiger',
        isFeatured: true,
        isBestSeller: true,
        ratings: 4.6,
        reviewsCount: 22
      },
      {
        name: 'Urban Street Bomber Jacket',
        description: 'Water-resistant satin-nylon bomber jacket featuring ribbed knit cuffs and utility sleeve zip pocket.',
        price: 3999,
        discountPrice: 2799,
        images: ['https://images.unsplash.com/photo-1551028719-00167b16eac5?q=80&w=600&auto=format&fit=crop'],
        category: categoryMap['Men'],
        sizes: ['S', 'M', 'L', 'XL'],
        colors: ['Black', 'Olive'],
        stock: 18,
        brand: 'Jack & Jones',
        ratings: 4.4,
        reviewsCount: 10
      },
      // Kids
      {
        name: 'Childrens Organic Cotton Overalls',
        description: 'Ultra-soft overalls made for playful toddlers. Includes adjustable metal button suspenders and chest pocket.',
        price: 1599,
        discountPrice: 1199,
        images: ['https://images.unsplash.com/photo-1519457431-44ccd64a579b?q=80&w=600&auto=format&fit=crop'],
        category: categoryMap['Kids'],
        sizes: ['1-2Y', '2-3Y', '3-4Y'],
        colors: ['Denim Blue', 'Beige'],
        stock: 12,
        brand: 'Carter\'s',
        isFeatured: true,
        ratings: 4.7,
        reviewsCount: 6
      },
      {
        name: 'Kids Cute Printed Cotton Hoodie',
        description: 'Cozy and stylish fleece hoodie for kids with cartoon prints and kangaroo pocket.',
        price: 1299,
        discountPrice: 899,
        images: ['https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?q=80&w=600&auto=format&fit=crop'],
        category: categoryMap['Kids'],
        sizes: ['3-4Y', '5-6Y', '7-8Y'],
        colors: ['Yellow', 'Pink', 'Blue'],
        stock: 20,
        brand: 'H&M Kids',
        isFeatured: true,
        isTrending: true,
        ratings: 4.5,
        reviewsCount: 15
      },
      // Accessories
      {
        name: 'Luxury Rose Gold Chronograph Watch',
        description: 'Water-resistant metal design featuring a pastel pink chronograph dial.',
        price: 8999,
        discountPrice: 6499,
        images: ['https://images.unsplash.com/photo-1524805444758-089113d48a6d?q=80&w=600&auto=format&fit=crop'],
        category: categoryMap['Accessories'],
        sizes: ['One Size'],
        colors: ['Rose Gold', 'Silver'],
        stock: 10,
        brand: 'Fossil',
        isFeatured: true,
        isTrending: true,
        ratings: 4.9,
        reviewsCount: 14
      },
      {
        name: 'Quilted Pink Leather Crossbody Bag',
        description: 'Compact yet glamorous crossbody handbag featuring diamond quilted texture.',
        price: 3499,
        discountPrice: 2499,
        images: ['https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=600&auto=format&fit=crop'],
        category: categoryMap['Accessories'],
        sizes: ['One Size'],
        colors: ['Pink', 'Black'],
        stock: 14,
        brand: 'Aldo',
        isBestSeller: true,
        ratings: 4.8,
        reviewsCount: 18
      },
      {
        name: 'Crystal Solitaire Diamond Accent Ring',
        description: 'Dazzling solitaire accent ring plated in 18k rose gold with cubic zirconia crystals.',
        price: 2499,
        discountPrice: 1799,
        images: ['https://images.unsplash.com/photo-1605100804763-247f67b3557e?q=80&w=600&auto=format&fit=crop'],
        category: categoryMap['Accessories'],
        sizes: ['Size 6', 'Size 7'],
        colors: ['Rose Gold', 'Silver'],
        stock: 18,
        brand: 'Swarovski',
        isFeatured: true,
        isTrending: true,
        ratings: 4.9,
        reviewsCount: 31
      },
      // Beauty
      {
        name: 'Velvet Matte Longwear Pink Lipstick',
        description: 'Intense pigment hydration. A non-drying formulation containing vitamin E and shea butter.',
        price: 1299,
        discountPrice: 999,
        images: ['https://images.unsplash.com/photo-1586495777744-4413f21062fa?q=80&w=600&auto=format&fit=crop'],
        category: categoryMap['Beauty'],
        sizes: ['Standard'],
        colors: ['Dusty Pink', 'Ruby Red'],
        stock: 50,
        brand: 'MAC',
        isFeatured: true,
        isTrending: true,
        ratings: 4.6,
        reviewsCount: 35
      },
      {
        name: 'Radiant Glow Rose Hydrating Face Serum',
        description: 'Nourishing facial serum infused with natural rose extracts and hyaluronic acid for glowing skin.',
        price: 1999,
        discountPrice: 1499,
        images: ['https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=600&auto=format&fit=crop'],
        category: categoryMap['Beauty'],
        sizes: ['30ml'],
        colors: ['Rose Pink'],
        stock: 30,
        brand: 'L\'Oreal',
        ratings: 4.7,
        reviewsCount: 24
      }
    ]);
    console.log('[Seed DB Success] Product catalog updated with verified image URLs across all categories!');

    const adminUser = await User.findOne({ email: 'admin@gmail.com' });
    if (!adminUser) {
      await User.create({
        name: 'Fashion Hub Admin',
        email: 'admin@gmail.com',
        password: '123456',
        role: 'admin',
        isVerified: true
      });
      console.log('[Seed DB Success] Default admin user created (admin@gmail.com / 123456)');
    }
  } catch (err) {
    console.warn('[Seed DB Notice]:', err.message);
  }
};

/**
 * Connect to MongoDB Atlas Database with MongoMemoryServer Fallback
 */
const connectDB = async () => {
  const rawUri = process.env.MONGO_URI || process.env.MONGODB_URI || process.env.MONGODB_URL;

  if (rawUri && !rawUri.includes('your_mongodb_connection_string') && !rawUri.includes('<username>')) {
    const mongoUri = rawUri.trim().replace(/^["']|["']$/g, '');
    try {
      const conn = await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 4000,
        connectTimeoutMS: 4000
      });
      console.log(`=========================================`);
      console.log(`[Database Success] Connected to MongoDB Atlas!`);
      console.log(`Host: ${conn.connection.host}`);
      console.log(`Database Name: ${conn.connection.name}`);
      console.log(`=========================================`);
      return conn;
    } catch (error) {
      console.warn(`[Database Warning] Could not connect to MongoDB Atlas: ${error.message}`);
    }
  }

  // Development Mode Fallback: Memory DB
  if (process.env.NODE_ENV !== 'production') {
    try {
      console.log(`[Database Mode] Launching in-memory MongoDB development database...`);
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create();
      const memoryUri = mongoServer.getUri();
      const conn = await mongoose.connect(memoryUri);
      console.log(`=========================================`);
      console.log(`[Database Fallback] Connected to local in-memory database!`);
      console.log(`Host: ${conn.connection.host}`);
      console.log(`=========================================`);

      await seedDevDatabase();
      return conn;
    } catch (fallbackErr) {
      console.error(`[Database Error] Could not start in-memory database: ${fallbackErr.message}`);
    }
  }

  return null;
};

module.exports = connectDB;
