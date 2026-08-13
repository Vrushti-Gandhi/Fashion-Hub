'use client';

import React, { useState } from 'react';
import Image from 'next/image';

import { getImageUrl } from '../../lib/utils';

interface ImageGalleryProps {
  images: string[];
  alt: string;
}

const ImageGallery: React.FC<ImageGalleryProps> = ({ images, alt }) => {
  const [activeImage, setActiveImage] = useState(images[0] || '');

  const mainSrc = getImageUrl(activeImage || images[0]);

  return (
    <div className="flex flex-col md:flex-row gap-4 w-full select-none">
      {/* Thumbnails list */}
      {images.length > 1 && (
        <div className="flex md:flex-col order-2 md:order-1 gap-3 overflow-x-auto shrink-0 md:w-20">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => setActiveImage(img)}
              className={`relative aspect-square w-16 md:w-20 rounded-xl overflow-hidden border bg-gray-50 shrink-0 transition-all ${
                activeImage === img ? 'border-pink-500 ring-1 ring-pink-500' : 'border-gray-200 hover:border-gray-400'
              }`}
              aria-label={`View thumbnail image ${i + 1}`}
            >
              <Image
                src={getImageUrl(img)}
                alt={`${alt} thumbnail ${i + 1}`}
                fill
                unoptimized
                className="object-cover"
                sizes="80px"
              />
            </button>
          ))}
        </div>
      )}

      {/* Main active image */}
      <div className="relative aspect-[3/4] w-full order-1 md:order-2 bg-gray-50 dark:bg-[#1b1b1f] rounded-[32px] overflow-hidden border border-gray-100 dark:border-white/5">
        <Image
          src={mainSrc}
          alt={alt}
          fill
          priority
          unoptimized
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 50vw"
        />
      </div>
    </div>
  );
};

export default ImageGallery;
