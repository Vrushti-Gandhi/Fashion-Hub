'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '../../components/Navbar';
import TopBanner from '../../components/layout/TopBanner';
import Footer from '../../components/Footer';
import CartItem from '../../components/cart/CartItem';
import CartSummary from '../../components/cart/CartSummary';
import { useCart } from '../../context/CartContext';

export default function CartPage() {
  const router = useRouter();
  const {
    cart,
    loading,
    updateQuantity,
    removeFromCart,
    applyCouponCode,
    removeCoupon,
    coupon,
    getCartTotals
  } = useCart();

  const items = cart?.items || [];
  const totals = getCartTotals();

  const handleUpdateQty = async (itemId: string, currentQty: number, change: number) => {
    await updateQuantity(itemId, currentQty + change);
  };

  const handleRemove = async (itemId: string) => {
    await removeFromCart(itemId);
  };

  const handleApplyCoupon = async (code: string) => {
    return await applyCouponCode(code);
  };

  const handleRemoveCoupon = async () => {
    await removeCoupon();
  };

  const handleCheckout = () => {
    router.push('/checkout');
  };

  return (
    <>
      <Navbar />
      <TopBanner />

      <main className="max-w-7xl mx-auto px-4 md:px-8 py-12 flex-grow select-none">
        <div className="mb-8 space-y-2">
          <span className="text-xs font-bold text-pink-650 uppercase tracking-widest block">Shopping Bag</span>
          <h1 className="text-3xl font-serif font-extrabold text-gray-900 dark:text-white uppercase tracking-tight">
            Shopping Cart
          </h1>
          <p className="text-xs text-gray-400 font-light">
            You have {items.length} unique item(s) in your bag.
          </p>
        </div>

        {loading && items.length === 0 ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-24 bg-gray-100 rounded-3xl" />
            <div className="h-24 bg-gray-100 rounded-3xl" />
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-24 bg-gray-50 dark:bg-white/5 border border-dashed border-gray-200 dark:border-white/10 rounded-[32px] max-w-lg mx-auto p-6 space-y-6">
            <p className="text-gray-500 dark:text-gray-400 text-sm font-semibold">
              Your shopping cart is currently empty.
            </p>
            <Link
              href="/"
              className="inline-block bg-pink-600 hover:bg-pink-700 text-white font-bold uppercase text-xs md:text-sm tracking-wider py-3 px-8 rounded-full transition-all"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-10 items-start">
            {/* Items Column */}
            <div className="w-full lg:w-2/3 space-y-5">
              {items.map((item: any) => (
                <CartItem
                  key={item._id}
                  item={item}
                  onUpdateQty={handleUpdateQty}
                  onRemove={handleRemove}
                />
              ))}
            </div>

            {/* Invoice Summary Card */}
            <div className="w-full lg:w-1/3">
              <CartSummary
                totals={totals}
                coupon={coupon}
                onApplyCoupon={handleApplyCoupon}
                onRemoveCoupon={handleRemoveCoupon}
                onCheckout={handleCheckout}
              />
            </div>
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}
