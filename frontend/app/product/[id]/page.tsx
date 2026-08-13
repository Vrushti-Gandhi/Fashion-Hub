'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import Navbar from '../../../components/Navbar';
import Footer from '../../../components/Footer';
import ProductCard from '../../../components/ProductCard';
import { useAuth } from '../../../context/AuthContext';
import { useCart } from '../../../context/CartContext';
import { useWishlist } from '../../../context/WishlistContext';
import api from '../../../services/api';
import { mockProducts } from '../../../lib/data';
import { getImageUrl } from '../../../lib/utils';
import { FiHeart, FiShoppingBag, FiMinus, FiPlus, FiStar, FiMessageSquare } from 'react-icons/fi';

const mockProduct = {
  _id: 'mock1',
  name: 'Elegant Pink Pleated Midi Dress',
  description: 'Elevate your evening wardrobe with this elegant pink pleated midi dress. Crafted from lightweight premium georgette fabric, it features a flowy skirt, a cinched waist with an adjustable sash belt, and a feminine V-neckline. Perfect for brunch dates or garden weddings.',
  price: 3499,
  discountPrice: 2499,
  images: [
    'https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=600&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?q=80&w=600&auto=format&fit=crop'
  ],
  category: { _id: 'cat_w', name: 'Women' },
  sizes: ['XS', 'S', 'M', 'L', 'XL'],
  colors: ['Pink', 'White', 'Beige'],
  stock: 25,
  brand: 'Zara',
  ratings: 4.8,
  reviewsCount: 12
};

const mockReviews = [
  {
    _id: 'rev1',
    userName: 'Jane Smith',
    rating: 5,
    comment: 'Absolutely love this dress! The pleated georgette is so fluid and sits perfectly. Got tons of compliments.',
    createdAt: '2026-07-15T08:00:00Z'
  },
  {
    _id: 'rev2',
    userName: 'Karan Johar',
    rating: 4,
    comment: 'Very premium packaging and design. Material is light, size M matches measurements perfectly.',
    createdAt: '2026-07-22T08:00:00Z'
  }
];

