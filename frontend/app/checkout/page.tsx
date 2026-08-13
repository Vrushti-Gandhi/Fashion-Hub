'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import api from '../../services/api';
import { FiMapPin, FiCreditCard, FiDollarSign, FiShoppingBag, FiCheckCircle } from 'react-icons/fi';

const CheckoutPage: React.FC = () => {
  const router = useRouter();
  const { user } = useAuth();
  const { cart, coupon, getCartTotals, clearCart } = useCart();

  const totals = getCartTotals();

  // Address Form States
  const [houseNumber, setHouseNumber] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('India');

  // Payment States
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'Card'>('COD');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  // Submit and Flow States
  const [submitting, setSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<any | null>(null);

  // Auto-populate user's default address if exists
  useEffect(() => {
    if (user && user.addresses && user.addresses.length > 0) {
      const defaultAddr = user.addresses.find(a => a.isDefault) || user.addresses[0];
      setStreet(defaultAddr.street);
      setCity(defaultAddr.city);
      setState(defaultAddr.state);
      setPostalCode(defaultAddr.postalCode);
      setCountry(defaultAddr.country);
    }
  }, [user]);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cart || !cart.items || cart.items.length === 0) return;

    if (!street || !city || !state || !postalCode) {
      alert('Please fill out all shipping details');
      return;
    }

    if (paymentMethod === 'Card' && (!cardNumber || !cardExpiry || !cardCvv)) {
      alert('Please fill out all card payment details');
      return;
    }

    setSubmitting(true);

    const fullStreet = houseNumber ? `${houseNumber}, ${street}` : street;
    const shippingAddress = { street: fullStreet, city, state, postalCode, country };

    // Format items matching backend model requirements
    const orderItems = cart.items.map(item => ({
      product: item.product._id,
      name: item.product.name,
      quantity: item.quantity,
      size: item.size,
      color: item.color,
      price: item.product.discountPrice > 0 ? item.product.discountPrice : item.product.price,
      image: item.product.images[0]
    }));

    if (!user) {
      setTimeout(async () => {
        const mockOrder = {
          _id: 'ord_' + Math.random().toString(36).substring(2, 9),
          shippingAddress,
          paymentMethod,
          grandTotal: totals.grandTotal,
          items: orderItems,
          createdAt: new Date().toISOString(),
          status: 'Processing'
        };
        setCreatedOrder(mockOrder);
        setOrderSuccess(true);
        await clearCart();
        setSubmitting(false);
      }, 1000);
      return;
    }

    try {
      const res = await api.post('/orders', {
        items: orderItems,
        shippingAddress,
        paymentMethod,
        couponCode: coupon?.code
      });

      if (res.data?.success && res.data.order) {
        const o = res.data.order;
        await clearCart();
        router.push(`/order-success?orderId=${o.orderId || o._id}&id=${o._id}`);
        return;
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to place order');
    } finally {
      setSubmitting(false);
    }
  };

  if (orderSuccess && createdOrder) {
    return (
      <>
        <Navbar />
        <main className="max-w-md mx-auto px-6 py-20 flex flex-col items-center justify-center text-center space-y-6 flex-grow">
          <div className="w-20 h-20 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 border border-emerald-100">
            <FiCheckCircle size={38} />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Order Placed Successfully!</h1>
            <p className="text-xs text-gray-500">Thank you for shopping at Fashion Hub. Your order ID is <strong>#{createdOrder._id}</strong>.</p>
          </div>
          <div className="bg-pink-50/40 border border-pink-100/60 rounded-3xl p-5 w-full text-xs text-left space-y-2 text-gray-600">
            <h3 className="font-bold text-gray-800 uppercase text-[10px] tracking-wide mb-1 text-pink-600">Shipping To:</h3>
            <p className="font-semibold text-gray-800">{user?.name}</p>
            <p>{createdOrder.shippingAddress.street}</p>
            <p>{createdOrder.shippingAddress.city}, {createdOrder.shippingAddress.state} - {createdOrder.shippingAddress.postalCode}</p>
            <hr className="border-pink-100/50 my-2" />
            <div className="flex justify-between text-sm font-extrabold text-gray-900 pt-1">
              <span>Paid via {createdOrder.paymentMethod}</span>
              <span>₹{createdOrder.grandTotal}</span>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full">
            <Link
              href="/profile?tab=orders"
              className="flex-grow bg-pink-600 hover:bg-pink-700 text-white font-bold uppercase text-xs tracking-wider py-3.5 rounded-2xl text-center shadow-lg shadow-pink-500/20"
            >
              My Orders
            </Link>
            <Link
              href="/"
              className="flex-grow border border-gray-200 hover:border-pink-500 text-gray-700 font-bold uppercase text-xs tracking-wider py-3.5 rounded-2xl text-center"
            >
              Back to Home
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 md:px-8 py-10 flex-grow">
        <h1 className="text-2xl md:text-3xl font-serif font-bold text-gray-900 dark:text-white mb-8">
          Secure Checkout
        </h1>

        <form onSubmit={handlePlaceOrder} className="flex flex-col lg:flex-row gap-10">
          
          {/* Checkout Steps (Left Panel) */}
          <div className="w-full lg:w-2/3 space-y-8">
            
            {/* Step 1: Shipping Address */}
            <div className="p-6 md:p-8 bg-white dark:bg-[#121214] border border-gray-100 dark:border-white/5 rounded-3xl space-y-5">
              <h2 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider flex items-center">
                <FiMapPin className="mr-2 text-pink-600" /> 1. Shipping Address
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">House / Flat / Building No.</label>
                  <input
                    type="text"
                    value={houseNumber}
                    onChange={(e) => setHouseNumber(e.target.value)}
                    placeholder="Flat 402, Rosewood Heights"
                    className="w-full text-xs border border-gray-200 dark:border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-pink-500 bg-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">Street Address</label>
                  <input
                    type="text"
                    required
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder="12 MG Road, Bandra West"
                    className="w-full text-xs border border-gray-200 dark:border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-pink-500 bg-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">City</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Mumbai"
                    className="w-full text-xs border border-gray-200 dark:border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-pink-500 bg-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">State</label>
                  <input
                    type="text"
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="Maharashtra"
                    className="w-full text-xs border border-gray-200 dark:border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-pink-500 bg-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">Postal Code (PIN)</label>
                  <input
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="400001"
                    className="w-full text-xs border border-gray-200 dark:border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-pink-500 bg-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">Country</label>
                  <input
                    type="text"
                    required
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="India"
                    className="w-full text-xs border border-gray-200 dark:border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-pink-500 bg-white"
                  />
                </div>
              </div>
            </div>

            {/* Step 2: Payment Method */}
            <div className="p-6 md:p-8 bg-white dark:bg-[#121214] border border-gray-100 dark:border-white/5 rounded-3xl space-y-5">
              <h2 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider flex items-center">
                <FiCreditCard className="mr-2 text-pink-600" /> 2. Payment Method
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* COD Option */}
                <div
                  onClick={() => setPaymentMethod('COD')}
                  className={`p-5 rounded-2xl border-2 flex items-center space-x-3 cursor-pointer transition-all ${
                    paymentMethod === 'COD'
                      ? 'border-pink-500 bg-pink-50/20'
                      : 'border-gray-100 hover:border-gray-300'
                  }`}
                >
                  <div className="text-pink-600"><FiDollarSign size={20} /></div>
                  <div className="text-left">
                    <h3 className="font-bold text-sm text-gray-900 dark:text-white">Cash on Delivery (COD)</h3>
                    <p className="text-[10px] text-gray-400">Pay cash upon delivery at your door</p>
                  </div>
                </div>

                {/* Card Option */}
                <div
                  onClick={() => setPaymentMethod('Card')}
                  className={`p-5 rounded-2xl border-2 flex items-center space-x-3 cursor-pointer transition-all ${
                    paymentMethod === 'Card'
                      ? 'border-pink-500 bg-pink-50/20'
                      : 'border-gray-100 hover:border-gray-300'
                  }`}
                >
                  <div className="text-pink-600"><FiCreditCard size={20} /></div>
                  <div className="text-left">
                    <h3 className="font-bold text-sm text-gray-900 dark:text-white">Credit / Debit Card</h3>
                    <p className="text-[10px] text-gray-400">Pay securely online using credit card</p>
                  </div>
                </div>
              </div>

              {/* Card input forms */}
              {paymentMethod === 'Card' && (
                <div className="p-5 bg-gray-50 dark:bg-white/5 rounded-2xl border border-gray-100 dark:border-white/5 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-3 space-y-1">
                    <label className="text-[9px] font-bold text-gray-400 uppercase tracking-wide">Card Number</label>
                    <input
                      type="text"
                      required={paymentMethod === 'Card'}
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="1234 5678 9101 1121"
                      className="w-full text-xs border border-gray-200 dark:border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-pink-500 bg-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-gray-400 uppercase tracking-wide">Expiry Date</label>
                    <input
                      type="text"
                      required={paymentMethod === 'Card'}
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="MM/YY"
                      className="w-full text-xs border border-gray-200 dark:border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-pink-500 bg-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-gray-400 uppercase tracking-wide">CVV / CVC</label>
                    <input
                      type="password"
                      required={paymentMethod === 'Card'}
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      placeholder="•••"
                      maxLength={3}
                      className="w-full text-xs border border-gray-200 dark:border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-pink-500 bg-white"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Checkout Bill and items (Right Panel) */}
          <div className="w-full lg:w-1/3 space-y-6">
            
            {/* Items Summary list */}
            <div className="p-6 bg-white dark:bg-[#121214] border border-gray-100 dark:border-white/5 rounded-3xl space-y-4">
              <h3 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider flex items-center">
                <FiShoppingBag className="mr-1.5 text-pink-600" /> Order Summary
              </h3>
              
              {cart?.items?.map((item) => {
                const price = item.product.discountPrice > 0 ? item.product.discountPrice : item.product.price;
                return (
                  <div key={item._id} className="flex justify-between items-center py-2 text-xs">
                    <div className="flex items-center space-x-2.5 max-w-[70%]">
                      <div className="relative w-10 aspect-[3/4] rounded-lg overflow-hidden bg-gray-50 shrink-0">
                        <Image src={item.product.images[0]} alt={item.product.name} fill className="object-cover" />
                      </div>
                      <div className="truncate">
                        <h4 className="font-semibold truncate">{item.product.name}</h4>
                        <span className="text-[10px] text-gray-400 uppercase">Size: {item.size} | Qty: {item.quantity}</span>
                      </div>
                    </div>
                    <span className="font-bold">₹{price * item.quantity}</span>
                  </div>
                );
              })}
            </div>

            {/* Bill summary */}
            <div className="p-6 bg-white dark:bg-[#121214] border border-gray-100 dark:border-white/5 rounded-3xl space-y-4 animate-pulse-slow">
              <h3 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">
                Order Totals
              </h3>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>Bag Subtotal</span>
                  <span className="font-semibold text-gray-950 dark:text-white">₹{totals.subtotal}</span>
                </div>
                {totals.discount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Coupon Discount</span>
                    <span className="font-semibold">-₹{totals.discount}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>Shipping Charges</span>
                  <span className="font-semibold text-gray-950 dark:text-white">
                    {totals.shipping === 0 ? 'FREE' : `₹${totals.shipping}`}
                  </span>
                </div>
                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>Tax GST (18%)</span>
                  <span className="font-semibold text-gray-950 dark:text-white">₹{totals.gst}</span>
                </div>
                <hr className="border-gray-100 dark:border-white/5" />
                <div className="flex justify-between text-sm font-extrabold text-gray-950 dark:text-white">
                  <span>Grand Total</span>
                  <span>₹{totals.grandTotal}</span>
                </div>
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-pink-600 hover:bg-pink-700 text-white font-bold uppercase text-xs md:text-sm tracking-wider py-4 rounded-xl transition-colors shadow-lg shadow-pink-500/20 text-center"
              >
                {submitting ? 'Placing Order...' : 'PLACE ORDER NOW'}
              </button>
            </div>

          </div>

        </form>
      </main>

      <Footer />
    </>
  );
};

export default CheckoutPage;
