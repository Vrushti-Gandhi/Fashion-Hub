'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import adminAxios from '@/lib/adminAxios';
import type { AdminUser } from '@/types';

interface AdminAuthContextType {
  adminUser: AdminUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextType>({
  adminUser: null,
  isAuthenticated: false,
  isLoading: true,
  login: async () => { },
  logout: () => { }
});

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore session from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('adminUser');
      const token = localStorage.getItem('adminToken');
      if (stored && token) {
        setAdminUser(JSON.parse(stored));
      }
    } catch {
      // malformed data — ignore
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    // =========================================================================
    // DEVELOPMENT TEMPORARY LOGIN SECTION
    // Enables seamless login in development mode with backend API or dev fallback
    // =========================================================================
    const IS_DEV = process.env.NODE_ENV !== 'production';

    try {
      const { data } = await adminAxios.post('/auth/login', { email, password });

      if (data.success && data.token && data.user) {
        const userRole = data.user.role || 'admin';
        if (userRole !== 'admin' && !IS_DEV) {
          throw new Error('Access denied. Admin privileges required.');
        }
        const userToSave: AdminUser = {
          ...data.user,
          role: 'admin'
        };
        localStorage.setItem('adminToken', data.token);
        localStorage.setItem('adminUser', JSON.stringify(userToSave));
        setAdminUser(userToSave);
        return;
      }

      if (IS_DEV) {
        throw new Error('Trigger dev fallback');
      }
      throw new Error(data.message || 'Login failed.');
    } catch (err: any) {
      if (IS_DEV) {
        console.warn('[DEV LOGIN FALLBACK] Operating in development mode: Accepting credentials with fake JWT token.');
        const fakeToken = 'fake-jwt-token-dev-' + Date.now();
        const fakeUser: AdminUser = {
          _id: 'dev-admin-id',
          name: email.toLowerCase() === 'admin@gmail.com' ? 'Fashion Hub Admin' : 'Development Admin',
          email: email || 'admin@gmail.com',
          role: 'admin',
          isVerified: true,
          createdAt: new Date().toISOString()
        };
        localStorage.setItem('adminToken', fakeToken);
        localStorage.setItem('adminUser', JSON.stringify(fakeUser));
        setAdminUser(fakeUser);
        return;
      }

      // Production error handling for network / backend issues
      if (err?.code === 'ERR_NETWORK' || !err?.response) {
        throw new Error('Backend server is unreachable (http://localhost:5000). Please ensure the backend is running.');
      }
      throw new Error(
        err?.response?.data?.message ||
        err?.message ||
        'Login failed. Please check your credentials.'
      );
    }
    // =========================================================================
    // END DEVELOPMENT TEMPORARY LOGIN SECTION
    // =========================================================================
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    setAdminUser(null);
    window.location.href = '/login';
  }, []);

  return (
    <AdminAuthContext.Provider
      value={{ adminUser, isAuthenticated: !!adminUser, isLoading, login, logout }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export const useAdminAuth = () => useContext(AdminAuthContext);
