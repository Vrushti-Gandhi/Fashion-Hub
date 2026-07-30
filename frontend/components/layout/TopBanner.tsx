import React from 'react';
import { FiPercent } from 'react-icons/fi';

const TopBanner: React.FC = () => {
  return (
    <div className="bg-pink-600 text-white text-xs font-semibold py-2 px-4 text-center tracking-wide flex justify-center items-center space-x-2 z-50 relative select-none">
      <FiPercent className="animate-bounce shrink-0" />
      <span>
        FLAT 10% OFF ON ORDERS ABOVE ₹1500! USE PROMO CODE:{' '}
        <strong className="underline decoration-wavy decoration-1 underline-offset-2">
          FASHION10
        </strong>
      </span>
    </div>
  );
};

export default TopBanner;
