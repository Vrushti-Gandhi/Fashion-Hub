'use client';

import { useEffect, useState } from 'react';
import adminAxios from '@/lib/adminAxios';
import { ShoppingCart, Eye, ChevronLeft, ChevronRight, Search, X, Loader2 } from 'lucide-react';
import type { Order, OrderStatus } from '@/types';

const STATUS_COLORS: Record<string, string> = {
  Placed: 'bg-blue-500/20 text-blue-400', Confirmed: 'bg-indigo-500/20 text-indigo-400',
  Processing: 'bg-yellow-500/20 text-yellow-400', Shipped: 'bg-orange-500/20 text-orange-400',
  'Out for Delivery': 'bg-cyan-500/20 text-cyan-400', Delivered: 'bg-green-500/20 text-green-400',
  Cancelled: 'bg-red-500/20 text-red-400', 'Return Requested': 'bg-amber-500/20 text-amber-400',
  Refunded: 'bg-pink-500/20 text-pink-400'
};

const ALL_STATUSES: OrderStatus[] = ['Placed','Confirmed','Processing','Shipped','Out for Delivery','Delivered','Cancelled','Return Requested','Refunded'];
const fmt = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

export default function OrdersPage() {
  const [orders,  setOrders]  = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [page,    setPage]    = useState(1);
  const [pages,   setPages]   = useState(1);
  const [total,   setTotal]   = useState(0);
  const [search,  setSearch]  = useState('');
  const [statusF, setStatusF] = useState('');
  const [selected, setSelected] = useState<Order | null>(null);
  const [updating, setUpdating] = useState(false);
  const [updateStatus, setUpdateStatus] = useState<OrderStatus>('Placed');
  const [trackingNo, setTrackingNo] = useState('');
  const [msg, setMsg] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await adminAxios.get('/admin/orders', { params: { page, search, status: statusF, limit: 15 } });
      setOrders(data.orders || []); setPages(data.pages || 1); setTotal(data.total || 0);
    } catch (e: any) { setMsg('❌ ' + (e?.response?.data?.message || 'Failed to load')); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [page, statusF]);

  const openDetail = (o: Order) => { setSelected(o); setUpdateStatus(o.orderStatus); setTrackingNo(o.trackingNumber || ''); };

  const handleUpdate = async () => {
    if (!selected) return;
    setUpdating(true);
    try {
      await adminAxios.put(`/admin/orders/${selected._id}`, { orderStatus: updateStatus, trackingNumber: trackingNo });
      setMsg('✅ Order status updated');
      setSelected(null);
      load();
    } catch (e: any) { setMsg('❌ ' + (e?.response?.data?.message || 'Update failed')); }
    finally { setUpdating(false); }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-white">Orders <span className="text-slate-400 font-normal text-sm ml-2">({total})</span></h2>
      </div>

      {msg && (
        <div className={`px-4 py-3 rounded-xl text-sm font-medium flex items-center justify-between ${msg.startsWith('✅') ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
          <span>{msg}</span><button onClick={() => setMsg('')}><X className="w-4 h-4" /></button>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <form onSubmit={e => { e.preventDefault(); setPage(1); load(); }} className="flex gap-2 flex-1 min-w-48">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by customer name..." className="w-full pl-9 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500" />
          </div>
          <button type="submit" className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-sm transition">Search</button>
        </form>
        <select value={statusF} onChange={e => { setStatusF(e.target.value); setPage(1); }} className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500">
          <option value="">All Statuses</option>
          {ALL_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow">
        {loading ? <div className="flex items-center justify-center h-48"><div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" /></div> : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead><tr>{['Order ID','Customer','Total','Status','Payment','Date','Actions'].map(h => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {orders.length === 0 ? <tr><td colSpan={7} className="text-center py-12 text-slate-500">No orders found</td></tr>
                : orders.map(o => (
                  <tr key={o._id}>
                    <td className="text-xs font-mono font-bold text-pink-400">#{o.orderId || o._id.slice(-8).toUpperCase()}</td>
                    <td>
                      <p className="text-sm font-medium text-slate-200">{(o.user as any)?.name || 'Guest'}</p>
                      <p className="text-xs text-slate-500">{(o.user as any)?.email}</p>
                    </td>
                    <td className="font-semibold text-slate-200">{fmt(o.grandTotal)}</td>
                    <td><span className={`badge ${STATUS_COLORS[o.orderStatus] || 'bg-slate-500/20 text-slate-400'}`}>{o.orderStatus}</span></td>
                    <td><span className={`badge ${o.paymentStatus === 'Completed' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>{o.paymentStatus}</span></td>
                    <td className="text-slate-400 text-xs">{new Date(o.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                    <td><button onClick={() => openDetail(o)} className="p-1.5 rounded-lg text-slate-400 hover:text-purple-400 hover:bg-purple-500/10 transition-all"><Eye className="w-4 h-4" /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {pages > 1 && (
          <div className="px-5 py-4 border-t border-slate-800 flex items-center justify-between">
            <p className="text-xs text-slate-500">Page {page} of {pages}</p>
            <div className="flex gap-2">
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 disabled:opacity-30 transition-all"><ChevronLeft className="w-4 h-4" /></button>
              <button disabled={page >= pages} onClick={() => setPage(p => p + 1)} className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 disabled:opacity-30 transition-all"><ChevronRight className="w-4 h-4" /></button>
            </div>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {selected && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setSelected(null)}>
          <div className="modal-content max-w-xl">
            <div className="flex items-center justify-between mb-5 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-lg font-bold text-white font-mono">#{selected.orderId || selected._id}</h3>
                <p className="text-xs text-slate-400">Placed on {new Date(selected.createdAt).toLocaleString('en-IN')}</p>
              </div>
              <button onClick={() => setSelected(null)}><X className="w-5 h-5 text-slate-400 hover:text-white" /></button>
            </div>
            <div className="space-y-4 max-h-[80vh] overflow-y-auto pr-1">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-slate-800 rounded-xl p-3">
                  <p className="text-slate-400 text-xs mb-1">Customer</p>
                  <p className="text-white font-medium">{(selected.user as any)?.name || 'Guest'}</p>
                  <p className="text-slate-400 text-xs font-mono">{(selected.user as any)?.email}</p>
                  {selected.customerPhone && <p className="text-slate-400 text-xs">Phone: {selected.customerPhone}</p>}
                </div>
                <div className="bg-slate-800 rounded-xl p-3">
                  <p className="text-slate-400 text-xs mb-1">Amount & Method</p>
                  <p className="text-pink-400 font-bold text-lg">{fmt(selected.grandTotal)}</p>
                  <p className="text-slate-400 text-xs">{selected.paymentMethod} ({selected.paymentStatus})</p>
                </div>
                <div className="col-span-2 bg-slate-800 rounded-xl p-3">
                  <p className="text-slate-400 text-xs mb-1">Shipping Destination</p>
                  <p className="text-slate-200 text-sm">{selected.shippingAddress.street}, {selected.shippingAddress.city}, {selected.shippingAddress.state} - {selected.shippingAddress.postalCode}</p>
                </div>
              </div>

              {/* Items */}
              <div className="bg-slate-800 rounded-xl p-3">
                <p className="text-slate-400 text-xs mb-2 font-bold uppercase tracking-wider">Ordered Products ({selected.items.length})</p>
                <div className="space-y-2">
                  {selected.items.map((item, i) => (
                    <div key={i} className="flex items-center justify-between text-sm py-1 border-b border-slate-700/50 last:border-0">
                      <div>
                        <p className="text-slate-200 font-medium">{item.name}</p>
                        <p className="text-xs text-slate-400">Size: {item.size} · Color: {item.color} · Qty: {item.quantity}</p>
                      </div>
                      <p className="text-slate-200 font-bold">{fmt(item.price * item.quantity)}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Live Tracking Timeline Preview */}
              {selected.trackingTimeline && selected.trackingTimeline.length > 0 && (
                <div className="bg-slate-800 rounded-xl p-3 space-y-2">
                  <p className="text-xs font-bold text-purple-400 uppercase tracking-wider">Customer Tracking Timeline</p>
                  <div className="space-y-2 pl-2">
                    {selected.trackingTimeline.map((step: any, idx: number) => (
                      <div key={idx} className="flex items-start gap-2 text-xs">
                        <span className={`w-2 h-2 rounded-full mt-1 shrink-0 ${step.completed ? 'bg-green-400' : 'bg-slate-600'}`} />
                        <div>
                          <p className={`font-semibold ${step.completed ? 'text-slate-200' : 'text-slate-500'}`}>{step.title}</p>
                          {step.location && <p className="text-[10px] text-slate-400">📍 {step.location}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase">Update Status</label>
                  <select value={updateStatus} onChange={e => setUpdateStatus(e.target.value as OrderStatus)} className="mt-1 w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500">
                    {ALL_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase">Tracking Number</label>
                  <input value={trackingNo} onChange={e => setTrackingNo(e.target.value)} placeholder="e.g. IND123456" className="mt-1 w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500" />
                </div>
              </div>

              <button onClick={handleUpdate} disabled={updating} className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-xl text-sm font-semibold transition flex items-center justify-center gap-2 disabled:opacity-50">
                {updating ? <><Loader2 className="w-4 h-4 animate-spin" /> Updating...</> : 'Update Status & Sync Customer Tracking'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
