'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import Button from '../common/Button';
import toast from 'react-hot-toast';
import { FiMail, FiShield, FiAlertCircle, FiCheckCircle, FiRotateCcw, FiClock } from 'react-icons/fi';

const VerifyOtpForm: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get('email') || '';
  const sentQuery = searchParams.get('sent');

  const { verifyOtp, resendOtp, error, clearError } = useAuth();

  const [email, setEmail] = useState(initialEmail);
  const [otpValues, setOtpValues] = useState<string[]>(Array(6).fill(''));
  const [localError, setLocalError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [countdown, setCountdown] = useState<number>(60);
  const [canResend, setCanResend] = useState<boolean>(false);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    clearError();
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [clearError]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      setCanResend(false);
      timer = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    } else {
      setCanResend(true);
    }
    return () => clearInterval(timer);
  }, [countdown]);

  const handleChange = (index: number, value: string) => {
    if (value && !/^\d+$/.test(value)) return;

    const newOtp = [...otpValues];

    if (value.length > 1) {
      const pastedDigits = value.slice(0, 6).split('');
      pastedDigits.forEach((digit, i) => {
        if (index + i < 6) {
          newOtp[index + i] = digit;
        }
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

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (!otpValues[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setSuccessMessage(null);

    const fullOtp = otpValues.join('');
    if (fullOtp.length !== 6) {
      setLocalError('Please enter all 6 digits of the OTP verification code.');
      return;
    }

    if (!email) {
      setLocalError('Please enter your registered email address.');
      return;
    }

    clearError();
    setLoading(true);

    const toastId = toast.loading('Verifying OTP...');
    const res = await verifyOtp(email, fullOtp);
    setLoading(false);

    if (res.success) {
      toast.success('✅ Email verified! Redirecting to sign in...', { id: toastId, duration: 2500 });
      setTimeout(() => {
        router.push('/login?verified=true');
      }, 1500);
    } else {
      const msg = res.message || 'Invalid or expired OTP. Please try again.';
      setLocalError(msg);
      toast.error(`❌ ${msg}`, { id: toastId });
    }
  };

  const handleResend = async () => {
    if (!canResend || resendLoading) return;
    if (!email) {
      setLocalError('Please enter your email to resend OTP.');
      return;
    }

    setLocalError(null);
    setSuccessMessage(null);
    clearError();
    setResendLoading(true);

    const toastId = toast.loading('Resending OTP...');
    const res = await resendOtp(email);
    setResendLoading(false);

    if (res.success) {
      toast.success('📧 A new OTP has been sent to your email!', { id: toastId });
      setCountdown(60);
      setCanResend(false);
      setOtpValues(Array(6).fill(''));
      inputRefs.current[0]?.focus();
    } else {
      const msg = res.message || 'Failed to resend OTP.';
      setLocalError(msg);
      toast.error(`❌ ${msg}`, { id: toastId });
    }
  };

  const displayError = localError || error;

  return (
    <div className="space-y-6">
      <div className="bg-pink-50/70 dark:bg-pink-950/20 border border-pink-100 dark:border-pink-900/40 rounded-2xl p-4 flex items-center space-x-3 text-xs">
        <div className="w-9 h-9 rounded-xl bg-pink-100 dark:bg-pink-900/50 flex items-center justify-center text-pink-600 dark:text-pink-400 shrink-0">
          <FiMail className="text-base" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-gray-500 dark:text-gray-400 text-[11px] uppercase tracking-wider font-semibold">Verification Email</p>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            className="w-full bg-transparent border-none p-0 text-sm font-semibold text-gray-900 dark:text-white focus:outline-none focus:ring-0 truncate"
          />
        </div>
      </div>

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

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-center text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-400 mb-3">
            Enter 6-Digit Code
          </label>
          <div className="flex items-center justify-between gap-2 md:gap-3" onPaste={handlePaste}>
            {otpValues.map((digit, index) => (
              <input
                key={index}
                ref={(el) => { inputRefs.current[index] = el; }}
                type="text"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                className={`w-11 h-13 md:w-12 md:h-14 text-center font-extrabold text-xl md:text-2xl rounded-2xl border transition-all duration-200 focus:outline-none ${
                  digit
                    ? 'border-pink-600 bg-pink-50/50 dark:bg-pink-950/40 text-pink-600 dark:text-pink-400 shadow-md shadow-pink-500/10'
                    : 'border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-slate-900/80 text-gray-900 dark:text-white focus:border-pink-500 focus:ring-4 focus:ring-pink-500/10'
                }`}
              />
            ))}
          </div>
        </div>

        <Button type="submit" loading={loading} fullWidth size="lg">
          <FiShield className="mr-2 text-lg" />
          Verify Account
        </Button>

        <div className="flex flex-col items-center justify-center space-y-3 pt-2 text-xs">
          <div className="flex items-center space-x-2 text-gray-500 dark:text-gray-400">
            <FiClock className="text-pink-500" />
            <span>Code expires in <strong className="text-gray-900 dark:text-white font-bold">10 minutes</strong></span>
          </div>

          <button
            type="button"
            onClick={handleResend}
            disabled={!canResend || resendLoading}
            className={`flex items-center space-x-1.5 font-bold transition-all duration-200 ${
              canResend && !resendLoading
                ? 'text-pink-600 hover:text-pink-700 hover:underline cursor-pointer'
                : 'text-gray-400 dark:text-gray-600 cursor-not-allowed'
            }`}
          >
            <FiRotateCcw className={resendLoading ? 'animate-spin' : ''} />
            <span>
              {resendLoading
                ? 'Sending...'
                : canResend
                ? 'Resend OTP Code'
                : `Resend code in ${countdown}s`}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default VerifyOtpForm;
