import React from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export interface BreadcrumbItem {
  label: React.ReactNode;
  href?: string;
  to?: string;
  current?: boolean;
  onClick?: () => void;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({ items, className = '' }) => {
  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex items-center text-xs text-slate-500 ${className}`}
    >
      <ol className="flex items-center space-x-1.5 flex-wrap">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          const isCurrent = item.current !== undefined ? item.current : isLast;
          const targetUrl = item.to || item.href;

          return (
            <li key={index} className="flex items-center">
              {index > 0 && <ChevronRight className="h-3.5 w-3.5 mx-1 text-slate-400 shrink-0" />}

              {isCurrent ? (
                <span className="font-semibold text-brand-navy" aria-current="page">
                  {item.label}
                </span>
              ) : targetUrl ? (
                <Link
                  to={targetUrl}
                  className="hover:text-brand-blue transition-colors duration-150"
                >
                  {item.label}
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={item.onClick}
                  className="hover:text-brand-blue transition-colors duration-150 cursor-pointer"
                >
                  {item.label}
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
