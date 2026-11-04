import React, { forwardRef, useId } from 'react';

export interface RadioOption {
  value: string;
  label: React.ReactNode;
  description?: React.ReactNode;
  disabled?: boolean;
}

export interface RadioProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: React.ReactNode;
  description?: React.ReactNode;
}

export const Radio = forwardRef<HTMLInputElement, RadioProps>(
  ({ label, description, id, disabled, className = '', ...props }, ref) => {
    const generatedId = useId();
    const radioId = id || generatedId;

    return (
      <div className="flex items-start space-x-3 text-left">
        <div className="flex h-5 items-center">
          <input
            type="radio"
            ref={ref}
            id={radioId}
            disabled={disabled}
            className={`h-4 w-4 border-surface-border text-brand-blue transition-colors focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
            {...props}
          />
        </div>

        {(label || description) && (
          <div className="space-y-0.5 select-none">
            {label && (
              <label
                htmlFor={radioId}
                className={`text-sm font-medium ${
                  disabled ? 'cursor-not-allowed text-slate-400' : 'cursor-pointer text-brand-navy'
                }`}
              >
                {label}
              </label>
            )}
            {description && <p className="text-xs text-slate-500">{description}</p>}
          </div>
        )}
      </div>
    );
  },
);
Radio.displayName = 'Radio';

export interface RadioGroupProps {
  name: string;
  options: RadioOption[];
  value?: string;
  onChange?: (value: string) => void;
  label?: string;
  error?: string;
  orientation?: 'vertical' | 'horizontal';
  disabled?: boolean;
}

export const RadioGroup: React.FC<RadioGroupProps> = ({
  name,
  options,
  value,
  onChange,
  label,
  error,
  orientation = 'vertical',
  disabled = false,
}) => {
  return (
    <fieldset className="space-y-2 text-left" role="radiogroup">
      {label && (
        <legend className="text-xs font-semibold text-brand-navy tracking-wide uppercase">
          {label}
        </legend>
      )}

      <div className={orientation === 'horizontal' ? 'flex flex-wrap gap-4' : 'space-y-2.5'}>
        {options.map((opt) => (
          <Radio
            key={opt.value}
            name={name}
            value={opt.value}
            checked={value === opt.value}
            disabled={disabled || opt.disabled}
            label={opt.label}
            description={opt.description}
            onChange={() => onChange?.(opt.value)}
          />
        ))}
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-status-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
};
