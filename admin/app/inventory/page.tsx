'use client';
import { useEffect, useState } from 'react';
import adminAxios from '@/lib/adminAxios';
import { Package, AlertTriangle, Search, Pencil, X, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Product } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState('');
  const [page,     setPage]     = useState(1);
  const [pages,    setPages]    = useState(1);
  const [total,    setTotal]    = useState(0);
  const [editing,  setEditing]  = useState<{ id: string; stock: string } | null>(null);
  const [saving,   setSaving]   = useState(false);
  const [msg,      setMsg]      = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await adminAxios.get('/admin/products', { params: { page, search, limit: 20, sort: 'stock-asc' } });
      setProducts(data.products || []); setPages(data.pages || 1); setTotal(data.total || 0);
    } catch { } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [page]);

  const updateStock = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      await adminAxios.put(`/admin/products/${editing.id}/stock`, { stock: parseInt(editing.stock) });
      setMsg('✅ Stock updated'); setEditing(null); load();
    } catch (e: any) { setMsg('❌ ' + (e?.response?.data?.message || 'Update failed')); }
    finally { setSaving(false); }
  };

  const stockColor = (s: number) => s === 0 ? 'text-red-400' : s <= 5 ? 'text-orange-400' : s <= 20 ? 'text-yellow-400' : 'text-green-400';
  const stockBg    = (s: number) => s === 0 ? 'bg-red-500/20'  : s <= 5 ? 'bg-orange-500/20' : s <= 20 ? 'bg-yellow-500/20' : 'bg-green-500/20';

  const outOfStock   = products.filter(p => p.stock === 0).length;
  const lowStock     = products.filter(p => p.stock > 0 && p.stock <= 10).length;
  const healthyStock = products.filter(p => p.stock > 10).length;

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold text-white">Inventory <span className="text-slate-400 font-normal text-sm ml-2">({total} products)</span></h2>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 text-center">
          <p className="text-red-400 text-2xl font-bold">{outOfStock}</p>
          <p className="text-red-400/70 text-xs mt-1">Out of Stock</p>
        </div>
        <div className="bg-orange-500/10 border border-orange-500/20 rounded-2xl p-4 text-center">
          <p className="text-orange-400 text-2xl font-bold">{lowStock}</p>
          <p className="text-orange-400/70 text-xs mt-1">Low Stock (≤10)</p>
        </div>
        <div className="bg-green-500/10 border border-green-500/20 rounded-2xl p-4 text-center">
          <p className="text-green-400 text-2xl font-bold">{healthyStock}</p>
          <p className="text-green-400/70 text-xs mt-1">Healthy Stock</p>
        </div>
      </div>

      {msg && (<div className={`px-4 py-3 rounded-xl text-sm font-medium flex items-center justify-between ${msg.startsWith('✅') ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}><span>{msg}</span><button onClick={() => setMsg('')}><X className="w-4 h-4" /></button></div>)}

      <form onSubmit={e => { e.preventDefault(); setPage(1); load(); }} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..." className="w-full pl-9 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500" />
        </div>
        <button type="submit" className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-sm transition">Search</button>
      </form>

      <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow">
        {loading ? <div className="flex items-center justify-center h-48"><div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" /></div> : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead><tr>{['Product', 'SKU', 'Stock Level', 'Status', 'Update Stock'].map(h => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {products.length === 0 ? <tr><td colSpan={5} className="text-center py-12 text-slate-500">No products found</td></tr>
                : products.map(p => (
                  <tr key={p._id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-slate-800 flex-shrink-0 overflow-hidden">
                          {p.images?.[0] ? <img src={`${API_URL}${p.images[0]}`} alt={p.name} className="w-full h-full object-cover" /> : <Package className="w-4 h-4 text-slate-500 m-auto mt-2.5" />}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-200 truncate max-w-[180px]">{p.name}</p>
                          <p className="text-xs text-slate-500">{p.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td className="text-slate-400 font-mono text-xs">{p.sku || '—'}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        {p.stock <= 5 && <AlertTriangle className={`w-3.5 h-3.5 ${p.stock === 0 ? 'text-red-400' : 'text-orange-400'}`} />}
                        <span className={`text-sm font-bold ${stockColor(p.stock)}`}>{p.stock}</span>
                        <div className="w-20 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${stockBg(p.stock)}`} style={{ width: `${Math.min(100, (p.stock / 100) * 100)}%` }} />
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${p.stock === 0 ? 'bg-red-500/20 text-red-400' : p.stock <= 10 ? 'bg-orange-500/20 text-orange-400' : 'bg-green-500/20 text-green-400'}`}>
                        {p.stock === 0 ? 'Out of Stock' : p.stock <= 10 ? 'Low Stock' : 'In Stock'}
                      </span>
                    </td>
                    <td>
                      {editing?.id === p._id ? (
                        <div className="flex items-center gap-2">
                          <input type="number" min="0" value={editing.stock} onChange={e => setEditing({ id: p._id, stock: e.target.value })} className="w-20 px-2 py-1 bg-slate-800 border border-purple-500 rounded-lg text-sm text-white focus:outline-none" />
                          <button onClick={updateStock} disabled={saving} className="px-2 py-1 bg-green-600 hover:bg-green-700 text-white rounded-lg text-xs font-semibold transition disabled:opacity-50">
                            {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Save'}
                          </button>
                          <button onClick={() => setEditing(null)} className="px-2 py-1 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-xs transition">✕</button>
                        </div>
                      ) : (
                        <button onClick={() => setEditing({ id: p._id, stock: p.stock.toString() })} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 text-slate-300 hover:border-purple-500 hover:text-purple-400 text-xs transition-all">
                          <Pencil className="w-3 h-3" /> Edit
                        </button>
                      )}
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
    </div>
  );
}
