'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import VerifyOtpForm from '../../components/auth/VerifyOtpForm';

const VerifyOtpContent: React.FC = () => {
  return (
    <div className="min-h-screen bg-pink-50/30 flex items-center justify-center p-6 relative overflow-hidden">
      {/* Dynamic Background Glow Elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-pink-300/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-rose-200/20 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md glass-card rounded-[32px] shadow-2xl p-8 md:p-10 border border-white/50 relative z-10">
        <div className="text-center space-y-3 mb-8">
          <Link href="/" className="font-serif text-3xl font-extrabold tracking-wider bg-gradient-to-r from-pink-600 to-rose-500 bg-clip-text text-transparent">
            FASHION HUB
          </Link>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Verify Your Email</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Please enter the 6-digit verification code sent to your email.
          </p>
        </div>

        <VerifyOtpForm />

        <div className="text-center mt-8 pt-6 border-t border-gray-100 dark:border-white/5">
          <p className="text-xs text-gray-500">
            Wrong account?{' '}
            <Link href="/login" className="text-pink-600 font-bold hover:underline">
              Back to Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

const VerifyOtpPage: React.FC = () => {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-pink-50/30">
        <div className="text-pink-600 font-semibold animate-pulse">Loading verification page...</div>
      </div>
    }>
      <VerifyOtpContent />
    </Suspense>
  );
};

export default VerifyOtpPage;
