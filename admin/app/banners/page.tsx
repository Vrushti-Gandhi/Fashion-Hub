'use client';
import { useEffect, useState, useRef } from 'react';
import adminAxios from '@/lib/adminAxios';
import { Plus, Pencil, Trash2, X, Loader2, Image as ImageIcon, ToggleLeft, ToggleRight } from 'lucide-react';
import type { Banner } from '@/types';
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function BannersPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editBanner, setEditBanner] = useState<Banner | null>(null);
  const [form, setForm] = useState({ title: '', subtitle: '', link: '/', isActive: 'true', displayOrder: '0', startDate: '', endDate: '' });
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const load = async () => { setLoading(true); try { const { data } = await adminAxios.get('/admin/banners'); setBanners(data.banners || []); } catch { } finally { setLoading(false); } };
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditBanner(null); setForm({ title: '', subtitle: '', link: '/', isActive: 'true', displayOrder: '0', startDate: '', endDate: '' }); setFile(null); setShowModal(true); };
  const openEdit = (b: Banner) => { setEditBanner(b); setForm({ title: b.title, subtitle: b.subtitle || '', link: b.link, isActive: b.isActive.toString(), displayOrder: b.displayOrder.toString(), startDate: b.startDate?.split('T')[0] || '', endDate: b.endDate?.split('T')[0] || '' }); setFile(null); setShowModal(true); };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (file) fd.append('image', file);
      if (editBanner) { await adminAxios.put(`/admin/banners/${editBanner._id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }); setMsg('✅ Banner updated'); }
      else { await adminAxios.post('/admin/banners', fd, { headers: { 'Content-Type': 'multipart/form-data' } }); setMsg('✅ Banner created'); }
      setShowModal(false); load();
    } catch (e: any) { setMsg('❌ ' + (e?.response?.data?.message || 'Save failed')); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this banner?')) return;
    setDeleting(id);
    try { await adminAxios.delete(`/admin/banners/${id}`); setMsg('✅ Deleted'); load(); }
    catch (e: any) { setMsg('❌ ' + (e?.response?.data?.message || 'Delete failed')); }
    finally { setDeleting(null); }
  };

  const toggleActive = async (b: Banner) => {
    try { await adminAxios.put(`/admin/banners/${b._id}`, { isActive: (!b.isActive).toString() }); load(); }
    catch { }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Banners <span className="text-slate-400 font-normal text-sm ml-2">({banners.length})</span></h2>
        <button onClick={openCreate} className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-xl text-sm font-semibold shadow transition"><Plus className="w-4 h-4" /> Add Banner</button>
      </div>
      {msg && (<div className={`px-4 py-3 rounded-xl text-sm font-medium flex items-center justify-between ${msg.startsWith('✅') ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}><span>{msg}</span><button onClick={() => setMsg('')}><X className="w-4 h-4" /></button></div>)}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? <div className="col-span-full flex items-center justify-center h-32"><div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" /></div>
        : banners.length === 0 ? <p className="col-span-full text-center text-slate-500 py-10">No banners yet</p>
        : banners.map(b => (
          <div key={b._id} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow">
            <div className="h-40 bg-slate-800 relative">
              {b.image ? <img src={`${API_URL}${b.image}`} alt={b.title} className="w-full h-full object-cover" /> : <div className="flex items-center justify-center h-full text-slate-600"><ImageIcon className="w-12 h-12" /></div>}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-3 left-3">
                <p className="text-white font-semibold">{b.title}</p>
                {b.subtitle && <p className="text-white/70 text-xs">{b.subtitle}</p>}
              </div>
            </div>
            <div className="p-4 flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs text-slate-400">Order: {b.displayOrder} · Link: {b.link}</p>
                {b.startDate && <p className="text-xs text-slate-500">{new Date(b.startDate).toLocaleDateString()} → {b.endDate ? new Date(b.endDate).toLocaleDateString() : '∞'}</p>}
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => toggleActive(b)} className={`${b.isActive ? 'text-green-400' : 'text-slate-500'} hover:opacity-80 transition-all`}>{b.isActive ? <ToggleRight className="w-6 h-6" /> : <ToggleLeft className="w-6 h-6" />}</button>
                <button onClick={() => openEdit(b)} className="p-1.5 rounded-lg text-slate-400 hover:text-purple-400 hover:bg-purple-500/10 transition-all"><Pencil className="w-4 h-4" /></button>
                <button onClick={() => handleDelete(b._id)} disabled={deleting === b._id} className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all disabled:opacity-40">{deleting === b._id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}</button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal-content">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-white">{editBanner ? 'Edit Banner' : 'Add Banner'}</h3>
              <button onClick={() => setShowModal(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div><label className="text-xs font-semibold text-slate-400 uppercase">Title *</label><input required value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="mt-1 w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500" /></div>
              <div><label className="text-xs font-semibold text-slate-400 uppercase">Subtitle</label><input value={form.subtitle} onChange={e => setForm(f => ({ ...f, subtitle: e.target.value }))} className="mt-1 w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-semibold text-slate-400 uppercase">Link</label><input value={form.link} onChange={e => setForm(f => ({ ...f, link: e.target.value }))} className="mt-1 w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500" /></div>
                <div><label className="text-xs font-semibold text-slate-400 uppercase">Display Order</label><input type="number" value={form.displayOrder} onChange={e => setForm(f => ({ ...f, displayOrder: e.target.value }))} className="mt-1 w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500" /></div>
                <div><label className="text-xs font-semibold text-slate-400 uppercase">Start Date</label><input type="date" value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} className="mt-1 w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500" /></div>
                <div><label className="text-xs font-semibold text-slate-400 uppercase">End Date</label><input type="date" value={form.endDate} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} className="mt-1 w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500" /></div>
              </div>
              <div><label className="text-xs font-semibold text-slate-400 uppercase">Status</label><select value={form.isActive} onChange={e => setForm(f => ({ ...f, isActive: e.target.value }))} className="mt-1 w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500"><option value="true">Active</option><option value="false">Inactive</option></select></div>
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase">Banner Image</label>
                <input ref={fileRef} type="file" accept="image/*" onChange={e => setFile(e.target.files?.[0] || null)} className="hidden" />
                <button type="button" onClick={() => fileRef.current?.click()} className="mt-1 flex items-center gap-2 px-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-slate-300 hover:border-purple-500 transition-all"><ImageIcon className="w-4 h-4" />{file ? file.name : 'Choose Image'}</button>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl border border-slate-700 text-slate-300 text-sm transition">Cancel</button>
                <button type="submit" disabled={saving} className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white text-sm font-semibold transition flex items-center justify-center gap-2 disabled:opacity-50">{saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : (editBanner ? 'Update' : 'Create')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
