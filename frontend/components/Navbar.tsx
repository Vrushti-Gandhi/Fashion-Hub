'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { FiHeart, FiShoppingBag, FiUser, FiMenu, FiX, FiLogOut, FiSettings, FiSearch } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

function SearchParamListener({ onSearchQuery }: { onSearchQuery: (q: string) => void }) {
  const searchParams = useSearchParams();
  useEffect(() => {
    const q = searchParams.get('q');
    if (q) onSearchQuery(q);
  }, [searchParams, onSearchQuery]);
  return null;
}

const Navbar: React.FC = () => {
  const router = useRouter();
  const { user, logoutUser } = useAuth();
  const { cart } = useCart();
  const { wishlist } = useWishlist();

  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push('/search');
    }
  };

  const cartItemCount = cart?.items?.reduce((acc, item) => acc + item.quantity, 0) || 0;
  const wishlistItemCount = wishlist?.products?.length || 0;

  const navCategories = [
    { name: 'Women', href: '/women' },
    { name: 'Men', href: '/men' },
    { name: 'Kids', href: '/kids' },
    { name: 'Beauty', href: '/beauty' },
    { name: 'Accessories', href: '/accessories' },
    { name: 'Sale', href: '/sale', className: 'text-pink-600 font-semibold' }
  ];

  return (
    <>
      <Suspense fallback={null}>
        <SearchParamListener onSearchQuery={setSearchQuery} />
      </Suspense>
      <header
        className={`glass-nav fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
          isScrolled ? 'shadow-md py-3' : 'py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex items-center justify-between">
          
          {/* Mobile Menu Icon */}
          <button
            onClick={() => setIsMobileMenuOpen(true)}
            className="p-2 md:hidden hover:text-pink-600 transition-colors text-xl"
            aria-label="Toggle mobile menu drawer"
          >
            <FiMenu />
          </button>

          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <span className="font-serif text-2xl md:text-3xl font-extrabold tracking-wider bg-gradient-to-r from-pink-600 to-rose-500 bg-clip-text text-transparent hover:opacity-90 transition-opacity">
              FASHION HUB
            </span>
          </Link>

          {/* Desktop Categories Links */}
          <nav className="hidden md:flex items-center space-x-8 text-sm font-semibold tracking-wide uppercase">
            {navCategories.map((cat) => (
              <Link
                key={cat.name}
                href={cat.href}
                className={`relative py-2 hover:text-pink-600 transition-colors duration-200 group ${cat.className || 'text-gray-900 dark:text-gray-100 font-semibold'}`}
              >
                {cat.name}
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-pink-500 transition-all duration-300 group-hover:w-full" />
              </Link>
            ))}
          </nav>

          {/* Navigation Tools */}
          <div className="flex items-center space-x-4 md:space-x-6">
            
            {/* Search Bar - Desktop */}
            <form onSubmit={handleSearchSubmit} className="hidden lg:flex items-center relative w-64">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products, brands..."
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

            {/* Account drop Menu */}
            <div className="relative">
              <button
                onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                className="p-2 hover:text-pink-600 transition-colors text-xl flex items-center space-x-1"
                aria-label="Account details menu"
              >
                <FiUser />
                {user && <span className="hidden md:inline text-xs font-bold max-w-[80px] truncate">{user.name.split(' ')[0]}</span>}
              </button>

              <AnimatePresence>
                {isProfileDropdownOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setIsProfileDropdownOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute right-0 mt-3 w-56 glass-card rounded-2xl shadow-xl py-3 z-20 overflow-hidden"
                    >
                      {user ? (
                        <>
                          <div className="px-4 py-2 border-b border-gray-100 dark:border-white/5 mb-2">
                            <p className="text-xs text-gray-500 font-semibold">Logged in as</p>
                            <p className="text-sm font-bold truncate text-gray-900 dark:text-white">{user.name}</p>
                            <p className="text-xs text-gray-700 truncate">{user.email}</p>
                          </div>
                          <Link
                            href="/profile"
                            onClick={() => setIsProfileDropdownOpen(false)}
                            className="flex items-center px-4 py-2 text-sm text-gray-900 dark:text-gray-100 font-semibold hover:bg-pink-50 hover:text-pink-600 dark:hover:bg-white/5 transition-colors"
                          >
                            <FiUser className="mr-2.5" /> My Profile
                          </Link>
                          <button
                            onClick={() => {
                              setIsProfileDropdownOpen(false);
                              logoutUser();
                              router.push('/login');
                            }}
                            className="w-full flex items-center px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors text-left font-semibold"
                          >
                            <FiLogOut className="mr-2.5" /> Logout
                          </button>
                        </>
                      ) : (
                        <div className="p-3 space-y-2">
                          <Link
                            href="/login"
                            onClick={() => setIsProfileDropdownOpen(false)}
                            className="block w-full text-center bg-pink-600 hover:bg-pink-700 text-white font-bold py-2 rounded-xl text-sm transition-colors"
                          >
                            Login
                          </Link>
                          <Link
                            href="/register"
                            onClick={() => setIsProfileDropdownOpen(false)}
                            className="block w-full text-center border border-gray-200 dark:border-white/10 hover:border-pink-500 font-bold py-2 rounded-xl text-sm transition-colors text-gray-900 dark:text-gray-100"
                          >
                            Sign Up
                          </Link>
                        </div>
                      )}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* Wishlist Link */}
            <Link
              href="/wishlist"
              className="p-2 hover:text-pink-600 transition-colors text-xl relative"
              aria-label="Wishlist page"
            >
              <FiHeart />
              {wishlistItemCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-pink-600 text-white rounded-full text-[10px] w-5 h-5 flex items-center justify-center font-bold shadow-md animate-pulse">
                  {wishlistItemCount}
                </span>
              )}
            </Link>

            {/* Cart Link */}
            <Link
              href="/cart"
              className="p-2 hover:text-pink-600 transition-colors text-xl relative"
              aria-label="Shopping Cart bag page"
            >
              <FiShoppingBag />
              {cartItemCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-pink-600 text-white rounded-full text-[10px] w-5 h-5 flex items-center justify-center font-bold shadow-md">
                  {cartItemCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="fixed top-0 left-0 bottom-0 w-80 bg-white dark:bg-[#0f0f10] shadow-2xl z-50 p-6 flex flex-col justify-between overflow-y-auto"
            >
              <div>
                <div className="flex items-center justify-between mb-8">
                  <span className="font-serif text-xl font-bold tracking-wider text-pink-600">
                    FASHION HUB
                  </span>
                  <button
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="p-2 hover:text-pink-600 transition-colors text-xl"
                    aria-label="Close mobile navigation menu"
                  >
                    <FiX />
                  </button>
                </div>

                {/* Mobile Search input */}
                <form onSubmit={handleSearchSubmit} className="relative flex items-center mb-8 w-full">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search products..."
                    className="w-full border border-gray-200 dark:border-white/10 rounded-full px-5 py-2.5 text-xs outline-none focus:border-pink-500 bg-white dark:bg-white/5"
                  />
                  <button type="submit" className="absolute right-4 text-gray-400">
                    <FiSearch size={14} />
                  </button>
                </form>

                <nav className="flex flex-col space-y-4 font-bold uppercase tracking-wide text-sm">
                  {navCategories.map((cat) => (
                    <Link
                      key={cat.name}
                      href={cat.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`block py-2 border-b border-gray-100 dark:border-white/5 hover:text-pink-600 transition-colors ${cat.className || 'text-gray-900 dark:text-gray-100 font-bold'}`}
                    >
                      {cat.name}
                    </Link>
                  ))}
                </nav>
              </div>

              <div className="pt-6 border-t border-gray-100 dark:border-white/5 space-y-3">
                {user ? (
                  <>
                    <p className="text-xs text-gray-800 dark:text-gray-200 font-semibold">Hello, {user.name}</p>
                    <Link
                      href="/profile"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block text-center bg-pink-600 text-white font-medium py-2 rounded-xl text-sm"
                    >
                      My Profile
                    </Link>
                    <button
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        logoutUser();
                        router.push('/login');
                      }}
                      className="w-full text-center border border-rose-250 text-rose-600 font-semibold py-2 rounded-xl text-sm"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <Link
                      href="/login"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="text-center bg-pink-600 text-white font-semibold py-2 rounded-xl text-sm"
                    >
                      Login
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="text-center border border-gray-200 dark:border-white/10 text-gray-900 dark:text-gray-100 font-bold py-2 rounded-xl text-sm"
                    >
                      Register
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* spacer */}
      <div className="h-[76px] md:h-[88px]" />
    </>
  );
};

export default Navbar;
