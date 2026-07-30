'use client';

import React, { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import Input from '../common/Input';
import Button from '../common/Button';
import {
  FiMail,
  FiLock,
  FiShield,
  FiAlertCircle,
  FiCheckCircle,
  FiArrowLeft,
  FiKey,
  FiCheckSquare
} from 'react-icons/fi';

const ForgotPasswordForm: React.FC = () => {
  const router = useRouter();
  const { forgotPassword, verifyResetOtp, resetPassword, error, clearError } = useAuth();

  // Wizard Steps: 1 = Enter Email, 2 = Verify OTP, 3 = New Password
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const [email, setEmail] = useState('');
  const [otpValues, setOtpValues] = useState<string[]>(Array(6).fill(''));
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [localError, setLocalError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Step 1: Send Reset OTP
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setSuccessMessage(null);
    if (!email) {
      setLocalError('Please enter your email address.');
      return;
    }

    clearError();
    setLoading(true);
    const res = await forgotPassword(email);
    setLoading(false);

    if (res.success) {
      setSuccessMessage('Reset OTP code sent to your email.');
      setStep(2);
    } else {
      setLocalError(res.message || 'Failed to send OTP.');
    }
  };

  // Step 2 OTP Box Handlers
  const handleOtpChange = (index: number, value: string) => {
    if (value && !/^\d+$/.test(value)) return;
    const newOtp = [...otpValues];
    if (value.length > 1) {
      const pastedDigits = value.slice(0, 6).split('');
      pastedDigits.forEach((digit, i) => {
        if (index + i < 6) newOtp[index + i] = digit;
      });
      setOtpValues(newOtp);
      const nextIndex = Math.min(index + pastedDigits.length, 5);
      inputRefs.current[nextIndex]?.focus();
      return;
    }
    newOtp[index] = value;
    setOtpValues(newOtp);
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpValues[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').trim();
    if (!/^\d+$/.test(pastedData)) return;
    const digits = pastedData.slice(0, 6).split('');
    const newOtp = Array(6).fill('');
    digits.forEach((digit, i) => {
      newOtp[i] = digit;
    });
    setOtpValues(newOtp);
    const targetIndex = Math.min(digits.length - 1, 5);
    inputRefs.current[targetIndex]?.focus();
  };

  // Step 2: Verify OTP
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setSuccessMessage(null);
    const fullOtp = otpValues.join('');
    if (fullOtp.length !== 6) {
      setLocalError('Please enter all 6 digits of the OTP verification code.');
      return;
    }

    clearError();
    setLoading(true);
    const res = await verifyResetOtp(email, fullOtp);
    setLoading(false);

    if (res.success) {
      setSuccessMessage('OTP code verified! Please set your new password.');
      setStep(3);
    } else {
      setLocalError(res.message || 'Invalid OTP');
    }
  };

  // Step 3: Reset Password
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setSuccessMessage(null);

    if (password !== confirmPassword) {
      setLocalError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters long');
      return;
    }

    const fullOtp = otpValues.join('');
    clearError();
    setLoading(true);

    const res = await resetPassword(email, fullOtp, password, confirmPassword);
    setLoading(false);

    if (res.success) {
      setSuccessMessage('Password reset successfully! Redirecting to sign in...');
      setTimeout(() => {
        router.push('/login?reset=true');
      }, 1500);
    } else {
      setLocalError(res.message || 'Password reset failed');
    }
  };

  const displayError = localError || error;

  return (
    <div className="space-y-6">
      {/* Step Indicator Pill */}
      <div className="flex items-center justify-between px-2 py-1 bg-pink-50 dark:bg-pink-950/20 rounded-full border border-pink-100 dark:border-pink-900/40">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className={`flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-bold transition-all duration-300 ${
              step === i
                ? 'bg-pink-600 text-white shadow-md shadow-pink-500/20'
                : step > i
                ? 'text-pink-600 dark:text-pink-400'
                : 'text-gray-400'
            }`}
          >
            <span>{i === 1 ? '1. Email' : i === 2 ? '2. OTP' : '3. Reset'}</span>
          </div>
        ))}
      </div>

      {/* Notifications */}
      <AnimatePresence mode="wait">
        {displayError && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 p-4 rounded-2xl flex items-center space-x-3 text-xs font-semibold border border-rose-200 dark:border-rose-900/50 shadow-sm"
          >
            <FiAlertCircle className="shrink-0 text-lg text-rose-500" />
            <span>{displayError}</span>
          </motion.div>
        )}

        {successMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 p-4 rounded-2xl flex items-center space-x-3 text-xs font-semibold border border-emerald-200 dark:border-emerald-900/50 shadow-sm"
          >
            <FiCheckCircle className="shrink-0 text-lg text-emerald-500" />
            <span>{successMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* STEP 1: Enter Email */}
      {step === 1 && (
        <form onSubmit={handleRequestOtp} className="space-y-5">
          <Input
            label="Registered Email Address"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            icon={<FiMail />}
          />
          <Button type="submit" loading={loading} fullWidth size="lg">
            <FiKey className="mr-2 text-lg" />
            Send OTP Code
          </Button>
        </form>
      )}

      {/* STEP 2: Verify OTP */}
      {step === 2 && (
        <form onSubmit={handleVerifyOtp} className="space-y-5">
          <div>
            <label className="block text-center text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-400 mb-3">
              Enter 6-Digit OTP Sent to {email}
            </label>
            <div className="flex items-center justify-between gap-2 md:gap-3" onPaste={handleOtpPaste}>
              {otpValues.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => { inputRefs.current[index] = el; }}
                  type="text"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(index, e)}
                  className={`w-11 h-13 md:w-12 md:h-14 text-center font-extrabold text-xl md:text-2xl rounded-2xl border transition-all duration-200 focus:outline-none ${
                    digit
                      ? 'border-pink-600 bg-pink-50/50 dark:bg-pink-950/40 text-pink-600 dark:text-pink-400 shadow-md shadow-pink-500/10'
                      : 'border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-slate-900/80 text-gray-900 dark:text-white focus:border-pink-500 focus:ring-4 focus:ring-pink-500/10'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-800 text-xs font-bold text-gray-600 dark:text-gray-400 hover:bg-gray-50 flex items-center shrink-0 cursor-pointer"
            >
              <FiArrowLeft className="mr-1" /> Back
            </button>
            <Button type="submit" loading={loading} fullWidth size="lg">
              <FiShield className="mr-2 text-lg" />
              Verify Code
            </Button>
          </div>
        </form>
      )}

      {/* STEP 3: Enter New Password */}
      {step === 3 && (
        <form onSubmit={handleResetPassword} className="space-y-4">
          <Input
            label="New Password"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Min 6 characters"
            icon={<FiLock />}
          />

          <Input
            label="Confirm New Password"
            type="password"
            required
            minLength={6}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter new password"
            icon={<FiCheckSquare />}
          />

          <Button type="submit" loading={loading} fullWidth size="lg">
            Reset Password
          </Button>
        </form>
      )}
    </div>
  );
};

export default ForgotPasswordForm;
