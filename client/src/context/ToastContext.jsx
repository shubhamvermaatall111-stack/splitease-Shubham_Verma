import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { CheckCircle2, AlertTriangle, Info, X, BellRing } from 'lucide-react';
import clsx from 'clsx';

const ToastContext = createContext(null);

let idCounter = 0;

const VARIANTS = {
  success: {
    icon: CheckCircle2,
    ring: 'ring-emerald-200',
    iconColor: 'text-emerald-600',
    bar: 'bg-emerald-500',
  },
  error: {
    icon: AlertTriangle,
    ring: 'ring-danger-200',
    iconColor: 'text-danger-600',
    bar: 'bg-danger-500',
  },
  warning: {
    icon: AlertTriangle,
    ring: 'ring-amber-200',
    iconColor: 'text-amber-600',
    bar: 'bg-amber-500',
  },
  info: {
    icon: Info,
    ring: 'ring-brand-200',
    iconColor: 'text-brand-600',
    bar: 'bg-brand-500',
  },
};

function ToastViewport({ toasts, onDismiss }) {
  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] flex flex-col items-center gap-3 px-4 pt-4 sm:inset-x-auto sm:right-4 sm:items-end"
      role="region"
      aria-live="polite"
      aria-label="Notifications"
    >
      {toasts.map((toast) => {
        const variant = VARIANTS[toast.variant] || VARIANTS.info;
        const Icon = variant.icon;
        return (
          <div
            key={toast.id}
            className={clsx(
              'pointer-events-auto relative flex w-full max-w-sm items-start gap-3 overflow-hidden rounded-2xl bg-white/95 p-4 pl-5 shadow-card ring-1 backdrop-blur animate-slide-in-right',
              variant.ring
            )}
            role="status"
          >
            <span className={clsx('absolute inset-y-0 left-0 w-1.5', variant.bar)} />
            <Icon className={clsx('mt-0.5 h-5 w-5 shrink-0', variant.iconColor)} />
            <div className="min-w-0 flex-1">
              {toast.title && <p className="text-sm font-semibold text-ink-900">{toast.title}</p>}
              <p className="text-sm leading-snug text-ink-600">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="rounded-lg p-1 text-ink-400 transition-colors hover:bg-ink-100 hover:text-ink-600"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const push = useCallback(
    (variant, message, options = {}) => {
      const id = ++idCounter;
      const toast = {
        id,
        variant,
        message,
        title: options.title,
        duration: options.duration ?? 4200,
      };
      setToasts((current) => [...current, toast]);
      if (toast.duration > 0) {
        setTimeout(() => dismiss(id), toast.duration);
      }
      return id;
    },
    [dismiss]
  );

  const value = useMemo(
    () => ({
      success: (message, options) => push('success', message, options),
      error: (message, options) => push('error', message, options),
      warning: (message, options) => push('warning', message, options),
      info: (message, options) => push('info', message, options),
      dismiss,
    }),
    [push, dismiss]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used inside a <ToastProvider>');
  }
  return context;
}
