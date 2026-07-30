'use client';

import { useEffect, useState } from 'react';
import adminAxios from '@/lib/adminAxios';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import {
  ShoppingCart, Package, Users, DollarSign, Clock,
  CheckCircle2, XCircle, CalendarDays, TrendingUp, AlertTriangle, RefreshCw
} from 'lucide-react';
import type { DashboardStats } from '@/types';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

const fmt = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

const STATUS_BADGE: Record<string, string> = {
  Placed:   'bg-blue-500/20 text-blue-400',
  Confirmed:'bg-indigo-500/20 text-indigo-400',
  Processing:'bg-yellow-500/20 text-yellow-400',
  Shipped:  'bg-orange-500/20 text-orange-400',
  Delivered:'bg-green-500/20 text-green-400',
  Cancelled:'bg-red-500/20 text-red-400',
  Refunded: 'bg-pink-500/20 text-pink-400'
};

function StatCard({ title, value, icon: Icon, from, to, sub }: any) {
  return (
    <div className={`relative overflow-hidden rounded-2xl p-5 bg-gradient-to-br ${from} ${to} border border-white/5 shadow-lg`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-white/60 text-xs font-semibold uppercase tracking-wider">{title}</p>
          <p className="text-white text-2xl font-bold mt-1 leading-tight">{value}</p>
          {sub && <p className="text-white/50 text-xs mt-1">{sub}</p>}
        </div>
        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center flex-shrink-0">
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
      <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-white/5 rounded-full pointer-events-none" />
    </div>
  );
}

const CHART_OPTS = {
  responsive: true,
  plugins: {
    legend: { labels: { color: '#94a3b8', font: { size: 11 } } },
    tooltip: { backgroundColor: '#1e293b', titleColor: '#f1f5f9', bodyColor: '#94a3b8' }
  },
  scales: {
    x: { ticks: { color: '#475569' }, grid: { color: '#1e293b' } },
    y: { ticks: { color: '#475569' }, grid: { color: '#1e293b' } }
  }
};

export default function DashboardPage() {
  const [stats,   setStats]   = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  const load = async () => {
    setLoading(true); setError('');
    try {
      const { data } = await adminAxios.get('/admin/dashboard');
      setStats(data.stats);
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (error) return (
    <div className="flex flex-col items-center gap-4 h-64 justify-center">
      <p className="text-red-400 text-sm">{error}</p>
      <button onClick={load} className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-sm transition">
        <RefreshCw className="w-4 h-4" /> Retry
      </button>
    </div>
  );

  if (!stats) return null;

  const labels = stats.monthlySales.map(m => {
    const [y, mo] = m._id.split('-');
    return new Date(+y, +mo - 1).toLocaleString('default', { month: 'short', year: '2-digit' });
  });

  const revenueChart = {
    labels,
    datasets: [{
      label: 'Revenue (₹)',
      data: stats.monthlySales.map(m => m.revenue),
      borderColor: 'rgb(168,85,247)',
      backgroundColor: 'rgba(168,85,247,0.1)',
      fill: true, tension: 0.4,
      pointBackgroundColor: 'rgb(168,85,247)', pointRadius: 4
    }]
  };

  const ordersChart = {
    labels,
    datasets: [{
      label: 'Orders',
      data: stats.monthlySales.map(m => m.orders),
      backgroundColor: 'rgba(236,72,153,0.7)',
      borderRadius: 8, borderSkipped: false as const
    }]
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Dashboard Overview</h2>
          <p className="text-slate-400 text-sm mt-0.5">Welcome back! Here's your store summary.</p>
        </div>
        <button onClick={load} className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-sm font-medium transition">
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>

      {/* Revenue + core stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Revenue" value={fmt(stats.totalRevenue)} icon={DollarSign} from="from-purple-600" to="to-purple-900" sub="All time" />
        <StatCard title="Total Orders"  value={stats.totalOrders}      icon={ShoppingCart} from="from-pink-600" to="to-pink-900" />
        <StatCard title="Products"      value={stats.totalProducts}    icon={Package}      from="from-blue-600" to="to-blue-900" />
        <StatCard title="Customers"     value={stats.totalUsers}       icon={Users}        from="from-emerald-600" to="to-emerald-900" />
      </div>

      {/* Order status row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard title="Today's Orders" value={stats.todayOrders}      icon={CalendarDays}  from="from-orange-600" to="to-orange-900" />
        <StatCard title="Pending"         value={stats.pendingOrders}    icon={Clock}          from="from-yellow-600" to="to-yellow-900" />
        <StatCard title="Delivered"       value={stats.deliveredOrders}  icon={CheckCircle2}   from="from-green-600"  to="to-green-900" />
        <StatCard title="Cancelled"       value={stats.cancelledOrders}  icon={XCircle}        from="from-red-600"    to="to-red-900" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900 rounded-2xl p-5 border border-slate-800 shadow">
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2 text-sm">
            <TrendingUp className="w-4 h-4 text-purple-400" /> Monthly Revenue
          </h3>
          {stats.monthlySales.length > 0
            ? <Line data={revenueChart} options={CHART_OPTS} />
            : <p className="text-slate-500 text-sm text-center py-10">No data yet</p>}
        </div>
        <div className="bg-slate-900 rounded-2xl p-5 border border-slate-800 shadow">
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2 text-sm">
            <ShoppingCart className="w-4 h-4 text-pink-400" /> Monthly Orders
          </h3>
          {stats.monthlySales.length > 0
            ? <Bar data={ordersChart} options={CHART_OPTS} />
            : <p className="text-slate-500 text-sm text-center py-10">No data yet</p>}
        </div>
      </div>

      {/* Recent Orders + Low Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders */}
        <div className="lg:col-span-2 bg-slate-900 rounded-2xl border border-slate-800 shadow overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
            <h3 className="font-semibold text-white text-sm">Recent Orders</h3>
            <a href="/orders" className="text-purple-400 hover:text-purple-300 text-xs font-medium">View all →</a>
          </div>
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  {['Customer', 'Amount', 'Status', 'Date'].map(h => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.length === 0 ? (
                  <tr><td colSpan={4} className="text-center py-10 text-slate-500">No orders yet</td></tr>
                ) : stats.recentOrders.map((o: any) => (
                  <tr key={o._id}>
                    <td>
                      <p className="font-medium text-slate-200 text-xs">{o.user?.name || 'Guest'}</p>
                      <p className="text-slate-500 text-xs">{o.user?.email}</p>
                    </td>
                    <td className="font-semibold text-slate-200">{fmt(o.grandTotal)}</td>
                    <td>
                      <span className={`badge ${STATUS_BADGE[o.orderStatus] || 'bg-slate-500/20 text-slate-400'}`}>
                        {o.orderStatus}
                      </span>
                    </td>
                    <td className="text-slate-400">
                      {new Date(o.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
            <h3 className="font-semibold text-white text-sm flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-orange-400" /> Low Stock
            </h3>
            <a href="/inventory" className="text-purple-400 hover:text-purple-300 text-xs font-medium">View →</a>
          </div>
          <div className="p-3 space-y-2 max-h-64 overflow-y-auto">
            {stats.lowStockProducts.length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-8">All products stocked! 🎉</p>
            ) : stats.lowStockProducts.map((p: any) => (
              <div key={p._id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-800/50 transition-colors">
                <div className="w-9 h-9 rounded-lg bg-slate-800 flex-shrink-0 overflow-hidden">
                  {p.images?.[0]
                    ? <img src={`http://localhost:5000${p.images[0]}`} alt={p.name} className="w-full h-full object-cover" />
                    : <Package className="w-4 h-4 text-slate-500 m-auto mt-2.5" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-slate-200 truncate">{p.name}</p>
                  <p className="text-xs text-slate-500">{p.brand}</p>
                </div>
                <span className={`text-xs font-bold px-2 py-1 rounded-lg flex-shrink-0 ${p.stock === 0 ? 'bg-red-500/20 text-red-400' : 'bg-orange-500/20 text-orange-400'}`}>
                  {p.stock === 0 ? 'Out' : `${p.stock}`}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
