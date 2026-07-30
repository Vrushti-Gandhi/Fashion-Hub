'use client';
import { useEffect, useState } from 'react';
import adminAxios from '@/lib/adminAxios';
import { Star, Trash2, CheckCircle, XCircle, X, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import type { Review } from '@/types';

export default function ReviewsPage() {
  const [reviews,  setReviews]  = useState<Review[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [page,     setPage]     = useState(1);
  const [pages,    setPages]    = useState(1);
  const [total,    setTotal]    = useState(0);
  const [statusF,  setStatusF]  = useState('');
  const [updating, setUpdating] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [msg,      setMsg]      = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await adminAxios.get('/admin/reviews', { params: { page, status: statusF, limit: 15 } });
      setReviews(data.reviews || []); setPages(data.pages || 1); setTotal(data.total || 0);
    } catch (e: any) { setMsg('❌ Failed to load'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [page, statusF]);

  const updateStatus = async (id: string, status: string) => {
    setUpdating(id);
    try { await adminAxios.put(`/admin/reviews/${id}`, { status }); setMsg(`✅ Review ${status}`); load(); }
    catch (e: any) { setMsg('❌ ' + (e?.response?.data?.message || 'Action failed')); }
    finally { setUpdating(null); }
  };

  const deleteReview = async (id: string) => {
    if (!confirm('Delete this review?')) return;
    setDeleting(id);
    try { await adminAxios.delete(`/admin/reviews/${id}`); setMsg('✅ Deleted'); load(); }
    catch (e: any) { setMsg('❌ ' + (e?.response?.data?.message || 'Delete failed')); }
    finally { setDeleting(null); }
  };

  const stars = (n: number) => Array.from({ length: 5 }, (_, i) => (
    <Star key={i} className={`w-3.5 h-3.5 ${i < n ? 'text-yellow-400 fill-yellow-400' : 'text-slate-600'}`} />
  ));

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Reviews <span className="text-slate-400 font-normal text-sm ml-2">({total})</span></h2>
        <select value={statusF} onChange={e => { setStatusF(e.target.value); setPage(1); }}
          className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500">
          <option value="">All Reviews</option>
          <option value="approved">Approved</option>
          <option value="pending">Pending</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {msg && (
        <div className={`px-4 py-3 rounded-xl text-sm font-medium flex items-center justify-between ${msg.startsWith('✅') ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
          <span>{msg}</span><button onClick={() => setMsg('')}><X className="w-4 h-4" /></button>
        </div>
      )}

      <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow">
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="divide-y divide-slate-800">
            {reviews.length === 0 ? (
              <p className="text-center py-12 text-slate-500">No reviews found</p>
            ) : reviews.map(r => (
              <div key={r._id} className="p-5 hover:bg-slate-800/30 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="flex">{stars(r.rating)}</div>
                      <span className={`badge text-xs ${(r as any).status === 'approved' ? 'bg-green-500/20 text-green-400' : (r as any).status === 'rejected' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                        {(r as any).status || 'pending'}
                      </span>
                    </div>
                    <p className="text-slate-200 text-sm">{r.comment}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                      <span>By: <span className="text-slate-400">{r.user?.name}</span></span>
                      <span>Product: <span className="text-slate-400">{(r.product as any)?.name}</span></span>
                      <span>{new Date(r.createdAt).toLocaleDateString('en-IN')}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => updateStatus(r._id, 'approved')}
                      disabled={updating === r._id}
                      title="Approve"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-green-400 hover:bg-green-500/10 transition-all disabled:opacity-40"
                    >
                      {updating === r._id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => updateStatus(r._id, 'rejected')}
                      disabled={updating === r._id}
                      title="Reject"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-orange-400 hover:bg-orange-500/10 transition-all disabled:opacity-40"
                    >
                      <XCircle className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteReview(r._id)}
                      disabled={deleting === r._id}
                      title="Delete"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all disabled:opacity-40"
                    >
                      {deleting === r._id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>
            ))}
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
