import React from 'react';

export interface FormFieldProps {
  id?: string;
  label?: string;
  required?: boolean;
  optional?: boolean;
  helperText?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  id,
  label,
  required = false,
  optional = false,
  helperText,
  error,
  children,
  className = '',
}) => {
  return (
    <div className={`space-y-1.5 text-left w-full ${className}`}>
      {label && (
        <div className="flex items-center justify-between">
          <label
            htmlFor={id}
            className="block text-xs font-semibold text-brand-navy tracking-wide uppercase"
          >
            {label}
            {required && <span className="text-status-danger ml-1">*</span>}
          </label>
          {optional && <span className="text-xs text-slate-400">Optional</span>}
        </div>
      )}

      {children}

      {error && (
        <p role="alert" className="text-xs font-medium text-status-danger">
          {error}
        </p>
      )}

      {!error && helperText && <p className="text-xs text-slate-500">{helperText}</p>}
    </div>
  );
};
