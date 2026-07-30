'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

const defaultCategories = [
  { name: 'Women', image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=600&auto=format&fit=crop', items: '120+ Products', href: '/women' },
  { name: 'Men', image: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?q=80&w=600&auto=format&fit=crop', items: '80+ Products', href: '/men' },
  { name: 'Kids', image: 'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?q=80&w=600&auto=format&fit=crop', items: '45+ Products', href: '/kids' },
  { name: 'Accessories', image: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?q=80&w=600&auto=format&fit=crop', items: '95+ Products', href: '/accessories' },
  { name: 'Beauty', image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=600&auto=format&fit=crop', items: '60+ Products', href: '/beauty' }
];

const Categories: React.FC = () => {
  const [images, setImages] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    defaultCategories.forEach(c => { map[c.name] = c.image; });
    return map;
  });

  const handleImageError = (catName: string) => {
    const fallbacks: Record<string, string> = {
      Women: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=600&auto=format&fit=crop',
      Men: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?q=80&w=600&auto=format&fit=crop',
      Kids: 'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?q=80&w=600&auto=format&fit=crop',
      Accessories: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?q=80&w=600&auto=format&fit=crop',
      Beauty: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=600&auto=format&fit=crop'
    };
    setImages(prev => ({ ...prev, [catName]: fallbacks[catName] || fallbacks.Women }));
  };

  return (
    <section className="max-w-7xl mx-auto px-4 md:px-8 select-none">
      <div className="flex flex-col items-center text-center space-y-3 mb-10">
        <span className="text-xs font-bold text-pink-600 uppercase tracking-widest">Inspirations</span>
        <h2 className="text-2xl md:text-3xl font-serif font-bold text-gray-900 dark:text-white">Shop By Category</h2>
        <div className="h-1 w-12 bg-pink-600 rounded" />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
        {defaultCategories.map((cat) => (
          <Link
            key={cat.name}
            href={cat.href}
            className="group flex flex-col items-center space-y-3"
          >
            <div className="relative w-full aspect-square rounded-[30px] overflow-hidden shadow-sm group-hover:shadow-lg group-hover:scale-105 transition-all duration-300">
              <Image
                src={images[cat.name] || cat.image}
                alt={cat.name}
                fill
                onError={() => handleImageError(cat.name)}
                className="object-cover transition-transform duration-500 group-hover:scale-110"
                sizes="(max-width: 768px) 50vw, 20vw"
              />
              <div className="absolute inset-0 bg-black/10 group-hover:bg-black/25 transition-all duration-300" />
            </div>
            <div className="text-center">
              <h3 className="font-bold text-sm text-gray-950 dark:text-white group-hover:text-pink-600 transition-colors">
                {cat.name}
              </h3>
              <span className="text-[10px] text-gray-400 font-medium tracking-wide">
                {cat.items}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default Categories;
