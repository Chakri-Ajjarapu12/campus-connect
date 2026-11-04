import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';

export type InputSize = 'sm' | 'md' | 'lg';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  helperText?: string;
  error?: string;
  prefixIcon?: ReactNode;
  suffixIcon?: ReactNode;
  size?: InputSize;
  inputSize?: InputSize;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      helperText,
      error,
      prefixIcon,
      suffixIcon,
      size = 'md',
      inputSize,
      id,
      className = '',
      disabled,
      required,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const errorId = `${inputId}-error`;
    const helperId = `${inputId}-helper`;

    const effectiveSize = inputSize || size;
    const sizeClasses = {
      sm: 'py-1.5 text-xs',
      md: 'py-2 text-sm',
      lg: 'py-2.5 text-base',
    }[effectiveSize];

    return (
      <div className="w-full space-y-1.5 text-left">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-semibold text-brand-navy tracking-wide uppercase"
          >
            {label}
            {required && <span className="text-status-danger ml-1">*</span>}
          </label>
        )}

        <div className="relative rounded-xl shadow-subtle flex items-center">
          {prefixIcon && (
            <div className="absolute left-3 flex items-center pointer-events-none text-slate-400">
              {prefixIcon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            required={required}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : helperText ? helperId : undefined}
            className={`w-full rounded-xl border bg-surface-pure ${sizeClasses} text-brand-navy placeholder:text-slate-400 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400 ${
              prefixIcon ? 'pl-9' : 'pl-3.5'
            } ${suffixIcon ? 'pr-9' : 'pr-3.5'} ${
              error
                ? 'border-status-danger focus-visible:ring-status-danger text-status-danger'
                : 'border-surface-border hover:border-surface-borderHover focus-visible:ring-brand-blue'
            } ${className}`}
            {...props}
          />

          {suffixIcon && (
            <div className="absolute right-3 flex items-center text-slate-400">{suffixIcon}</div>
          )}
        </div>

        {error && (
          <p id={errorId} role="alert" className="text-xs font-medium text-status-danger">
            {error}
          </p>
        )}

        {!error && helperText && (
          <p id={helperId} className="text-xs text-slate-500">
            {helperText}
          </p>
        )}
      </div>
    );
  },
);

Input.displayName = 'Input';

