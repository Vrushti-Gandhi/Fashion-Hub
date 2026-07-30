'use client';

import React from 'react';
import Link from 'next/link';
import Navbar from '../../components/Navbar';
import TopBanner from '../../components/layout/TopBanner';
import Footer from '../../components/Footer';
import WishlistCard from '../../components/wishlist/WishlistCard';
import { useWishlist } from '../../context/WishlistContext';

export default function WishlistPage() {
  const { wishlist, loading } = useWishlist();

  const products = wishlist?.products || [];

  return (
    <>
      <Navbar />
      <TopBanner />

      <main className="max-w-7xl mx-auto px-4 md:px-8 py-12 select-none flex-grow">
        <div className="mb-8 space-y-2">
          <span className="text-xs font-bold text-pink-650 uppercase tracking-widest block">My Collection</span>
          <h1 className="text-3xl font-serif font-extrabold text-gray-900 dark:text-white uppercase tracking-tight">
            My Favorites
          </h1>
          <p className="text-xs text-gray-400 font-light">
            You have {products.length} item(s) saved in your wishlist.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {Array(4)
              .fill(0)
              .map((_, i) => (
                <div key={i} className="aspect-[3/4] bg-gray-100 dark:bg-white/5 animate-pulse rounded-3xl" />
              ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-24 bg-gray-50 dark:bg-white/5 border border-dashed border-gray-200 dark:border-white/10 rounded-[32px] max-w-lg mx-auto p-6 space-y-6">
            <p className="text-gray-500 dark:text-gray-400 text-sm font-semibold">
              Your wishlist folder is empty.
            </p>
            <Link
              href="/"
              className="inline-block bg-pink-600 hover:bg-pink-700 text-white font-bold uppercase text-xs md:text-sm tracking-wider py-3 px-8 rounded-full transition-all"
            >
              Shop Collections
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {products.map((p: any) => (
              <WishlistCard key={p._id} product={p} />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}
