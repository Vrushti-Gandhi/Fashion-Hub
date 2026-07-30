import React from 'react';
import { FiStar } from 'react-icons/fi';

interface RatingProps {
  value: number;
  max?: number;
  size?: number;
  className?: string;
}

const Rating: React.FC<RatingProps> = ({
  value,
  max = 5,
  size = 14,
  className = ''
}) => {
  return (
    <div className={`flex items-center text-amber-500 space-x-0.5 ${className}`}>
      {Array(max)
        .fill(0)
        .map((_, i) => {
          const isFilled = i < Math.round(value);
          return (
            <FiStar
              key={i}
              className={isFilled ? 'fill-current' : 'text-gray-200 dark:text-white/10'}
              size={size}
            />
          );
        })}
    </div>
  );
};

export default Rating;
