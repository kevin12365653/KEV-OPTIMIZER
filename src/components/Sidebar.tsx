import type { ComponentType } from 'react';
import { Home, Gauge, Brush, Settings, Shield, X } from 'lucide-react';
import type { PerformanceMode, ViewId } from '../types';
import { BrandLogo } from './BrandLogo';

interface SidebarProps {
  activeView: ViewId;
  activeMode: PerformanceMode;
  mobileOpen: boolean;
  onSelectView: (view: ViewId) => void;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: ViewId;
  label: string;
  icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}> = [
  { id: 'inicio', label: 'Inicio', icon: Home },
  { id: 'rendimiento', label: 'Rendimiento', icon: Gauge },
  { id: 'limpiador', label: 'Limpiador', icon: Brush },
  { id: 'configuracion', label: 'Configuración', icon: Settings },
];

export function Sidebar({
  activeView,
  activeMode,
  mobileOpen,
  onSelectView,
  onCloseMobile,
}: SidebarProps) {
  const handleSelect = (id: ViewId) => {
    onSelectView(id);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between gap-6 p-4">
      <div className="flex flex-col gap-6">
        {/* Brand card */}
        <div className="flex items-center justify-between gap-2 px-2.5 py-2.5 rounded-xl bg-[var(--surface-container-low)] border border-[var(--outline-variant)]">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandLogo size="md" />
            <div className="min-w-0">
              <p className="font-title text-[15px] font-semibold text-[var(--on-surface)] leading-tight whitespace-nowrap truncate">
                KEV OPTIMIZER
              </p>
              <p className="font-mono text-[11px] text-[var(--bright-blue)] whitespace-nowrap">
                PRO SUITE v2.4
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Cerrar menú"
            className="lg:hidden inline-flex items-center justify-center w-7 h-7 rounded-md text-[var(--on-surface-variant)] hover:bg-[var(--surface-container-high)] hover:text-[var(--on-surface)] shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation links */}
        <nav aria-label="Navegación principal" className="flex flex-col gap-2">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeView === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelect(id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center gap-3.5 px-4 py-3 rounded-xl border text-left transition-all duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bright-blue)] ${
                  isActive
                    ? 'bg-[var(--surface-container-high)] text-[var(--on-surface)] border-[var(--bright-blue)] shadow-[0_0_16px_var(--glow-accent)]'
                    : 'bg-transparent text-[var(--on-surface-variant)] border-transparent hover:bg-[var(--surface-container)] hover:text-[var(--on-surface)] hover:border-[var(--outline-variant)]'
                }`}
              >
                <Icon
                  className={`w-[18px] h-[18px] shrink-0 ${
                    isActive ? 'text-[var(--bright-blue)]' : ''
                  }`}
                  aria-hidden={true}
                />
                <span className="font-label text-sm font-semibold whitespace-nowrap">
                  {label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Active Profile Summary */}
      <div className="rounded-xl bg-[var(--surface-container-low)] border border-[var(--outline-variant)] p-4 flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] text-[var(--bright-blue)] tracking-wide">
            PERFIL ACTIVO
          </span>
          <Shield className="w-4 h-4 text-[var(--success)] shrink-0" aria-hidden="true" />
        </div>
        <p className="font-label text-sm font-semibold text-[var(--on-surface)]">
          {activeMode}
        </p>
        <p className="text-xs text-[var(--on-surface-variant)]">
          Protección segura activa
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed left sidebar */}
      <aside className="hidden lg:flex w-60 shrink-0 bg-[var(--surface-container-lowest)] border-r border-[var(--outline-variant)] flex-col">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Menú de navegación"
        >
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-64 max-w-[82vw] bg-[var(--surface-container-lowest)] border-r border-[var(--outline-variant)] flex flex-col h-full">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
