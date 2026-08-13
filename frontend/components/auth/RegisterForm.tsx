'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import Input from '../common/Input';
import Button from '../common/Button';
import { FiUser, FiMail, FiLock, FiAlertCircle, FiEye, FiEyeOff } from 'react-icons/fi';

const RegisterForm: React.FC = () => {
  const router = useRouter();
  const { registerUser, clearError } = useAuth();

  const [firstName,       setFirstName]       = useState('');
  const [lastName,        setLastName]        = useState('');
  const [email,           setEmail]           = useState('');
  const [password,        setPassword]        = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms,      setAgreeTerms]      = useState(false);
  const [showPass,        setShowPass]        = useState(false);
  const [showConfirm,     setShowConfirm]     = useState(false);
  const [loading,         setLoading]         = useState(false);
  const [fieldErrors,     setFieldErrors]     = useState<Record<string, string>>({});

  useEffect(() => { clearError(); }, [clearError]);

  // ─── Validate all fields before submit ───────────────────
  const validate = (): boolean => {
    const errors: Record<string, string> = {};

    if (!firstName.trim())                 errors.firstName = 'First name is required';
    else if (firstName.trim().length < 2)  errors.firstName = 'First name must be at least 2 characters';

    if (!lastName.trim())                  errors.lastName = 'Last name is required';

    if (!email.trim())                     errors.email = 'Email address is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Please enter a valid email';

    if (!password)                         errors.password = 'Password is required';
    else if (password.length < 6)           errors.password = 'Password must be at least 6 characters';

    if (!confirmPassword)                  errors.confirmPassword = 'Please confirm your password';
    else if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match';

    if (!agreeTerms)                       errors.terms = 'You must agree to the Terms of Service';

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // ─── Handle form submit ──────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
    console.log('[Register] Form submitted', { fullName, email });

    if (!validate()) {
      console.log('[Register] Validation failed', fieldErrors);
      toast.error('Please fix the errors below before continuing.');
      return;
    }

    setLoading(true);
    const toastId = toast.loading('Creating your account...');

    try {
      console.log('[Register] Calling registerUser API...');
      const response = await registerUser(fullName, email.trim().toLowerCase(), password, confirmPassword);
      console.log('[Register] API response:', response);

      if (response.success) {
        // Dismiss loading toast
        toast.dismiss(toastId);

        // Primary success toast
        toast.success('🎉 Account Created Successfully!', { duration: 4000 });

        // Secondary info toast — welcome email notification
        setTimeout(() => {
          toast('📧 A welcome email has been sent to your email address.', {
            icon: '✉️',
            duration: 4000,
            style: {
              background: '#fdf4ff',
              color: '#be185d',
              border: '1px solid #f9a8d4',
              fontWeight: '600'
            }
          });
        }, 600);

        const targetEmail = response.email || email.trim().toLowerCase();
        setTimeout(() => {
          router.push(`/verify-otp?email=${encodeURIComponent(targetEmail)}&sent=true`);
        }, 2500);
      } else {
        const msg = response.message || 'Registration failed. Please try again.';
        if (msg.toLowerCase().includes('already registered') || msg.toLowerCase().includes('already exists')) {
          toast.error('📧 This email is already registered. Please sign in instead.', { id: toastId });
        } else {
          toast.error(msg, { id: toastId });
        }
      }
    } catch (err: any) {
      console.error('[Register] Unexpected error:', err);
      const msg = err?.response?.data?.message || err?.message || 'Server error. Please try again.';
      toast.error(`❌ ${msg}`, { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* First Name & Last Name in 2 columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <Input
              id="reg-first-name"
              label="First Name"
              type="text"
              value={firstName}
              onChange={e => { setFirstName(e.target.value); setFieldErrors(p => ({ ...p, firstName: '' })); }}
              placeholder="Jane"
              icon={<FiUser />}
              error={fieldErrors.firstName}
              autoComplete="given-name"
            />
            {fieldErrors.firstName && (
              <p className="text-[11px] text-rose-500 font-semibold mt-1 flex items-center gap-1">
                <FiAlertCircle className="flex-shrink-0" /> {fieldErrors.firstName}
              </p>
            )}
          </div>

          <div>
            <Input
              id="reg-last-name"
              label="Last Name"
              type="text"
              value={lastName}
              onChange={e => { setLastName(e.target.value); setFieldErrors(p => ({ ...p, lastName: '' })); }}
              placeholder="Doe"
              icon={<FiUser />}
              error={fieldErrors.lastName}
              autoComplete="family-name"
            />
            {fieldErrors.lastName && (
              <p className="text-[11px] text-rose-500 font-semibold mt-1 flex items-center gap-1">
                <FiAlertCircle className="flex-shrink-0" /> {fieldErrors.lastName}
              </p>
            )}
          </div>
        </div>

        {/* Email Address */}
        <div>
          <Input
            id="reg-email"
            label="Email Address"
            type="email"
            value={email}
            onChange={e => { setEmail(e.target.value); setFieldErrors(p => ({ ...p, email: '' })); }}
            placeholder="jane@example.com"
            icon={<FiMail />}
            error={fieldErrors.email}
            autoComplete="email"
          />
          {fieldErrors.email && (
            <p className="text-[11px] text-rose-500 font-semibold mt-1 flex items-center gap-1">
              <FiAlertCircle className="flex-shrink-0" /> {fieldErrors.email}
            </p>
          )}
        </div>

        {/* Password */}
        <div className="relative">
          <Input
            id="reg-password"
            label="Password"
            type={showPass ? 'text' : 'password'}
            value={password}
            onChange={e => { setPassword(e.target.value); setFieldErrors(p => ({ ...p, password: '' })); }}
            placeholder="Min 6 characters"
            icon={<FiLock />}
            error={fieldErrors.password}
            autoComplete="new-password"
          />
          <button
            type="button"
            onClick={() => setShowPass(!showPass)}
            className="absolute right-3 top-8 text-gray-400 hover:text-gray-600 transition-colors"
            tabIndex={-1}
          >
            {showPass ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
          </button>
          {fieldErrors.password && (
            <p className="text-[11px] text-rose-500 font-semibold mt-1 flex items-center gap-1">
              <FiAlertCircle className="flex-shrink-0" /> {fieldErrors.password}
            </p>
          )}
        </div>

        {/* Confirm Password (No eye toggle icon on the right side) */}
        <div>
          <Input
            id="reg-confirm-password"
            label="Confirm Password"
            type="password"
            value={confirmPassword}
            onChange={e => { setConfirmPassword(e.target.value); setFieldErrors(p => ({ ...p, confirmPassword: '' })); }}
            placeholder="Re-enter your password"
            icon={<FiLock />}
            error={fieldErrors.confirmPassword}
            autoComplete="new-password"
          />
          {fieldErrors.confirmPassword && (
            <p className="text-[11px] text-rose-500 font-semibold mt-1 flex items-center gap-1">
              <FiAlertCircle className="flex-shrink-0" /> {fieldErrors.confirmPassword}
            </p>
          )}
        </div>

        {/* Terms checkbox */}
        <div>
          <div className="flex items-start gap-2.5 py-1">
            <input
              type="checkbox"
              id="reg-terms"
              checked={agreeTerms}
              onChange={e => { setAgreeTerms(e.target.checked); setFieldErrors(p => ({ ...p, terms: '' })); }}
              className="mt-0.5 w-4 h-4 rounded border-gray-300 text-pink-600 focus:ring-pink-500 cursor-pointer accent-pink-600 flex-shrink-0"
            />
            <label htmlFor="reg-terms" className="text-[11px] text-gray-600 dark:text-gray-400 cursor-pointer leading-relaxed">
              I agree to the{' '}
              <span className="text-pink-600 font-bold hover:underline">Terms of Service</span>{' '}
              &{' '}
              <span className="text-pink-600 font-bold hover:underline">Privacy Policy</span>
            </label>
          </div>
          {fieldErrors.terms && (
            <p className="text-[11px] text-rose-500 font-semibold mt-1 flex items-center gap-1">
              <FiAlertCircle className="flex-shrink-0" /> {fieldErrors.terms}
            </p>
          )}
        </div>

        {/* Submit Button */}
        <Button
          id="reg-submit"
          type="submit"
          loading={loading}
          disabled={loading}
          fullWidth
          size="lg"
          className="mt-2"
        >
          {loading ? 'Creating Account...' : 'Create Account'}
        </Button>
      </form>
    </div>
  );
};

export default RegisterForm;
