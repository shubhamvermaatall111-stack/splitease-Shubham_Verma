import { forwardRef } from 'react';
import clsx from 'clsx';
import { AlertCircle } from 'lucide-react';

/* -------------------------------------------------------------------------- */
/*  Field wrapper (label + hint + error)                                      */
/* -------------------------------------------------------------------------- */
export function Field({ label, hint, error, required, htmlFor, className, children }) {
  return (
    <div className={clsx('w-full', className)}>
      {label && (
        <label htmlFor={htmlFor} className="label">
          {label}
          {required && <span className="ml-0.5 text-danger-500">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="field-error">
          <AlertCircle className="h-3.5 w-3.5" />
          {error}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-ink-400">{hint}</p>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Input                                                                     */
/* -------------------------------------------------------------------------- */
export const Input = forwardRef(function Input(
  { label, error, hint, icon: Icon, rightSlot, required, id, className, ...props },
  ref
) {
  const inputId = id || props.name;
  return (
    <Field label={label} hint={hint} error={error} required={required} htmlFor={inputId}>
      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
        )}
        <input
          ref={ref}
          id={inputId}
          className={clsx('input', Icon && 'pl-10', rightSlot && 'pr-10', error && 'input-error', className)}
          aria-invalid={Boolean(error)}
          {...props}
        />
        {rightSlot}
      </div>
    </Field>
  );
});

/* -------------------------------------------------------------------------- */
/*  Textarea                                                                  */
/* -------------------------------------------------------------------------- */
export const Textarea = forwardRef(function Textarea(
  { label, error, hint, required, id, className, rows = 3, ...props },
  ref
) {
  const inputId = id || props.name;
  return (
    <Field label={label} hint={hint} error={error} required={required} htmlFor={inputId}>
      <textarea
        ref={ref}
        id={inputId}
        rows={rows}
        className={clsx('input resize-none', error && 'input-error', className)}
        aria-invalid={Boolean(error)}
        {...props}
      />
    </Field>
  );
});

/* -------------------------------------------------------------------------- */
/*  Select                                                                    */
/* -------------------------------------------------------------------------- */
export const Select = forwardRef(function Select(
  { label, error, hint, required, id, className, children, ...props },
  ref
) {
  const inputId = id || props.name;
  return (
    <Field label={label} hint={hint} error={error} required={required} htmlFor={inputId}>
      <div className="relative">
        <select
          ref={ref}
          id={inputId}
          className={clsx('input cursor-pointer appearance-none pr-10', error && 'input-error', className)}
          aria-invalid={Boolean(error)}
          {...props}
        >
          {children}
        </select>
        <svg
          className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400"
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.17l3.71-3.94a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
            clipRule="evenodd"
          />
        </svg>
      </div>
    </Field>
  );
});

/* -------------------------------------------------------------------------- */
/*  Segmented control (pill toggle)                                           */
/* -------------------------------------------------------------------------- */
export function SegmentedControl({ options, value, onChange, className }) {
  return (
    <div className={clsx('inline-flex rounded-xl bg-brand-50 p-1', className)} role="tablist">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={clsx(
              'rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all duration-200',
              active ? 'bg-white text-brand-700 shadow-soft' : 'text-ink-500 hover:text-brand-600'
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
