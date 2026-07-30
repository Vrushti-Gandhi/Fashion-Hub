'use client';

import { Bell, Sun, Moon, LogOut, User } from 'lucide-react';
import { useAdminAuth } from '@/context/AdminAuthContext';

interface TopNavbarProps {
  collapsed: boolean;
  darkMode: boolean;
  toggleDarkMode: () => void;
  pageTitle: string;
}

export default function TopNavbar({ collapsed, darkMode, toggleDarkMode, pageTitle }: TopNavbarProps) {
  const { adminUser, logout } = useAdminAuth();

  return (
    <header
      className={`fixed top-0 right-0 z-30 h-16 flex items-center justify-between px-6
        transition-all duration-300
        ${collapsed ? 'left-16' : 'left-64'}
        bg-slate-900/80 backdrop-blur-md border-b border-slate-700/50 shadow-sm`}
    >
      {/* Page title */}
      <div>
        <h1 className="text-base font-semibold text-white">{pageTitle}</h1>
        <p className="text-xs text-slate-500">Fashion Hub Admin</p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        {/* Dark mode toggle */}
        <button
          onClick={toggleDarkMode}
          title={darkMode ? 'Light Mode' : 'Dark Mode'}
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-700/50 transition-all"
        >
          {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* Notifications */}
        <button className="relative p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-700/50 transition-all">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-slate-900" />
        </button>

        {/* User */}
        <div className="flex items-center gap-2.5 pl-3 border-l border-slate-700">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
            <User className="w-4 h-4 text-white" />
          </div>
          <div className="hidden md:block">
            <p className="text-xs font-semibold text-white leading-tight">{adminUser?.name || 'Admin'}</p>
            <p className="text-xs text-slate-500 truncate max-w-[140px]">{adminUser?.email}</p>
          </div>
          <button
            onClick={logout}
            title="Logout"
            className="p-1.5 rounded-xl text-red-400 hover:bg-red-500/10 transition-all"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
