'use client';
import { useEffect, useState } from 'react';
import adminAxios from '@/lib/adminAxios';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  PointElement, LineElement, ArcElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { TrendingUp, ShoppingCart, DollarSign, Package } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Title, Tooltip, Legend, Filler);

const fmt = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

const OPTS = {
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

export default function ReportsPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAxios.get('/admin/dashboard').then(({ data }) => setStats(data.stats)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" /></div>;
  if (!stats) return <p className="text-slate-400 text-center py-20">Failed to load reports</p>;

  const labels = stats.monthlySales.map((m: any) => {
    const [y, mo] = m._id.split('-');
    return new Date(+y, +mo - 1).toLocaleString('default', { month: 'short', year: '2-digit' });
  });

  const revenueData = {
    labels,
    datasets: [{
      label: 'Revenue (₹)', data: stats.monthlySales.map((m: any) => m.revenue),
      borderColor: 'rgb(168,85,247)', backgroundColor: 'rgba(168,85,247,0.12)', fill: true, tension: 0.4, pointRadius: 4, pointBackgroundColor: 'rgb(168,85,247)'
    }]
  };

  const ordersData = {
    labels,
    datasets: [{
      label: 'Orders', data: stats.monthlySales.map((m: any) => m.orders),
      backgroundColor: 'rgba(236,72,153,0.7)', borderRadius: 8, borderSkipped: false as const
    }]
  };

  const orderStatusData = {
    labels: ['Delivered', 'Cancelled', 'Pending', 'Processing', 'Shipped'],
    datasets: [{
      data: [stats.deliveredOrders, stats.cancelledOrders, stats.pendingOrders, stats.processingOrders, stats.shippedOrders],
      backgroundColor: ['#22c55e', '#ef4444', '#eab308', '#6366f1', '#f97316'],
      borderWidth: 0
    }]
  };

  const topProductsData = {
    labels: stats.topProducts.slice(0, 5).map((p: any) => p.name?.slice(0, 15) + (p.name?.length > 15 ? '…' : '')),
    datasets: [{
      label: 'Units Sold', data: stats.topProducts.slice(0, 5).map((p: any) => p.totalSold),
      backgroundColor: 'rgba(99,102,241,0.7)', borderRadius: 8, borderSkipped: false as const
    }]
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-white">Reports & Analytics</h2>

      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Revenue', value: fmt(stats.totalRevenue), icon: DollarSign, color: 'from-purple-600 to-purple-900' },
          { label: 'Total Orders',  value: stats.totalOrders,       icon: ShoppingCart, color: 'from-pink-600 to-pink-900' },
          { label: 'Products',      value: stats.totalProducts,     icon: Package,     color: 'from-blue-600 to-blue-900' },
          { label: 'Customers',     value: stats.totalUsers,        icon: TrendingUp,  color: 'from-emerald-600 to-emerald-900' }
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className={`relative overflow-hidden rounded-2xl p-5 bg-gradient-to-br ${color} border border-white/5 shadow-lg`}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-white/60 text-xs font-semibold uppercase tracking-wider">{label}</p>
                <p className="text-white text-2xl font-bold mt-1">{value}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                <Icon className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900 rounded-2xl p-5 border border-slate-800 shadow">
          <h3 className="font-semibold text-white mb-4 text-sm">Revenue Trend</h3>
          {stats.monthlySales.length > 0 ? <Line data={revenueData} options={OPTS} /> : <p className="text-slate-500 text-sm text-center py-10">No data</p>}
        </div>
        <div className="bg-slate-900 rounded-2xl p-5 border border-slate-800 shadow">
          <h3 className="font-semibold text-white mb-4 text-sm">Orders per Month</h3>
          {stats.monthlySales.length > 0 ? <Bar data={ordersData} options={OPTS} /> : <p className="text-slate-500 text-sm text-center py-10">No data</p>}
        </div>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900 rounded-2xl p-5 border border-slate-800 shadow">
          <h3 className="font-semibold text-white mb-4 text-sm">Order Status Breakdown</h3>
          <div className="flex items-center justify-center">
            <div className="w-56 h-56">
              <Doughnut data={orderStatusData} options={{ ...OPTS, cutout: '65%' }} />
            </div>
          </div>
        </div>
        <div className="bg-slate-900 rounded-2xl p-5 border border-slate-800 shadow">
          <h3 className="font-semibold text-white mb-4 text-sm">Top 5 Products by Sales</h3>
          {stats.topProducts.length > 0 ? <Bar data={topProductsData} options={{ ...OPTS, indexAxis: 'y' as const }} /> : <p className="text-slate-500 text-sm text-center py-10">No sales data yet</p>}
        </div>
      </div>
    </div>
  );
}
