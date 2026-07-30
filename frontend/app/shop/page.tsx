'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import ProductCard from '../../components/ProductCard';
import QuickViewModal from '../../components/QuickViewModal';
import api from '../../services/api';
import { FiFilter, FiChevronDown, FiX, FiSearch } from 'react-icons/fi';
import { AnimatePresence } from 'framer-motion';

// High-fidelity Mock Products
const fallbackProducts = [
  {
    _id: 'mock1',
    name: 'Elegant Pink Pleated Midi Dress',
    description: 'Elevate your evening wardrobe with this elegant pink pleated midi dress. Crafted from lightweight premium georgette fabric, it features a flowy skirt, a cinched waist with an adjustable sash belt, and a feminine V-neckline. Perfect for brunch dates or garden weddings.',
    price: 3499,
    discountPrice: 2499,
    images: ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=600&auto=format&fit=crop'],
    category: { _id: 'cat_w', name: 'Women', slug: 'women' },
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
    category: { _id: 'cat_w', name: 'Women', slug: 'women' },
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
    category: { _id: 'cat_m', name: 'Men', slug: 'men' },
    sizes: ['M', 'L', 'XL', 'XXL'],
    colors: ['White', 'Blue', 'Pink'],
    stock: 40,
    brand: 'Tommy Hilfiger',
    ratings: 4.6,
    reviewsCount: 22
  },
  {
    _id: 'mock4',
    name: 'Quilted Pink Leather Crossbody Bag',
    description: 'Compact yet glamorous crossbody hand bag featuring diamond quilted texture, adjustable chain interlaced shoulder strap, and signature golden clasp closure.',
    price: 3499,
    discountPrice: 2499,
    images: ['https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=600&auto=format&fit=crop'],
    category: { _id: 'cat_a', name: 'Accessories', slug: 'accessories' },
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
    category: { _id: 'cat_b', name: 'Beauty', slug: 'beauty' },
    sizes: ['Standard'],
    colors: ['Dusty Pink', 'Ruby Red'],
    stock: 50,
    brand: 'MAC',
    ratings: 4.6,
    reviewsCount: 35
  }
];

