'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FiSearch } from 'react-icons/fi';

interface SearchBarProps {
  placeholder?: string;
  className?: string;
}

const SearchBar: React.FC<SearchBarProps> = ({
  placeholder = 'Search products, brands...',
  className = ''
}) => {
  const router = useRouter();
  const [query, setQuery] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/products?search=${encodeURIComponent(query.trim())}`);
    } else {
      router.push('/products');
    }
  };

  return (
    <form onSubmit={handleSearchSubmit} className={`relative flex items-center ${className}`}>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        className="w-full border border-gray-200 dark:border-white/10 rounded-full px-5 py-2.5 text-xs outline-none focus:border-pink-500 bg-white/80 dark:bg-[#18181b]/80 text-gray-900 placeholder-gray-500 font-semibold transition-all duration-300"
      />
      <button
        type="submit"
        className="absolute right-4 text-gray-400 hover:text-pink-600 transition-colors"
        aria-label="Submit search query"
      >
        <FiSearch size={14} />
      </button>
    </form>
  );
};

export default SearchBar;
