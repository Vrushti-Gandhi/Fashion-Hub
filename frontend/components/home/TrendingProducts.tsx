'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import ProductCard, { Product } from '../product/ProductCard';
import Loader from '../common/Loader';
import Modal from '../common/Modal';
import ProductDetails from '../product/ProductDetails';
import api from '../../services/api';
import { FiArrowRight } from 'react-icons/fi';

const fallbackTrending = [
  {
    _id: 'mock1',
    name: 'Elegant Pink Pleated Midi Dress',
    description: 'Elevate your evening wardrobe with this elegant pink pleated midi dress. Crafted from lightweight premium georgette fabric, it features a flowy skirt, a cinched waist with an adjustable sash belt, and a feminine V-neckline. Perfect for brunch dates or garden weddings.',
    price: 3499,
    discountPrice: 2499,
    images: ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=600&auto=format&fit=crop'],
    category: { _id: 'c1', name: 'Women', slug: 'women' },
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Pink', 'White', 'Beige'],
    stock: 25,
    brand: 'Zara',
    ratings: 4.8,
    reviewsCount: 12
  },
  {
    _id: 'mock2',
    name: 'Classic White Linen Blazer',
    description: 'A structural staple. This tailored blazer is made from high-quality European flax linen, keeping you breezy and elegant. Double-breasted layout with tonal buttons.',
    price: 4999,
    discountPrice: 3999,
    images: ['https://images.unsplash.com/photo-1548624149-f7b2e6ce30ee?q=80&w=600&auto=format&fit=crop'],
    category: { _id: 'c1', name: 'Women', slug: 'women' },
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['White', 'Cream'],
    stock: 15,
    brand: 'Mango',
    ratings: 4.5,
    reviewsCount: 8
  },
  {
    _id: 'mock4',
    name: 'Quilted Pink Leather Crossbody Bag',
    description: 'Compact yet glamorous crossbody hand bag featuring diamond quilted texture, adjustable chain interlaced shoulder strap, and signature golden clasp closure.',
    price: 3499,
    discountPrice: 2499,
    images: ['https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=600&auto=format&fit=crop'],
    category: { _id: 'c4', name: 'Accessories', slug: 'accessories' },
    sizes: ['One Size'],
    colors: ['Pink', 'White', 'Black'],
    stock: 14,
    brand: 'Aldo',
    ratings: 4.8,
    reviewsCount: 18
  },
  {
    _id: 'mock5',
    name: 'Velvet Matte Longwear Pink Lipstick',
    description: 'Intense pigment hydration. A non-drying formulation containing vitamin E and shea butter, providing an elegant dusty pink matte finish that lasts 12+ hours.',
    price: 1299,
    discountPrice: 999,
    images: ['https://images.unsplash.com/photo-1586495777744-4413f21062fa?q=80&w=600&auto=format&fit=crop'],
    category: { _id: 'c5', name: 'Beauty', slug: 'beauty' },
    sizes: ['Standard'],
    colors: ['Dusty Pink', 'Ruby Red'],
    stock: 50,
    brand: 'MAC',
    ratings: 4.6,
    reviewsCount: 35
  }
];

import { deduplicateProducts } from '../../lib/utils';

const TrendingProducts: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);

    const fetchTrending = async () => {
      try {
        const res = await api.get('/products?isTrending=true&limit=4', { signal: controller.signal });
        if (res.data?.success && Array.isArray(res.data.products) && res.data.products.length > 0) {
          setProducts(deduplicateProducts(res.data.products));
        } else {
          const latestRes = await api.get('/products?limit=4', { signal: controller.signal });
          if (latestRes.data?.success && Array.isArray(latestRes.data.products) && latestRes.data.products.length > 0) {
            setProducts(deduplicateProducts(latestRes.data.products));
          } else {
            setProducts(deduplicateProducts(fallbackTrending as any));
          }
        }
      } catch {
        setProducts(deduplicateProducts(fallbackTrending as any));
      } finally {
        clearTimeout(timer);
        setLoading(false);
      }
    };
    fetchTrending();
    return () => { controller.abort(); clearTimeout(timer); };
  }, []);

  const uniqueList = deduplicateProducts(products);

  return (
    <section className="max-w-7xl mx-auto px-4 md:px-8">
      <div className="flex justify-between items-end mb-10">
        <div className="space-y-2">
          <span className="text-xs font-bold text-pink-600 uppercase tracking-widest">Trending Now</span>
          <h2 className="text-2xl md:text-3xl font-serif font-bold text-gray-950 dark:text-white">Hot & Fresh Hits</h2>
        </div>
        <Link
          href="/products"
          className="flex items-center text-xs font-bold uppercase tracking-wider text-pink-600 hover:text-pink-700 transition-colors space-x-1"
        >
          <span>View All</span>
          <FiArrowRight />
        </Link>
      </div>

      {loading ? (
        <Loader variant="grid" count={4} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {uniqueList.map((p, idx) => (
            <ProductCard
              key={p._id ? `tp-${p._id}` : `tp-${idx}-${p.name}`}
              product={p}
              onQuickView={(prod) => setQuickViewProduct(prod)}
            />
          ))}
        </div>
      )}

      {/* Quick View Modal dialog */}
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

export default TrendingProducts;
