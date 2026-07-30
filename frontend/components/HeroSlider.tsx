'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

interface Slide {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  ctaText: string;
  link: string;
  align: 'left' | 'right' | 'center';
}

const slides: Slide[] = [
  {
    id: 1,
    title: 'THE LUXURY SEASON',
    subtitle: 'COUTURE DROP',
    description: 'Elevate your wardrobe with our premium luxury pink-infused collection. Handpicked silk silhouettes, linen structures, and fine tailoring.',
    image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?q=80&w=1200&auto=format&fit=crop',
    ctaText: 'Explore Collection',
    link: '/shop?category=Women',
    align: 'left'
  },
  {
    id: 2,
    title: 'SUMMER SHADES',
    subtitle: 'RESORT WEAR',
    description: 'Lightweight linen, flowy georgette cuts, and minimalist beige/white designs. Stay breezy, comfortable, and flawlessly elegant.',
    image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1200&auto=format&fit=crop',
    ctaText: 'Shop Summer Look',
    link: '/shop?category=Women',
    align: 'center'
  },
  {
    id: 3,
    title: 'URBAN STREET CULTURE',
    subtitle: 'STREETWEAR EDIT',
    description: 'Modern structured bombers, relaxed-fit organic shirts, and premium tapered denim profiles designed for the metropolitan lifestyle.',
    image: 'https://images.unsplash.com/photo-1488161628813-04466f872be2?q=80&w=1200&auto=format&fit=crop',
    ctaText: 'Discover Menswear',
    link: '/shop?category=Men',
    align: 'right'
  }
];

const HeroSlider: React.FC = () => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const handlePrev = () => {
    setCurrent((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrent((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="relative h-[70vh] md:h-[80vh] w-full overflow-hidden bg-gray-900 rounded-b-[40px] md:rounded-b-[60px] shadow-lg">
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: 'easeInOut' }}
          className="absolute inset-0 w-full h-full"
        >
          {/* Background Image */}
          <Image
            src={slides[current].image}
            alt={slides[current].title}
            fill
            priority
            className="object-cover object-center"
            sizes="100vw"
          />
          {/* Soft Dark Vignette overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/35 to-black/10 dark:from-black/80 dark:via-black/50 dark:to-transparent" />

          {/* Contents */}
          <div className="absolute inset-0 flex items-center">
            <div className="max-w-7xl mx-auto px-4 md:px-8 w-full">
              <div
                className={`max-w-xl text-white space-y-4 md:space-y-6 ${
                  slides[current].align === 'right'
                    ? 'ml-auto text-right'
                    : slides[current].align === 'center'
                    ? 'mx-auto text-center'
                    : 'text-left'
                }`}
              >
                <motion.span
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="text-xs md:text-sm font-bold tracking-widest text-pink-500 uppercase block"
                >
                  {slides[current].subtitle}
                </motion.span>

                <motion.h1
                  initial={{ y: 25, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="text-3xl md:text-5xl lg:text-6xl font-serif font-extrabold tracking-tight leading-none"
                >
                  {slides[current].title}
                </motion.h1>

                <motion.p
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="text-xs md:text-base text-gray-200 leading-relaxed font-light font-sans max-w-lg"
                >
                  {slides[current].description}
                </motion.p>

                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="pt-4"
                >
                  <Link
                    href={slides[current].link}
                    className="inline-block bg-pink-600 hover:bg-pink-700 text-white font-semibold text-xs md:text-sm uppercase tracking-wider px-8 py-3.5 rounded-full shadow-lg shadow-pink-600/30 hover:scale-105 transition-all duration-300"
                  >
                    {slides[current].ctaText}
                  </Link>
                </motion.div>
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Slide Nav buttons */}
      <button
        onClick={handlePrev}
        className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center text-white transition-all backdrop-blur-sm"
        aria-label="Previous slide"
      >
        <FiChevronLeft size={20} />
      </button>
      <button
        onClick={handleNext}
        className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center text-white transition-all backdrop-blur-sm"
        aria-label="Next slide"
      >
        <FiChevronRight size={20} />
      </button>

      {/* Dots Indicator */}
      <div className="absolute bottom-6 left-0 right-0 flex justify-center space-x-2.5">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
              current === i ? 'bg-pink-600 w-7' : 'bg-white/40 hover:bg-white/60'
            }`}
            aria-label={`Slide ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
};

export default HeroSlider;
