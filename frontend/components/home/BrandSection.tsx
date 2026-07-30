'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

const brands = [
  {
    name: 'Zara',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/f/fd/Zara_Logo.svg',
    href: '/shop?brand=Zara'
  },
  {
    name: 'H&M',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/5/53/H%26M-Logo.svg',
    href: '/shop?brand=H%26M'
  },
  {
    name: 'Mango',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/f/f3/Mango_logo.svg',
    href: '/shop?brand=Mango'
  },
  {
    name: 'Fossil',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/7/7b/Fossil_Group_logo.svg',
    href: '/shop?brand=Fossil'
  },
  {
    name: 'Aldo',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/9/96/Aldo_Shoes_Logo.svg',
    href: '/shop?brand=Aldo'
  },
  {
    name: 'MAC',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/8/87/MAC_Cosmetics_logo.svg',
    href: '/shop?brand=MAC'
  },
  {
    name: 'Bata',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/c/c5/Bata_Logo.svg',
    href: '/shop?brand=Bata'
  },
  {
    name: 'Nivea',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/0/07/Nivea_logo.svg',
    href: '/shop?brand=Nivea'
  },
  {
    name: 'Himalaya',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/b/b8/Himalaya_Drug_Company_logo.svg',
    href: '/shop?brand=Himalaya'
  },
  {
    name: 'Mamaearth',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/0/09/Mamaearth_logo.png',
    href: '/shop?brand=Mamaearth'
  }
];

const BrandSection: React.FC = () => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const handleImageError = (brandName: string) => {
    setFailedImages(prev => ({ ...prev, [brandName]: true }));
  };

  return (
    <section className="max-w-7xl mx-auto px-4 md:px-8 select-none">
      {/* Header Section */}
      <div className="flex flex-col items-center text-center space-y-3 mb-10">
        <span className="text-xs font-bold text-pink-600 uppercase tracking-widest">Partnerships</span>
        <h2 className="text-2xl md:text-3xl font-serif font-bold text-gray-950 dark:text-white">
          Curated Designer Brands
        </h2>
        <div className="h-1 w-12 bg-pink-600 rounded" />
      </div>

      {/* Brands Cards Container: Responsive Grid / Horizontal Scroll */}
      <div className="flex overflow-x-auto sm:grid sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6 pb-4 sm:pb-0 scrollbar-none snap-x">
        {brands.map((brand) => (
          <Link
            key={brand.name}
            href={brand.href}
            className="group relative flex-shrink-0 w-[150px] sm:w-auto h-24 md:h-28 bg-white dark:bg-[#121214] rounded-2xl md:rounded-3xl border border-gray-100 dark:border-white/10 p-4 md:p-6 flex items-center justify-center shadow-sm hover:shadow-xl hover:border-pink-500/50 hover:-translate-y-1 transition-all duration-300 snap-start"
          >
            {!failedImages[brand.name] ? (
              <div className="relative w-full h-full flex items-center justify-center">
                <Image
                  src={brand.logo}
                  alt={`${brand.name} logo`}
                  fill
                  onError={() => handleImageError(brand.name)}
                  className="object-contain p-2 filter grayscale group-hover:grayscale-0 transition-all duration-300 group-hover:scale-110"
                  sizes="(max-width: 768px) 150px, 200px"
                  unoptimized
                />
              </div>
            ) : (
              <div className="text-center space-y-1">
                <span className="font-serif font-extrabold text-base tracking-wider text-gray-800 dark:text-white group-hover:text-pink-600 transition-colors">
                  {brand.name}
                </span>
                <span className="block text-[9px] font-bold text-pink-600 uppercase tracking-widest">
                  Official Store
                </span>
              </div>
            )}
          </Link>
        ))}
      </div>
    </section>
  );
};

export default BrandSection;
