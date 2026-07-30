'use client';

import React, { useState } from 'react';
import ImageGallery from './ImageGallery';
import Rating from './Rating';
import Button from '../common/Button';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { FiShoppingBag, FiHeart, FiMinus, FiPlus } from 'react-icons/fi';
import { Product } from '../../types/product';

interface ProductDetailsProps {
  product: Product;
  isQuickView?: boolean;
  onClose?: () => void;
}

const ProductDetails: React.FC<ProductDetailsProps> = ({
  product,
  isQuickView = false,
  onClose
}) => {
  const { addToCart, loading: cartLoading } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const [selectedSize, setSelectedSize] = useState(product.sizes?.[0] || 'M');
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0] || 'Pink');
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const isLiked = isInWishlist(product._id);
  const discountPercent = product.discountPrice > 0 
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  const handleAddToCart = async () => {
    const success = await addToCart(product._id, quantity, selectedSize, selectedColor);
    if (success) {
      setAdded(true);
      setTimeout(() => {
        setAdded(false);
        if (onClose) onClose();
      }, 1500);
    }
  };

  return (
    <div className={`flex flex-col md:flex-row gap-8 lg:gap-12 w-full ${isQuickView ? 'py-2' : ''}`}>
      
      {/* Left Panel: Image Gallery */}
      <div className="w-full md:w-1/2">
        <ImageGallery images={product.images} alt={product.name} />
      </div>

      {/* Right Panel: Spec Sheet details */}
      <div className="w-full md:w-1/2 flex flex-col justify-between space-y-6">
        <div className="space-y-4">
          
          {/* Brand & stars */}
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold tracking-widest text-pink-600 uppercase">
              {product.brand}
            </span>
            {product.ratings > 0 && (
              <div className="flex items-center space-x-1">
                <Rating value={product.ratings} />
                {product.reviewsCount && (
                  <span className="text-[10px] text-gray-400 font-semibold">({product.reviewsCount} reviews)</span>
                )}
              </div>
            )}
          </div>

          {/* Title */}
          <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white leading-tight">
            {product.name}
          </h2>

          {/* Pricing */}
          <div className="flex items-baseline space-x-3">
            {product.discountPrice > 0 ? (
              <>
                <span className="font-extrabold text-2xl text-gray-950 dark:text-white">
                  ₹{product.discountPrice}
                </span>
                <span className="text-sm text-gray-400 line-through">
                  ₹{product.price}
                </span>
                <span className="text-[10px] text-pink-600 font-bold bg-pink-50 dark:bg-pink-950/20 px-2 py-0.5 rounded">
                  {discountPercent}% OFF
                </span>
              </>
            ) : (
              <span className="font-extrabold text-2xl text-gray-950 dark:text-white">
                ₹{product.price}
              </span>
            )}
          </div>

          {/* Description */}
          <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed font-light line-clamp-4">
            {product.description}
          </p>

          <hr className="border-gray-100 dark:border-white/5" />

          {/* Size picker */}
          {product.sizes?.length > 0 && (
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-gray-800 dark:text-gray-200 block uppercase tracking-wide">
                Select Size:
              </span>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`px-3 py-1.5 border rounded-lg text-xs font-semibold tracking-wider transition-all ${
                      selectedSize === size
                        ? 'border-pink-500 bg-pink-50 text-pink-600 dark:bg-pink-950/20'
                        : 'border-gray-200 hover:border-gray-400 text-gray-700 dark:text-gray-200'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Color picker */}
          {product.colors?.length > 0 && (
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-gray-800 dark:text-gray-200 block uppercase tracking-wide">
                Select Color:
              </span>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`px-3.5 py-1.5 border rounded-lg text-xs font-medium transition-all ${
                      selectedColor === color
                        ? 'border-pink-500 bg-pink-50 text-pink-600 dark:bg-pink-950/20'
                        : 'border-gray-200 hover:border-gray-400 text-gray-700 dark:text-gray-200'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Action Row */}
        <div className="flex items-center space-x-3 pt-6 border-t border-gray-100 dark:border-white/5">
          {/* Quantity selector */}
          <div className="flex items-center border border-gray-200 dark:border-white/10 rounded-xl px-1.5 shrink-0 bg-white dark:bg-white/5">
            <button
              disabled={quantity <= 1}
              onClick={() => setQuantity(q => q - 1)}
              className="p-2 text-gray-500 hover:text-pink-600 disabled:opacity-30"
              aria-label="Decrease quantity"
            >
              <FiMinus size={12} />
            </button>
            <span className="w-6 text-center text-xs font-bold">{quantity}</span>
            <button
              onClick={() => setQuantity(q => q + 1)}
              className="p-2 text-gray-500 hover:text-pink-600"
              aria-label="Increase quantity"
            >
              <FiPlus size={12} />
            </button>
          </div>

          {/* Add to Cart button */}
          <Button
            variant={added ? 'outline' : 'primary'}
            disabled={cartLoading || added}
            onClick={handleAddToCart}
            className={`flex-grow py-3.5 rounded-xl ${added ? 'border-emerald-500 text-emerald-600 bg-emerald-50/15' : ''}`}
          >
            <span className="flex items-center justify-center space-x-2">
              <FiShoppingBag size={14} />
              <span>{added ? 'ADDED TO BAG! ✓' : 'ADD TO BAG'}</span>
            </span>
          </Button>

          {/* Wishlist toggle button */}
          <button
            onClick={() => toggleWishlist(product._id)}
            className={`p-3.5 rounded-xl border flex items-center justify-center transition-all ${
              isLiked
                ? 'bg-pink-500 border-pink-500 text-white shadow-md shadow-pink-500/20'
                : 'border-gray-200 hover:text-pink-600 hover:border-pink-500 bg-white dark:bg-white/5 text-gray-500'
            }`}
            aria-label="Toggle Wishlist"
          >
            <FiHeart className={isLiked ? 'fill-current' : ''} size={16} />
          </button>
        </div>

      </div>

    </div>
  );
};

export default ProductDetails;
export type { Product };
