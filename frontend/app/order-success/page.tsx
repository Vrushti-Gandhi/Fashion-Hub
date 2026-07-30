'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import api from '../../services/api';
import { FiCheckCircle, FiPackage, FiShoppingBag, FiPrinter, FiTruck, FiArrowRight } from 'react-icons/fi';

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const orderId = searchParams.get('orderId');
  const dbId = searchParams.get('id');

  const [order, setOrder] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      if (!dbId && !orderId) {
        setLoading(false);
        return;
      }
      try {
        const queryId = dbId || orderId;
        const res = await api.get(`/orders/${queryId}`);
        if (res.data?.success) {
          setOrder(res.data.order);
        }
      } catch (err) {
        console.warn('Failed to load order details for success screen');
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [dbId, orderId]);

  const estimatedDeliveryDate = () => {
    const d = new Date();
    d.setDate(d.getDate() + 4);
    return d.toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const handlePrintInvoice = () => {
    window.print();
  };

  return (
    <main className="max-w-3xl mx-auto px-4 py-12 md:py-20 flex-grow select-none">
      <div className="bg-white dark:bg-[#121214] border border-gray-100 dark:border-white/5 rounded-3xl p-6 md:p-10 shadow-xl space-y-8 text-center">
        
        {/* Success Icon */}
        <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-emerald-50 text-emerald-500 border-2 border-emerald-100 flex items-center justify-center mx-auto shadow-inner animate-bounce-slow">
          <FiCheckCircle size={44} />
        </div>

        <div className="space-y-2">
          <span className="text-[11px] font-extrabold uppercase tracking-widest text-pink-600 bg-pink-50 px-3 py-1 rounded-full">
            Payment Confirmed
          </span>
          <h1 className="text-2xl md:text-4xl font-serif font-black text-gray-900 dark:text-white uppercase tracking-tight">
            Order Placed Successfully!
          </h1>
          <p className="text-xs md:text-sm text-gray-500 max-w-md mx-auto">
            Thank you for shopping with Fashion Hub. We have sent a confirmation notification to your email.
          </p>
        </div>

        {/* Order Info Card */}
        <div className="bg-gray-50/70 dark:bg-white/5 border border-gray-100 dark:border-white/5 rounded-2xl p-6 text-left space-y-4 text-xs">
          <div className="flex flex-wrap justify-between items-center pb-3 border-b border-gray-200/60 dark:border-white/10 gap-2">
            <div>
              <span className="text-gray-400 font-medium">Order ID:</span>
              <p className="font-mono text-sm font-extrabold text-pink-600">
                {order?.orderId || orderId || 'FH-20260729-0001'}
              </p>
            </div>
            <div className="text-right">
              <span className="text-gray-400 font-medium">Estimated Delivery:</span>
              <p className="font-bold text-gray-900 dark:text-white flex items-center justify-end text-xs">
                <FiTruck className="mr-1 text-emerald-600" /> {estimatedDeliveryDate()}
              </p>
            </div>
          </div>

          {order && (
            <div className="space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-bold text-gray-800 dark:text-white text-xs uppercase tracking-wide">Shipping Address</p>
                  <p className="text-gray-600 dark:text-gray-300 mt-1">
                    {order.shippingAddress?.street}, {order.shippingAddress?.city}<br />
                    {order.shippingAddress?.state} - {order.shippingAddress?.postalCode}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-800 dark:text-white text-xs uppercase tracking-wide">Grand Total</p>
                  <p className="text-lg font-black text-pink-600 mt-1">₹{order.grandTotal}</p>
                  <span className="text-[10px] text-gray-400 font-semibold">{order.paymentMethod}</span>
                </div>
              </div>

              {/* Items Preview */}
              <div className="pt-3 border-t border-gray-200/60 dark:border-white/10">
                <p className="font-bold text-gray-800 dark:text-white text-[11px] uppercase tracking-wider mb-2">Items Ordered ({order.items?.length})</p>
                <div className="space-y-2">
                  {order.items?.map((item: any, idx: number) => (
                    <div key={idx} className="flex justify-between items-center text-xs">
                      <span className="text-gray-700 dark:text-gray-300 truncate max-w-[70%]">
                        • {item.name} <span className="text-gray-400">({item.size} / {item.color}) x{item.quantity}</span>
                      </span>
                      <span className="font-bold">₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <Link
            href="/shop"
            className="flex items-center justify-center space-x-2 bg-gray-100 hover:bg-gray-200 dark:bg-white/10 dark:hover:bg-white/20 text-gray-800 dark:text-white font-bold text-xs uppercase tracking-wider py-3.5 px-4 rounded-2xl transition-all"
          >
            <FiShoppingBag size={16} />
            <span>Continue Shopping</span>
          </Link>

          <Link
            href={`/orders/${order?._id || dbId || orderId || ''}`}
            className="flex items-center justify-center space-x-2 bg-pink-600 hover:bg-pink-700 text-white font-bold text-xs uppercase tracking-wider py-3.5 px-4 rounded-2xl transition-all shadow-lg shadow-pink-500/20"
          >
            <FiPackage size={16} />
            <span>View Order & Tracking</span>
          </Link>

          <button
            onClick={handlePrintInvoice}
            className="flex items-center justify-center space-x-2 border border-pink-200 hover:border-pink-500 text-pink-600 hover:bg-pink-50/50 font-bold text-xs uppercase tracking-wider py-3.5 px-4 rounded-2xl transition-all"
          >
            <FiPrinter size={16} />
            <span>Download Invoice</span>
          </button>
        </div>

      </div>
    </main>
  );
}

export default function OrderSuccessPage() {
  return (
    <>
      <Navbar />
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading order confirmation...</div>}>
        <OrderSuccessContent />
      </Suspense>
      <Footer />
    </>
  );
}
