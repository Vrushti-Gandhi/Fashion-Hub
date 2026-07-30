'use client';

import React, { useState } from 'react';
import Button from '../common/Button';
import Input from '../common/Input';
import { FiMail } from 'react-icons/fi';

const Newsletter: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 4000);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 md:px-8 select-none">
      <div className="relative rounded-[40px] overflow-hidden bg-gradient-to-r from-pink-50 to-rose-50 dark:from-[#181215] dark:to-[#1e1216] border border-pink-100/50 dark:border-pink-950/20 p-8 md:p-16 flex flex-col md:flex-row items-center justify-between gap-8 shadow-sm">
        
        {/* Texts */}
        <div className="space-y-3 text-center md:text-left max-w-md">
          <span className="text-[10px] font-bold text-pink-600 uppercase tracking-widest block">
            Voucher Promos
          </span>
          <h2 className="text-2xl md:text-3xl font-serif font-bold text-gray-900 dark:text-white">
            Unlock 10% Off Your First Order
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed font-light">
            Subscribe to our newsletter to receive the latest updates, drops, and unique coupon codes.
          </p>
        </div>

        {/* Input Form */}
        <div className="w-full md:w-auto shrink-0 md:min-w-[380px]">
          {subscribed ? (
            <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 text-emerald-800 dark:text-emerald-300 p-5 rounded-[24px] text-xs font-semibold text-center">
              🎉 Registration Complete! check your inbox for the welcome voucher code.
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 w-full items-end sm:items-center">
              <div className="w-full">
                <Input
                  type="email"
                  required
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  icon={<FiMail />}
                  className="rounded-2xl shadow-sm"
                />
              </div>
              <Button
                type="submit"
                size="md"
                variant="primary"
                className="w-full sm:w-auto shrink-0 py-3.5 rounded-2xl shadow-lg shadow-pink-500/10"
              >
                Subscribe
              </Button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default Newsletter;
