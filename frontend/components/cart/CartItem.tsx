'use client';

import React from 'react';
import Image from 'next/image';
import { FiTrash2, FiMinus, FiPlus } from 'react-icons/fi';

interface Product {
  _id: string;
  name: string;
  price: number;
  discountPrice: number;
  images: string[];
  brand: string;
}

interface CartItemData {
  _id: string;
  product: Product;
  quantity: number;
  size: string;
  color: string;
}

interface CartItemProps {
  item: CartItemData;
  onUpdateQty: (itemId: string, currentQty: number, change: number) => void;
  onRemove: (itemId: string) => void;
}

const CartItem: React.FC<CartItemProps> = ({
  item,
  onUpdateQty,
  onRemove
}) => {
  const price = item.product.discountPrice > 0 ? item.product.discountPrice : item.product.price;

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-5 bg-white dark:bg-[#121214] border border-gray-100 dark:border-white/5 rounded-3xl gap-4 hover:shadow-sm transition-shadow select-none">
      <div className="flex items-center space-x-4 w-full sm:w-auto">
        <div className="relative w-20 aspect-[3/4] bg-gray-50 dark:bg-white/5 rounded-xl overflow-hidden shrink-0">
          <Image
            src={item.product.images[0] || 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=600&auto=format&fit=crop'}
            alt={item.product.name}
            fill
            className="object-cover"
            sizes="80px"
          />
        </div>
        <div className="space-y-1.5">
          <span className="text-[10px] font-bold text-pink-600 uppercase tracking-widest block">
            {item.product.brand}
          </span>
          <h3 className="font-bold text-sm text-gray-900 dark:text-white line-clamp-1">
            {item.product.name}
          </h3>
          <div className="flex items-center space-x-3 text-[11px] text-gray-500 font-medium">
            <span>
              Size: <strong className="text-gray-800 dark:text-gray-200 uppercase">{item.size}</strong>
            </span>
            <span>
              Color: <strong className="text-gray-800 dark:text-gray-200">{item.color}</strong>
            </span>
          </div>
          <div className="text-sm font-extrabold text-gray-950 dark:text-white">
            ₹{price}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between sm:justify-end space-x-6 w-full sm:w-auto pt-4 sm:pt-0 border-t sm:border-t-0 border-gray-50 dark:border-white/5">
        {/* Quantity selectors */}
        <div className="flex items-center border border-gray-250 dark:border-white/10 rounded-xl px-1.5 bg-white dark:bg-white/5">
          <button
            onClick={() => onUpdateQty(item._id, item.quantity, -1)}
            disabled={item.quantity <= 1}
            className="p-2 text-gray-400 hover:text-pink-600 disabled:opacity-30"
            aria-label="Decrease quantity"
          >
            <FiMinus size={12} />
          </button>
          <span className="w-6 text-center text-xs font-bold">{item.quantity}</span>
          <button
            onClick={() => onUpdateQty(item._id, item.quantity, 1)}
            className="p-2 text-gray-400 hover:text-pink-600"
            aria-label="Increase quantity"
          >
            <FiPlus size={12} />
          </button>
        </div>

        {/* Total price */}
        <div className="text-sm font-extrabold text-gray-950 dark:text-white min-w-[70px] text-right">
          ₹{price * item.quantity}
        </div>

        {/* Delete button */}
        <button
          onClick={() => onRemove(item._id)}
          className="p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl transition-all"
          title="Remove Item"
        >
          <FiTrash2 size={16} />
        </button>
      </div>
    </div>
  );
};

export default CartItem;
export type { CartItemData };