const ShopContent: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  // State values
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);

  // Filters State
  const [selectedCategory, setSelectedCategory] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [sortOption, setSortOption] = useState('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  // Read URL Search Params on Load
  useEffect(() => {
    const categoryQuery = searchParams.get('category');
    const brandQuery = searchParams.get('brand');
    const searchVal = searchParams.get('search');
    const saleQuery = searchParams.get('sale');

    if (categoryQuery) setSelectedCategory(categoryQuery);
    if (brandQuery) setSelectedBrand(brandQuery);
    if (searchVal) setSearchQuery(searchVal);
    if (saleQuery) {
      // In a real DB we can set a sale flag, here we can filter or mock
    }
  }, [searchParams]);

  // Load categories
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const res = await api.get('/categories');
        if (res.data?.success) {
          setCategories(res.data.categories);
        }
      } catch (err) {
        // Fallback mock categories
        setCategories([
          { _id: 'cat_w', name: 'Women' },
          { _id: 'cat_m', name: 'Men' },
          { _id: 'cat_k', name: 'Kids' },
          { _id: 'cat_a', name: 'Accessories' },
          { _id: 'cat_b', name: 'Beauty' }
        ]);
      }
    };
    loadCategories();
  }, []);

  // Load products based on query state changes
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        let categoryId = '';
        if (selectedCategory) {
          const match = categories.find(c => c.name.toLowerCase() === selectedCategory.toLowerCase());
          if (match) categoryId = match._id;
        }

        const params = new URLSearchParams();
        if (searchQuery) params.append('search', searchQuery);
        if (categoryId || selectedCategory) params.append('category', categoryId || selectedCategory);
        if (minPrice) params.append('minPrice', minPrice);
        if (maxPrice) params.append('maxPrice', maxPrice);
        if (selectedBrand) params.append('brand', selectedBrand);
        if (selectedSize) params.append('size', selectedSize);
        if (selectedColor) params.append('color', selectedColor);
        if (sortOption) params.append('sort', sortOption);
        params.append('page', String(currentPage));
        params.append('limit', '8');

        const res = await api.get(`/products?${params.toString()}`);
        if (res.data?.success && Array.isArray(res.data.products) && res.data.products.length > 0) {
          setProducts(res.data.products);
          setTotalPages(res.data.totalPages || 1);
        } else {
          applyMockFilters();
        }
      } catch (err) {
        applyMockFilters();
      } finally {
        setLoading(false);
      }
    };
    
    // Only search after categories are resolved
    if (categories.length > 0) {
      fetchProducts();
    }
  }, [
    selectedCategory,
    minPrice,
    maxPrice,
    selectedBrand,
    selectedSize,
    selectedColor,
    sortOption,
    searchQuery,
    currentPage,
    categories
  ]);

  const applyMockFilters = () => {
    let filtered = [...fallbackProducts];

    if (searchQuery) {
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        p.brand.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    if (selectedCategory) {
      filtered = filtered.filter(p => p.category.name.toLowerCase() === selectedCategory.toLowerCase());
    }
    if (minPrice) {
      filtered = filtered.filter(p => (p.discountPrice || p.price) >= Number(minPrice));
    }
    if (maxPrice) {
      filtered = filtered.filter(p => (p.discountPrice || p.price) <= Number(maxPrice));
    }
    if (selectedBrand) {
      filtered = filtered.filter(p => p.brand.toLowerCase() === selectedBrand.toLowerCase());
    }
    if (selectedSize) {
      filtered = filtered.filter(p => p.sizes.includes(selectedSize));
    }
    if (selectedColor) {
      filtered = filtered.filter(p => p.colors.some(c => c.toLowerCase() === selectedColor.toLowerCase()));
    }

    // Sort mock data
    if (sortOption === 'price-asc') {
      filtered.sort((a, b) => (a.discountPrice || a.price) - (b.discountPrice || b.price));
    } else if (sortOption === 'price-desc') {
      filtered.sort((a, b) => (b.discountPrice || b.price) - (a.discountPrice || a.price));
    } else if (sortOption === 'rating') {
      filtered.sort((a, b) => b.ratings - a.ratings);
    }

    setProducts(filtered);
    setTotalPages(Math.ceil(filtered.length / 8) || 1);
  };

  const handleResetFilters = () => {
    setSelectedCategory('');
    setMinPrice('');
    setMaxPrice('');
    setSelectedBrand('');
    setSelectedSize('');
    setSelectedColor('');
    setSearchQuery('');
    setSortOption('newest');
    setCurrentPage(1);
    router.push('/shop');
  };

  const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'One Size', 'Standard'];
  const colors = ['Pink', 'White', 'Black', 'Beige', 'Blue', 'Yellow', 'Cream', 'Rose Gold'];
  const brands = ['Zara', 'Mango', 'H&M', 'Tommy Hilfiger', 'Aldo', 'MAC', 'Fossil', 'Levis'];

  return (
    <>
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 md:px-8 py-10 flex-grow">
        {/* Breadcrumb / Search Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-serif font-bold text-gray-900 dark:text-white">
              Shop Collections
            </h1>
            <p className="text-xs text-gray-500 mt-1">
              Showing {products.length} products
            </p>
          </div>

          <div className="flex items-center space-x-3 self-end md:self-auto">
            {/* Sort Dropdown */}
            <div className="relative flex items-center border border-gray-200 dark:border-white/10 rounded-xl px-3 py-2 bg-white dark:bg-white/5">
              <span className="text-xs text-gray-400 mr-2">Sort By:</span>
              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value)}
                className="text-xs font-semibold bg-transparent outline-none cursor-pointer text-gray-700 dark:text-gray-200"
              >
                <option value="newest">Newest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Popularity</option>
              </select>
            </div>

            {/* Filter Toggle Mobile */}
            <button
              onClick={() => setIsFilterDrawerOpen(true)}
              className="lg:hidden flex items-center space-x-1 border border-gray-200 rounded-xl px-4 py-2 text-xs font-semibold bg-white text-gray-700 hover:text-pink-600 hover:border-pink-500"
            >
              <FiFilter />
              <span>Filters</span>
            </button>
          </div>
        </div>

        <div className="flex gap-8">
          {/* Filters Sidebar - Desktop */}
          <aside className="hidden lg:block w-64 shrink-0 space-y-8">
            <div className="flex justify-between items-center pb-4 border-b border-gray-100 dark:border-white/5">
              <h3 className="font-bold text-sm text-gray-900 dark:text-white uppercase tracking-wider">Filters</h3>
              <button
                onClick={handleResetFilters}
                className="text-xs text-pink-600 hover:underline font-bold uppercase tracking-wider"
              >
                Reset All
              </button>
            </div>

            {/* Category selection */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">Category</h4>
              <div className="flex flex-col space-y-2">
                <button
                  onClick={() => setSelectedCategory('')}
                  className={`text-left text-xs py-1.5 px-3 rounded-lg font-medium transition-all ${
                    selectedCategory === ''
                      ? 'bg-pink-50 text-pink-600 font-bold dark:bg-pink-950/20'
                      : 'hover:text-pink-600 text-gray-600 dark:text-gray-300'
                  }`}
                >
                  All Categories
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat._id}
                    onClick={() => setSelectedCategory(cat.name)}
                    className={`text-left text-xs py-1.5 px-3 rounded-lg font-medium transition-all ${
                      selectedCategory.toLowerCase() === cat.name.toLowerCase()
                        ? 'bg-pink-50 text-pink-600 font-bold dark:bg-pink-950/20'
                        : 'hover:text-pink-600 text-gray-600 dark:text-gray-300'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Filter */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">Price Range</h4>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-1/2 border border-gray-200 dark:border-white/10 rounded-xl px-3 py-1.5 text-xs outline-none text-center"
                />
                <span className="text-gray-400 text-xs">-</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-1/2 border border-gray-200 dark:border-white/10 rounded-xl px-3 py-1.5 text-xs outline-none text-center"
                />
              </div>
            </div>

            {/* Brand Filter */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">Brand</h4>
              <div className="flex flex-col space-y-1.5 max-h-48 overflow-y-auto pr-2">
                {brands.map((b) => (
                  <label key={b} className="flex items-center space-x-2 text-xs text-gray-600 dark:text-gray-300 cursor-pointer">
                    <input
                      type="radio"
                      name="brand"
                      checked={selectedBrand === b}
                      onChange={() => setSelectedBrand(b)}
                      className="text-pink-600 focus:ring-pink-500 w-3.5 h-3.5"
                    />
                    <span>{b}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Size Filter */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">Size</h4>
              <div className="flex flex-wrap gap-2">
                {sizes.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSelectedSize(selectedSize === s ? '' : s)}
                    className={`px-2.5 py-1.5 border rounded-lg text-[10px] font-bold transition-all ${
                      selectedSize === s
                        ? 'border-pink-500 bg-pink-50 text-pink-600 dark:bg-pink-950/20'
                        : 'border-gray-200 text-gray-600 hover:border-gray-300 dark:text-gray-300'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Color Filter */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">Color</h4>
              <div className="flex flex-wrap gap-2">
                {colors.map((c) => (
                  <button
                    key={c}
                    onClick={() => setSelectedColor(selectedColor === c ? '' : c)}
                    className={`px-3 py-1 border rounded-lg text-xs transition-all ${
                      selectedColor === c
                        ? 'border-pink-500 bg-pink-50 text-pink-600 dark:bg-pink-950/20'
                        : 'border-gray-200 text-gray-600 hover:border-gray-300 dark:text-gray-300'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Product Gallery list */}
          <div className="flex-grow space-y-12">
            {products.length === 0 ? (
              <div className="text-center py-20 bg-gray-50 rounded-[32px] border border-dashed border-gray-200 max-w-2xl mx-auto flex flex-col items-center justify-center p-6 space-y-4">
                <p className="text-gray-500 text-sm font-semibold">No products found matching your active filters.</p>
                <button
                  onClick={handleResetFilters}
                  className="bg-pink-600 text-white font-semibold py-2 px-6 rounded-full text-xs"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
                {loading
                  ? Array(6).fill(0).map((_, i) => (
                      <div key={i} className="aspect-[3/4] rounded-3xl bg-gray-100 dark:bg-white/5 animate-pulse" />
                    ))
                  : products.map((product) => (
                      <ProductCard
                        key={product._id}
                        product={product}
                        onQuickView={(p) => setSelectedProduct(p)}
                      />
                    ))}
              </div>
            )}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center space-x-3 pt-6 border-t border-gray-100 dark:border-white/5">
                <button
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage(currentPage - 1)}
                  className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-semibold hover:border-pink-500 hover:text-pink-600 disabled:opacity-30 transition-all text-gray-600"
                >
                  Prev
                </button>
                <span className="text-xs font-semibold text-gray-600">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage(currentPage + 1)}
                  className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-semibold hover:border-pink-500 hover:text-pink-600 disabled:opacity-30 transition-all text-gray-600"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />

      {/* Quick View Modal Handler */}
      <AnimatePresence>
        {selectedProduct && (
          <QuickViewModal
            product={selectedProduct}
            onClose={() => setSelectedProduct(null)}
          />
        )}
      </AnimatePresence>

      {/* Mobile Filters Drawer */}
      <AnimatePresence>
        {isFilterDrawerOpen && (
          <>
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50" onClick={() => setIsFilterDrawerOpen(false)} />
            <aside className="fixed top-0 right-0 bottom-0 w-80 bg-white dark:bg-[#0f0f10] shadow-2xl z-50 p-6 overflow-y-auto space-y-6">
              <div className="flex justify-between items-center pb-4 border-b border-gray-100 dark:border-white/5">
                <h3 className="font-bold text-sm text-gray-900 dark:text-white uppercase tracking-wider">Filters</h3>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={handleResetFilters}
                    className="text-xs text-pink-650 font-bold uppercase"
                  >
                    Reset
                  </button>
                  <button onClick={() => setIsFilterDrawerOpen(false)} className="text-gray-700 dark:text-white">
                    <FiX size={18} />
                  </button>
                </div>
              </div>

              {/* Mobile Filter Options duplicate desktop structure */}
              {/* Category */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase">Category</h4>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setSelectedCategory('')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                      selectedCategory === '' ? 'bg-pink-50 text-pink-600 font-bold' : 'bg-gray-50 text-gray-600'
                    }`}
                  >
                    All
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat._id}
                      onClick={() => setSelectedCategory(cat.name)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                        selectedCategory.toLowerCase() === cat.name.toLowerCase() ? 'bg-pink-50 text-pink-600 font-bold' : 'bg-gray-50 text-gray-600'
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase">Price Range</h4>
                <div className="flex items-center space-x-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="w-1/2 border border-gray-200 rounded-xl px-3 py-1.5 text-xs text-center"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="w-1/2 border border-gray-200 rounded-xl px-3 py-1.5 text-xs text-center"
                  />
                </div>
              </div>

              {/* Brand */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase">Brand</h4>
                <div className="grid grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1">
                  {brands.map((b) => (
                    <button
                      key={b}
                      onClick={() => setSelectedBrand(selectedBrand === b ? '' : b)}
                      className={`px-2.5 py-1.5 border rounded-lg text-[10px] text-center font-medium truncate ${
                        selectedBrand === b ? 'border-pink-500 bg-pink-50 text-pink-600' : 'border-gray-200 text-gray-600'
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>

              {/* Size */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase">Size</h4>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((s) => (
                    <button
                      key={s}
                      onClick={() => setSelectedSize(selectedSize === s ? '' : s)}
                      className={`px-2.5 py-1.5 border rounded-lg text-[10px] font-bold ${
                        selectedSize === s ? 'border-pink-500 bg-pink-50 text-pink-600' : 'border-gray-200'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => setIsFilterDrawerOpen(false)}
                className="w-full bg-pink-600 hover:bg-pink-700 text-white font-bold py-3 rounded-xl text-sm"
              >
                Apply Filters
              </button>
            </aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default function ShopPage() {
  return (
    <Suspense fallback={<p className="text-center p-12">Loading Shop Collections...</p>}>
      <ShopContent />
    </Suspense>
  );
}
