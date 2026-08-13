'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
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

function SearchContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  // Filters State
  const [selectedCategory, setSelectedCategory] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');

  useEffect(() => {
    const fetchCatalogData = async () => {
      setLoading(true);
      try {
        const catRes = await api.get('/categories');
        if (catRes.data?.success) {
          setCategories(catRes.data.categories);
        }

        // Fetch products matching category filter & query
        let url = `/products?search=${encodeURIComponent(query)}`;
        if (selectedCategory) url += `&category=${encodeURIComponent(selectedCategory)}`;
        if (selectedBrand) url += `&brand=${encodeURIComponent(selectedBrand)}`;
        if (minPrice) url += `&minPrice=${minPrice}`;
        if (maxPrice) url += `&maxPrice=${maxPrice}`;
        
        const prodRes = await api.get(url);
        if (prodRes.data?.success && prodRes.data.products?.length > 0) {
          let filtered = prodRes.data.products;
          if (selectedSize) {
            filtered = filtered.filter((p: any) => p.sizes?.includes(selectedSize));
          }
          if (selectedColor) {
            filtered = filtered.filter((p: any) => p.colors?.includes(selectedColor));
          }
          setProducts(filtered);
        } else {
          // fallback to mock products matching search query
          let filtered = mockProducts.filter(p => 
            p.name.toLowerCase().includes(query.toLowerCase()) || 
            p.description.toLowerCase().includes(query.toLowerCase()) ||
            p.brand.toLowerCase().includes(query.toLowerCase())
          );
          if (selectedCategory) {
            filtered = filtered.filter(p => {
              const cat = typeof p.category === 'object' ? p.category.name : p.category;
              return cat.toLowerCase() === selectedCategory.toLowerCase();
            });
          }
          if (selectedBrand) filtered = filtered.filter(p => p.brand === selectedBrand);
          if (minPrice) filtered = filtered.filter(p => p.price >= Number(minPrice));
          if (maxPrice) filtered = filtered.filter(p => p.price <= Number(maxPrice));
          if (selectedSize) filtered = filtered.filter(p => p.sizes.includes(selectedSize));
          if (selectedColor) filtered = filtered.filter(p => p.colors.includes(selectedColor));
          setProducts(filtered);
        }
      } catch (err) {
        let filtered = mockProducts.filter(p => 
          p.name.toLowerCase().includes(query.toLowerCase()) || 
          p.brand.toLowerCase().includes(query.toLowerCase())
        );
        setProducts(filtered);
      } finally {
        setLoading(false);
      }
    };
    fetchCatalogData();
  }, [query, selectedCategory, selectedBrand, minPrice, maxPrice, selectedSize, selectedColor]);

  const handleResetFilters = () => {
    setSelectedCategory('');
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
          <span className="text-xs font-bold text-pink-600 uppercase tracking-widest block">Search Results</span>
          <h1 className="text-3xl font-serif font-extrabold text-gray-900 dark:text-white uppercase tracking-tight">
            Query: "{query || 'All Products'}"
          </h1>
          <p className="text-xs text-gray-400 font-light">
            Found {products.length} product(s) matching your description.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-10">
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

export default function SearchPage() {
  return (
    <React.Suspense fallback={<p className="text-center p-12">Loading Search Results...</p>}>
      <SearchContent />
    </React.Suspense>
  );
}
