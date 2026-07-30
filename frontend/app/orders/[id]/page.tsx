'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import Navbar from '../../../components/Navbar';
import Footer from '../../../components/Footer';
import Loader from '../../../components/common/Loader';
import { useAuth } from '../../../context/AuthContext';
import api from '../../../services/api';
import {
  FiCheckCircle,
  FiClock,
  FiMapPin,
  FiPackage,
  FiTruck,
  FiHome,
  FiXCircle,
  FiAlertTriangle,
  FiPrinter,
  FiChevronLeft,
  FiRefreshCw
} from 'react-icons/fi';

const statusIcons: Record<string, any> = {
  placed: FiPackage,
  paid: FiCheckCircle,
  packed: FiPackage,
  picked: FiTruck,
  left_warehouse: FiTruck,
  reached_sorting: FiMapPin,
  reached_hub: FiMapPin,
  out_for_delivery: FiTruck,
  delivered: FiHome,
  cancelled: FiXCircle
};

export default function OrderTrackingPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [order, setOrder] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Cancel Modal States
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('Changed my mind');
  const [customReason, setCustomReason] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [cancelSuccessMsg, setCancelSuccessMsg] = useState('');

  const fetchOrderDetails = async () => {
    if (!id) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await api.get(`/orders/${id}`);
      if (res.data?.success) {
        setOrder(res.data.order);
      } else {
        setErrorMsg('Order not found.');
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to load order details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    } else {
      fetchOrderDetails();
    }
  }, [id, user, authLoading]);

  const handleCancelOrder = async () => {
    if (!order) return;
    const finalReason = cancelReason === 'Other' ? customReason : cancelReason;
    if (!finalReason.trim()) {
      alert('Please provide a cancellation reason');
      return;
    }

    setCancelling(true);
    try {
      const res = await api.put(`/orders/${order._id}/cancel`, { reason: finalReason });
      if (res.data?.success) {
        setOrder(res.data.order);
        setCancelSuccessMsg('Order cancelled successfully.');
        setShowCancelModal(false);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to cancel order.');
    } finally {
      setCancelling(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const isCancellable = order && ['Placed', 'Packed', 'Processing'].includes(order.orderStatus);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader variant="text" count={3} />
      </div>
    );
  }

  if (errorMsg || !order) {
    return (
      <>
        <Navbar />
        <main className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-red-50 text-red-500 flex items-center justify-center mx-auto">
            <FiAlertTriangle size={32} />
          </div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Unable to Find Order</h1>
          <p className="text-xs text-gray-500">{errorMsg || 'The requested order does not exist or you do not have permission to view it.'}</p>
          <Link href="/profile" className="inline-block bg-pink-600 text-white text-xs font-bold px-6 py-3 rounded-xl uppercase tracking-wider">
            Go to My Profile
          </Link>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 md:px-8 py-10 flex-grow select-none">
        
        {/* Top Header & Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <Link href="/profile" className="inline-flex items-center text-xs font-bold text-pink-600 hover:text-pink-700 mb-2">
              <FiChevronLeft className="mr-1" /> Back to My Profile
            </Link>
            <h1 className="text-2xl md:text-3xl font-serif font-black text-gray-900 dark:text-white uppercase tracking-tight flex items-center gap-3">
              <span>Order Tracking</span>
              <span className="font-mono text-pink-600 text-lg md:text-xl font-extrabold bg-pink-50 dark:bg-pink-950/40 px-3 py-1 rounded-xl">
                #{order.orderId || order._id}
              </span>
            </h1>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={fetchOrderDetails}
              className="p-2.5 rounded-xl border border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5 text-gray-700 dark:text-gray-300 transition-colors"
              title="Refresh Tracking Status"
            >
              <FiRefreshCw size={16} />
            </button>
            <button
              onClick={handlePrint}
              className="flex items-center space-x-2 border border-pink-200 hover:border-pink-500 text-pink-600 hover:bg-pink-50/50 font-bold text-xs uppercase tracking-wider px-4 py-2.5 rounded-xl transition-all"
            >
              <FiPrinter size={15} />
              <span>Print Invoice</span>
            </button>
          </div>
        </div>

        {cancelSuccessMsg && (
          <div className="mb-6 p-4 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold flex items-center justify-between">
            <span>✅ {cancelSuccessMsg}</span>
            <button onClick={() => setCancelSuccessMsg('')} className="text-emerald-900">✕</button>
          </div>
        )}

        {/* Main 2-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Column 1: Real-Time Logistics Tracking Timeline */}
          <div className="lg:col-span-2 bg-white dark:bg-[#121214] border border-gray-100 dark:border-white/5 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
            
            <div className="flex justify-between items-center pb-4 border-b border-gray-100 dark:border-white/5">
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wider text-gray-900 dark:text-white">
                  Logistics Tracking Timeline
                </h2>
                <p className="text-[11px] text-gray-400 mt-0.5">Live status updates from warehouse to delivery destination</p>
              </div>

              <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest ${
                order.orderStatus === 'Delivered'
                  ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                  : order.orderStatus === 'Cancelled'
                  ? 'bg-red-50 text-red-600 border border-red-200'
                  : 'bg-pink-50 text-pink-600 border border-pink-200 animate-pulse'
              }`}>
                {order.orderStatus}
              </span>
            </div>

            {/* Timeline Tree */}
            <div className="relative pl-6 space-y-8 before:absolute before:left-3 before:top-3 before:bottom-3 before:w-0.5 before:bg-gray-200 dark:before:bg-white/10">
              {order.trackingTimeline?.map((step: any, index: number) => {
                const IconComponent = statusIcons[step.key] || FiPackage;
                const isCompleted = step.completed || step.status === 'completed';
                const isCurrent = step.status === 'current';

                return (
                  <div key={index} className="relative flex items-start space-x-4 group">
                    
                    {/* Node Dot / Icon */}
                    <div className={`absolute -left-[31px] top-0 w-8 h-8 rounded-full flex items-center justify-center text-xs shadow-md border-2 transition-all duration-300 ${
                      isCompleted
                        ? 'bg-pink-600 border-pink-600 text-white'
                        : isCurrent
                        ? 'bg-pink-500 border-pink-200 text-white ring-4 ring-pink-100 animate-pulse'
                        : 'bg-gray-100 dark:bg-[#1b1b1f] border-gray-300 dark:border-white/20 text-gray-400'
                    }`}>
                      <IconComponent size={14} />
                    </div>

                    {/* Content Details */}
                    <div className="flex-grow bg-gray-50/70 dark:bg-white/5 border border-gray-100 dark:border-white/5 p-4 rounded-2xl space-y-1">
                      <div className="flex justify-between items-start">
                        <h3 className={`font-bold text-xs md:text-sm ${
                          isCompleted ? 'text-gray-900 dark:text-white' : 'text-gray-400'
                        }`}>
                          {step.title}
                        </h3>
                        {step.date && (
                          <span className="text-[10px] font-mono text-gray-400 font-semibold">
                            {step.date} {step.time && `· ${step.time}`}
                          </span>
                        )}
                      </div>

                      {step.location && (
                        <p className="text-[11px] font-bold text-pink-600 flex items-center">
                          <FiMapPin className="mr-1 shrink-0" size={11} /> {step.location}
                        </p>
                      )}

                      {step.description && (
                        <p className="text-[11px] text-gray-500 font-light leading-relaxed">
                          {step.description}
                        </p>
                      )}
                    </div>

                  </div>
                );
              })}
            </div>

            {/* Cancel Action Box */}
            {isCancellable && (
              <div className="pt-4 border-t border-gray-100 dark:border-white/5 flex flex-wrap justify-between items-center gap-3 bg-pink-50/40 p-4 rounded-2xl">
                <div>
                  <p className="font-bold text-xs text-gray-900">Need to cancel this order?</p>
                  <p className="text-[10px] text-gray-500">You can cancel your order anytime before it is shipped.</p>
                </div>
                <button
                  onClick={() => setShowCancelModal(true)}
                  className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition-colors uppercase tracking-wider"
                >
                  Cancel Order
                </button>
              </div>
            )}

          </div>

          {/* Column 2: Order & Product Details Card */}
          <div className="space-y-6">
            
            {/* Delivery & Customer Info */}
            <div className="bg-white dark:bg-[#121214] border border-gray-100 dark:border-white/5 rounded-3xl p-6 shadow-sm space-y-4 text-xs">
              <h3 className="font-bold text-gray-900 dark:text-white uppercase tracking-wider text-xs border-b border-gray-100 pb-3">
                Delivery Information
              </h3>

              <div className="space-y-2">
                <p className="font-bold text-gray-900 dark:text-white text-sm">{order.user?.name || user?.name}</p>
                <p className="text-gray-500">{order.user?.email || user?.email}</p>
                {order.customerPhone && <p className="text-gray-500">Phone: {order.customerPhone}</p>}
                <hr className="border-gray-100 my-2" />
                <p className="font-semibold text-gray-800 dark:text-gray-200">{order.shippingAddress?.street}</p>
                <p className="text-gray-500">{order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.postalCode}</p>
                <p className="text-gray-500">{order.shippingAddress?.country || 'India'}</p>
              </div>
            </div>

            {/* Items Summary */}
            <div className="bg-white dark:bg-[#121214] border border-gray-100 dark:border-white/5 rounded-3xl p-6 shadow-sm space-y-4 text-xs">
              <h3 className="font-bold text-gray-900 dark:text-white uppercase tracking-wider text-xs border-b border-gray-100 pb-3">
                Order Items ({order.items?.length})
              </h3>

              <div className="space-y-3">
                {order.items?.map((item: any, idx: number) => (
                  <div key={idx} className="flex items-center space-x-3">
                    <div className="relative w-12 h-16 rounded-xl overflow-hidden bg-gray-50 shrink-0">
                      <Image
                        src={item.image || 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=200&auto=format&fit=crop'}
                        alt={item.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-grow truncate">
                      <h4 className="font-bold text-gray-900 dark:text-white truncate">{item.name}</h4>
                      <p className="text-[10px] text-gray-400">Size: {item.size} | Color: {item.color}</p>
                      <p className="text-[10px] text-gray-400">Qty: {item.quantity} x ₹{item.price}</p>
                    </div>
                    <span className="font-bold text-pink-600">₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Payment Summary */}
            <div className="bg-white dark:bg-[#121214] border border-gray-100 dark:border-white/5 rounded-3xl p-6 shadow-sm space-y-3 text-xs">
              <h3 className="font-bold text-gray-900 dark:text-white uppercase tracking-wider text-xs border-b border-gray-100 pb-3">
                Payment Summary
              </h3>

              <div className="space-y-2 text-gray-600 dark:text-gray-400">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-gray-900 dark:text-white">₹{order.subtotal}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-semibold">
                    <span>Discount</span>
                    <span>-₹{order.discount}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Delivery Charge</span>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {order.shippingFee === 0 ? 'FREE' : `₹${order.shippingFee}`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>GST Tax (18%)</span>
                  <span className="font-semibold text-gray-900 dark:text-white">₹{order.gst}</span>
                </div>
                <hr className="border-gray-100 my-2" />
                <div className="flex justify-between text-sm font-black text-gray-900 dark:text-white">
                  <span>Grand Total</span>
                  <span className="text-pink-600">₹{order.grandTotal}</span>
                </div>
                <div className="pt-2 flex justify-between text-[10px] text-gray-400 font-bold uppercase">
                  <span>Method: {order.paymentMethod}</span>
                  <span className={order.paymentStatus === 'Completed' ? 'text-emerald-600' : 'text-amber-600'}>
                    {order.paymentStatus}
                  </span>
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* Cancellation Modal */}
        {showCancelModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
            <div className="bg-white dark:bg-[#121214] border border-gray-100 dark:border-white/5 rounded-3xl p-6 md:p-8 max-w-md w-full space-y-5 shadow-2xl">
              <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                <h3 className="text-base font-bold text-gray-900 dark:text-white">Cancel Order #{order.orderId || order._id}</h3>
                <button onClick={() => setShowCancelModal(false)} className="text-gray-400 hover:text-gray-600">✕</button>
              </div>

              <p className="text-xs text-gray-500">
                Are you sure you want to cancel this order? Once cancelled, product items will be restored to inventory.
              </p>

              <div className="space-y-2 text-xs">
                <label className="font-bold text-gray-700 dark:text-gray-300">Reason for Cancellation</label>
                <select
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 outline-none text-xs bg-white"
                >
                  <option value="Changed my mind">Changed my mind</option>
                  <option value="Ordered by mistake">Ordered by mistake</option>
                  <option value="Delivery time is too long">Delivery time is too long</option>
                  <option value="Found a better price elsewhere">Found a better price elsewhere</option>
                  <option value="Incorrect shipping address">Incorrect shipping address</option>
                  <option value="Other">Other reason...</option>
                </select>
              </div>

              {cancelReason === 'Other' && (
                <div className="space-y-1 text-xs">
                  <label className="font-bold text-gray-700">Specify Reason</label>
                  <textarea
                    rows={3}
                    value={customReason}
                    onChange={(e) => setCustomReason(e.target.value)}
                    placeholder="Write details..."
                    className="w-full border border-gray-200 rounded-xl p-3 outline-none text-xs bg-white"
                  />
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowCancelModal(false)}
                  className="flex-1 py-3 border border-gray-200 rounded-xl font-bold text-xs text-gray-600 hover:bg-gray-50 uppercase tracking-wider"
                >
                  Keep Order
                </button>
                <button
                  onClick={handleCancelOrder}
                  disabled={cancelling}
                  className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-xs uppercase tracking-wider shadow-md shadow-red-500/20"
                >
                  {cancelling ? 'Cancelling...' : 'Confirm Cancellation'}
                </button>
              </div>
            </div>
          </div>
        )}

      </main>

      <Footer />
    </>
  );
}
