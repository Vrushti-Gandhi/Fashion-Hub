const mongoose = require('mongoose');
const Product = require('../models/Product');
const Category = require('../models/Category');
const { uploadImage } = require('../middleware/uploadMiddleware');

// @desc    Get all products with filtering, sorting, pagination
// @route   GET /api/products
// @access  Public
exports.getProducts = async (req, res, next) => {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      brand,
      size,
      color,
      sort,
      page = 1,
      limit = 9
    } = req.query;

    const queryObj = {};

    // Keyword Search
    if (search) {
      queryObj.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } }
      ];
    }

    // Category Filter (Handles ObjectId, Name, or Slug)
    if (category && category !== 'All' && category !== 'all') {
      if (mongoose.Types.ObjectId.isValid(category) && category.length === 24) {
        queryObj.category = category;
      } else {
        const catStr = category.toString().trim();
        const catDoc = await Category.findOne({
          $or: [
            { name: { $regex: `^${catStr}$`, $options: 'i' } },
            { slug: { $regex: `^${catStr}$`, $options: 'i' } }
          ]
        });

        if (catDoc) {
          queryObj.category = catDoc._id;
        } else {
          const looseCat = await Category.findOne({
            name: { $regex: catStr, $options: 'i' }
          });
          if (looseCat) {
            queryObj.category = looseCat._id;
          } else {
            queryObj.category = new mongoose.Types.ObjectId();
          }
        }
      }
    }

    // Price Range Filter
    if (minPrice || maxPrice) {
      queryObj.price = {};
      if (minPrice) queryObj.price.$gte = Number(minPrice);
      if (maxPrice) queryObj.price.$lte = Number(maxPrice);
    }

    // Brand Filter
    if (brand) {
      queryObj.brand = { $regex: `^${brand}$`, $options: 'i' };
    }

    // Size Filter
    if (size) {
      queryObj.sizes = size;
    }

    // Color Filter
    if (color) {
      queryObj.colors = color;
    }

    // Pagination setup
    const pageNum = Number(page);
    const limitNum = Number(limit);
    const skip = (pageNum - 1) * limitNum;

    // Sorting setup
    let sortQuery = { createdAt: -1 }; // default: newest
    if (sort) {
      if (sort === 'price-asc') sortQuery = { price: 1 };
      else if (sort === 'price-desc') sortQuery = { price: -1 };
      else if (sort === 'rating') sortQuery = { ratings: -1 };
      else if (sort === 'newest') sortQuery = { createdAt: -1 };
    }

    const total = await Product.countDocuments(queryObj);
    const products = await Product.find(queryObj)
      .populate('category', 'name slug')
      .sort(sortQuery)
      .skip(skip)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      count: products.length,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      totalProducts: total,
      products
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product details
// @route   GET /api/products/:id
// @access  Public
exports.getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate('category', 'name slug');
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.status(200).json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a product (Admin only)
// @route   POST /api/products
// @access  Private/Admin
exports.createProduct = async (req, res, next) => {
  try {
    let images = [];

    // Check if images are uploaded
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const imageUrl = await uploadImage(file);
        if (imageUrl) images.push(imageUrl);
      }
    } else if (req.body.images) {
      // Allow passing string urls directly (for seeding or manual URL injection)
      images = Array.isArray(req.body.images) ? req.body.images : [req.body.images];
    }

    if (images.length === 0) {
      return res.status(400).json({ success: false, message: 'Please upload at least one image' });
    }

    // Destructure properties from body, parse arrays
    const {
      name,
      description,
      price,
      discountPrice,
      category,
      sizes,
      colors,
      stock,
      brand,
      isFeatured,
      isTrending,
      isBestSeller,
      flashSaleActive,
      flashSaleDiscount,
      flashSaleExpiry
    } = req.body;

    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    const productData = {
      name,
      description,
      price: Number(price),
      discountPrice: discountPrice ? Number(discountPrice) : 0,
      images,
      category,
      brand,
      stock: stock ? Number(stock) : 10,
      sizes: sizes ? (Array.isArray(sizes) ? sizes : JSON.parse(sizes)) : ['S', 'M', 'L', 'XL'],
      colors: colors ? (Array.isArray(colors) ? colors : JSON.parse(colors)) : ['Pink', 'White', 'Black'],
      isFeatured: isFeatured === 'true' || isFeatured === true,
      isTrending: isTrending === 'true' || isTrending === true,
      isBestSeller: isBestSeller === 'true' || isBestSeller === true,
      flashSale: {
        isActive: flashSaleActive === 'true' || flashSaleActive === true,
        discountPercent: flashSaleDiscount ? Number(flashSaleDiscount) : 0,
        expiryDate: flashSaleExpiry ? new Date(flashSaleExpiry) : undefined
      }
    };

    const product = await Product.create(productData);

    res.status(201).json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a product (Admin only)
// @route   PUT /api/products/:id
// @access  Private/Admin
exports.updateProduct = async (req, res, next) => {
  try {
    let product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    let images = [...product.images];

    // If new images uploaded, handle them
    if (req.files && req.files.length > 0) {
      const newImages = [];
      for (const file of req.files) {
        const imageUrl = await uploadImage(file);
        if (imageUrl) newImages.push(imageUrl);
      }
      if (newImages.length > 0) {
        images = newImages; // replace images or append. Replacing is safer for edit, but let's replace.
      }
    } else if (req.body.images) {
      images = Array.isArray(req.body.images) ? req.body.images : [req.body.images];
    }

    const {
      name,
      description,
      price,
      discountPrice,
      category,
      sizes,
      colors,
      stock,
      brand,
      isFeatured,
      isTrending,
      isBestSeller,
      flashSaleActive,
      flashSaleDiscount,
      flashSaleExpiry
    } = req.body;

    if (category) {
      const categoryExists = await Category.findById(category);
      if (!categoryExists) {
        return res.status(404).json({ success: false, message: 'Category not found' });
      }
    }

    const updateData = {
      name: name || product.name,
      description: description || product.description,
      price: price ? Number(price) : product.price,
      discountPrice: discountPrice !== undefined ? Number(discountPrice) : product.discountPrice,
      images,
      category: category || product.category,
      brand: brand || product.brand,
      stock: stock !== undefined ? Number(stock) : product.stock,
      sizes: sizes ? (Array.isArray(sizes) ? sizes : JSON.parse(sizes)) : product.sizes,
      colors: colors ? (Array.isArray(colors) ? colors : JSON.parse(colors)) : product.colors,
      isFeatured: isFeatured !== undefined ? (isFeatured === 'true' || isFeatured === true) : product.isFeatured,
      isTrending: isTrending !== undefined ? (isTrending === 'true' || isTrending === true) : product.isTrending,
      isBestSeller: isBestSeller !== undefined ? (isBestSeller === 'true' || isBestSeller === true) : product.isBestSeller,
      flashSale: {
        isActive: flashSaleActive !== undefined ? (flashSaleActive === 'true' || flashSaleActive === true) : product.flashSale.isActive,
        discountPercent: flashSaleDiscount !== undefined ? Number(flashSaleDiscount) : product.flashSale.discountPercent,
        expiryDate: flashSaleExpiry ? new Date(flashSaleExpiry) : product.flashSale.expiryDate
      }
    };

    product = await Product.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true
    });

    res.status(200).json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a product (Admin only)
// @route   DELETE /api/products/:id
// @access  Private/Admin
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    await Product.findByIdAndDelete(req.params.id);

    res.status(200).json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    next(error);
  }
};
