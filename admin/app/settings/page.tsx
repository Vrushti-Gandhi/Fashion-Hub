'use client';
import { useState } from 'react';
import { useAdminAuth } from '@/context/AdminAuthContext';
import adminAxios from '@/lib/adminAxios';
import { User, Lock, Save, Eye, EyeOff, Loader2, X } from 'lucide-react';

export default function SettingsPage() {
  const { adminUser } = useAdminAuth();

  // Change password state
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [pwMsg, setPwMsg] = useState('');

  // Profile state
  const [name, setName] = useState(adminUser?.name || '');
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) { setPwMsg('❌ New passwords do not match'); return; }
    if (pwForm.newPassword.length < 6) { setPwMsg('❌ Password must be at least 6 characters'); return; }
    setPwLoading(true); setPwMsg('');
    try {
      await adminAxios.put('/auth/change-password', { currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      setPwMsg('✅ Password changed successfully'); setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (e: any) { setPwMsg('❌ ' + (e?.response?.data?.message || 'Failed to change password')); }
    finally { setPwLoading(false); }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setProfileMsg('❌ Name cannot be empty'); return; }
    setProfileLoading(true); setProfileMsg('');
    try {
      await adminAxios.put('/auth/profile', { name });
      setProfileMsg('✅ Profile updated successfully');
    } catch (e: any) { setProfileMsg('❌ ' + (e?.response?.data?.message || 'Update failed')); }
    finally { setProfileLoading(false); }
  };

  const Field = ({ label, type, value, onChange, show, toggleShow }: any) => (
    <div>
      <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{label}</label>
      <div className="relative mt-1">
        <input
          required type={show !== undefined ? (show ? 'text' : 'password') : type}
          value={value} onChange={e => onChange(e.target.value)}
          className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500 pr-10"
        />
        {toggleShow && (
          <button type="button" onClick={toggleShow} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
            {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-6 max-w-2xl">
      <h2 className="text-xl font-bold text-white">Settings</h2>

      {/* Profile Section */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-xl bg-purple-500/20 flex items-center justify-center">
            <User className="w-5 h-5 text-purple-400" />
          </div>
          <h3 className="font-semibold text-white">Admin Profile</h3>
        </div>

        {/* Profile info */}
        <div className="bg-slate-800 rounded-xl p-4 mb-5 grid grid-cols-2 gap-3">
          <div><p className="text-xs text-slate-500 mb-1">Admin Name</p><p className="text-slate-200 font-medium">{adminUser?.name}</p></div>
          <div><p className="text-xs text-slate-500 mb-1">Email</p><p className="text-slate-200 font-medium">{adminUser?.email}</p></div>
          <div><p className="text-xs text-slate-500 mb-1">Role</p><span className="badge bg-purple-500/20 text-purple-400">{adminUser?.role}</span></div>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <Field label="Display Name" type="text" value={name} onChange={setName} show={undefined} toggleShow={undefined} />
          {profileMsg && (
            <div className={`px-4 py-2.5 rounded-xl text-sm font-medium flex items-center justify-between ${profileMsg.startsWith('✅') ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
              <span>{profileMsg}</span><button type="button" onClick={() => setProfileMsg('')}><X className="w-4 h-4" /></button>
            </div>
          )}
          <button type="submit" disabled={profileLoading} className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-xl text-sm font-semibold transition disabled:opacity-50">
            {profileLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : <><Save className="w-4 h-4" /> Save Profile</>}
          </button>
        </form>
      </div>

      {/* Change Password Section */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-xl bg-pink-500/20 flex items-center justify-center">
            <Lock className="w-5 h-5 text-pink-400" />
          </div>
          <h3 className="font-semibold text-white">Change Password</h3>
        </div>
        <form onSubmit={handleChangePassword} className="space-y-4">
          <Field label="Current Password" value={pwForm.currentPassword} onChange={(v: string) => setPwForm(f => ({ ...f, currentPassword: v }))} show={showCurrent} toggleShow={() => setShowCurrent(s => !s)} />
          <Field label="New Password" value={pwForm.newPassword} onChange={(v: string) => setPwForm(f => ({ ...f, newPassword: v }))} show={showNew} toggleShow={() => setShowNew(s => !s)} />
          <div>
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Confirm New Password</label>
            <input required type="password" value={pwForm.confirmPassword} onChange={e => setPwForm(f => ({ ...f, confirmPassword: e.target.value }))} className="mt-1 w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500" />
          </div>
          {pwMsg && (
            <div className={`px-4 py-2.5 rounded-xl text-sm font-medium flex items-center justify-between ${pwMsg.startsWith('✅') ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
              <span>{pwMsg}</span><button type="button" onClick={() => setPwMsg('')}><X className="w-4 h-4" /></button>
            </div>
          )}
          <button type="submit" disabled={pwLoading} className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white rounded-xl text-sm font-semibold transition disabled:opacity-50">
            {pwLoading ? <><Loader2 className="w-4 h-4 animate-spin" />Changing...</> : <><Lock className="w-4 h-4" />Change Password</>}
          </button>
        </form>
      </div>

      {/* API Info */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow">
        <h3 className="font-semibold text-white mb-4">System Info</h3>
        <div className="space-y-2 text-sm">
          {[
            ['Backend URL', process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'],
            ['Frontend URL', 'http://localhost:3000'],
            ['Admin Panel URL', 'http://localhost:3001'],
            ['Environment', process.env.NODE_ENV || 'development']
          ].map(([k, v]) => (
            <div key={k} className="flex items-center justify-between py-2 border-b border-slate-800">
              <span className="text-slate-400">{k}</span>
              <code className="text-slate-200 font-mono text-xs bg-slate-800 px-2 py-1 rounded-lg">{v}</code>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
