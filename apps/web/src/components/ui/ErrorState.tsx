import React from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';
import { Button } from './Button';

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  action?: React.ReactNode;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Something went wrong',
  message,
  onRetry,
  action,
  className = '',
}) => {
  return (
    <div
      role="alert"
      className={`flex flex-col items-center justify-center p-8 sm:p-12 text-center rounded-2xl border border-rose-200 bg-rose-50/50 ${className}`}
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-status-danger border border-rose-200 mb-4">
        <AlertCircle className="h-7 w-7" />
      </div>

      <h4 className="text-base font-bold text-rose-950">{title}</h4>
      <p className="mt-1.5 max-w-sm text-sm text-rose-700 leading-relaxed">{message}</p>

      {(onRetry || action) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {onRetry && (
            <Button
              variant="outline"
              size="sm"
              onClick={onRetry}
              leftIcon={<RotateCcw className="h-4 w-4" />}
            >
              Try Again
            </Button>
          )}
          {action}
        </div>
      )}
    </div>
  );
};
