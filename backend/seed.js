const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

// Load Models
const User = require('./models/User');
const Product = require('./models/Product');
const Category = require('./models/Category');
const Coupon = require('./models/Coupon');
const Cart = require('./models/Cart');
const Wishlist = require('./models/Wishlist');
const Order = require('./models/Order');
const Review = require('./models/Review');

dotenv.config();

const seedDB = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/fashion-hub');
    console.log('Connected to database for seeding...');

    // Clear previous data
    await User.deleteMany();
    await Product.deleteMany();
    await Category.deleteMany();
    await Coupon.deleteMany();
    await Cart.deleteMany();
    await Wishlist.deleteMany();
    await Order.deleteMany();
    await Review.deleteMany();

    console.log('Database cleared of existing records.');

    // Seed Users
    const salt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash('admin123', salt);
    const userPassword = await bcrypt.hash('user123', salt);

    const users = await User.create([
      {
        name: 'Admin Fashion Hub',
        email: 'admin@fashionhub.com',
        password: 'admin123', // hooks will trigger pre-save hashing
        role: 'admin',
        isVerified: true
      },
      {
        name: 'Jane Doe',
        email: 'user@fashionhub.com',
        password: 'user123', // hooks will trigger pre-save hashing
        role: 'user',
        isVerified: true,
        addresses: [
          {
            street: '123 Luxury Boulevard',
            city: 'Mumbai',
            state: 'Maharashtra',
            postalCode: '400001',
            country: 'India',
            isDefault: true
          }
        ]
      }
    ]);
    console.log('Default users created.');

    // Seed Categories
    const categories = await Category.create([
      {
        name: 'Women',
        image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=600&auto=format&fit=crop'
      },
      {
        name: 'Men',
        image: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?q=80&w=600&auto=format&fit=crop'
      },
      {
        name: 'Kids',
        image: 'https://images.unsplash.com/photo-1622295023580-6bc047db34f3?q=80&w=600&auto=format&fit=crop'
      },
      {
        name: 'Accessories',
        image: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?q=80&w=600&auto=format&fit=crop'
      },
      {
        name: 'Beauty',
        image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=600&auto=format&fit=crop'
      }
    ]);
    console.log('Categories created.');

    // Find category ids
    const womenCat = categories.find(c => c.name === 'Women')._id;
    const menCat = categories.find(c => c.name === 'Men')._id;
    const kidsCat = categories.find(c => c.name === 'Kids')._id;
    const accCat = categories.find(c => c.name === 'Accessories')._id;
    const beautyCat = categories.find(c => c.name === 'Beauty')._id;

    // Seed Products
    const productsData = [
      // Women Section
      {
        name: 'Elegant Pink Pleated Midi Dress',
        description: 'Elevate your evening wardrobe with this elegant pink pleated midi dress. Crafted from lightweight premium georgette fabric, it features a flowy skirt, a cinched waist with an adjustable sash belt, and a feminine V-neckline. Perfect for brunch dates or garden weddings.',
        price: 3499,
        discountPrice: 2499,
        images: [
          'https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=600&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?q=80&w=600&auto=format&fit=crop'
        ],
        category: womenCat,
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
        description: 'A structural staple. This tailored blazer is made from high-quality European flax linen, keeping you breezy and elegant. Double-breasted layout with tonal pink-tinged buttons, padded shoulders, and functional flap pockets.',
        price: 4999,
        discountPrice: 3999,
        images: [
          'https://images.unsplash.com/photo-1548624149-f7b2e6ce30ee?q=80&w=600&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=600&auto=format&fit=crop'
        ],
        category: womenCat,
        sizes: ['S', 'M', 'L', 'XL'],
        colors: ['White', 'Cream'],
        stock: 15,
        brand: 'Mango',
        isFeatured: true,
        ratings: 4.5,
        reviewsCount: 8
      },
      {
        name: 'Flora Print Wrap Slit Dress',
        description: 'Embrace romantic charm with this floral print maxi dress. Detailed with a dynamic thigh slit, wrap closure, and flutter short sleeves. Perfect addition for tropical vacations.',
        price: 2999,
        discountPrice: 1999,
        images: [
          'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?q=80&w=600&auto=format&fit=crop'
        ],
        category: womenCat,
        sizes: ['S', 'M', 'L'],
        colors: ['Pink', 'Yellow'],
        stock: 30,
        brand: 'H&M',
        isTrending: true,
        flashSale: {
          isActive: true,
          discountPercent: 15,
          expiryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000) // 5 days from now
        },
        ratings: 4.2,
        reviewsCount: 15
      },
      // Men Section
      {
        name: 'Slim Fit Cotton Casual Shirt',
        description: 'A breathable everyday shirt crafted from 100% organic cotton. Features a semi-spread collar, rounded cuffs, and a chest pocket. Pairs beautifully with chinos.',
        price: 1899,
        discountPrice: 1299,
        images: [
          'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?q=80&w=600&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1620012253295-c05518e99309?q=80&w=600&auto=format&fit=crop'
        ],
        category: menCat,
        sizes: ['M', 'L', 'XL', 'XXL'],
        colors: ['White', 'Blue', 'Pink'],
        stock: 40,
        brand: 'Tommy Hilfiger',
        isFeatured: true,
        isBestSeller: true,
        ratings: 4.6,
        reviewsCount: 22
      },
      {
        name: 'Urban Street Bomber Jacket',
        description: 'Stay cozy in streetwear design. Made from water-resistant satin-nylon, this bomber jacket features ribbed knit cuffs and collar, utility sleeve zip pocket, and inside safety storage.',
        price: 3999,
        discountPrice: 2799,
        images: [
          'https://images.unsplash.com/photo-1551028719-00167b16eac5?q=80&w=600&auto=format&fit=crop'
        ],
        category: menCat,
        sizes: ['S', 'M', 'L', 'XL'],
        colors: ['Black', 'Olive', 'Navy'],
        stock: 18,
        brand: 'Jack & Jones',
        isTrending: true,
        ratings: 4.4,
        reviewsCount: 10
      },
      {
        name: 'Premium Tapered Fit Chinos',
        description: 'Sleek casual trousers tailored with comfort stretch cotton. Styled with standard button closure, slanted side pockets, and clean rear welt loops.',
        price: 2499,
        discountPrice: 1899,
        images: [
          'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?q=80&w=600&auto=format&fit=crop'
        ],
        category: menCat,
        sizes: ['30', '32', '34', '36'],
        colors: ['Beige', 'Black', 'Grey'],
        stock: 22,
        brand: 'Levis',
        ratings: 4.3,
        reviewsCount: 9
      },
      // Kids Section
      {
        name: 'Childrens Organic Cotton Overalls',
        description: 'Ultra-soft overalls made for playful toddlers. Includes adjustable metal button suspenders, a roomy chest pocket, and bottom snap buttons for easy diaper changes.',
        price: 1599,
        discountPrice: 1199,
        images: [
          'https://images.unsplash.com/photo-1519457431-44ccd64a579b?q=80&w=600&auto=format&fit=crop'
        ],
        category: kidsCat,
        sizes: ['1-2Y', '2-3Y', '3-4Y', '4-5Y'],
        colors: ['Denim Blue', 'Beige'],
        stock: 12,
        brand: 'Carter\'s',
        isFeatured: true,
        ratings: 4.7,
        reviewsCount: 6
      },
      // Accessories Section
      {
        name: 'Luxury Rose Gold Chronograph Watch',
        description: 'Add sophisticated sparkle. Water-resistant metal design featuring a pastel pink chronograph dial, premium rose-gold strap links, and a date display indicator.',
        price: 8999,
        discountPrice: 6499,
        images: [
          'https://images.unsplash.com/photo-1524805444758-089113d48a6d?q=80&w=600&auto=format&fit=crop'
        ],
        category: accCat,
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
        description: 'Compact yet glamorous crossbody hand bag featuring diamond quilted texture, adjustable chain interlaced shoulder strap, and signature golden clasp closure.',
        price: 3499,
        discountPrice: 2499,
        images: [
          'https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=600&auto=format&fit=crop'
        ],
        category: accCat,
        sizes: ['One Size'],
        colors: ['Pink', 'White', 'Black'],
        stock: 14,
        brand: 'Aldo',
        isBestSeller: true,
        ratings: 4.8,
        reviewsCount: 18
      },
      // Beauty Section
      {
        name: 'Velvet Matte Longwear Pink Lipstick',
        description: 'Intense pigment hydration. A non-drying formulation containing vitamin E and shea butter, providing an elegant dusty pink matte finish that lasts 12+ hours.',
        price: 1299,
        discountPrice: 999,
        images: [
          'https://images.unsplash.com/photo-1586495777744-4413f21062fa?q=80&w=600&auto=format&fit=crop'
        ],
        category: beautyCat,
        sizes: ['Standard'],
        colors: ['Dusty Pink', 'Ruby Red'],
        stock: 50,
        brand: 'MAC',
        isFeatured: true,
        isTrending: true,
        ratings: 4.6,
        reviewsCount: 35
      }
    ];

    await Product.create(productsData);
    console.log('Fashion products seeded.');

    // Seed Coupons
    await Coupon.create([
      {
        code: 'FASHION10',
        discountType: 'percentage',
        discountAmount: 10,
        minPurchase: 1500,
        expiryDate: new Date('2028-12-31')
      },
      {
        code: 'WELCOME200',
        discountType: 'fixed',
        discountAmount: 200,
        minPurchase: 1000,
        expiryDate: new Date('2028-12-31')
      }
    ]);
    console.log('Coupons seeded.');

    console.log('Seeding Database Completed Successfully.');
    process.exit();
  } catch (error) {
    console.error('Seeding Database Failed:', error.message);
    process.exit(1);
  }
};

seedDB();
