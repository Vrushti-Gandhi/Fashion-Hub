'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { Product } from '../types/product';
import { FiHeart, FiEye, FiShoppingBag, FiStar } from 'react-icons/fi';

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
}

const getSmartFallbackImage = (product: Product) => {
  const name = (product?.name || '').toLowerCase();
  const cat = typeof product?.category === 'object' ? (product?.category?.name || '').toLowerCase() : String(product?.category || '').toLowerCase();

  if (name.includes('hoodie') || name.includes('overall') || name.includes('kid') || cat.includes('kid')) {
    return 'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?q=80&w=600&auto=format&fit=crop';
  }
  if (name.includes('blazer') || name.includes('jacket') || name.includes('suit')) {
    return 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=600&auto=format&fit=crop';
  }
  if (name.includes('shirt') || name.includes('men') || cat.includes('men')) {
    return 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?q=80&w=600&auto=format&fit=crop';
  }
  if (name.includes('watch') || name.includes('ring') || name.includes('bag') || cat.includes('accessori')) {
    return 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?q=80&w=600&auto=format&fit=crop';
  }
  if (name.includes('lipstick') || name.includes('serum') || cat.includes('beaut')) {
    return 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?q=80&w=600&auto=format&fit=crop';
  }
  return 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=600&auto=format&fit=crop';
};

const ProductCard: React.FC<ProductCardProps> = ({ product, onQuickView }) => {
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { addToCart } = useCart();

  const fallback = getSmartFallbackImage(product);

  const [imgSrc, setImgSrc] = React.useState<string>(() => {
    const first = product?.images?.[0];
    return (first && typeof first === 'string' && first.startsWith('http')) ? first : fallback;
  });

  React.useEffect(() => {
    const first = product?.images?.[0];
    if (first && typeof first === 'string' && first.startsWith('http')) {
      setImgSrc(first);
    } else {
      setImgSrc(getSmartFallbackImage(product));
    }
  }, [product?.images, product?.name]);

  const isLiked = isInWishlist(product._id);

  const discountPercent = product.discountPrice > 0 
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  const handleWishlistClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleWishlist(product._id);
  };

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const size = product.sizes?.[0] || 'M';
    const color = product.colors?.[0] || 'Pink';
    await addToCart(product._id, 1, size, color);
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onQuickView) onQuickView(product);
  };

  const ratingValue = Math.round(product.ratings || 0);

  return (
    <div className="group relative bg-white dark:bg-[#121214] rounded-3xl overflow-hidden border border-gray-100 dark:border-white/5 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full select-none">
      
      {/* Product Image */}
      <Link href={`/product/${product._id}`} className="relative aspect-[3/4] block overflow-hidden bg-gray-50 dark:bg-[#1b1b1f]">
        <Image
          src={imgSrc}
          alt={product.name || 'Fashion Product'}
          fill
          onError={() => setImgSrc(getSmartFallbackImage(product))}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
        />

        {/* Floating details badge */}
        <div className="absolute top-4 left-4 right-4 flex justify-between items-start z-10">
          {discountPercent > 0 ? (
            <span className="bg-pink-600 text-white font-bold text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full shadow-sm">
              {discountPercent}% OFF
            </span>
          ) : (
            <span />
          )}

          <button
            onClick={handleWishlistClick}
            className={`w-9 h-9 rounded-full flex items-center justify-center shadow-md border transition-all duration-300 ${
              isLiked
                ? 'bg-pink-500 border-pink-500 text-white animate-pulse'
                : 'bg-white/80 backdrop-blur-sm border-white/40 text-gray-700 hover:text-pink-600 hover:scale-105'
            }`}
            aria-label="Add to Wishlist"
          >
            <FiHeart className={isLiked ? 'fill-current' : ''} size={16} />
          </button>
        </div>

        {/* Hover Action overlays */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-6 space-x-3 z-10">
          <button
            onClick={handleQuickView}
            className="w-10 h-10 rounded-full bg-white text-gray-800 flex items-center justify-center hover:bg-pink-600 hover:text-white transition-all duration-300 shadow-lg transform translate-y-4 group-hover:translate-y-0"
            title="Quick View"
          >
            <FiEye size={16} />
          </button>
          <button
            onClick={handleAddToCart}
            className="w-10 h-10 rounded-full bg-white text-gray-800 flex items-center justify-center hover:bg-pink-600 hover:text-white transition-all duration-300 shadow-lg transform translate-y-4 group-hover:translate-y-0 delay-75"
            title="Add to Bag"
          >
            <FiShoppingBag size={16} />
          </button>
        </div>
      </Link>

      {/* Info Details */}
      <div className="p-5 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-2">
          <span className="text-[10px] font-bold tracking-widest text-pink-600 uppercase">
            {product.brand}
          </span>
          {ratingValue > 0 && (
            <div className="flex items-center text-amber-500 space-x-0.5">
              {Array(5)
                .fill(0)
                .map((_, i) => (
                  <FiStar
                    key={i}
                    className={i < ratingValue ? 'fill-current' : 'text-gray-200'}
                    size={12}
                  />
                ))}
            </div>
          )}
        </div>

        <Link href={`/product/${product._id}`} className="hover:text-pink-600 transition-colors duration-200">
          <h3 className="font-semibold text-sm text-gray-800 dark:text-gray-200 line-clamp-1 mb-2">
            {product.name}
          </h3>
        </Link>

        <div className="flex items-baseline space-x-2 mt-auto">
          {product.discountPrice > 0 ? (
            <>
              <span className="font-bold text-base text-gray-900 dark:text-white">
                ₹{product.discountPrice}
              </span>
              <span className="text-xs text-gray-400 line-through">
                ₹{product.price}
              </span>
            </>
          ) : (
            <span className="font-bold text-base text-gray-900 dark:text-white">
              ₹{product.price}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
