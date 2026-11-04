import React, { forwardRef, useEffect, useId, useRef } from 'react';

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: React.ReactNode;
  description?: React.ReactNode;
  error?: string;
  indeterminate?: boolean;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  (
    { label, description, error, indeterminate = false, id, disabled, className = '', ...props },
    forwardedRef,
  ) => {
    const generatedId = useId();
    const checkboxId = id || generatedId;
    const internalRef = useRef<HTMLInputElement>(null);

    // Sync indeterminate property
    useEffect(() => {
      const element = (
        forwardedRef && 'current' in forwardedRef ? forwardedRef.current : internalRef.current
      ) as HTMLInputElement | null;
      if (element) {
        element.indeterminate = indeterminate;
      }
    }, [indeterminate, forwardedRef]);

    return (
      <div className="flex items-start space-x-3 text-left">
        <div className="flex h-5 items-center">
          <input
            type="checkbox"
            ref={forwardedRef || internalRef}
            id={checkboxId}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            className={`h-4 w-4 rounded border-surface-border text-brand-blue transition-colors focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
              error ? 'border-status-danger' : ''
            } ${className}`}
            {...props}
          />
        </div>

        {(label || description) && (
          <div className="space-y-0.5 select-none">
            {label && (
              <label
                htmlFor={checkboxId}
                className={`text-sm font-medium ${
                  disabled ? 'cursor-not-allowed text-slate-400' : 'cursor-pointer text-brand-navy'
                }`}
              >
                {label}
              </label>
            )}
            {description && <p className="text-xs text-slate-500">{description}</p>}
            {error && (
              <p role="alert" className="text-xs font-medium text-status-danger">
                {error}
              </p>
            )}
          </div>
        )}
      </div>
    );
  },
);

Checkbox.displayName = 'Checkbox';
