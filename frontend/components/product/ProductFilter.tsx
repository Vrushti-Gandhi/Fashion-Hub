'use client';

import React from 'react';

interface Category {
  _id: string;
  name: string;
}

interface ProductFilterProps {
  categories: Category[];
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  minPrice: string;
  setMinPrice: (val: string) => void;
  maxPrice: string;
  setMaxPrice: (val: string) => void;
  selectedBrand: string;
  setSelectedBrand: (brand: string) => void;
  selectedSize: string;
  setSelectedSize: (size: string) => void;
  selectedColor: string;
  setSelectedColor: (color: string) => void;
  onReset: () => void;
}

const ProductFilter: React.FC<ProductFilterProps> = ({
  categories,
  selectedCategory,
  setSelectedCategory,
  minPrice,
  setMinPrice,
  maxPrice,
  setMaxPrice,
  selectedBrand,
  setSelectedBrand,
  selectedSize,
  setSelectedSize,
  selectedColor,
  setSelectedColor,
  onReset
}) => {
  const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'One Size', 'Standard'];
  const colors = ['Pink', 'White', 'Black', 'Beige', 'Blue', 'Yellow', 'Cream', 'Rose Gold'];
  const brands = ['Zara', 'Mango', 'H&M', 'Tommy Hilfiger', 'Aldo', 'MAC', 'Fossil', 'Levis'];

  return (
    <div className="space-y-8 select-none">
      <div className="flex justify-between items-center pb-4 border-b border-gray-100 dark:border-white/5">
        <h3 className="font-bold text-sm text-gray-900 dark:text-white uppercase tracking-wider">Filters</h3>
        <button
          onClick={onReset}
          className="text-xs text-pink-600 hover:underline font-bold uppercase tracking-wider"
        >
          Reset All
        </button>
      </div>

      {/* Category */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">Category</h4>
        <div className="flex flex-col space-y-2">
          <button
            onClick={() => setSelectedCategory('')}
            className={`text-left text-xs py-1.5 px-3 rounded-lg font-medium transition-all ${
              selectedCategory === ''
                ? 'bg-pink-50 text-pink-600 font-bold dark:bg-pink-950/20'
                : 'hover:text-pink-600 text-gray-650 dark:text-gray-300'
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
                  : 'hover:text-pink-600 text-gray-655 dark:text-gray-300'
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
            className="w-1/2 border border-gray-250 dark:border-white/10 rounded-xl px-3 py-1.5 text-xs outline-none text-center bg-white dark:bg-white/5"
          />
          <span className="text-gray-405 text-xs">-</span>
          <input
            type="number"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="w-1/2 border border-gray-250 dark:border-white/10 rounded-xl px-3 py-1.5 text-xs outline-none text-center bg-white dark:bg-white/5"
          />
        </div>
      </div>

      {/* Brand */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">Brand</h4>
        <div className="flex flex-col space-y-1.5 max-h-48 overflow-y-auto pr-2">
          {brands.map((b) => (
            <label key={b} className="flex items-center space-x-2 text-xs text-gray-605 dark:text-gray-300 cursor-pointer">
              <input
                type="radio"
                name="brand-radio"
                checked={selectedBrand === b}
                onChange={() => setSelectedBrand(b)}
                className="text-pink-600 focus:ring-pink-500 w-3.5 h-3.5"
              />
              <span>{b}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Size */}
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
                  : 'border-gray-250 text-gray-700 hover:border-gray-400 dark:text-gray-300 bg-white dark:bg-white/5'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Color */}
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
                  : 'border-gray-255 text-gray-700 hover:border-gray-400 dark:text-gray-300 bg-white dark:bg-white/5'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProductFilter;
export type { Category };
