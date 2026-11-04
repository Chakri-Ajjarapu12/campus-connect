import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  className = '',
}) => {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav
      aria-label="Pagination"
      className={`flex items-center justify-between border-t border-surface-border px-4 py-3 sm:px-6 ${className}`}
    >
      <div className="flex flex-1 justify-between sm:hidden">
        <button
          type="button"
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="relative inline-flex items-center rounded-lg border border-surface-border bg-white px-3 py-1.5 text-xs font-medium text-slate-700 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
        >
          Previous
        </button>
        <span className="text-xs text-slate-500 self-center">
          Page {currentPage} of {totalPages}
        </span>
        <button
          type="button"
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="relative ml-3 inline-flex items-center rounded-lg border border-surface-border bg-white px-3 py-1.5 text-xs font-medium text-slate-700 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
        >
          Next
        </button>
      </div>

      <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
        <div>
          <p className="text-xs text-slate-500">
            Showing page <span className="font-semibold text-brand-navy">{currentPage}</span> of{' '}
            <span className="font-semibold text-brand-navy">{totalPages}</span>
          </p>
        </div>

        <div>
          <ul className="isolate inline-flex -space-x-px rounded-xl shadow-subtle border border-surface-border overflow-hidden bg-white">
            <li>
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => onPageChange(currentPage - 1)}
                aria-label="Previous page"
                className="relative inline-flex items-center p-2 text-slate-400 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            </li>

            {pages.map((p) => {
              const isCurrent = p === currentPage;
              return (
                <li key={p}>
                  <button
                    type="button"
                    aria-current={isCurrent ? 'page' : undefined}
                    onClick={() => onPageChange(p)}
                    className={`relative inline-flex items-center px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                      isCurrent
                        ? 'z-10 bg-brand-blue text-white'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {p}
                  </button>
                </li>
              );
            })}

            <li>
              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => onPageChange(currentPage + 1)}
                aria-label="Next page"
                className="relative inline-flex items-center p-2 text-slate-400 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};
