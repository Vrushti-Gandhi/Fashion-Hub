'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { AdminAuthProvider, useAdminAuth } from '@/context/AdminAuthContext';
import Sidebar from '@/components/layout/Sidebar';
import TopNavbar from '@/components/layout/TopNavbar';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard':  'Dashboard',
  '/products':   'Products',
  '/orders':     'Orders',
  '/customers':  'Customers',
  '/categories': 'Categories',
  '/banners':    'Banners',
  '/reviews':    'Reviews',
  '/coupons':    'Coupons',
  '/inventory':  'Inventory',
  '/reports':    'Reports',
  '/newsletter': 'Newsletter',
  '/contacts':   'Messages',
  '/settings':   'Settings'
};

const PUBLIC_ROUTES = ['/login', '/'];

function AdminShell({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAdminAuth();
  const router   = useRouter();
  const pathname = usePathname();

  const [collapsed, setCollapsed] = useState(false);
  const [darkMode,  setDarkMode]  = useState(true);

  const isPublic = PUBLIC_ROUTES.includes(pathname);

  useEffect(() => {
    if (!isLoading && !isAuthenticated && !isPublic) {
      router.replace('/login');
    }
    if (!isLoading && isAuthenticated && pathname === '/login') {
      router.replace('/dashboard');
    }
  }, [isLoading, isAuthenticated, pathname, router, isPublic]);

  // Public pages (login) — render without shell
  if (isPublic) return <>{children}</>;

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 text-sm animate-pulse">Loading admin panel...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  const pageTitle = Object.entries(PAGE_TITLES).find(([k]) => pathname.startsWith(k))?.[1] || 'Admin Panel';

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <TopNavbar
        collapsed={collapsed}
        darkMode={darkMode}
        toggleDarkMode={() => setDarkMode(d => !d)}
        pageTitle={pageTitle}
      />
      <main className={`pt-16 min-h-screen transition-all duration-300 bg-slate-950 ${collapsed ? 'ml-16' : 'ml-64'}`}>
        <div className="p-6 animate-fadeIn">{children}</div>
      </main>
    </div>
  );
}

export default function RootAdminShell({ children }: { children: React.ReactNode }) {
  return (
    <AdminAuthProvider>
      <AdminShell>{children}</AdminShell>
    </AdminAuthProvider>
  );
}
