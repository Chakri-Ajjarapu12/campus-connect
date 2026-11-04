import React, { forwardRef } from 'react';
import { Spinner } from './Spinner';

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  'aria-label': string; // Mandatory for accessibility
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  icon: React.ReactNode;
}

const variantStyles = {
  primary:
    'bg-brand-blue text-white hover:bg-blue-700 active:bg-blue-800 border border-transparent focus-visible:ring-brand-blue',
  secondary:
    'bg-slate-100 text-slate-700 hover:bg-slate-200 active:bg-slate-300 border border-slate-200 focus-visible:ring-slate-400',
  outline:
    'bg-white text-slate-700 hover:bg-slate-50 active:bg-slate-100 border border-surface-border focus-visible:ring-brand-blue',
  ghost:
    'bg-transparent text-slate-600 hover:bg-slate-100 active:bg-slate-200 border border-transparent focus-visible:ring-slate-400',
  danger:
    'bg-status-danger text-white hover:bg-red-700 active:bg-red-800 border border-transparent focus-visible:ring-red-500',
};

const sizeStyles = {
  sm: 'h-8 w-8 rounded-lg p-1.5',
  md: 'h-10 w-10 rounded-xl p-2',
  lg: 'h-12 w-12 rounded-xl p-2.5',
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      variant = 'ghost',
      size = 'md',
      isLoading = false,
      icon,
      disabled,
      className = '',
      'aria-label': ariaLabel,
      ...props
    },
    ref,
  ) => {
    const isDisabled = disabled || isLoading;

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        aria-label={ariaLabel}
        aria-busy={isLoading}
        className={`inline-flex items-center justify-center transition-colors duration-150 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
        {...props}
      >
        {isLoading ? (
          <Spinner
            size="sm"
            variant={variant === 'primary' || variant === 'danger' ? 'white' : 'slate'}
          />
        ) : (
          icon
        )}
      </button>
    );
  },
);

IconButton.displayName = 'IconButton';
