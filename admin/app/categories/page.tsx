'use client';
import { useEffect, useState, useRef } from 'react';
import adminAxios from '@/lib/adminAxios';
import { Plus, Pencil, Trash2, X, Loader2, Image as ImageIcon } from 'lucide-react';
import type { Category } from '@/types';
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function CategoriesPage() {
  const [cats, setCats] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editCat, setEditCat] = useState<Category | null>(null);
  const [form, setForm] = useState({ name: '', description: '', status: 'Active' });
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const load = async () => { setLoading(true); try { const { data } = await adminAxios.get('/admin/categories'); setCats(data.categories || []); } catch { } finally { setLoading(false); } };
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditCat(null); setForm({ name: '', description: '', status: 'Active' }); setFile(null); setShowModal(true); };
  const openEdit = (c: Category) => { setEditCat(c); setForm({ name: c.name, description: c.description || '', status: c.status }); setFile(null); setShowModal(true); };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (file) fd.append('image', file);
      if (editCat) { await adminAxios.put(`/admin/categories/${editCat._id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }); setMsg('✅ Category updated'); }
      else { await adminAxios.post('/admin/categories', fd, { headers: { 'Content-Type': 'multipart/form-data' } }); setMsg('✅ Category created'); }
      setShowModal(false); load();
    } catch (e: any) { setMsg('❌ ' + (e?.response?.data?.message || 'Save failed')); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this category?')) return;
    setDeleting(id);
    try { await adminAxios.delete(`/admin/categories/${id}`); setMsg('✅ Deleted'); load(); }
    catch (e: any) { setMsg('❌ ' + (e?.response?.data?.message || 'Delete failed')); }
    finally { setDeleting(null); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Categories <span className="text-slate-400 font-normal text-sm ml-2">({cats.length})</span></h2>
        <button onClick={openCreate} className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-xl text-sm font-semibold shadow transition">
          <Plus className="w-4 h-4" /> Add Category
        </button>
      </div>
      {msg && (<div className={`px-4 py-3 rounded-xl text-sm font-medium flex items-center justify-between ${msg.startsWith('✅') ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}><span>{msg}</span><button onClick={() => setMsg('')}><X className="w-4 h-4" /></button></div>)}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {loading ? <div className="col-span-full flex items-center justify-center h-32"><div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" /></div>
        : cats.length === 0 ? <p className="col-span-full text-center text-slate-500 py-10">No categories yet</p>
        : cats.map(c => (
          <div key={c._id} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow hover:border-slate-700 transition-all">
            <div className="h-32 bg-slate-800 relative overflow-hidden">
              {c.image ? <img src={`${API_URL}${c.image}`} alt={c.name} className="w-full h-full object-cover" /> : <div className="flex items-center justify-center h-full text-slate-600"><ImageIcon className="w-10 h-10" /></div>}
              <span className={`absolute top-2 right-2 badge ${c.status === 'Active' ? 'bg-green-500/80 text-white' : 'bg-red-500/80 text-white'}`}>{c.status}</span>
            </div>
            <div className="p-4">
              <h3 className="font-semibold text-white">{c.name}</h3>
              {c.description && <p className="text-xs text-slate-400 mt-1 line-clamp-2">{c.description}</p>}
              <div className="flex gap-2 mt-3">
                <button onClick={() => openEdit(c)} className="flex-1 py-1.5 rounded-xl border border-slate-700 text-slate-300 hover:border-purple-500 hover:text-purple-400 text-xs transition flex items-center justify-center gap-1"><Pencil className="w-3 h-3" /> Edit</button>
                <button onClick={() => handleDelete(c._id)} disabled={deleting === c._id} className="flex-1 py-1.5 rounded-xl border border-slate-700 text-slate-300 hover:border-red-500 hover:text-red-400 text-xs transition flex items-center justify-center gap-1 disabled:opacity-40">
                  {deleting === c._id ? <Loader2 className="w-3 h-3 animate-spin" /> : <><Trash2 className="w-3 h-3" /> Delete</>}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal-content">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-white">{editCat ? 'Edit Category' : 'Add Category'}</h3>
              <button onClick={() => setShowModal(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div><label className="text-xs font-semibold text-slate-400 uppercase">Name *</label><input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="mt-1 w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500" /></div>
              <div><label className="text-xs font-semibold text-slate-400 uppercase">Description</label><textarea rows={2} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="mt-1 w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none" /></div>
              <div><label className="text-xs font-semibold text-slate-400 uppercase">Status</label><select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} className="mt-1 w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500"><option value="Active">Active</option><option value="Inactive">Inactive</option></select></div>
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase">Image</label>
                <input ref={fileRef} type="file" accept="image/*" onChange={e => setFile(e.target.files?.[0] || null)} className="hidden" />
                <button type="button" onClick={() => fileRef.current?.click()} className="mt-1 flex items-center gap-2 px-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-slate-300 hover:border-purple-500 transition-all"><ImageIcon className="w-4 h-4" /> {file ? file.name : 'Choose Image'}</button>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl border border-slate-700 text-slate-300 text-sm transition">Cancel</button>
                <button type="submit" disabled={saving} className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white text-sm font-semibold transition flex items-center justify-center gap-2 disabled:opacity-50">
                  {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : (editCat ? 'Update' : 'Create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
