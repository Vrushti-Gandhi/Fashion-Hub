'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '../../components/Navbar';
import TopBanner from '../../components/layout/TopBanner';
import Footer from '../../components/Footer';
import { useAuth } from '../../context/AuthContext';
import Loader from '../../components/common/Loader';
import Button from '../../components/common/Button';
import api from '../../services/api';

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading]);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!user) return;
      try {
        const res = await api.get('/orders/my-orders');
        if (res.data?.success) {
          setOrders(res.data.orders);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingOrders(false);
      }
    };
    fetchOrders();
  }, [user]);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader variant="text" count={3} />
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <TopBanner />

      <main className="max-w-7xl mx-auto px-4 md:px-8 py-12 flex-grow select-none">
        <div className="mb-10 space-y-2">
          <span className="text-xs font-bold text-pink-650 uppercase tracking-widest block">Account Settings</span>
          <h1 className="text-3xl font-serif font-extrabold text-gray-900 dark:text-white uppercase tracking-tight">
            My Profile
          </h1>
        </div>

        <div className="flex flex-col lg:flex-row gap-10 items-start">
          
          {/* User Details Sidebar */}
          <div className="w-full lg:w-1/3 bg-white dark:bg-[#121214] border border-gray-100 dark:border-white/5 rounded-3xl p-6 space-y-6 shadow-sm">
            <div className="text-center pb-6 border-b border-gray-100 dark:border-white/5">
              <div className="w-20 h-20 bg-pink-100 dark:bg-pink-950/20 text-pink-600 rounded-full flex items-center justify-center font-serif text-3xl font-bold mx-auto mb-4">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <h2 className="font-bold text-lg text-gray-900 dark:text-white">{user.name}</h2>
              <p className="text-xs text-gray-400 font-light">{user.email}</p>
              <span className="inline-block mt-3 text-[10px] font-bold uppercase tracking-wider bg-pink-55/40 text-pink-700 px-3 py-1 rounded-full">
                {user.role} Account
              </span>
            </div>

            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase text-gray-900 dark:text-white tracking-wide">
                Shipping Addresses
              </h3>
              {user.addresses?.length === 0 ? (
                <p className="text-xs text-gray-400 font-light">No shipping addresses saved yet.</p>
              ) : (
                <div className="space-y-3">
                  {user.addresses?.map((addr: any, index: number) => (
                    <div key={index} className="p-3 border border-gray-100 dark:border-white/5 rounded-2xl text-xs space-y-1 bg-gray-50/50">
                      <div className="font-bold text-gray-805">Address #{index + 1}</div>
                      <p>{addr.street}, {addr.city}</p>
                      <p>{addr.state} - {addr.postalCode}</p>
                      <p>{addr.country}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* User Orders History */}
          <div className="w-full lg:w-2/3 bg-white dark:bg-[#121214] border border-gray-100 dark:border-white/5 rounded-3xl p-6 space-y-6 shadow-sm">
            <h3 className="text-sm font-bold uppercase text-gray-900 dark:text-white tracking-wide border-b border-gray-100 pb-4">
              Order History & Tracking
            </h3>

            {loadingOrders ? (
              <Loader variant="text" count={3} />
            ) : orders.length === 0 ? (
              <div className="text-center py-16 space-y-4">
                <p className="text-xs text-gray-400 font-light">You have not placed any orders yet.</p>
                <Button onClick={() => router.push('/')} variant="outline" size="sm">
                  Go Shop Now
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order: any) => (
                  <div key={order._id} className="p-5 border border-gray-100 dark:border-white/5 rounded-2xl text-xs flex flex-wrap justify-between items-center bg-gray-50/40 gap-3">
                    <div className="space-y-1">
                      <div className="font-bold text-pink-600 font-mono text-sm">
                        #{order.orderId || order._id}
                      </div>
                      <p className="text-gray-400 font-light">Placed on: {new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                      <p className="font-extrabold text-gray-900 dark:text-white">Total: ₹{order.grandTotal} · <span className="text-gray-400 font-normal">{order.items?.length || 1} items</span></p>
                    </div>
                    <div className="text-right space-y-2">
                      <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                        order.orderStatus === 'Delivered'
                          ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                          : order.orderStatus === 'Cancelled'
                          ? 'bg-red-50 text-red-600 border border-red-200'
                          : 'bg-pink-50 text-pink-600 border border-pink-200'
                      }`}>
                        {order.orderStatus || order.status}
                      </span>
                      <div>
                        <Link
                          href={`/orders/${order._id}`}
                          className="inline-block text-xs font-bold text-pink-600 hover:text-pink-700 underline"
                        >
                          Track Live Order →
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </main>

      <Footer />
    </>
  );
}
