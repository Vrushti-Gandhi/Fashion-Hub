'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';

const FlashSale: React.FC = () => {
  const [timeLeft, setTimeLeft] = useState({ hours: 14, minutes: 42, seconds: 19 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        clearInterval(timer);
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="max-w-7xl mx-auto px-4 md:px-8 select-none">
      <div className="relative rounded-[40px] overflow-hidden bg-gradient-to-r from-pink-900 to-rose-950 text-white p-8 md:p-16 flex flex-col lg:flex-row items-center justify-between gap-10 shadow-xl">
        <div className="absolute right-0 bottom-0 w-96 h-96 bg-pink-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-1/4 top-0 w-64 h-64 bg-rose-500/15 rounded-full blur-2xl pointer-events-none" />

        <div className="space-y-6 max-w-xl text-center lg:text-left z-10">
          <span className="bg-pink-500/30 border border-pink-500/50 text-pink-300 font-bold text-[10px] tracking-widest uppercase px-3 py-1.5 rounded-full">
            Flash Promotion
          </span>
          <h2 className="text-3xl md:text-5xl font-serif font-extrabold tracking-tight">
            MID-YEAR SALE IS LIVE
          </h2>
          <p className="text-gray-300 font-light text-sm md:text-base leading-relaxed">
            Take flat 15% off our trending items. Stock is strictly limited. Add size preferences quickly before standard sizes run out.
          </p>

          {/* Countdown timer */}
          <div className="flex justify-center lg:justify-start space-x-4">
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 md:w-16 md:h-16 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center text-lg md:text-2xl font-bold">
                {String(timeLeft.hours).padStart(2, '0')}
              </div>
              <span className="text-[10px] text-pink-300 font-semibold uppercase tracking-wider mt-1.5">Hours</span>
            </div>
            <span className="text-xl md:text-2xl font-bold pt-3 md:pt-4 text-pink-500">:</span>
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 md:w-16 md:h-16 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center text-lg md:text-2xl font-bold">
                {String(timeLeft.minutes).padStart(2, '0')}
              </div>
              <span className="text-[10px] text-pink-300 font-semibold uppercase tracking-wider mt-1.5">Mins</span>
            </div>
            <span className="text-xl md:text-2xl font-bold pt-3 md:pt-4 text-pink-500">:</span>
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 md:w-16 md:h-16 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center text-lg md:text-2xl font-bold text-pink-400">
                {String(timeLeft.seconds).padStart(2, '0')}
              </div>
              <span className="text-[10px] text-pink-300 font-semibold uppercase tracking-wider mt-1.5">Secs</span>
            </div>
          </div>
        </div>

        <div className="z-10 flex flex-col items-center text-center space-y-4">
          <div className="relative w-64 h-64 md:w-80 md:h-80 rounded-full border-4 border-pink-500/25 overflow-hidden">
            <Image
              src="https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?q=80&w=600&auto=format&fit=crop"
              alt="Flash sale dress"
              fill
              className="object-cover"
            />
          </div>
          <Link
            href="/products?sale=true"
            className="bg-white hover:bg-pink-50 text-pink-900 font-bold uppercase text-xs md:text-sm tracking-wider px-8 py-3.5 rounded-full transition-colors shadow-lg"
          >
            Shop Flash Sale
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FlashSale;
