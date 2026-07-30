import React from 'react';

interface LoaderProps {
  variant?: 'card' | 'grid' | 'details' | 'text';
  count?: number;
}

const Loader: React.FC<LoaderProps> = ({ variant = 'card', count = 1 }) => {
  const CardSkeleton = () => (
    <div className="bg-white dark:bg-[#121214] border border-gray-150 dark:border-white/5 rounded-3xl overflow-hidden shadow-sm animate-pulse flex flex-col h-full">
      <div className="aspect-[3/4] bg-gray-100 dark:bg-white/5 w-full" />
      <div className="p-5 space-y-3 flex-grow">
        <div className="h-3 bg-gray-100 dark:bg-white/5 rounded w-1/4" />
        <div className="h-4 bg-gray-100 dark:bg-white/5 rounded w-3/4" />
        <div className="h-4 bg-gray-100 dark:bg-white/5 rounded w-1/2 mt-auto" />
      </div>
    </div>
  );

  if (variant === 'grid') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
        {Array(count)
          .fill(0)
          .map((_, i) => (
            <CardSkeleton key={i} />
          ))}
      </div>
    );
  }

  if (variant === 'details') {
    return (
      <div className="flex flex-col lg:flex-row gap-12 animate-pulse w-full">
        <div className="w-full lg:w-1/2 aspect-[3/4] bg-gray-100 dark:bg-white/5 rounded-[32px]" />
        <div className="w-full lg:w-1/2 space-y-6">
          <div className="h-4 bg-gray-100 dark:bg-white/5 rounded w-1/4" />
          <div className="h-8 bg-gray-100 dark:bg-white/5 rounded w-3/4" />
          <div className="h-6 bg-gray-100 dark:bg-white/5 rounded w-1/3" />
          <hr className="border-gray-100 dark:border-white/5" />
          <div className="space-y-2">
            <div className="h-4 bg-gray-100 dark:bg-white/5 rounded w-full" />
            <div className="h-4 bg-gray-100 dark:bg-white/5 rounded w-5/6" />
            <div className="h-4 bg-gray-100 dark:bg-white/5 rounded w-2/3" />
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'text') {
    return (
      <div className="space-y-2 animate-pulse w-full">
        {Array(count)
          .fill(0)
          .map((_, i) => (
            <div key={i} className="h-3 bg-gray-150 dark:bg-white/5 rounded w-full" />
          ))}
      </div>
    );
  }

  return <CardSkeleton />;
};

export default Loader;
