import { Menu, Minus, Square, Copy, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface TitleBarProps {
  isMaximized: boolean;
  isNative: boolean;
  onToggleMobileNav: () => void;
  onMinimize: () => void;
  onMaximize: () => void;
  onClose: () => void;
}

export function TitleBar({
  isMaximized,
  isNative,
  onToggleMobileNav,
  onMinimize,
  onMaximize,
  onClose,
}: TitleBarProps) {
  return (
    <header
      onDoubleClick={() => {
        if (!isNative) onMaximize();
      }}
      className="window-drag h-10 shrink-0 bg-[var(--surface-container-lowest)] border-b border-[var(--outline-variant)] px-4 flex items-center justify-between gap-4 select-none"
    >
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={onToggleMobileNav}
          aria-label="Abrir navegación"
          className="window-no-drag lg:hidden inline-flex items-center justify-center w-8 h-8 rounded-md text-[var(--on-surface-variant)] hover:text-[var(--on-surface)] hover:bg-[var(--surface-container-high)] transition-colors shrink-0"
        >
          <Menu className="w-4 h-4" aria-hidden="true" />
        </button>
        <BrandLogo size="sm" />
        <span className="font-label text-xs font-semibold text-[var(--on-surface)] tracking-wider whitespace-nowrap shrink-0">
          KEV OPTIMIZER
        </span>
        <span className="hidden sm:inline font-mono text-[11px] text-[var(--on-surface-variant)] px-2 py-0.5 rounded-sm bg-[var(--surface-container)] border border-[var(--outline-variant)] whitespace-nowrap shrink-0">
          Windows 10 / 11
        </span>
      </div>

      <div className="window-no-drag flex items-center gap-1 shrink-0">
        {isNative && (
          <span className="hidden md:inline font-mono text-[11px] px-2 py-0.5 rounded-sm bg-[var(--surface-container)] border mr-2 whitespace-nowrap shrink-0 text-[var(--success)] border-[var(--success)]/40">
            PC Real · Windows
          </span>
        )}
        <button
          type="button"
          onClick={onMinimize}
          title="Minimizar"
          aria-label="Minimizar ventana"
          className="inline-flex items-center justify-center w-8 h-8 rounded-sm text-[var(--on-surface-variant)] hover:text-[var(--on-surface)] hover:bg-[var(--surface-container-high)] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bright-blue)]"
        >
          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onMaximize}
          title={isMaximized ? 'Restaurar ventana' : 'Maximizar'}
          aria-label={isMaximized ? 'Restaurar ventana' : 'Maximizar ventana'}
          className="inline-flex items-center justify-center w-8 h-8 rounded-sm text-[var(--on-surface-variant)] hover:text-[var(--on-surface)] hover:bg-[var(--surface-container-high)] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bright-blue)]"
        >
          {isMaximized ? (
            <Copy className="w-3 h-3" aria-hidden="true" />
          ) : (
            <Square className="w-3 h-3" aria-hidden="true" />
          )}
        </button>
        <button
          type="button"
          onClick={onClose}
          title="Cerrar"
          aria-label="Cerrar aplicación"
          className="inline-flex items-center justify-center w-8 h-8 rounded-sm text-[var(--on-surface-variant)] hover:text-[var(--on-error-container)] hover:bg-[var(--error-container)] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--error)]"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
