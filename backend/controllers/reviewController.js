const Review = require('../models/Review');
const Product = require('../models/Product');

// @desc    Add or Update product review
// @route   POST /api/reviews
// @access  Private
exports.addReview = async (req, res, next) => {
  try {
    const { productId, rating, comment } = req.body;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Check if user already reviewed this product
    let review = await Review.findOne({ user: req.user.id, product: productId });

    if (review) {
      // Update existing review
      review.rating = Number(rating);
      review.comment = comment;
      await review.save();
    } else {
      // Create new review
      review = await Review.create({
        user: req.user.id,
        userName: req.user.name,
        product: productId,
        rating: Number(rating),
        comment
      });
    }

    // Recalculate Product Ratings and Reviews Count
    const reviews = await Review.find({ product: productId });
    const count = reviews.length;
    const avgRating = reviews.reduce((acc, curr) => acc + curr.rating, 0) / count;

    product.ratings = Number(avgRating.toFixed(1));
    product.reviewsCount = count;
    await product.save();

    res.status(200).json({
      success: true,
      message: 'Review saved successfully',
      review
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all reviews for a product
// @route   GET /api/reviews/:productId
// @access  Public
exports.getProductReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ product: req.params.productId })
      .populate('user', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: reviews.length, reviews });
  } catch (error) {
    next(error);
  }
};
