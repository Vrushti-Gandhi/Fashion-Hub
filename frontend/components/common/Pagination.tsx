import React from 'react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange
}) => {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-center space-x-2 pt-8 border-t border-gray-100 dark:border-white/5">
      {/* Previous button */}
      <button
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
        className="px-4 py-2 border border-gray-250 dark:border-white/10 rounded-xl text-xs font-semibold hover:border-pink-500 hover:text-pink-600 disabled:opacity-30 transition-all text-gray-700 dark:text-gray-200 bg-white dark:bg-white/5 disabled:hover:border-gray-200"
      >
        Prev
      </button>

      {/* Pages indicator */}
      <span className="text-xs font-bold text-gray-600 dark:text-gray-400">
        Page {currentPage} of {totalPages}
      </span>

      {/* Next button */}
      <button
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        className="px-4 py-2 border border-gray-250 dark:border-white/10 rounded-xl text-xs font-semibold hover:border-pink-500 hover:text-pink-600 disabled:opacity-30 transition-all text-gray-700 dark:text-gray-200 bg-white dark:bg-white/5 disabled:hover:border-gray-200"
      >
        Next
      </button>
    </div>
  );
};

export default Pagination;
