'use client';

import React from 'react';
import ProductCard, { Product } from './ProductCard';

interface ProductGridProps {
  products: Product[];
  onQuickView?: (product: Product) => void;
  loading?: boolean;
}

import { deduplicateProducts } from '../../lib/utils';

const ProductGrid: React.FC<ProductGridProps> = ({
  products,
  onQuickView,
  loading = false
}) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
        {Array(6)
          .fill(0)
          .map((_, i) => (
            <div
              key={i}
              className="aspect-[3/4] rounded-3xl bg-gray-100 dark:bg-white/5 animate-pulse"
            />
          ))}
      </div>
    );
  }

  const uniqueProducts = deduplicateProducts(products);

  if (uniqueProducts.length === 0) {
    return (
      <div className="text-center py-20 bg-gray-50 dark:bg-white/5 rounded-[32px] border border-dashed border-gray-200 dark:border-white/10 max-w-xl mx-auto flex flex-col items-center justify-center p-6">
        <p className="text-gray-500 dark:text-gray-400 text-sm font-semibold">
          No products match your current filtering criteria.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
      {uniqueProducts.map((product, idx) => (
        <ProductCard
          key={product._id ? `grid-${product._id}` : `grid-${idx}-${product.name}`}
          product={product}
          onQuickView={onQuickView}
        />
      ))}
    </div>
  );
};

export default ProductGrid;
export type { Product };
