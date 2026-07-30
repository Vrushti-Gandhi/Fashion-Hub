'use client';

import React, { useState, useEffect } from 'react';
import ProductCard from './ProductCard';
import { Product } from '../types/product';
import { mockProducts } from '../lib/data';
import api from '../services/api';
import Modal from './common/Modal';
import ProductDetails from './product/ProductDetails';

import { deduplicateProducts } from '../lib/utils';

interface FeaturedProductsProps {
  limit?: number;
  title?: string;
  subtitle?: string;
  queryParam?: string;
}

const FeaturedProducts: React.FC<FeaturedProductsProps> = ({
  limit = 4,
  title = 'Hot & Fresh Hits',
  subtitle = 'Trending Now',
  queryParam = 'isTrending=true'
}) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000); // 5s max wait

    const fetchFeatured = async () => {
      try {
        const endpoint = `/products?${queryParam}&limit=${limit}`;
        const res = await api.get(endpoint, { signal: controller.signal });
        if (res.data?.success && Array.isArray(res.data.products) && res.data.products.length > 0) {
          setProducts(deduplicateProducts(res.data.products));
        } else {
          setProducts(deduplicateProducts(mockProducts).slice(0, limit));
        }
      } catch {
        setProducts(deduplicateProducts(mockProducts).slice(0, limit));
      } finally {
        clearTimeout(timer);
        setLoading(false);
      }
    };
    fetchFeatured();
    return () => { controller.abort(); clearTimeout(timer); };
  }, [limit, queryParam]);

  const uniqueList = deduplicateProducts(products);

  return (
    <section className="max-w-7xl mx-auto px-4 md:px-8 select-none">
      <div className="flex flex-col items-center text-center space-y-3 mb-10">
        <span className="text-xs font-bold text-pink-600 uppercase tracking-widest">{subtitle}</span>
        <h2 className="text-2xl md:text-3xl font-serif font-bold text-gray-900 dark:text-white">{title}</h2>
        <div className="h-1 w-12 bg-pink-600 rounded" />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {Array(limit)
            .fill(0)
            .map((_, i) => (
              <div key={i} className="aspect-[3/4] bg-gray-100 dark:bg-white/5 animate-pulse rounded-3xl" />
            ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {uniqueList.map((p, idx) => (
            <ProductCard
              key={p._id ? `fp-${p._id}` : `fp-${idx}-${p.name}`}
              product={p}
              onQuickView={(prod) => setQuickViewProduct(prod)}
            />
          ))}
        </div>
      )}

      {/* Quick View Dialog modal wrapper */}
      <Modal
        isOpen={!!quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        title={quickViewProduct?.name || 'Quick View'}
        maxWidth="4xl"
      >
        {quickViewProduct && (
          <ProductDetails
            product={quickViewProduct as any}
            isQuickView
            onClose={() => setQuickViewProduct(null)}
          />
        )}
      </Modal>
    </section>
  );
};

export default FeaturedProducts;
export type { Product };
