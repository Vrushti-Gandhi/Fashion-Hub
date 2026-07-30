'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Package, ShoppingCart, Users, Tag,
  Image as ImageIcon, Star, Ticket, Boxes, BarChart2,
  Mail, Settings, ChevronLeft, ChevronRight, Store, MessageSquare
} from 'lucide-react';

const navItems = [
  { href: '/dashboard',   label: 'Dashboard',  icon: LayoutDashboard, exact: true },
  { href: '/products',    label: 'Products',   icon: Package },
  { href: '/orders',      label: 'Orders',     icon: ShoppingCart },
  { href: '/customers',   label: 'Customers',  icon: Users },
  { href: '/categories',  label: 'Categories', icon: Tag },
  { href: '/banners',     label: 'Banners',    icon: ImageIcon },
  { href: '/reviews',     label: 'Reviews',    icon: Star },
  { href: '/coupons',     label: 'Coupons',    icon: Ticket },
  { href: '/inventory',   label: 'Inventory',  icon: Boxes },
  { href: '/reports',     label: 'Reports',    icon: BarChart2 },
  { href: '/newsletter',  label: 'Newsletter', icon: Mail },
  { href: '/contacts',    label: 'Messages',   icon: MessageSquare },
  { href: '/settings',    label: 'Settings',   icon: Settings },
];

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
}

export default function Sidebar({ collapsed, setCollapsed }: SidebarProps) {
  const pathname = usePathname();

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  return (
    <aside
      className={`fixed top-0 left-0 h-full z-40 flex flex-col transition-all duration-300
        ${collapsed ? 'w-16' : 'w-64'}
        bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900
        shadow-2xl border-r border-slate-700/50`}
    >
      {/* Logo */}
      <div className={`flex items-center gap-3 px-4 py-5 border-b border-slate-700/50 ${collapsed ? 'justify-center' : ''}`}>
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0 shadow-lg">
          <Store className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <div>
            <p className="text-white font-bold text-sm leading-tight">Fashion Hub</p>
            <p className="text-purple-400 text-xs font-medium">Admin Panel</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4">
        <ul className="space-y-0.5 px-2">
          {navItems.map(({ href, label, icon: Icon, exact }) => {
            const active = isActive(href, exact);
            return (
              <li key={href}>
                <Link
                  href={href}
                  title={collapsed ? label : undefined}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
                    transition-all duration-150 group
                    ${active
                      ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/20'
                      : 'text-slate-400 hover:text-white hover:bg-slate-700/50'}
                    ${collapsed ? 'justify-center' : ''}`}
                >
                  <Icon className={`w-5 h-5 flex-shrink-0 transition-colors
                    ${active ? 'text-white' : 'text-slate-500 group-hover:text-purple-400'}`} />
                  {!collapsed && <span>{label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Collapse button */}
      <div className="p-3 border-t border-slate-700/50">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full flex items-center justify-center gap-2 p-2 rounded-xl
            text-slate-400 hover:text-white hover:bg-slate-700/50 transition-all text-xs"
        >
          {collapsed
            ? <ChevronRight className="w-4 h-4" />
            : <><ChevronLeft className="w-4 h-4" /><span>Collapse</span></>
          }
        </button>
      </div>
    </aside>
  );
}