const ProductDetailsPage: React.FC = () => {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  // Product and reviews states
  const [product, setProduct] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [related, setRelated] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Selector states
  const [activeImage, setActiveImage] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);

  // Review Form States
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);
  const [reviewError, setReviewError] = useState('');

  const isLiked = product ? isInWishlist(product._id) : false;

  useEffect(() => {
    const fetchProductData = async () => {
      setLoading(true);
      const targetId = Array.isArray(id) ? id[0] : id;
      try {
        const prodRes = await api.get(`/products/${targetId}`);
        if (prodRes.data?.success && prodRes.data.product) {
          const fetchedProduct = prodRes.data.product;
          setProduct(fetchedProduct);
          setActiveImage(fetchedProduct.images?.[0] || '');
          if (fetchedProduct.sizes?.length > 0) setSelectedSize(fetchedProduct.sizes[0]);
          if (fetchedProduct.colors?.length > 0) setSelectedColor(fetchedProduct.colors[0]);

          try {
            const revRes = await api.get(`/reviews/${targetId}`);
            if (revRes.data?.success) setReviews(revRes.data.reviews);
          } catch { setReviews(mockReviews); }

          try {
            const catId = fetchedProduct.category?._id || fetchedProduct.category;
            if (catId) {
              const relRes = await api.get(`/products?category=${catId}&limit=4`);
              if (relRes.data?.success) setRelated(relRes.data.products.filter((p: any) => p._id !== targetId));
            }
          } catch { setRelated([]); }
          return;
        }
        throw new Error('Product not found on server');
      } catch (err) {
        console.warn('API lookup, using matched mock product details.');
        const matched = mockProducts.find(
          p => p._id === targetId ||
               p._id.toLowerCase() === targetId?.toLowerCase() ||
               p.name.toLowerCase().includes(targetId?.toLowerCase() || '')
        ) || mockProducts[0];

        setProduct(matched);
        setActiveImage(matched.images[0]);
        if (matched.sizes?.length > 0) setSelectedSize(matched.sizes[0]);
        if (matched.colors?.length > 0) setSelectedColor(matched.colors[0]);
        setReviews(mockReviews);
        setRelated(mockProducts.filter(p => p._id !== matched._id).slice(0, 3));
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchProductData();
  }, [id]);

  const handleAddToCart = async () => {
    if (!product) return;
    await addToCart(product._id, quantity, selectedSize, selectedColor);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert('Please log in to submit a review');
      return;
    }
    if (!newComment.trim()) {
      setReviewError('Please write a review comment');
      return;
    }

    setSubmitLoading(true);
    setReviewError('');
    try {
      const res = await api.post('/reviews', {
        productId: id,
        rating: newRating,
        comment: newComment
      });

      if (res.data?.success) {
        setNewComment('');
        // Reload reviews
        const revRes = await api.get(`/reviews/${id}`);
        if (revRes.data?.success) setReviews(revRes.data.reviews);

        // Reload product to update ratings count/average
        const prodRes = await api.get(`/products/${id}`);
        if (prodRes.data?.success) setProduct(prodRes.data.product);
      }
    } catch (err: any) {
      setReviewError(err.response?.data?.message || 'Failed to submit review. You may have already reviewed this product.');
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-20 flex justify-center items-center flex-grow">
          <div className="w-12 h-12 rounded-full border-4 border-pink-200 border-t-pink-600 animate-spin" />
        </div>
        <Footer />
      </>
    );
  }

  if (!product) {
    return (
      <>
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-20 text-center flex-grow">
          <p className="text-gray-500 font-semibold mb-4">Product not found.</p>
          <Link href="/shop" className="bg-pink-600 text-white px-6 py-2 rounded-full">
            Back to Shop
          </Link>
        </div>
        <Footer />
      </>
    );
  }

  const discountPercent = product.discountPrice > 0 
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  return (
    <>
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 md:px-8 py-10 flex-grow space-y-20">
        
        {/* Core Product Presentation */}
        <div className="flex flex-col lg:flex-row gap-12">
          
          {/* Gallery Sidebar */}
          <div className="w-full lg:w-1/2 flex flex-col md:flex-row gap-4">
            
            {/* Thumbnails */}
            {product.images?.length > 1 && (
              <div className="flex md:flex-col order-2 md:order-1 gap-3 overflow-x-auto shrink-0 md:w-20">
                {product.images.map((img: string, i: number) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(img)}
                    className={`relative aspect-square w-16 md:w-20 rounded-xl overflow-hidden border bg-gray-50 shrink-0 ${
                      activeImage === img ? 'border-pink-500 ring-1 ring-pink-500' : 'border-gray-200'
                    }`}
                  >
                    <Image src={getImageUrl(img)} alt={`Thumb ${i}`} fill className="object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Main display */}
            <div className="relative aspect-[3/4] w-full order-1 md:order-2 bg-gray-50 dark:bg-[#1b1b1f] rounded-[32px] overflow-hidden">
              <Image
                src={getImageUrl(activeImage || product.images?.[0])}
                alt={product.name}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            </div>

          </div>

          {/* Details Sidebar */}
          <div className="w-full lg:w-1/2 space-y-6">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold tracking-widest text-pink-600 uppercase">
                  {product.brand}
                </span>
                {product.ratings > 0 && (
                  <div className="flex items-center text-amber-500 space-x-1 text-sm font-semibold bg-amber-50 dark:bg-amber-950/20 px-2 py-0.5 rounded-lg">
                    <FiStar className="fill-current" />
                    <span>{product.ratings} ({product.reviewsCount} reviews)</span>
                  </div>
                )}
              </div>

              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white leading-tight">
                {product.name}
              </h1>

              {/* Pricing */}
              <div className="flex items-baseline space-x-3">
                {product.discountPrice > 0 ? (
                  <>
                    <span className="font-extrabold text-3xl text-gray-900 dark:text-white">
                      ₹{product.discountPrice}
                    </span>
                    <span className="text-base text-gray-400 line-through">
                      ₹{product.price}
                    </span>
                    <span className="text-xs text-pink-600 font-bold bg-pink-50 dark:bg-pink-950/20 px-2.5 py-1 rounded-md">
                      {discountPercent}% OFF
                    </span>
                  </>
                ) : (
                  <span className="font-extrabold text-3xl text-gray-900 dark:text-white">
                    ₹{product.price}
                  </span>
                )}
              </div>
            </div>

            <hr className="border-gray-100 dark:border-white/5" />

            <div className="space-y-4">
              <h3 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">Product Details</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed font-light">
                {product.description}
              </p>
            </div>

            <hr className="border-gray-100 dark:border-white/5" />

            {/* Selectors */}
            {product.sizes?.length > 0 && (
              <div className="space-y-2.5">
                <span className="text-xs font-bold text-gray-800 dark:text-gray-200 block uppercase tracking-wide">
                  Select Size
                </span>
                <div className="flex flex-wrap gap-2.5">
                  {product.sizes.map((s: string) => (
                    <button
                      key={s}
                      onClick={() => setSelectedSize(s)}
                      className={`px-4 py-2 border rounded-xl text-xs font-bold tracking-wider transition-all ${
                        selectedSize === s
                          ? 'border-pink-500 bg-pink-50 text-pink-600 dark:bg-pink-950/20 shadow-sm'
                          : 'border-gray-200 text-gray-700 dark:text-gray-200 hover:border-gray-400'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.colors?.length > 0 && (
              <div className="space-y-2.5">
                <span className="text-xs font-bold text-gray-800 dark:text-gray-200 block uppercase tracking-wide">
                  Select Color
                </span>
                <div className="flex flex-wrap gap-2.5">
                  {product.colors.map((c: string) => (
                    <button
                      key={c}
                      onClick={() => setSelectedColor(c)}
                      className={`px-4 py-2 border rounded-xl text-xs font-semibold transition-all ${
                        selectedColor === c
                          ? 'border-pink-500 bg-pink-50 text-pink-600 dark:bg-pink-950/20 shadow-sm'
                          : 'border-gray-200 text-gray-700 dark:text-gray-200 hover:border-gray-400'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Action Row */}
            <div className="flex items-center space-x-4 pt-6">
              {/* Quantity */}
              <div className="flex items-center border border-gray-200 dark:border-white/10 rounded-xl px-2.5">
                <button
                  disabled={quantity <= 1}
                  onClick={() => setQuantity(q => q - 1)}
                  className="p-2.5 text-gray-500 hover:text-pink-600 disabled:opacity-30"
                >
                  <FiMinus size={14} />
                </button>
                <span className="w-8 text-center text-sm font-semibold">{quantity}</span>
                <button
                  onClick={() => setQuantity(q => q + 1)}
                  className="p-2.5 text-gray-500 hover:text-pink-600"
                >
                  <FiPlus size={14} />
                </button>
              </div>

              {/* Add to Bag */}
              <button
                onClick={handleAddToCart}
                className="flex-grow flex items-center justify-center space-x-2 text-white bg-pink-600 hover:bg-pink-700 py-4 px-6 rounded-xl font-bold text-sm transition-all shadow-lg shadow-pink-500/20"
              >
                <FiShoppingBag size={16} />
                <span>ADD TO BAG</span>
              </button>

              {/* Wishlist toggle */}
              <button
                onClick={() => toggleWishlist(product._id)}
                className={`p-4 rounded-xl border flex items-center justify-center transition-all ${
                  isLiked
                    ? 'bg-pink-500 border-pink-500 text-white shadow-lg shadow-pink-500/20'
                    : 'border-gray-200 text-gray-600 hover:text-pink-600 hover:border-pink-500 bg-white'
                }`}
                aria-label="Add to Wishlist"
              >
                <FiHeart className={isLiked ? 'fill-current' : ''} size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <section className="border-t border-gray-150 dark:border-white/5 pt-12">
          <div className="flex flex-col lg:flex-row gap-12">
            
            {/* Reviews display */}
            <div className="w-full lg:w-1/2 space-y-6">
              <h2 className="text-xl font-serif font-bold text-gray-900 dark:text-white flex items-center">
                <FiMessageSquare className="mr-2 text-pink-600" /> Customer Reviews ({reviews.length})
              </h2>

              {reviews.length === 0 ? (
                <p className="text-sm text-gray-500 italic">No reviews yet for this product. Be the first to write a review!</p>
              ) : (
                <div className="space-y-6">
                  {reviews.map((rev) => (
                    <div key={rev._id} className="p-5 bg-gray-50 dark:bg-[#121214] border border-gray-100 dark:border-white/5 rounded-2xl space-y-3">
                      <div className="flex justify-between items-center">
                        <h4 className="text-sm font-bold text-gray-900 dark:text-white">{rev.userName}</h4>
                        <div className="flex text-amber-500 space-x-0.5">
                          {Array(5).fill(0).map((_, i) => (
                            <FiStar key={i} className={i < rev.rating ? 'fill-current' : 'text-gray-200'} size={12} />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 font-light leading-relaxed">{rev.comment}</p>
                      <span className="block text-[10px] text-gray-400">
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Review creation form */}
            <div className="w-full lg:w-1/2 space-y-6">
              <h3 className="text-lg font-serif font-bold text-gray-900 dark:text-white">Write a Customer Review</h3>
              
              {user ? (
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  {reviewError && (
                    <p className="text-xs text-rose-600 font-semibold bg-rose-50 p-3 rounded-lg border border-rose-100">
                      {reviewError}
                    </p>
                  )}

                  {/* Rating Selector */}
                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-gray-700 block uppercase">Your Rating</span>
                    <div className="flex space-x-1 text-amber-500">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setNewRating(star)}
                          className="hover:scale-110 transition-transform focus:outline-none"
                        >
                          <FiStar className={star <= newRating ? 'fill-current' : 'text-gray-200'} size={24} />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Review Text */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700 block uppercase">Your Review Comments</label>
                    <textarea
                      required
                      rows={4}
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Share details of your experience with this item..."
                      className="w-full text-xs border border-gray-200 rounded-2xl p-4 outline-none focus:border-pink-500 bg-white"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitLoading}
                    className="bg-pink-600 hover:bg-pink-700 text-white font-bold uppercase text-xs tracking-wider px-6 py-3 rounded-xl transition-colors shadow-md"
                  >
                    {submitLoading ? 'Submitting...' : 'Post Review'}
                  </button>
                </form>
              ) : (
                <div className="bg-pink-50/50 p-6 rounded-3xl border border-pink-100 text-center space-y-3">
                  <p className="text-xs text-gray-600">You must be logged in to submit a product review.</p>
                  <Link href="/login" className="inline-block bg-pink-600 text-white text-xs font-bold py-2 px-5 rounded-full">
                    Log In
                  </Link>
                </div>
              )}
            </div>

          </div>
        </section>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="border-t border-gray-150 dark:border-white/5 pt-12">
            <div className="space-y-2 mb-10">
              <span className="text-xs font-bold text-pink-600 uppercase tracking-widest">More Choices</span>
              <h2 className="text-2xl font-serif font-bold text-gray-950 dark:text-white">Related Products</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
              {related.map((p) => (
                <ProductCard
                  key={p._id}
                  product={p}
                  onQuickView={() => router.push(`/product/${p._id}`)}
                />
              ))}
            </div>
          </section>
        )}

      </main>

      <Footer />
    </>
  );
};

export default ProductDetailsPage;
