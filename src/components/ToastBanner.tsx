import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import type { ToastState } from '../types';

interface ToastBannerProps {
  toast: ToastState | null;
  onDismiss: () => void;
}

export function ToastBanner({ toast, onDismiss }: ToastBannerProps) {
  if (!toast) return null;

  const isError = toast.variant === 'error';
  const isInfo = toast.variant === 'info';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`rounded-xl bg-[var(--surface-container-high)] border px-4 py-3 flex items-center justify-between gap-4 shadow-[0_0_20px_var(--glow-accent)] ${
        isError ? 'border-[var(--error)]' : 'border-[var(--bright-blue)]'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {isError ? (
          <AlertCircle className="w-5 h-5 text-[var(--error)] shrink-0" aria-hidden="true" />
        ) : isInfo ? (
          <Info className="w-5 h-5 text-[var(--bright-blue)] shrink-0" aria-hidden="true" />
        ) : (
          <CheckCircle2 className="w-5 h-5 text-[var(--success)] shrink-0" aria-hidden="true" />
        )}
        <span className="text-sm text-[var(--on-surface)]">{toast.message}</span>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Cerrar aviso"
        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--on-surface-variant)] hover:text-[var(--on-surface)] hover:bg-[var(--surface-container)] transition-colors shrink-0"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}
