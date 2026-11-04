import React from 'react';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'brand' | 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'primary' | 'default';
  size?: 'sm' | 'md';
  dot?: boolean;
}

const variantStyles = {
  brand: 'bg-brand-ice text-brand-royal border-blue-200',
  primary: 'bg-brand-ice text-brand-royal border-blue-200',
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  default: 'bg-slate-100 text-slate-700 border-slate-200',
  success: 'bg-status-success-bg text-status-success-text border-status-success-border',
  warning: 'bg-status-warning-bg text-status-warning-text border-status-warning-border',
  danger: 'bg-status-danger-bg text-status-danger-text border-status-danger-border',
  info: 'bg-status-info-bg text-status-info-text border-status-info-border',
};

const dotColors = {
  brand: 'bg-brand-blue',
  primary: 'bg-brand-blue',
  neutral: 'bg-slate-500',
  default: 'bg-slate-500',
  success: 'bg-status-success',
  warning: 'bg-status-warning',
  danger: 'bg-status-danger',
  info: 'bg-status-info',
};

const sizeStyles = {
  sm: 'text-xs px-2 py-0.5 font-medium gap-1.5',
  md: 'text-xs px-2.5 py-1 font-semibold gap-2',
};

export const Badge: React.FC<BadgeProps> = ({
  variant = 'neutral',
  size = 'md',
  dot = false,
  children,
  className = '',
  ...props
}) => {
  return (
    <span
      className={`inline-flex items-center rounded-full border transition-colors ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${dotColors[variant]} shrink-0`} />}
      <span>{children}</span>
    </span>
  );
};
