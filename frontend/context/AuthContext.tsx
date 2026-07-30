'use client';

import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';
import authService, {
  RegisterPayload,
  VerifyOtpPayload,
  ResendOtpPayload,
  LoginPayload,
  ForgotPasswordPayload,
  VerifyResetOtpPayload,
  ResetPasswordPayload
} from '../services/authService';

interface UserAddress {
  _id?: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

interface User {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  isVerified: boolean;
  addresses: UserAddress[];
  createdAt: string;
}

interface AuthResponse {
  success: boolean;
  message?: string;
  email?: string;
  isUnverified?: boolean;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  registerUser: (name: string, email: string, password: string, confirmPassword?: string) => Promise<AuthResponse>;
  verifyOtp: (email: string, otp: string) => Promise<AuthResponse>;
  resendOtp: (email: string) => Promise<AuthResponse>;
  loginUser: (email: string, password: string) => Promise<AuthResponse>;
  forgotPassword: (email: string) => Promise<AuthResponse>;
  verifyResetOtp: (email: string, otp: string) => Promise<AuthResponse>;
  resetPassword: (email: string, otp: string, password: string, confirmPassword?: string) => Promise<AuthResponse>;
  logoutUser: () => Promise<void>;
  updateUserAddresses: (addresses: UserAddress[]) => Promise<boolean>;
  updateUserProfile: (name: string) => Promise<boolean>;
  loadUser: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    setLoading(true);
    setError(null);
    try {
      const storedToken = localStorage.getItem('token');
      const storedUser  = localStorage.getItem('user');
      if (storedToken && storedUser) {
        // Restore instantly from localStorage — no blocking API call on mount
        setToken(storedToken);
        try { setUser(JSON.parse(storedUser)); } catch { /* malformed — ignore */ }
      } else if (storedToken) {
        // Token exists but no cached user — verify via API (background, non-blocking)
        setToken(storedToken);
        try {
          const response = await api.get('/auth/me');
          if (response.data?.success) {
            setUser(response.data.user);
            localStorage.setItem('user', JSON.stringify(response.data.user));
          } else {
            localStorage.removeItem('token');
            setToken(null);
            setUser(null);
          }
        } catch (err: any) {
          // Backend unreachable or token invalid — silently clear
          localStorage.removeItem('token');
          setToken(null);
          setUser(null);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const registerUser = async (
    name: string,
    email: string,
    password: string,
    confirmPassword?: string
  ): Promise<AuthResponse> => {
    setLoading(true);
    setError(null);
    try {
      const res = await authService.register({ name, email, password, confirmPassword });
      if (res?.success) {
        return { success: true, message: res.message, email: res.email || email };
      }
      setError(res?.message || 'Registration failed');
      return { success: false, message: res?.message || 'Registration failed' };
    } catch (err: any) {
      const msg = err.response?.data?.message ||
        (err.code === 'ERR_NETWORK' || !err.response
          ? 'Backend server is unreachable (http://localhost:5000). Please ensure the backend is running.'
          : 'Registration failed. Please try again.');
      setError(msg);
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (email: string, otp: string): Promise<AuthResponse> => {
    setLoading(true);
    setError(null);
    try {
      const res = await authService.verifyOtp({ email, otp });
      if (res?.success) {
        return { success: true, message: res.message };
      }
      setError(res?.message || 'OTP Verification failed');
      return { success: false, message: res?.message || 'OTP Verification failed' };
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Invalid OTP';
      setError(msg);
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  const resendOtp = async (email: string): Promise<AuthResponse> => {
    setLoading(true);
    setError(null);
    try {
      const res = await authService.resendOtp({ email });
      if (res?.success) {
        return { success: true, message: res.message };
      }
      setError(res?.message || 'Failed to resend OTP');
      return { success: false, message: res?.message || 'Failed to resend OTP' };
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to resend OTP. Please try again.';
      setError(msg);
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  const loginUser = async (email: string, password: string): Promise<AuthResponse> => {
    setLoading(true);
    setError(null);
    try {
      const res = await authService.login({ email, password });
      if (res?.success) {
        setUser(res.user);
        setToken(res.token);
        localStorage.setItem('token', res.token);
        localStorage.setItem('user', JSON.stringify(res.user));
        return { success: true };
      }
      return { success: false, message: res?.message };
    } catch (err: any) {
      const data = err.response?.data;
      const msg = data?.message ||
        (err.code === 'ERR_NETWORK' || !err.response
          ? 'Backend server is unreachable (http://localhost:5000). Please ensure the backend is running.'
          : 'Login failed. Please check credentials.');
      setError(msg);

      if (err.response?.status === 403 || data?.isVerified === false) {
        return {
          success: false,
          isUnverified: true,
          email: data?.email || email,
          message: msg
        };
      }

      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  const forgotPassword = async (email: string): Promise<AuthResponse> => {
    setLoading(true);
    setError(null);
    try {
      const res = await authService.forgotPassword({ email });
      if (res?.success) {
        return { success: true, message: res.message, email: res.email || email };
      }
      setError(res?.message || 'Failed to send password reset OTP');
      return { success: false, message: res?.message || 'Failed to send password reset OTP' };
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to send password reset OTP';
      setError(msg);
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  const verifyResetOtp = async (email: string, otp: string): Promise<AuthResponse> => {
    setLoading(true);
    setError(null);
    try {
      const res = await authService.verifyResetOtp({ email, otp });
      if (res?.success) {
        return { success: true, message: res.message };
      }
      setError(res?.message || 'Invalid OTP');
      return { success: false, message: res?.message || 'Invalid OTP' };
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Invalid OTP';
      setError(msg);
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (
    email: string,
    otp: string,
    password: string,
    confirmPassword?: string
  ): Promise<AuthResponse> => {
    setLoading(true);
    setError(null);
    try {
      const res = await authService.resetPassword({ email, otp, password, confirmPassword });
      if (res?.success) {
        return { success: true, message: res.message };
      }
      setError(res?.message || 'Password reset failed');
      return { success: false, message: res?.message || 'Password reset failed' };
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Password reset failed';
      setError(msg);
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  const logoutUser = async () => {
    setLoading(true);
    try {
      await api.post('/auth/logout');
    } catch (err) {
      console.error('Logout error on backend:', err);
    } finally {
      setUser(null);
      setToken(null);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setLoading(false);
    }
  };

  const updateUserAddresses = async (addresses: UserAddress[]): Promise<boolean> => {
    setError(null);
    try {
      const res = await api.put('/auth/profile', { name: user?.name, addresses });
      if (res.data?.success) {
        setUser(res.data.user);
        return true;
      }
      return false;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Address update failed');
      return false;
    }
  };

  const updateUserProfile = async (name: string): Promise<boolean> => {
    setError(null);
    try {
      const res = await api.put('/auth/profile', { name, addresses: user?.addresses });
      if (res.data?.success) {
        setUser(res.data.user);
        return true;
      }
      return false;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Profile update failed');
      return false;
    }
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        error,
        registerUser,
        verifyOtp,
        resendOtp,
        loginUser,
        forgotPassword,
        verifyResetOtp,
        resetPassword,
        logoutUser,
        updateUserAddresses,
        updateUserProfile,
        loadUser,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
