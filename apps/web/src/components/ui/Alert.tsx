import React from 'react';
import { AlertCircle, CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';
import { IconButton } from './IconButton';

export interface AlertProps {
  variant?: 'info' | 'success' | 'warning' | 'danger';
  title?: React.ReactNode;
  children: React.ReactNode;
  icon?: React.ReactNode;
  onClose?: () => void;
  className?: string;
}

const variantStyles = {
  info: {
    container: 'bg-status-info-bg border-status-info-border text-status-info-text',
    defaultIcon: <Info className="h-5 w-5 text-status-info shrink-0" />,
  },
  success: {
    container: 'bg-status-success-bg border-status-success-border text-status-success-text',
    defaultIcon: <CheckCircle2 className="h-5 w-5 text-status-success shrink-0" />,
  },
  warning: {
    container: 'bg-status-warning-bg border-status-warning-border text-status-warning-text',
    defaultIcon: <AlertTriangle className="h-5 w-5 text-status-warning shrink-0" />,
  },
  danger: {
    container: 'bg-status-danger-bg border-status-danger-border text-status-danger-text',
    defaultIcon: <AlertCircle className="h-5 w-5 text-status-danger shrink-0" />,
  },
};

export const Alert: React.FC<AlertProps> = ({
  variant = 'info',
  title,
  children,
  icon,
  onClose,
  className = '',
}) => {
  const style = variantStyles[variant];

  return (
    <div
      role={variant === 'danger' ? 'alert' : 'status'}
      className={`rounded-2xl border p-4 flex items-start space-x-3 text-left ${style.container} ${className}`}
    >
      <div className="mt-0.5">{icon || style.defaultIcon}</div>

      <div className="flex-1 text-sm space-y-1">
        {title && <h4 className="font-bold tracking-tight">{title}</h4>}
        <div className="opacity-90">{children}</div>
      </div>

      {onClose && (
        <IconButton
          aria-label="Dismiss alert"
          icon={<X className="h-4 w-4" />}
          size="sm"
          onClick={onClose}
          className="-mr-1.5 -mt-1.5 opacity-70 hover:opacity-100"
        />
      )}
    </div>
  );
};
