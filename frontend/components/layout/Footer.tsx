'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { FaFacebookF, FaInstagram, FaTwitter, FaPinterestP } from 'react-icons/fa';

const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 4000);
    }
  };

  return (
    <footer className="bg-gray-50 dark:bg-[#0b0b0c] border-t border-gray-100 dark:border-white/5 pt-16 pb-8 transition-colors select-none">
      <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        
        {/* Company Info */}
        <div className="space-y-4">
          <span className="font-serif text-2xl font-extrabold tracking-wider bg-gradient-to-r from-pink-600 to-rose-500 bg-clip-text text-transparent">
            FASHION HUB
          </span>
          <p className="text-gray-500 dark:text-gray-400 text-xs leading-relaxed">
            Experience premium curated luxury fashion. Discover clothing, accessories, and beauty products that inspire confidence and showcase your unique design.
          </p>
          <div className="flex space-x-3 pt-2">
            <a href="#" className="w-8 h-8 rounded-full bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 flex items-center justify-center text-gray-500 hover:text-pink-600 hover:border-pink-500 transition-all shadow-sm" aria-label="Facebook">
              <FaFacebookF size={12} />
            </a>
            <a href="#" className="w-8 h-8 rounded-full bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 flex items-center justify-center text-gray-500 hover:text-pink-600 hover:border-pink-500 transition-all shadow-sm" aria-label="Instagram">
              <FaInstagram size={12} />
            </a>
            <a href="#" className="w-8 h-8 rounded-full bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 flex items-center justify-center text-gray-500 hover:text-pink-600 hover:border-pink-500 transition-all shadow-sm" aria-label="Twitter">
              <FaTwitter size={12} />
            </a>
            <a href="#" className="w-8 h-8 rounded-full bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 flex items-center justify-center text-gray-500 hover:text-pink-600 hover:border-pink-500 transition-all shadow-sm" aria-label="Pinterest">
              <FaPinterestP size={12} />
            </a>
          </div>
        </div>

        {/* Shop Links */}
        <div>
          <h4 className="text-[11px] font-bold tracking-wider text-gray-900 dark:text-white uppercase mb-4">
            Shop Categories
          </h4>
          <ul className="space-y-2.5 text-xs text-gray-500 dark:text-gray-400">
            <li><Link href="/products?category=Women" className="hover:text-pink-600 transition-colors">Women's Fashion</Link></li>
            <li><Link href="/products?category=Men" className="hover:text-pink-600 transition-colors">Men's Apparel</Link></li>
            <li><Link href="/products?category=Kids" className="hover:text-pink-600 transition-colors">Kids Wear</Link></li>
            <li><Link href="/products?category=Beauty" className="hover:text-pink-600 transition-colors">Beauty & Cosmetics</Link></li>
            <li><Link href="/products?category=Accessories" className="hover:text-pink-600 transition-colors">Accessories</Link></li>
          </ul>
        </div>

        {/* Customer Support */}
        <div>
          <h4 className="text-[11px] font-bold tracking-wider text-gray-900 dark:text-white uppercase mb-4">
            Customer Support
          </h4>
          <ul className="space-y-2.5 text-xs text-gray-500 dark:text-gray-400">
            <li><Link href="#" className="hover:text-pink-600 transition-colors">Track Your Order</Link></li>
            <li><Link href="#" className="hover:text-pink-600 transition-colors">Easy Returns & Exchanges</Link></li>
            <li><Link href="#" className="hover:text-pink-600 transition-colors">Shipping & GST Rates</Link></li>
            <li><Link href="#" className="hover:text-pink-600 transition-colors">Frequently Asked FAQs</Link></li>
            <li><Link href="#" className="hover:text-pink-600 transition-colors">Get in Touch</Link></li>
          </ul>
        </div>

        {/* Newsletter */}
        <div className="space-y-4">
          <h4 className="text-[11px] font-bold tracking-wider text-gray-900 dark:text-white uppercase mb-4">
            Stay in the Loop
          </h4>
          <p className="text-gray-500 dark:text-gray-400 text-xs leading-relaxed">
            Subscribe to receive alerts about exclusive collection drops, promotional sales, and secret vouchers.
          </p>
          <form onSubmit={handleSubscribe} className="flex flex-col space-y-2">
            <div className="relative flex">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full text-xs border border-gray-200 dark:border-white/10 rounded-xl px-4 py-2 outline-none focus:border-pink-500 bg-white dark:bg-white/5"
              />
              <button
                type="submit"
                className="absolute right-1 top-1 bottom-1 bg-pink-600 hover:bg-pink-700 text-white px-3.5 rounded-lg text-[10px] font-semibold tracking-wider uppercase transition-colors"
              >
                Join
              </button>
            </div>
            {subscribed && (
              <p className="text-[10px] text-emerald-600 font-semibold">Thank you for subscribing! ✨</p>
            )}
          </form>
        </div>

      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 mt-12 pt-6 border-t border-gray-100 dark:border-white/5 flex flex-col md:flex-row items-center justify-between text-[10px] text-gray-400">
        <p>&copy; {new Date().getFullYear()} Fashion Hub E-Commerce Ltd. All rights reserved.</p>
        <div className="flex space-x-4 mt-3 md:mt-0">
          <Link href="#" className="hover:underline">Privacy Policy</Link>
          <Link href="#" className="hover:underline">Terms of Service</Link>
          <Link href="#" className="hover:underline">GST Invoices</Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
