'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import TopBanner from '../../components/layout/TopBanner';
import Footer from '../../components/Footer';
import ProductGrid from '../../components/product/ProductGrid';
import ProductFilter from '../../components/product/ProductFilter';
import Loader from '../../components/common/Loader';
import Modal from '../../components/common/Modal';
import ProductDetails from '../../components/product/ProductDetails';
import api from '../../services/api';
import { mockProducts } from '../../lib/data';
import { Product } from '../../types/product';

export default function WomenCatalogPage() {
  const categoryName = 'Women';

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  // Filters State
  const [selectedCategory, setSelectedCategory] = useState(categoryName);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');

  useEffect(() => {
    const fetchCatalogData = async () => {
      setLoading(true);
      try {
        // Fetch categories list
        const catRes = await api.get('/categories');
        if (catRes.data?.success) {
          setCategories(catRes.data.categories);
        }

        // Fetch products matching category filter
        let url = `/products?category=${encodeURIComponent(selectedCategory)}`;
        if (selectedBrand) url += `&brand=${encodeURIComponent(selectedBrand)}`;
        if (minPrice) url += `&minPrice=${minPrice}`;
        if (maxPrice) url += `&maxPrice=${maxPrice}`;
        
        const prodRes = await api.get(url);
        if (prodRes.data?.success && Array.isArray(prodRes.data.products)) {
          let fetched = prodRes.data.products;

          if (fetched.length === 0) {
            fetched = mockProducts.filter(p => {
              const cat = typeof p.category === 'object' ? p.category.name : p.category;
              return cat.toLowerCase() === selectedCategory.toLowerCase();
            });
          }

          if (selectedBrand) fetched = fetched.filter((p: any) => p.brand?.toLowerCase() === selectedBrand.toLowerCase());
          if (minPrice) fetched = fetched.filter((p: any) => p.price >= Number(minPrice));
          if (maxPrice) fetched = fetched.filter((p: any) => p.price <= Number(maxPrice));
          if (selectedSize) fetched = fetched.filter((p: any) => p.sizes?.includes(selectedSize));
          if (selectedColor) fetched = fetched.filter((p: any) => p.colors?.includes(selectedColor));

          setProducts(fetched);
        } else {
          let filtered = mockProducts.filter(p => {
            const cat = typeof p.category === 'object' ? p.category.name : p.category;
            return cat.toLowerCase() === selectedCategory.toLowerCase();
          });
          if (selectedBrand) filtered = filtered.filter(p => p.brand === selectedBrand);
          if (minPrice) filtered = filtered.filter(p => p.price >= Number(minPrice));
          if (maxPrice) filtered = filtered.filter(p => p.price <= Number(maxPrice));
          if (selectedSize) filtered = filtered.filter(p => p.sizes.includes(selectedSize));
          if (selectedColor) filtered = filtered.filter(p => p.colors.includes(selectedColor));
          setProducts(filtered);
        }
      } catch (err) {
        let filtered = mockProducts.filter(p => {
          const cat = typeof p.category === 'object' ? p.category.name : p.category;
          return cat.toLowerCase() === selectedCategory.toLowerCase();
        });
        setProducts(filtered);
      } finally {
        setLoading(false);
      }
    };
    fetchCatalogData();
  }, [selectedCategory, selectedBrand, minPrice, maxPrice, selectedSize, selectedColor]);

  const handleResetFilters = () => {
    setSelectedCategory(categoryName);
    setSelectedBrand('');
    setMinPrice('');
    setMaxPrice('');
    setSelectedSize('');
    setSelectedColor('');
  };

  return (
    <>
      <Navbar />
      <TopBanner />

      <main className="max-w-7xl mx-auto px-4 md:px-8 py-12">
        <div className="mb-8 space-y-2">
          <span className="text-xs font-bold text-pink-600 uppercase tracking-widest">Catalog</span>
          <h1 className="text-3xl font-serif font-extrabold text-gray-900 dark:text-white uppercase tracking-tight">
            {selectedCategory || 'Women Collection'}
          </h1>
          <p className="text-xs text-gray-400 font-light">
            Discover the latest trends in our premium {selectedCategory.toLowerCase()} collection.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-10">
          {/* Sidebar Filters */}
          <aside className="w-full lg:w-1/4 shrink-0 lg:sticky lg:top-28 h-fit bg-gray-50/50 dark:bg-white/5 rounded-3xl p-6 border border-gray-150 dark:border-white/5">
            <ProductFilter
              categories={categories}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              minPrice={minPrice}
              setMinPrice={setMinPrice}
              maxPrice={maxPrice}
              setMaxPrice={setMaxPrice}
              selectedBrand={selectedBrand}
              setSelectedBrand={setSelectedBrand}
              selectedSize={selectedSize}
              setSelectedSize={setSelectedSize}
              selectedColor={selectedColor}
              setSelectedColor={setSelectedColor}
              onReset={handleResetFilters}
            />
          </aside>

          {/* Product Grid Area */}
          <div className="flex-grow">
            {loading ? (
              <Loader variant="grid" count={6} />
            ) : (
              <ProductGrid
                products={products}
                onQuickView={(p) => setQuickViewProduct(p)}
              />
            )}
          </div>
        </div>
      </main>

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

      <Footer />
    </>
  );
}
