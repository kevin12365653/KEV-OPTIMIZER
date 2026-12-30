import { useEffect } from 'react';
import { X } from 'lucide-react';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  subtitle?: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  variant?: 'default' | 'destructive';
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmModal({
  open,
  title,
  subtitle,
  description,
  confirmLabel,
  cancelLabel = 'Cancelar',
  variant = 'default',
  onConfirm,
  onClose,
}: ConfirmModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const isDestructive = variant === 'destructive';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[2px]"
      role="presentation"
      onClick={onClose}
    >
      <div
        role={isDestructive ? 'alertdialog' : 'dialog'}
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-md rounded-2xl bg-[var(--surface-container-low)] p-6 text-[var(--on-surface)] border ${
          isDestructive
            ? 'border-[var(--error)] shadow-[0_0_28px_rgba(147,0,10,0.35)]'
            : 'border-[var(--bright-blue)] shadow-[0_0_32px_rgba(0,110,255,0.3)]'
        }`}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2
              id="confirm-modal-title"
              className="font-title text-base font-semibold text-[var(--on-surface)]"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-xs text-[var(--bright-blue)]">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar diálogo"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--on-surface-variant)] hover:bg-[var(--surface-container-high)] hover:text-[var(--on-surface)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bright-blue)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mb-6 text-sm leading-relaxed text-[var(--on-surface-variant)]">
          {description}
        </p>

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="whitespace-nowrap shrink-0 rounded-md border border-[var(--outline-variant)] bg-[var(--surface-container-high)] px-4 py-2 font-label text-sm font-semibold text-[var(--on-surface)] hover:border-[var(--electric-blue)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bright-blue)]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`whitespace-nowrap shrink-0 rounded-md px-4 py-2 font-label text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bright-blue)] ${
              isDestructive
                ? 'border border-[var(--error)] bg-[var(--error-container)] text-[var(--on-error-container)] hover:opacity-90'
                : 'border border-[var(--bright-blue)] bg-[var(--bright-blue)] text-[var(--deep-void)] shadow-[0_0_16px_var(--glow-cta)] hover:shadow-[0_0_24px_var(--glow-cta-hover)]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
