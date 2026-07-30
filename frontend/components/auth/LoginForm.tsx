'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import Input from '../common/Input';
import Button from '../common/Button';
import toast from 'react-hot-toast';
import {
  FiMail, FiLock, FiAlertCircle, FiEye, FiEyeOff
} from 'react-icons/fi';

const LoginForm: React.FC = () => {
  const router       = useRouter();
  const searchParams = useSearchParams();
  const verifiedQuery = searchParams.get('verified');

  const { loginUser, user, clearError } = useAuth();

  const [email,       setEmail]       = useState('');
  const [password,    setPassword]    = useState('');
  const [showPass,    setShowPass]    = useState(false);
  const [rememberMe,  setRememberMe]  = useState(false);
  const [loading,     setLoading]     = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Restore remembered email
  useEffect(() => {
    clearError();
    const rem = localStorage.getItem('remembered_email');
    if (rem) { setEmail(rem); setRememberMe(true); }
  }, [clearError]);

  // Show toast if just verified
  useEffect(() => {
    if (verifiedQuery) {
      toast.success('✅ Email verified! Please sign in.');
    }
  }, [verifiedQuery]);

  // Redirect already-logged-in users
  useEffect(() => {
    if (user) router.replace('/');
  }, [user, router]);

  const validate = (): boolean => {
    const errors: Record<string, string> = {};
    if (!email.trim())    errors.email    = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Enter a valid email';
    if (!password)        errors.password = 'Password is required';
    else if (password.length < 6) errors.password = 'Password must be at least 6 characters';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('[Login] Submit triggered', { email });

    if (!validate()) return;

    setLoading(true);
    const toastId = toast.loading('Signing in...');

    try {
      const res = await loginUser(email.trim().toLowerCase(), password);
      console.log('[Login] Result:', res);

      if (res.success) {
        if (rememberMe) {
          localStorage.setItem('remembered_email', email);
        } else {
          localStorage.removeItem('remembered_email');
        }
        toast.success('✅ Login successful! Welcome back!', { id: toastId, duration: 2500 });
        setTimeout(() => router.push('/'), 800);

      } else if (res.isUnverified) {
        toast.error('📧 Please verify your email before signing in.', { id: toastId });
        setTimeout(() => {
          router.push(`/verify-otp?email=${encodeURIComponent(res.email || email)}&unverified=true`);
        }, 1800);

      } else {
        const msg = res.message || 'Invalid credentials. Please try again.';
        // Map backend messages to user-friendly equivalents
        if (msg.toLowerCase().includes('invalid credentials') || msg.toLowerCase().includes('incorrect')) {
          toast.error('❌ Incorrect password. Please try again.', { id: toastId });
        } else if (msg.toLowerCase().includes('not found') || msg.toLowerCase().includes('no account')) {
          toast.error('❌ No account found with this email.', { id: toastId });
        } else {
          toast.error(`❌ ${msg}`, { id: toastId });
        }
      }
    } catch (err: any) {
      console.error('[Login] Unexpected error:', err);
      toast.error(`❌ ${err?.response?.data?.message || 'Login failed. Please try again.'}`, { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} noValidate className="space-y-5">

        {/* Email */}
        <div>
          <Input
            id="login-email"
            label="Email Address"
            type="email"
            value={email}
            onChange={e => { setEmail(e.target.value); setFieldErrors(p => ({ ...p, email: '' })); }}
            placeholder="you@example.com"
            icon={<FiMail />}
            autoComplete="email"
          />
          {fieldErrors.email && (
            <p className="text-[11px] text-rose-500 font-semibold mt-1 flex items-center gap-1">
              <FiAlertCircle className="flex-shrink-0" /> {fieldErrors.email}
            </p>
          )}
        </div>

        {/* Password */}
        <div>
          <div className="relative">
            <Input
              id="login-password"
              label="Password"
              type={showPass ? 'text' : 'password'}
              value={password}
              onChange={e => { setPassword(e.target.value); setFieldErrors(p => ({ ...p, password: '' })); }}
              placeholder="••••••••"
              icon={<FiLock />}
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="absolute right-3 top-8 text-gray-400 hover:text-gray-600 transition-colors"
              tabIndex={-1}
            >
              {showPass ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
            </button>
          </div>
          {fieldErrors.password && (
            <p className="text-[11px] text-rose-500 font-semibold mt-1 flex items-center gap-1">
              <FiAlertCircle className="flex-shrink-0" /> {fieldErrors.password}
            </p>
          )}
          <div className="text-right mt-1">
            <Link href="/forgot-password" className="text-[10px] text-pink-600 hover:underline font-bold uppercase tracking-wider">
              Forgot Password?
            </Link>
          </div>
        </div>

        {/* Remember Me */}
        <div className="flex items-center justify-between text-xs">
          <label className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 cursor-pointer">
            <input
              type="checkbox"
              id="login-remember"
              checked={rememberMe}
              onChange={e => setRememberMe(e.target.checked)}
              className="rounded border-gray-300 text-pink-600 focus:ring-pink-500 w-4 h-4 cursor-pointer accent-pink-600"
            />
            <span>Remember Me</span>
          </label>
        </div>

        <Button
          id="login-submit"
          type="submit"
          loading={loading}
          disabled={loading}
          fullWidth
          size="lg"
        >
          {loading ? 'Signing In...' : 'Sign In'}
        </Button>
      </form>
    </div>
  );
};

export default LoginForm;
