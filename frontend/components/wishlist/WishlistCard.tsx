'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import { FiTrash2, FiShoppingBag } from 'react-icons/fi';

interface Product {
  _id: string;
  name: string;
  price: number;
  discountPrice: number;
  images: string[];
  brand: string;
  sizes: string[];
  colors: string[];
}

interface WishlistCardProps {
  product: Product;
}

const WishlistCard: React.FC<WishlistCardProps> = ({ product }) => {
  const { toggleWishlist } = useWishlist();
  const { addToCart } = useCart();

  const handleRemove = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleWishlist(product._id);
  };

  const handleMoveToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const size = product.sizes?.[0] || 'M';
    const color = product.colors?.[0] || 'Pink';
    await addToCart(product._id, 1, size, color);
  };

  const price = product.discountPrice > 0 ? product.discountPrice : product.price;

  return (
    <div className="group relative bg-white dark:bg-[#121214] rounded-3xl overflow-hidden border border-gray-100 dark:border-white/5 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full select-none">
      
      {/* Product Image */}
      <Link href={`/product/${product._id}`} className="relative aspect-[3/4] block overflow-hidden bg-gray-50 dark:bg-white/5">
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, 33vw"
        />

        {/* Remove heart button */}
        <button
          onClick={handleRemove}
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/80 backdrop-blur-sm hover:bg-rose-50 hover:text-rose-600 flex items-center justify-center shadow-md transition-colors text-gray-500"
          title="Remove from Wishlist"
          aria-label="Remove item from Wishlist"
        >
          <FiTrash2 size={14} />
        </button>
      </Link>

      {/* Info Details */}
      <div className="p-5 flex flex-col flex-grow justify-between space-y-4">
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-pink-600 uppercase tracking-widest block">
            {product.brand}
          </span>
          <Link href={`/product/${product._id}`} className="hover:text-pink-600 transition-colors">
            <h3 className="font-bold text-xs text-gray-900 dark:text-white line-clamp-1">
              {product.name}
            </h3>
          </Link>
          <div className="text-xs font-bold text-gray-900 dark:text-white">
            ₹{price}
          </div>
        </div>

        {/* Add to bag button */}
        <button
          onClick={handleMoveToCart}
          className="w-full flex items-center justify-center space-x-2 border border-pink-500 hover:bg-pink-600 hover:text-white text-pink-600 text-xs font-bold py-2.5 rounded-xl transition-all"
        >
          <FiShoppingBag size={14} />
          <span>Move To Bag</span>
        </button>
      </div>

    </div>
  );
};

export default WishlistCard;
export type { Product };
