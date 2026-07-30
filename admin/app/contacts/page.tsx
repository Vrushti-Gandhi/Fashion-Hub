'use client';
import { useEffect, useState } from 'react';
import adminAxios from '@/lib/adminAxios';
import { MessageSquare, Eye, Trash2, X, Loader2, ChevronLeft, ChevronRight, CheckCircle } from 'lucide-react';

export default function ContactsPage() {
  const [contacts,  setContacts]  = useState<any[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [page,      setPage]      = useState(1);
  const [pages,     setPages]     = useState(1);
  const [total,     setTotal]     = useState(0);
  const [selected,  setSelected]  = useState<any | null>(null);
  const [deleting,  setDeleting]  = useState<string | null>(null);
  const [resolving, setResolving] = useState<string | null>(null);
  const [msg,       setMsg]       = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await adminAxios.get('/admin/contacts', { params: { page, limit: 20 } });
      setContacts(data.contacts || []); setPages(data.pages || 1); setTotal(data.total || 0);
    } catch { } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [page]);

  const resolve = async (id: string) => {
    setResolving(id);
    try { await adminAxios.put(`/admin/contacts/${id}`, { status: 'resolved' }); setMsg('✅ Marked as resolved'); load(); }
    catch (e: any) { setMsg('❌ ' + (e?.response?.data?.message || 'Action failed')); }
    finally { setResolving(null); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this message?')) return;
    setDeleting(id);
    try { await adminAxios.delete(`/admin/contacts/${id}`); setMsg('✅ Deleted'); if (selected?._id === id) setSelected(null); load(); }
    catch (e: any) { setMsg('❌ ' + (e?.response?.data?.message || 'Delete failed')); }
    finally { setDeleting(null); }
  };

  const unread = contacts.filter(c => c.status === 'new' || c.status === 'pending').length;

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <h2 className="text-xl font-bold text-white">Messages <span className="text-slate-400 font-normal text-sm ml-1">({total})</span></h2>
        {unread > 0 && <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">{unread} unread</span>}
      </div>
      {msg && (<div className={`px-4 py-3 rounded-xl text-sm font-medium flex items-center justify-between ${msg.startsWith('✅') ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}><span>{msg}</span><button onClick={() => setMsg('')}><X className="w-4 h-4" /></button></div>)}

      <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow">
        {loading ? <div className="flex items-center justify-center h-48"><div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" /></div> : (
          <div className="divide-y divide-slate-800">
            {contacts.length === 0 ? <p className="text-center py-12 text-slate-500">No messages yet</p>
            : contacts.map(c => (
              <div key={c._id} className={`p-4 flex items-start gap-4 hover:bg-slate-800/30 transition-colors ${c.status === 'new' ? 'border-l-2 border-purple-500' : ''}`}>
                <div className="w-9 h-9 rounded-xl bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                  <MessageSquare className="w-4 h-4 text-purple-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-medium text-slate-200 text-sm">{c.name}</p>
                    <span className={`badge text-xs ${c.status === 'resolved' ? 'bg-green-500/20 text-green-400' : c.status === 'new' ? 'bg-purple-500/20 text-purple-400' : 'bg-yellow-500/20 text-yellow-400'}`}>{c.status}</span>
                  </div>
                  <p className="text-xs text-slate-400 mb-1">{c.email} · {c.subject}</p>
                  <p className="text-xs text-slate-500 truncate">{c.message}</p>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <span className="text-xs text-slate-600">{new Date(c.createdAt).toLocaleDateString('en-IN')}</span>
                  <button onClick={() => setSelected(c)} className="p-1.5 rounded-lg text-slate-400 hover:text-purple-400 hover:bg-purple-500/10 transition-all"><Eye className="w-4 h-4" /></button>
                  {c.status !== 'resolved' && (
                    <button onClick={() => resolve(c._id)} disabled={resolving === c._id} className="p-1.5 rounded-lg text-slate-400 hover:text-green-400 hover:bg-green-500/10 transition-all disabled:opacity-40">
                      {resolving === c._id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                    </button>
                  )}
                  <button onClick={() => handleDelete(c._id)} disabled={deleting === c._id} className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all disabled:opacity-40">
                    {deleting === c._id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                  </button>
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

      {/* Detail modal */}
      {selected && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setSelected(null)}>
          <div className="modal-content">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-white">Message Details</h3>
              <button onClick={() => setSelected(null)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-800 rounded-xl p-3"><p className="text-xs text-slate-400 mb-1">Name</p><p className="text-white font-medium">{selected.name}</p></div>
                <div className="bg-slate-800 rounded-xl p-3"><p className="text-xs text-slate-400 mb-1">Email</p><p className="text-white font-medium">{selected.email}</p></div>
                <div className="bg-slate-800 rounded-xl p-3 col-span-2"><p className="text-xs text-slate-400 mb-1">Subject</p><p className="text-white font-medium">{selected.subject}</p></div>
                <div className="bg-slate-800 rounded-xl p-3 col-span-2"><p className="text-xs text-slate-400 mb-2">Message</p><p className="text-slate-200 text-sm leading-relaxed">{selected.message}</p></div>
              </div>
              <p className="text-xs text-slate-500">Received: {new Date(selected.createdAt).toLocaleString('en-IN')}</p>
              {selected.status !== 'resolved' && (
                <button onClick={() => { resolve(selected._id); setSelected(null); }} className="w-full py-2.5 rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white text-sm font-semibold transition flex items-center justify-center gap-2">
                  <CheckCircle className="w-4 h-4" /> Mark as Resolved
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
