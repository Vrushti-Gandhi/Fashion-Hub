'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useCart } from '../context/CartContext';
import { FiX, FiMinus, FiPlus, FiShoppingBag, FiStar } from 'react-icons/fi';
import { motion } from 'framer-motion';

interface Product {
  _id: string;
  name: string;
  price: number;
  discountPrice: number;
  images: string[];
  brand: string;
  ratings: number;
  sizes: string[];
  colors: string[];
  description: string;
}

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

const QuickViewModal: React.FC<QuickViewModalProps> = ({ product, onClose }) => {
  const { addToCart, loading } = useCart();
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  if (!product) return null;

  // Initialize selected values
  if (!selectedSize && product.sizes?.length > 0) {
    setSelectedSize(product.sizes[0]);
  }
  if (!selectedColor && product.colors?.length > 0) {
    setSelectedColor(product.colors[0]);
  }

  const handleAddToCart = async () => {
    const success = await addToCart(product._id, quantity, selectedSize, selectedColor);
    if (success) {
      setAdded(true);
      setTimeout(() => {
        setAdded(false);
        onClose();
      }, 1500);
    }
  };

  const discountPercent = product.discountPrice > 0 
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Background Overlay */}
      <div className="fixed inset-0 bg-black/60 backdrop-blur-md" onClick={onClose} />

      {/* Modal Content */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-white dark:bg-[#121214] max-w-4xl w-full rounded-3xl shadow-2xl relative z-10 overflow-hidden max-h-[90vh] flex flex-col md:flex-row border border-gray-100 dark:border-white/5"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-gray-100 hover:bg-pink-600 hover:text-white dark:bg-white/5 transition-colors z-20 text-gray-700"
          aria-label="Close modal"
        >
          <FiX size={18} />
        </button>

        {/* Gallery Section */}
        <div className="w-full md:w-1/2 relative aspect-square bg-gray-50 dark:bg-[#1b1b1f] md:max-h-[500px]">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </div>

        {/* Product Details Section */}
        <div className="w-full md:w-1/2 p-6 md:p-8 overflow-y-auto max-h-[50vh] md:max-h-[500px] flex flex-col justify-between">
          <div className="space-y-4">
            {/* Brand & Stars */}
            <div className="flex justify-between items-center">
              <span className="text-[11px] font-bold tracking-widest text-pink-600 uppercase">
                {product.brand}
              </span>
              {product.ratings > 0 && (
                <div className="flex items-center text-amber-500 space-x-0.5 text-xs font-semibold">
                  <FiStar className="fill-current" />
                  <span>{product.ratings} / 5</span>
                </div>
              )}
            </div>

            {/* Title */}
            <h2 className="text-xl font-bold text-gray-900 dark:text-white leading-tight">
              {product.name}
            </h2>

            {/* Pricing */}
            <div className="flex items-baseline space-x-3">
              {product.discountPrice > 0 ? (
                <>
                  <span className="font-extrabold text-2xl text-gray-900 dark:text-white">
                    ₹{product.discountPrice}
                  </span>
                  <span className="text-sm text-gray-400 line-through">
                    ₹{product.price}
                  </span>
                  <span className="text-xs text-pink-600 font-semibold bg-pink-50 dark:bg-pink-950/20 px-2 py-0.5 rounded">
                    {discountPercent}% OFF
                  </span>
                </>
              ) : (
                <span className="font-extrabold text-2xl text-gray-900 dark:text-white">
                  ₹{product.price}
                </span>
              )}
            </div>

            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed line-clamp-3">
              {product.description}
            </p>

            <hr className="border-gray-100 dark:border-white/5" />

            {/* Size Picker */}
            {product.sizes?.length > 0 && (
              <div>
                <span className="text-xs font-bold text-gray-800 dark:text-gray-200 block mb-2 uppercase tracking-wide">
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

            {/* Color Picker */}
            {product.colors?.length > 0 && (
              <div>
                <span className="text-xs font-bold text-gray-800 dark:text-gray-200 block mb-2 uppercase tracking-wide">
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
          <div className="flex items-center space-x-4 pt-6 mt-6 border-t border-gray-100 dark:border-white/5">
            {/* Quantity Selector */}
            <div className="flex items-center border border-gray-200 dark:border-white/10 rounded-xl px-2">
              <button
                disabled={quantity <= 1}
                onClick={() => setQuantity(q => q - 1)}
                className="p-2 text-gray-500 hover:text-pink-600 disabled:opacity-30"
              >
                <FiMinus size={14} />
              </button>
              <span className="w-8 text-center text-sm font-semibold">{quantity}</span>
              <button
                onClick={() => setQuantity(q => q + 1)}
                className="p-2 text-gray-500 hover:text-pink-600"
              >
                <FiPlus size={14} />
              </button>
            </div>

            {/* Add To Cart button */}
            <button
              onClick={handleAddToCart}
              disabled={loading || added}
              className={`flex-grow flex items-center justify-center space-x-2 text-white py-3.5 px-6 rounded-xl font-semibold text-sm transition-all duration-300 ${
                added
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-pink-600 hover:bg-pink-700 hover:shadow-lg shadow-pink-500/20'
              }`}
            >
              <FiShoppingBag size={16} />
              <span>{added ? 'ADDED TO BAG! ✓' : 'ADD TO BAG'}</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default QuickViewModal;
