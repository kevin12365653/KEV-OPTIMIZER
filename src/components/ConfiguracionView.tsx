import { RotateCcw } from 'lucide-react';
import type { AppSettings, PerformanceMode, VisualTheme } from '../types';
import { CLEANER_CATEGORIES } from '../data/mockData';
import { ToggleSwitch } from './ToggleSwitch';

interface ConfiguracionViewProps {
  settings: AppSettings;
  selectedCategories: string[];
  updateNote: string;
  isCheckingUpdates: boolean;
  onUpdateSetting: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;
  onCheckUpdates: () => void;
  onRequestReset: () => void;
}

export function ConfiguracionView({
  settings,
  selectedCategories,
  updateNote,
  isCheckingUpdates,
  onUpdateSetting,
  onCheckUpdates,
  onRequestReset,
}: ConfiguracionViewProps) {
  const activeCategories = CLEANER_CATEGORIES.filter((c) =>
    selectedCategories.includes(c.id),
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-[28px] leading-[34px] font-bold tracking-tight text-[var(--on-surface)]">
            Configuración
          </h1>
          <p className="text-sm text-[var(--on-surface-variant)] mt-0.5">
            Personaliza el comportamiento, actualizaciones y reglas seguras de KEV OPTIMIZER.
          </p>
        </div>
        <button
          type="button"
          onClick={onRequestReset}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--error-container)] text-[var(--on-error-container)] border border-[var(--error)] hover:opacity-90 transition-opacity duration-150 ease-out whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--error)]"
        >
          <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="font-label text-sm font-semibold">
            Restablecer configuración
          </span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
        {/* Opciones generales */}
        <div className="rounded-2xl bg-[var(--surface-container-low)] border border-[var(--outline-variant)] p-6 flex flex-col gap-4">
          <h2 className="font-headline text-xl font-semibold text-[var(--on-surface)]">
            Opciones generales
          </h2>

          <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-[var(--surface-container)] border border-[var(--outline-variant)]">
            <div className="min-w-0">
              <span className="text-sm font-medium text-[var(--on-surface)] block">
                Optimización en segundo plano
              </span>
              <span className="text-xs text-[var(--on-surface-variant)] block mt-0.5">
                Mantiene prioridad estable durante sesiones activas.
              </span>
            </div>
            <ToggleSwitch
              checked={settings.bgOpt}
              onChange={(val) => onUpdateSetting('bgOpt', val)}
              ariaLabel="Optimización en segundo plano"
            />
          </div>

          <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-[var(--surface-container)] border border-[var(--outline-variant)]">
            <div className="min-w-0">
              <span className="text-sm font-medium text-[var(--on-surface)] block">
                Inicio automático con Windows
              </span>
              <span className="text-xs text-[var(--on-surface-variant)] block mt-0.5">
                Abre KEV OPTIMIZER minimizado al iniciar sesión.
              </span>
            </div>
            <ToggleSwitch
              checked={settings.autoStart}
              onChange={(val) => onUpdateSetting('autoStart', val)}
              ariaLabel="Inicio automático con Windows"
            />
          </div>

          <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-[var(--surface-container)] border border-[var(--outline-variant)]">
            <div className="min-w-0">
              <span className="text-sm font-medium text-[var(--on-surface)] block">
                Notificaciones
              </span>
              <span className="text-xs text-[var(--on-surface-variant)] block mt-0.5">
                Avisos cuando haya espacio recuperable o alertas térmicas.
              </span>
            </div>
            <ToggleSwitch
              checked={settings.notifications}
              onChange={(val) => onUpdateSetting('notifications', val)}
              ariaLabel="Notificaciones"
            />
          </div>
        </div>

        {/* Actualizaciones */}
        <div className="rounded-2xl bg-[var(--surface-container-low)] border border-[var(--outline-variant)] p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-4">
            <h2 className="font-headline text-xl font-semibold text-[var(--on-surface)]">
              Actualizaciones
            </h2>

            <div className="p-4 rounded-xl bg-[var(--surface-container)] border border-[var(--outline-variant)] flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-xs text-[var(--on-surface-variant)] block">
                  Versión instalada
                </span>
                <span className="font-mono text-base font-bold text-[var(--bright-blue)]">
                  v2.4.1 (Windows 10/11 x64)
                </span>
              </div>
              <button
                type="button"
                onClick={onCheckUpdates}
                disabled={isCheckingUpdates}
                className="px-4 py-2 rounded-md bg-[var(--surface-container-high)] border border-[var(--electric-blue)] text-[var(--on-surface)] hover:border-[var(--bright-blue)] disabled:opacity-70 disabled:cursor-wait transition-colors font-label text-xs font-semibold whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bright-blue)]"
              >
                {isCheckingUpdates ? 'Comprobando...' : 'Buscar actualizaciones'}
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-[var(--surface-container)] border border-[var(--outline-variant)]">
              <div className="min-w-0">
                <span className="text-sm font-medium text-[var(--on-surface)] block">
                  Informar cuando haya nuevas versiones
                </span>
                <span className="text-xs text-[var(--on-surface-variant)] block mt-0.5">
                  Comprueba automáticamente parches de optimización.
                </span>
              </div>
              <ToggleSwitch
                checked={settings.notifyUpdates}
                onChange={(val) => onUpdateSetting('notifyUpdates', val)}
                ariaLabel="Informar cuando haya nuevas versiones"
              />
            </div>
          </div>

          <p className="text-xs text-[var(--on-surface-variant)]">{updateNote}</p>
        </div>

        {/* Ajustes de limpieza */}
        <div className="rounded-2xl bg-[var(--surface-container-low)] border border-[var(--outline-variant)] p-6 flex flex-col gap-4">
          <h2 className="font-headline text-xl font-semibold text-[var(--on-surface)]">
            Ajustes de limpieza
          </h2>

          <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-[var(--surface-container)] border border-[var(--outline-variant)]">
            <div className="min-w-0">
              <span className="text-sm font-medium text-[var(--on-surface)] block">
                Configurar limpieza automática
              </span>
              <span className="text-xs text-[var(--on-surface-variant)] block mt-0.5">
                Ejecuta limpieza segura programada cada semana.
              </span>
            </div>
            <ToggleSwitch
              checked={settings.autoClean}
              onChange={(val) => onUpdateSetting('autoClean', val)}
              ariaLabel="Configurar limpieza automática"
            />
          </div>

          <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-[var(--surface-container)] border border-[var(--outline-variant)]">
            <div className="min-w-0">
              <span className="text-sm font-medium text-[var(--on-surface)] block">
                Confirmar antes de eliminar archivos
              </span>
              <span className="text-xs text-[var(--on-surface-variant)] block mt-0.5">
                Muestra una ventana de confirmación antes de borrar.
              </span>
            </div>
            <ToggleSwitch
              checked={settings.confirmDelete}
              onChange={(val) => onUpdateSetting('confirmDelete', val)}
              ariaLabel="Confirmar antes de eliminar archivos"
            />
          </div>

          <div className="p-4 rounded-xl bg-[var(--surface-container)] border border-[var(--outline-variant)] flex flex-col gap-2">
            <span className="text-sm font-medium text-[var(--on-surface)]">
              Categorías activas para analizar
            </span>
            <p className="font-mono text-xs text-[var(--bright-blue)] leading-relaxed">
              {activeCategories.length > 0
                ? activeCategories.map((c) => c.shortLabel).join(' · ')
                : 'Ninguna seleccionada (ajusta en Limpiador)'}
            </p>
          </div>
        </div>

        {/* Opciones avanzadas */}
        <div className="rounded-2xl bg-[var(--surface-container-low)] border border-[var(--outline-variant)] p-6 flex flex-col gap-4">
          <h2 className="font-headline text-xl font-semibold text-[var(--on-surface)]">
            Opciones avanzadas
          </h2>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-[var(--on-surface)]">
              Modo de rendimiento predeterminado
            </span>
            <select
              value={settings.defaultMode}
              onChange={(e) =>
                onUpdateSetting('defaultMode', e.target.value as PerformanceMode)
              }
              className="rounded-xl bg-[var(--surface-container)] border border-[var(--outline-variant)] px-3.5 py-2.5 text-sm text-[var(--on-surface)] focus:border-[var(--bright-blue)] focus:outline-none focus:ring-2 focus:ring-[var(--bright-blue)]/40"
            >
              <option value="Equilibrado">Equilibrado</option>
              <option value="Alto rendimiento">Alto rendimiento</option>
              <option value="Ahorro de energía">Ahorro de energía</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-[var(--on-surface)]">
              Tema de la interfaz
            </span>
            <select
              value={settings.theme}
              onChange={(e) => onUpdateSetting('theme', e.target.value as VisualTheme)}
              className="rounded-xl bg-[var(--surface-container)] border border-[var(--outline-variant)] px-3.5 py-2.5 text-sm text-[var(--on-surface)] focus:border-[var(--bright-blue)] focus:outline-none focus:ring-2 focus:ring-[var(--bright-blue)]/40"
            >
              <option value="neon">Negro y Azul Neón (Predeterminado)</option>
              <option value="stealth">Azul Eléctrico Intenso</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-[var(--on-surface)]">
              Idioma
            </span>
            <select
              value={settings.language}
              onChange={() => {}}
              className="rounded-xl bg-[var(--surface-container)] border border-[var(--outline-variant)] px-3.5 py-2.5 text-sm text-[var(--on-surface)] focus:border-[var(--bright-blue)] focus:outline-none focus:ring-2 focus:ring-[var(--bright-blue)]/40"
            >
              <option value="es">Español (ES)</option>
            </select>
          </label>
        </div>
      </div>
    </div>
  );
}
