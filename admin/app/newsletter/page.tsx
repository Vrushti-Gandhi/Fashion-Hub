'use client';
import { useEffect, useState } from 'react';
import adminAxios from '@/lib/adminAxios';
import { Mail, Trash2, X, Loader2, ChevronLeft, ChevronRight, Download } from 'lucide-react';

export default function NewsletterPage() {
  const [subscribers, setSubscribers] = useState<any[]>([]);
  const [loading,     setLoading]     = useState(true);
  const [page,        setPage]        = useState(1);
  const [pages,       setPages]       = useState(1);
  const [total,       setTotal]       = useState(0);
  const [deleting,    setDeleting]    = useState<string | null>(null);
  const [msg,         setMsg]         = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await adminAxios.get('/admin/newsletter', { params: { page, limit: 20 } });
      setSubscribers(data.subscribers || []); setPages(data.pages || 1); setTotal(data.total || 0);
    } catch { } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [page]);

  const handleDelete = async (id: string) => {
    if (!confirm('Remove this subscriber?')) return;
    setDeleting(id);
    try { await adminAxios.delete(`/admin/newsletter/${id}`); setMsg('✅ Subscriber removed'); load(); }
    catch (e: any) { setMsg('❌ ' + (e?.response?.data?.message || 'Delete failed')); }
    finally { setDeleting(null); }
  };

  const exportCSV = () => {
    const rows = [['Email', 'Subscribed On'], ...subscribers.map(s => [s.email, new Date(s.createdAt).toLocaleDateString('en-IN')])];
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'newsletter-subscribers.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Newsletter <span className="text-slate-400 font-normal text-sm ml-2">({total} subscribers)</span></h2>
        <button onClick={exportCSV} className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded-xl text-sm transition">
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>
      {msg && (<div className={`px-4 py-3 rounded-xl text-sm font-medium flex items-center justify-between ${msg.startsWith('✅') ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}><span>{msg}</span><button onClick={() => setMsg('')}><X className="w-4 h-4" /></button></div>)}

      {/* Stat card */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-purple-600 to-purple-900 rounded-2xl p-5 border border-white/5">
          <p className="text-white/60 text-xs font-semibold uppercase tracking-wider">Total Subscribers</p>
          <p className="text-white text-3xl font-bold mt-1">{total}</p>
        </div>
        <div className="bg-slate-900 rounded-2xl p-5 border border-slate-800">
          <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">This Month</p>
          <p className="text-white text-3xl font-bold mt-1">
            {subscribers.filter(s => {
              const d = new Date(s.createdAt); const n = new Date();
              return d.getMonth() === n.getMonth() && d.getFullYear() === n.getFullYear();
            }).length}
          </p>
        </div>
        <div className="bg-slate-900 rounded-2xl p-5 border border-slate-800">
          <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Latest</p>
          <p className="text-white text-sm font-medium mt-1 truncate">{subscribers[0]?.email || '—'}</p>
        </div>
      </div>

      <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow">
        {loading ? <div className="flex items-center justify-center h-48"><div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" /></div> : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead><tr><th>Email</th><th>Subscribed On</th><th>Actions</th></tr></thead>
              <tbody>
                {subscribers.length === 0 ? <tr><td colSpan={3} className="text-center py-12 text-slate-500">No subscribers yet</td></tr>
                : subscribers.map(s => (
                  <tr key={s._id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-purple-500/20 flex items-center justify-center flex-shrink-0"><Mail className="w-3.5 h-3.5 text-purple-400" /></div>
                        <span className="text-slate-200">{s.email}</span>
                      </div>
                    </td>
                    <td className="text-slate-400">{new Date(s.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                    <td>
                      <button onClick={() => handleDelete(s._id)} disabled={deleting === s._id} className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all disabled:opacity-40">
                        {deleting === s._id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                      </button>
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
