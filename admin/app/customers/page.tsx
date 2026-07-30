'use client';
import { useEffect, useState } from 'react';
import adminAxios from '@/lib/adminAxios';
import { Users, Eye, Ban, CheckCircle, Trash2, Search, X, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import type { AdminUser, Order } from '@/types';

const fmt = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

export default function CustomersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState<{ user: AdminUser; orders: Order[]; totalSpent: number } | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [blocking, setBlocking] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [msg, setMsg] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await adminAxios.get('/admin/users', { params: { page, search, limit: 15 } });
      setUsers(data.users || []); setPages(data.pages || 1); setTotal(data.total || 0);
    } catch (e: any) { setMsg('❌ ' + (e?.response?.data?.message || 'Failed to load')); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [page]);

  const openDetail = async (u: AdminUser) => {
    setLoadingDetail(true);
    try {
      const { data } = await adminAxios.get(`/admin/users/${u._id}`);
      setSelected({ user: data.user, orders: data.orders, totalSpent: data.totalSpent });
    } catch { setMsg('❌ Failed to load user details'); }
    finally { setLoadingDetail(false); }
  };

  const toggleBlock = async (u: AdminUser) => {
    setBlocking(u._id);
    try {
      await adminAxios.put(`/admin/users/${u._id}/block`);
      setMsg(`✅ User ${u.isBlocked ? 'unblocked' : 'blocked'} successfully`);
      load();
    } catch (e: any) { setMsg('❌ ' + (e?.response?.data?.message || 'Action failed')); }
    finally { setBlocking(null); }
  };

  const deleteUser = async (id: string) => {
    if (!confirm('Permanently delete this user?')) return;
    setDeleting(id);
    try {
      await adminAxios.delete(`/admin/users/${id}`);
      setMsg('✅ User deleted'); load();
    } catch (e: any) { setMsg('❌ ' + (e?.response?.data?.message || 'Delete failed')); }
    finally { setDeleting(null); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Customers <span className="text-slate-400 font-normal text-sm ml-2">({total})</span></h2>
      </div>
      {msg && (<div className={`px-4 py-3 rounded-xl text-sm font-medium flex items-center justify-between ${msg.startsWith('✅') ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}><span>{msg}</span><button onClick={() => setMsg('')}><X className="w-4 h-4" /></button></div>)}
      <form onSubmit={e => { e.preventDefault(); setPage(1); load(); }} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search customers by name or email..." className="w-full pl-9 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500" />
        </div>
        <button type="submit" className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-sm transition">Search</button>
      </form>
      <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow">
        {loading ? <div className="flex items-center justify-center h-48"><div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" /></div> : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead><tr>{['Customer', 'Role', 'Status', 'Joined', 'Actions'].map(h => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {users.length === 0 ? <tr><td colSpan={5} className="text-center py-12 text-slate-500">No customers found</td></tr>
                : users.map(u => (
                  <tr key={u._id}>
                    <td><p className="text-sm font-medium text-slate-200">{u.name}</p><p className="text-xs text-slate-500">{u.email}</p></td>
                    <td><span className={`badge ${u.role === 'admin' ? 'bg-purple-500/20 text-purple-400' : 'bg-slate-500/20 text-slate-400'}`}>{u.role}</span></td>
                    <td><span className={`badge ${u.isBlocked ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}`}>{u.isBlocked ? 'Blocked' : 'Active'}</span></td>
                    <td className="text-slate-400 text-xs">{new Date(u.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button onClick={() => openDetail(u)} className="p-1.5 rounded-lg text-slate-400 hover:text-purple-400 hover:bg-purple-500/10 transition-all"><Eye className="w-4 h-4" /></button>
                        <button onClick={() => toggleBlock(u)} disabled={blocking === u._id} className={`p-1.5 rounded-lg transition-all disabled:opacity-40 ${u.isBlocked ? 'text-slate-400 hover:text-green-400 hover:bg-green-500/10' : 'text-slate-400 hover:text-orange-400 hover:bg-orange-500/10'}`}>
                          {blocking === u._id ? <Loader2 className="w-4 h-4 animate-spin" /> : u.isBlocked ? <CheckCircle className="w-4 h-4" /> : <Ban className="w-4 h-4" />}
                        </button>
                        <button onClick={() => deleteUser(u._id)} disabled={deleting === u._id} className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all disabled:opacity-40">
                          {deleting === u._id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                        </button>
                      </div>
                    </td>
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
      {selected && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setSelected(null)}>
          <div className="modal-content max-w-lg">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-white">Customer Details</h3>
              <button onClick={() => setSelected(null)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-800 rounded-xl p-3 col-span-2">
                  <p className="text-xs text-slate-400 mb-1">Name & Email</p>
                  <p className="text-white font-medium">{selected.user.name}</p>
                  <p className="text-slate-400 text-sm">{selected.user.email}</p>
                </div>
                <div className="bg-slate-800 rounded-xl p-3">
                  <p className="text-xs text-slate-400 mb-1">Total Orders</p>
                  <p className="text-white font-bold text-xl">{selected.orders.length}</p>
                </div>
                <div className="bg-slate-800 rounded-xl p-3">
                  <p className="text-xs text-slate-400 mb-1">Total Spent</p>
                  <p className="text-white font-bold text-xl">{fmt(selected.totalSpent)}</p>
                </div>
              </div>
              {selected.orders.length > 0 && (
                <div className="bg-slate-800 rounded-xl p-3">
                  <p className="text-xs text-slate-400 mb-3">Recent Orders</p>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {selected.orders.slice(0, 5).map(o => (
                      <div key={o._id} className="flex items-center justify-between text-sm">
                        <span className="text-slate-400 font-mono text-xs">#{o._id.slice(-6).toUpperCase()}</span>
                        <span className="text-slate-200">{fmt(o.grandTotal)}</span>
                        <span className={`badge text-xs ${o.orderStatus === 'Delivered' ? 'bg-green-500/20 text-green-400' : 'bg-slate-500/20 text-slate-400'}`}>{o.orderStatus}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
