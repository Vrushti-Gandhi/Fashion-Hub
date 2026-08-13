'use client';

import React, { useState, useEffect } from 'react';
import ProductCard, { Product } from '../product/ProductCard';
import Loader from '../common/Loader';
import Modal from '../common/Modal';
import ProductDetails from '../product/ProductDetails';
import api from '../../services/api';

const fallbackFeatured = [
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
    _id: 'mock3',
    name: 'Slim Fit Cotton Casual Shirt',
    description: 'A breathable everyday shirt crafted from 100% organic cotton. Features a semi-spread collar, rounded cuffs, and a chest pocket.',
    price: 1899,
    discountPrice: 1299,
    images: ['https://images.unsplash.com/photo-1596755094514-f87e34085b2c?q=80&w=600&auto=format&fit=crop'],
    category: { _id: 'c2', name: 'Men', slug: 'men' },
    sizes: ['M', 'L', 'XL', 'XXL'],
    colors: ['White', 'Blue', 'Pink'],
    stock: 40,
    brand: 'Tommy Hilfiger',
    ratings: 4.6,
    reviewsCount: 22
  },
  {
    _id: 'mock6',
    name: 'Childrens Organic Cotton Overalls',
    description: 'Ultra-soft overalls made for playful toddlers. Includes adjustable suspenders and a roomy chest pocket.',
    price: 1599,
    discountPrice: 1199,
    images: ['https://images.unsplash.com/photo-1519457431-44ccd64a579b?q=80&w=600&auto=format&fit=crop'],
    category: { _id: 'c3', name: 'Kids', slug: 'kids' },
    sizes: ['1-2Y', '2-3Y', '3-4Y'],
    colors: ['Denim Blue', 'Beige'],
    stock: 12,
    brand: 'Carter\'s',
    ratings: 4.7,
    reviewsCount: 6
  }
];

import { deduplicateProducts } from '../../lib/utils';

const FeaturedCollection: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);

    const fetchFeatured = async () => {
      try {
        const res = await api.get('/products?isFeatured=true&limit=4', { signal: controller.signal });
        if (res.data?.success && Array.isArray(res.data.products) && res.data.products.length > 0) {
          setProducts(deduplicateProducts(res.data.products));
        } else {
          const latestRes = await api.get('/products?limit=4', { signal: controller.signal });
          if (latestRes.data?.success && Array.isArray(latestRes.data.products) && latestRes.data.products.length > 0) {
            setProducts(deduplicateProducts(latestRes.data.products));
          } else {
            setProducts(deduplicateProducts(fallbackFeatured as any));
          }
        }
      } catch {
        setProducts(deduplicateProducts(fallbackFeatured as any));
      } finally {
        clearTimeout(timer);
        setLoading(false);
      }
    };
    fetchFeatured();
    return () => { controller.abort(); clearTimeout(timer); };
  }, []);

  const uniqueList = deduplicateProducts(products);

  return (
    <section className="max-w-7xl mx-auto px-4 md:px-8">
      <div className="flex flex-col items-center text-center space-y-3 mb-10">
        <span className="text-xs font-bold text-pink-600 uppercase tracking-widest font-sans">Curated Choices</span>
        <h2 className="text-2xl md:text-3xl font-serif font-bold text-gray-900 dark:text-white">Featured Collections</h2>
        <div className="h-1 w-12 bg-pink-600 rounded" />
      </div>

      {loading ? (
        <Loader variant="grid" count={4} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {uniqueList.map((p, idx) => (
            <ProductCard
              key={p._id ? `fc-${p._id}` : `fc-${idx}-${p.name}`}
              product={p}
              onQuickView={(prod) => setQuickViewProduct(prod)}
            />
          ))}
        </div>
      )}

      {/* Quick View Dialog Modal */}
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

export default FeaturedCollection;
