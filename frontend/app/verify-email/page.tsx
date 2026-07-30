'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import api from '../../services/api';
import { FiCheckCircle, FiXCircle, FiMail } from 'react-icons/fi';

const VerifyEmailContent: React.FC = () => {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const sent = searchParams.get('sent');
  const email = searchParams.get('email');

  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const performVerification = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.get(`/auth/verify-email/${token}`);
        if (res.data?.success) {
          setSuccess(true);
          setMessage(res.data.message || 'Email verified successfully!');
        } else {
          setSuccess(false);
          setMessage('Email verification failed.');
        }
      } catch (err: any) {
        setSuccess(false);
        setMessage(err.response?.data?.message || 'Verification token is invalid or has expired.');
      } finally {
        setLoading(false);
      }
    };

    performVerification();
  }, [token]);

  // Case 1: Verification email was just sent
  if (sent) {
    return (
      <div className="text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-pink-50 flex items-center justify-center text-pink-600 mx-auto border border-pink-100 shadow-inner">
          <FiMail size={32} />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-gray-900">Verify Your Email</h2>
          <p className="text-sm text-gray-500 max-w-sm mx-auto leading-relaxed">
            We sent a verification link to <strong className="text-gray-900">{email}</strong>.
          </p>
        </div>
        
        {/* Mocking notice */}
        <div className="bg-pink-50/50 rounded-2xl p-4 border border-pink-100 text-xs text-gray-600 max-w-sm mx-auto space-y-2">
          <p className="font-bold text-pink-600">Local Testing Note:</p>
          <p>Since email transport relies on SMTP credentials, the email contents and activation link have been printed in the <strong>backend node console log</strong>.</p>
          <p>Please copy the URL from the terminal and open it to verify this account.</p>
        </div>

        <Link
          href="/login"
          className="inline-block bg-pink-600 hover:bg-pink-700 text-white font-bold uppercase text-xs md:text-sm tracking-wider py-3 px-8 rounded-full transition-colors shadow-lg shadow-pink-500/20"
        >
          Proceed to Login
        </Link>
      </div>
    );
  }

  // Case 2: Verification is in progress or completed
  return (
    <div className="text-center space-y-6">
      {loading ? (
        <div className="space-y-4">
          <div className="w-12 h-12 rounded-full border-4 border-pink-200 border-t-pink-600 animate-spin mx-auto" />
          <p className="text-sm text-gray-505">Verifying email, please wait...</p>
        </div>
      ) : success ? (
        <>
          <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 mx-auto border border-emerald-100 shadow-inner">
            <FiCheckCircle size={32} />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-gray-900">Email Verified!</h2>
            <p className="text-sm text-gray-500 max-w-sm mx-auto leading-relaxed">
              {message}
            </p>
          </div>
          <Link
            href="/login"
            className="inline-block bg-pink-600 hover:bg-pink-700 text-white font-bold uppercase text-xs md:text-sm tracking-wider py-3 px-8 rounded-full transition-colors shadow-lg shadow-pink-500/20"
          >
            Log In Now
          </Link>
        </>
      ) : (
        <>
          <div className="w-16 h-16 rounded-full bg-rose-50 flex items-center justify-center text-rose-600 mx-auto border border-rose-100 shadow-inner">
            <FiXCircle size={32} />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-gray-900">Verification Failed</h2>
            <p className="text-sm text-rose-600 max-w-sm mx-auto leading-relaxed">
              {message}
            </p>
          </div>
          <Link
            href="/"
            className="inline-block border border-gray-200 hover:border-pink-500 text-gray-700 font-bold uppercase text-xs md:text-sm tracking-wider py-3 px-8 rounded-full transition-colors"
          >
            Back to Home
          </Link>
        </>
      )}
    </div>
  );
};

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen bg-pink-50/30 flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-pink-300/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-rose-200/20 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-white rounded-[32px] shadow-2xl p-8 md:p-10 border border-gray-100 relative z-10">
        <div className="text-center mb-6">
          <span className="font-serif text-2xl font-extrabold tracking-wider bg-gradient-to-r from-pink-600 to-rose-500 bg-clip-text text-transparent">
            FASHION HUB
          </span>
        </div>
        
        <Suspense fallback={<p className="text-center text-sm">Loading verification info...</p>}>
          <VerifyEmailContent />
        </Suspense>
      </div>
    </div>
  );
}
