import { Zap, Brush, Trash2, Cpu, Rocket, Thermometer } from 'lucide-react';
import type { PerformanceMode, ViewId } from '../types';
import { PERFORMANCE_MODES } from '../data/mockData';
import { BrandLogo } from './BrandLogo';
import { NeonGauge } from './NeonGauge';

interface InicioViewProps {
  isNative: boolean;
  processCount: number;
  isOptimized: boolean;
  isOptimizing: boolean;
  optProgress: number;
  optStep: string;
  junkGbLabel: string;
  activeMode: PerformanceMode;
  onOptimizeNow: () => void;
  onNavigate: (view: ViewId) => void;
}

export function InicioView({
  isNative,
  processCount,
  isOptimized,
  isOptimizing,
  optProgress,
  optStep,
  junkGbLabel,
  activeMode,
  onOptimizeNow,
  onNavigate,
}: InicioViewProps) {
  const modeInfo = PERFORMANCE_MODES.find((m) => m.id === activeMode) ?? PERFORMANCE_MODES[0];
  const score = isOptimized ? 96 : Math.min(92, Math.max(76, 82 + modeInfo.scoreBonus));

  return (
    <div className="flex flex-col gap-6">
      {/* Hero Banner + Circular Gauge */}
      <div className="rounded-2xl bg-[var(--surface-container-low)] border border-[var(--electric-blue)]/60 p-6 shadow-[0_0_24px_var(--glow-hero)] grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-4 flex flex-col items-center justify-center">
          <NeonGauge
            percentage={score}
            valueLabel={`${score}%`}
            subtitle="RENDIMIENTO"
          />
        </div>

        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="flex items-center gap-4">
            <BrandLogo size="lg" />
            <div className="min-w-0">
              <h1 className="font-headline text-[28px] leading-[34px] font-bold tracking-tight text-[var(--on-surface)]">
                KEV OPTIMIZER
              </h1>
              <p className="text-xs text-[var(--bright-blue)]">
                {isNative
                  ? 'Centro de control y optimización en vivo para tu PC'
                  : 'Centro de control y optimización del sistema'}
              </p>
            </div>
          </div>

          <p className="text-[15px] leading-[22px] text-[var(--on-surface-variant)] max-w-prose">
            {isOptimized
              ? '¡Equipo optimizado! La memoria RAM y los procesos en segundo plano están funcionando al máximo nivel.'
              : 'Tu equipo funciona correctamente, pero detectamos archivos temporales acumulados y procesos en segundo plano que puedes liberar con un clic.'}
          </p>

          {(isOptimizing || (isOptimized && optProgress === 100)) && (
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-[var(--bright-blue)]">{optStep}</span>
                <span className="font-mono text-xs text-[var(--on-surface)] tabular-nums">
                  {optProgress}%
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-[var(--surface-container-highest)] overflow-hidden">
                <div
                  className="bar-fill h-full w-full bg-[var(--bright-blue)] rounded-full"
                  style={{ transform: `scaleX(${optProgress / 100})` }}
                />
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={onOptimizeNow}
              disabled={isOptimizing}
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-[var(--bright-blue)] text-[var(--deep-void)] border border-[var(--bright-blue)] shadow-[0_0_22px_var(--glow-cta)] hover:shadow-[0_0_30px_var(--glow-cta-hover)] disabled:opacity-70 disabled:cursor-wait transition-all duration-150 ease-out whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bright-blue)]"
            >
              <Zap className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
              <span className="font-label text-sm font-semibold">
                {isOptimizing ? 'Optimizando...' : 'Optimizar Ahora'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('limpiador')}
              className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl bg-[var(--surface-container-high)] text-[var(--on-surface)] border border-[var(--electric-blue)] hover:border-[var(--bright-blue)] transition-colors duration-150 ease-out whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bright-blue)]"
            >
              <Brush className="w-[18px] h-[18px] text-[var(--bright-blue)] shrink-0" aria-hidden="true" />
              <span className="font-label text-sm font-semibold">Ir al Limpiador</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
        <article className="h-full rounded-xl bg-[var(--surface-container)] border border-[var(--outline-variant)] p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-[15px] font-semibold text-[var(--on-surface)]">
              Archivos basura
            </h2>
            <Trash2 className="w-5 h-5 text-[var(--bright-blue)] shrink-0" aria-hidden="true" />
          </div>
          <div>
            <p className="font-mono text-[22px] leading-[28px] font-bold text-[var(--on-surface)] tabular-nums">
              {junkGbLabel}
            </p>
            <p className="text-xs text-[var(--on-surface-variant)] mt-0.5">
              {junkGbLabel === '0.00 GB'
                ? 'Sistema limpio y protegido'
                : 'Listos para limpiar de forma segura'}
            </p>
          </div>
        </article>

        <article className="h-full rounded-xl bg-[var(--surface-container)] border border-[var(--outline-variant)] p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-[15px] font-semibold text-[var(--on-surface)]">
              Procesos en segundo plano
            </h2>
            <Cpu className="w-5 h-5 text-[var(--bright-blue)] shrink-0" aria-hidden="true" />
          </div>
          <div>
            <p className="font-mono text-[22px] leading-[28px] font-bold text-[var(--on-surface)] tabular-nums">
              {isNative && processCount > 0
                ? `${processCount} activos`
                : isOptimized
                  ? '7 activos'
                  : '14 activos'}
            </p>
            <p className="text-xs text-[var(--on-surface-variant)] mt-0.5">
              {isOptimized ? 'Consumo optimizado de memoria' : 'Consumo moderado de memoria'}
            </p>
          </div>
        </article>

        <article className="h-full rounded-xl bg-[var(--surface-container)] border border-[var(--outline-variant)] p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-[15px] font-semibold text-[var(--on-surface)]">
              Inicio rápido
            </h2>
            <Rocket className="w-5 h-5 text-[var(--bright-blue)] shrink-0" aria-hidden="true" />
          </div>
          <div>
            <p className="font-mono text-[22px] leading-[28px] font-bold text-[var(--on-surface)] tabular-nums">
              6 apps
            </p>
            <p className="text-xs text-[var(--on-surface-variant)] mt-0.5">
              Programas configurados al arranque
            </p>
          </div>
        </article>

        <article className="h-full rounded-xl bg-[var(--surface-container)] border border-[var(--outline-variant)] p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-[15px] font-semibold text-[var(--on-surface)]">
              Temperatura de CPU
            </h2>
            <Thermometer className="w-5 h-5 text-[var(--success)] shrink-0" aria-hidden="true" />
          </div>
          <div>
            <p className="font-mono text-[22px] leading-[28px] font-bold text-[var(--success)] tabular-nums">
              {modeInfo.tempCelsius} °C
            </p>
            <p className="text-xs text-[var(--on-surface-variant)] mt-0.5">
              Rango térmico óptimo
            </p>
          </div>
        </article>
      </div>

      {/* Recommendations Panel */}
      <div className="rounded-2xl bg-[var(--surface-container-low)] border border-[var(--outline-variant)] p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-headline text-xl font-semibold text-[var(--on-surface)]">
              Recomendaciones para mejorar el rendimiento
            </h2>
            <p className="text-xs text-[var(--on-surface-variant)] mt-0.5">
              Acciones rápidas sugeridas según el estado actual de tu equipo.
            </p>
          </div>
          <span className="font-mono text-[11px] text-[var(--bright-blue)] px-2.5 py-1 rounded-sm bg-[var(--surface-container)] border border-[var(--electric-blue)]/50 whitespace-nowrap shrink-0">
            3 SUGERENCIAS
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          <article className="h-full rounded-xl bg-[var(--surface-container)] border border-[var(--outline-variant)] p-4 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <h3 className="font-title text-base font-semibold text-[var(--on-surface)]">
                Liberar caché temporal
              </h3>
              <p className="text-xs leading-relaxed text-[var(--on-surface-variant)]">
                Recupera espacio eliminando archivos temporales de Windows y navegadores.
              </p>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => onNavigate('limpiador')}
                className="px-4 py-2 rounded-md bg-[var(--surface-container-high)] border border-[var(--electric-blue)] text-[var(--on-surface)] hover:border-[var(--bright-blue)] transition-colors font-label text-xs font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bright-blue)]"
              >
                Analizar
              </button>
            </div>
          </article>

          <article className="h-full rounded-xl bg-[var(--surface-container)] border border-[var(--outline-variant)] p-4 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <h3 className="font-title text-base font-semibold text-[var(--on-surface)]">
                Activar modo Alto rendimiento
              </h3>
              <p className="text-xs leading-relaxed text-[var(--on-surface-variant)]">
                Prioriza la respuesta del procesador y tarjeta gráfica en juegos exigentes.
              </p>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => onNavigate('rendimiento')}
                className="px-4 py-2 rounded-md bg-[var(--surface-container-high)] border border-[var(--electric-blue)] text-[var(--on-surface)] hover:border-[var(--bright-blue)] transition-colors font-label text-xs font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bright-blue)]"
              >
                Configurar
              </button>
            </div>
          </article>

          <article className="h-full rounded-xl bg-[var(--surface-container)] border border-[var(--outline-variant)] p-4 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <h3 className="font-title text-base font-semibold text-[var(--on-surface)]">
                Automatizar limpieza
              </h3>
              <p className="text-xs leading-relaxed text-[var(--on-surface-variant)]">
                Programa limpiezas semanales seguras sin intervención manual.
              </p>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => onNavigate('configuracion')}
                className="px-4 py-2 rounded-md bg-[var(--surface-container-high)] border border-[var(--electric-blue)] text-[var(--on-surface)] hover:border-[var(--bright-blue)] transition-colors font-label text-xs font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bright-blue)]"
              >
                Ajustar
              </button>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
