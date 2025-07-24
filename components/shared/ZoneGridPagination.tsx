import React from 'react';
import { ChevronLeftIcon } from '@heroicons/react/24/outline';

export const ZoneGridPagination: React.FC<{
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  primaryColor?: string;
}> = ({ currentPage, totalPages, onPageChange, primaryColor = '#17355D' }) => {
  if (totalPages <= 1) return null;

  const renderPageNumbers = () => {
    const pages: React.ReactNode[] = [];
    // Always show first page
    pages.push(
      <button
        key="page-1"
        onClick={() => onPageChange(1)}
        style={currentPage === 1 ? { backgroundColor: primaryColor } : undefined}
        className={`relative inline-flex items-center justify-center text-sm font-medium w-9 h-9 rounded-full transition-colors duration-150 ${currentPage === 1 ? 'z-10 text-white' : 'text-gray-900 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
      >
        1
      </button>
    );
    
    if (totalPages > 1) {
      if (currentPage > 3) {
        pages.push(
          <span key="dots-start" className="relative inline-flex items-center px-2 py-2 text-sm font-medium text-gray-700 dark:text-gray-300">
            ...
          </span>
        );
      }
      
      for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
        pages.push(
          <button
            key={`page-${i}`}
            onClick={() => onPageChange(i)}
            style={currentPage === i ? { backgroundColor: primaryColor } : undefined}
            className={`relative inline-flex items-center justify-center text-sm font-medium w-9 h-9 rounded-full transition-colors duration-150 ${currentPage === i ? 'z-10 text-white' : 'text-gray-900 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
          >
            {i}
          </button>
        );
      }
      
      if (currentPage < totalPages - 2) {
        pages.push(
          <span key="dots-end" className="relative inline-flex items-center px-2 py-2 text-sm font-medium text-gray-700 dark:text-gray-300">
            ...
          </span>
        );
      }
      
      if (totalPages > 1) {
        pages.push(
          <button
            key={`page-${totalPages}`}
            onClick={() => onPageChange(totalPages)}
            style={currentPage === totalPages ? { backgroundColor: primaryColor } : undefined}
            className={`relative inline-flex items-center justify-center text-sm font-medium w-9 h-9 rounded-full transition-colors duration-150 ${currentPage === totalPages ? 'z-10 text-white' : 'text-gray-900 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
          >
            {totalPages}
          </button>
        );
      }
    }
    return pages;
  };

  return (
    <div className="flex items-center gap-1">
      <button
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage === 1}
        className="relative inline-flex items-center justify-center text-sm font-medium w-9 h-9 rounded-full transition-colors duration-150 text-gray-900 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <ChevronLeftIcon className="h-5 w-5" aria-hidden="true" />
      </button>
      {renderPageNumbers()}
      <button
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage === totalPages}
        className="relative inline-flex items-center justify-center text-sm font-medium w-9 h-9 rounded-full transition-colors duration-150 text-gray-900 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <ChevronLeftIcon className="h-5 w-5 transform rotate-180" aria-hidden="true" />
      </button>
    </div>
  );
};

export default ZoneGridPagination;