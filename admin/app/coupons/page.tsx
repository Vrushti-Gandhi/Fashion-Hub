'use client';
import { useEffect, useState } from 'react';
import adminAxios from '@/lib/adminAxios';
import { Plus, Pencil, Trash2, X, Loader2, ToggleLeft, ToggleRight } from 'lucide-react';
import type { Coupon } from '@/types';

export default function CouponsPage() {
  const [coupons,  setCoupons]  = useState<Coupon[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editCoupon, setEditCoupon] = useState<Coupon | null>(null);
  const [form, setForm] = useState({ code: '', discountType: 'percentage', discountValue: '', minOrderAmount: '0', maxUses: '100', expiryDate: '', isActive: 'true' });
  const [saving,  setSaving]   = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [msg,      setMsg]      = useState('');

  const load = async () => { setLoading(true); try { const { data } = await adminAxios.get('/admin/coupons'); setCoupons(data.coupons || []); } catch { } finally { setLoading(false); } };
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditCoupon(null); setForm({ code: '', discountType: 'percentage', discountValue: '', minOrderAmount: '0', maxUses: '100', expiryDate: '', isActive: 'true' }); setShowModal(true); };
  const openEdit = (c: Coupon) => { setEditCoupon(c); setForm({ code: c.code, discountType: c.discountType, discountValue: c.discountValue.toString(), minOrderAmount: c.minOrderAmount.toString(), maxUses: c.maxUses.toString(), expiryDate: c.expiryDate?.split('T')[0] || '', isActive: c.isActive.toString() }); setShowModal(true); };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true);
    try {
      const payload = { ...form, discountValue: parseFloat(form.discountValue), minOrderAmount: parseFloat(form.minOrderAmount), maxUses: parseInt(form.maxUses), isActive: form.isActive === 'true' };
      if (editCoupon) { await adminAxios.put(`/admin/coupons/${editCoupon._id}`, payload); setMsg('✅ Coupon updated'); }
      else { await adminAxios.post('/admin/coupons', payload); setMsg('✅ Coupon created'); }
      setShowModal(false); load();
    } catch (e: any) { setMsg('❌ ' + (e?.response?.data?.message || 'Save failed')); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this coupon?')) return;
    setDeleting(id);
    try { await adminAxios.delete(`/admin/coupons/${id}`); setMsg('✅ Deleted'); load(); }
    catch (e: any) { setMsg('❌ ' + (e?.response?.data?.message || 'Delete failed')); }
    finally { setDeleting(null); }
  };

  const toggleActive = async (c: Coupon) => {
    try { await adminAxios.put(`/admin/coupons/${c._id}`, { isActive: !c.isActive }); load(); }
    catch { }
  };

  const isExpired = (date: string) => new Date(date) < new Date();

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Coupons <span className="text-slate-400 font-normal text-sm ml-2">({coupons.length})</span></h2>
        <button onClick={openCreate} className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-xl text-sm font-semibold shadow transition"><Plus className="w-4 h-4" /> Add Coupon</button>
      </div>
      {msg && (<div className={`px-4 py-3 rounded-xl text-sm font-medium flex items-center justify-between ${msg.startsWith('✅') ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}><span>{msg}</span><button onClick={() => setMsg('')}><X className="w-4 h-4" /></button></div>)}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow">
        {loading ? <div className="flex items-center justify-center h-48"><div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" /></div> : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead><tr>{['Code', 'Discount', 'Min Order', 'Usage', 'Expiry', 'Status', 'Actions'].map(h => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {coupons.length === 0 ? <tr><td colSpan={7} className="text-center py-12 text-slate-500">No coupons yet</td></tr>
                : coupons.map(c => (
                  <tr key={c._id}>
                    <td><span className="font-mono font-bold text-purple-400 bg-purple-500/10 px-2 py-1 rounded-lg text-xs">{c.code}</span></td>
                    <td className="text-slate-200">{c.discountType === 'percentage' ? `${c.discountValue}%` : `₹${c.discountValue}`} off</td>
                    <td className="text-slate-400">₹{c.minOrderAmount}</td>
                    <td className="text-slate-400 text-xs">{c.usedCount}/{c.maxUses}</td>
                    <td className={`text-xs ${isExpired(c.expiryDate) ? 'text-red-400' : 'text-slate-400'}`}>{new Date(c.expiryDate).toLocaleDateString('en-IN')}{isExpired(c.expiryDate) && ' (expired)'}</td>
                    <td>
                      <button onClick={() => toggleActive(c)} className={`${c.isActive ? 'text-green-400' : 'text-slate-500'} hover:opacity-80 transition-all`}>
                        {c.isActive ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                      </button>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button onClick={() => openEdit(c)} className="p-1.5 rounded-lg text-slate-400 hover:text-purple-400 hover:bg-purple-500/10 transition-all"><Pencil className="w-4 h-4" /></button>
                        <button onClick={() => handleDelete(c._id)} disabled={deleting === c._id} className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all disabled:opacity-40">{deleting === c._id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal-content">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-white">{editCoupon ? 'Edit Coupon' : 'Create Coupon'}</h3>
              <button onClick={() => setShowModal(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2"><label className="text-xs font-semibold text-slate-400 uppercase">Coupon Code *</label><input required value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} placeholder="e.g. SAVE20" className="mt-1 w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white font-mono focus:outline-none focus:ring-2 focus:ring-purple-500" /></div>
                <div><label className="text-xs font-semibold text-slate-400 uppercase">Discount Type</label><select value={form.discountType} onChange={e => setForm(f => ({ ...f, discountType: e.target.value }))} className="mt-1 w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500"><option value="percentage">Percentage (%)</option><option value="fixed">Fixed (₹)</option></select></div>
                <div><label className="text-xs font-semibold text-slate-400 uppercase">Discount Value *</label><input required type="number" min="0" value={form.discountValue} onChange={e => setForm(f => ({ ...f, discountValue: e.target.value }))} className="mt-1 w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500" /></div>
                <div><label className="text-xs font-semibold text-slate-400 uppercase">Min Order (₹)</label><input type="number" min="0" value={form.minOrderAmount} onChange={e => setForm(f => ({ ...f, minOrderAmount: e.target.value }))} className="mt-1 w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500" /></div>
                <div><label className="text-xs font-semibold text-slate-400 uppercase">Max Uses</label><input type="number" min="1" value={form.maxUses} onChange={e => setForm(f => ({ ...f, maxUses: e.target.value }))} className="mt-1 w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500" /></div>
                <div><label className="text-xs font-semibold text-slate-400 uppercase">Expiry Date *</label><input required type="date" value={form.expiryDate} onChange={e => setForm(f => ({ ...f, expiryDate: e.target.value }))} className="mt-1 w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500" /></div>
                <div><label className="text-xs font-semibold text-slate-400 uppercase">Status</label><select value={form.isActive} onChange={e => setForm(f => ({ ...f, isActive: e.target.value }))} className="mt-1 w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500"><option value="true">Active</option><option value="false">Inactive</option></select></div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl border border-slate-700 text-slate-300 text-sm transition">Cancel</button>
                <button type="submit" disabled={saving} className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white text-sm font-semibold transition flex items-center justify-center gap-2 disabled:opacity-50">{saving ? <><Loader2 className="w-4 h-4 animate-spin" />Saving...</> : (editCoupon ? 'Update' : 'Create')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
