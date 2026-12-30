import { useState } from 'react';
import {
  Cpu,
  MemoryStick,
  Gamepad2,
  HardDrive,
  Scale,
  Zap,
  Leaf,
} from 'lucide-react';
import type { PerformanceMode } from '../types';
import type { NativeTelemetry } from '../services/systemBridge';
import { IMPROVEMENT_OPTIONS, PERFORMANCE_MODES } from '../data/mockData';
import { NeonGauge } from './NeonGauge';

interface RendimientoViewProps {
  isNative: boolean;
  telemetry: NativeTelemetry | null;
  activeMode: PerformanceMode;
  cpuPct: number;
  ramPct: number;
  cpuHistory: number[];
  ramHistory: number[];
  isOptimized: boolean;
  isApplying: boolean;
  onSelectMode: (mode: PerformanceMode) => void;
  onApplyImprovements: (selectedLabels: string[]) => void;
}

function ModeIcon({ mode, active }: { mode: PerformanceMode; active: boolean }) {
  const cls = `w-5 h-5 shrink-0 ${
    active ? 'text-[var(--bright-blue)]' : 'text-[var(--on-surface-variant)]'
  }`;
  if (mode === 'Alto rendimiento') return <Zap className={cls} aria-hidden="true" />;
  if (mode === 'Ahorro de energía') return <Leaf className={cls} aria-hidden="true" />;
  return <Scale className={cls} aria-hidden="true" />;
}

export function RendimientoView({
  isNative,
  telemetry,
  activeMode,
  cpuPct,
  ramPct,
  cpuHistory,
  ramHistory,
  isOptimized,
  isApplying,
  onSelectMode,
  onApplyImprovements,
}: RendimientoViewProps) {
  const [checkedIds, setCheckedIds] = useState<string[]>(
    IMPROVEMENT_OPTIONS.filter((o) => o.defaultChecked).map((o) => o.id),
  );

  const modeInfo = PERFORMANCE_MODES.find((m) => m.id === activeMode) ?? PERFORMANCE_MODES[0];
  const perfScore = isOptimized ? 95 : Math.min(92, Math.max(78, 84 + modeInfo.scoreBonus));
  const ramTotalGb = isNative && telemetry && telemetry.ramTotalGb > 0 ? telemetry.ramTotalGb : 16.0;
  const ramGbUsed =
    isNative && telemetry && telemetry.ramUsedGb > 0
      ? telemetry.ramUsedGb.toFixed(1)
      : ((ramPct / 100) * ramTotalGb).toFixed(1);
  const diskPct = isNative && telemetry && telemetry.diskTotalGb > 0 ? telemetry.diskPct : 18;

  const toggleOption = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleApply = () => {
    const labels = IMPROVEMENT_OPTIONS.filter((o) => checkedIds.includes(o.id)).map(
      (o) => o.label,
    );
    onApplyImprovements(labels);
  };

  const cpuPoints = cpuHistory.map((v, i) => `${i * 100},${Math.max(10, 120 - v)}`).join(' ');
  const ramPoints = ramHistory.map((v, i) => `${i * 100},${Math.max(10, 120 - v)}`).join(' ');
  const cpuAreaPoints = `0,130 ${cpuPoints} 800,130`;
  const ramAreaPoints = `0,130 ${ramPoints} 800,130`;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-[28px] leading-[34px] font-bold tracking-tight text-[var(--on-surface)]">
            Rendimiento del Sistema
          </h1>
          <p className="text-sm text-[var(--on-surface-variant)] mt-0.5">
            {isNative
              ? 'Monitoreo real de tu hardware en Windows y perfiles de energía.'
              : 'Monitoreo de hardware en tiempo real y perfiles de potencia.'}
          </p>
        </div>
        <span
          className={`font-mono text-[11px] px-3 py-1.5 rounded-sm bg-[var(--surface-container)] border whitespace-nowrap shrink-0 ${
            isNative
              ? 'text-[var(--success)] border-[var(--success)]/50'
              : 'text-[var(--bright-blue)] border-[var(--electric-blue)]/50'
          }`}
        >
          {isNative ? 'TELEMETRÍA REAL ACTIVA' : 'TELEMETRÍA ACTIVA'}
        </span>
      </div>

      {/* Circular Gauge + 4 Hardware Usage Bars */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-4 rounded-2xl bg-[var(--surface-container-low)] border border-[var(--electric-blue)]/50 p-6 flex flex-col items-center justify-center gap-4 shadow-[0_0_20px_var(--glow-hero)]">
          <NeonGauge
            percentage={perfScore}
            valueLabel={`${perfScore}%`}
            subtitle="RENDIMIENTO"
          />
          <p className="text-xs text-[var(--on-surface-variant)] text-center">
            Modo actual: <span className="text-[var(--on-surface)] font-medium">{activeMode}</span>
          </p>
        </div>

        <div className="lg:col-span-8 rounded-2xl bg-[var(--surface-container-low)] border border-[var(--outline-variant)] p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* CPU */}
          <div className="rounded-xl bg-[var(--surface-container)] border border-[var(--outline-variant)] p-4 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Cpu className="w-5 h-5 text-[var(--bright-blue)] shrink-0" aria-hidden="true" />
                <span className="font-title text-[15px] font-semibold text-[var(--on-surface)] truncate">
                  Uso de CPU
                </span>
              </div>
              <span className="font-mono text-[22px] font-bold text-[var(--bright-blue)] tabular-nums shrink-0">
                {cpuPct}%
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[var(--surface-container-highest)] overflow-hidden">
              <div
                className="bar-fill h-full w-full bg-[var(--bright-blue)] rounded-full"
                style={{ transform: `scaleX(${cpuPct / 100})` }}
              />
            </div>
            <span className="text-xs text-[var(--on-surface-variant)]">
              {isNative && telemetry
                ? `${telemetry.cpuSpeedGhz > 0 ? `${telemetry.cpuSpeedGhz.toFixed(2)} GHz • ` : ''}${telemetry.cpuCores} hilos activos`
                : `${
                    activeMode === 'Alto rendimiento'
                      ? '4.65 GHz'
                      : activeMode === 'Ahorro de energía'
                        ? '3.10 GHz'
                        : '4.20 GHz'
                  } • 8 núcleos activos`}
            </span>
          </div>

          {/* RAM */}
          <div className="rounded-xl bg-[var(--surface-container)] border border-[var(--outline-variant)] p-4 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <MemoryStick className="w-5 h-5 text-[var(--bright-blue)] shrink-0" aria-hidden="true" />
                <span className="font-title text-[15px] font-semibold text-[var(--on-surface)] truncate">
                  Uso de RAM
                </span>
              </div>
              <span className="font-mono text-[22px] font-bold text-[var(--bright-blue)] tabular-nums shrink-0">
                {ramPct}%
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[var(--surface-container-highest)] overflow-hidden">
              <div
                className="bar-fill h-full w-full bg-[var(--electric-blue)] rounded-full"
                style={{ transform: `scaleX(${ramPct / 100})` }}
              />
            </div>
            <span className="text-xs text-[var(--on-surface-variant)] tabular-nums">
              {ramGbUsed} GB / {ramTotalGb.toFixed(1)} GB en uso
            </span>
          </div>

          {/* GPU */}
          <div className="rounded-xl bg-[var(--surface-container)] border border-[var(--outline-variant)] p-4 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Gamepad2 className="w-5 h-5 text-[var(--bright-blue)] shrink-0" aria-hidden="true" />
                <span className="font-title text-[15px] font-semibold text-[var(--on-surface)] truncate">
                  Uso de GPU
                </span>
              </div>
              <span className="font-mono text-[22px] font-bold text-[var(--bright-blue)] tabular-nums shrink-0">
                {modeInfo.gpuPct}%
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[var(--surface-container-highest)] overflow-hidden">
              <div
                className="bar-fill h-full w-full bg-[var(--bright-blue)] rounded-full"
                style={{ transform: `scaleX(${modeInfo.gpuPct / 100})` }}
              />
            </div>
            <span className="text-xs text-[var(--on-surface-variant)] tabular-nums">
              VRAM {((modeInfo.gpuPct / 100) * 8).toFixed(1)} GB / 8.0 GB • {modeInfo.tempCelsius + 4} °C
            </span>
          </div>

          {/* Disco */}
          <div className="rounded-xl bg-[var(--surface-container)] border border-[var(--outline-variant)] p-4 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <HardDrive className="w-5 h-5 text-[var(--bright-blue)] shrink-0" aria-hidden="true" />
                <span className="font-title text-[15px] font-semibold text-[var(--on-surface)] truncate">
                  Uso del disco
                </span>
              </div>
              <span className="font-mono text-[22px] font-bold text-[var(--success)] tabular-nums shrink-0">
                {diskPct}%
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[var(--surface-container-highest)] overflow-hidden">
              <div
                className="bar-fill h-full w-full bg-[var(--success)] rounded-full"
                style={{ transform: `scaleX(${diskPct / 100})` }}
              />
            </div>
            <span className="text-xs text-[var(--on-surface-variant)]">
              {isNative && telemetry && telemetry.diskTotalGb > 0
                ? `Disco C: • ${telemetry.diskFreeGb} GB libres de ${telemetry.diskTotalGb} GB`
                : 'NVMe SSD • Lectura 142 MB/s'}
            </span>
          </div>
        </div>
      </div>

      {/* Live Performance Chart */}
      <div className="rounded-2xl bg-[var(--surface-container-low)] border border-[var(--outline-variant)] p-6 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-title text-base font-semibold text-[var(--on-surface)]">
            Gráficos de rendimiento en tiempo real (CPU y RAM)
          </h2>
          <div className="flex items-center gap-4 text-xs font-mono">
            <span className="inline-flex items-center gap-1.5 text-[var(--bright-blue)]">
              <span className="w-2.5 h-0.5 bg-[var(--bright-blue)] inline-block" aria-hidden="true" />
              CPU {cpuPct}%
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#5c9eff]">
              <span className="w-2.5 h-0.5 bg-[var(--electric-blue)] inline-block" aria-hidden="true" />
              RAM {ramPct}%
            </span>
            <span className="hidden sm:inline text-[var(--on-surface-variant)]">
              Actualización cada 2s
            </span>
          </div>
        </div>

        <svg
          viewBox="0 0 800 130"
          preserveAspectRatio="none"
          className="w-full h-36 rounded-xl bg-[var(--surface-container)] border border-[var(--outline-variant)] p-2"
          aria-label="Gráfico de rendimiento de CPU y RAM"
        >
          <defs>
            <linearGradient id="cpuAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00A6FF" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#00A6FF" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="ramAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#006EFF" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#006EFF" stopOpacity="0" />
            </linearGradient>
          </defs>
          <line x1="0" y1="32" x2="800" y2="32" stroke="var(--outline-variant)" strokeDasharray="4 4" />
          <line x1="0" y1="65" x2="800" y2="65" stroke="var(--outline-variant)" strokeDasharray="4 4" />
          <line x1="0" y1="98" x2="800" y2="98" stroke="var(--outline-variant)" strokeDasharray="4 4" />
          <polygon fill="url(#ramAreaGrad)" points={ramAreaPoints} />
          <polygon fill="url(#cpuAreaGrad)" points={cpuAreaPoints} />
          <polyline
            fill="none"
            stroke="var(--electric-blue)"
            strokeWidth="2.5"
            strokeLinejoin="round"
            points={ramPoints}
          />
          <polyline
            fill="none"
            stroke="var(--bright-blue)"
            strokeWidth="2.5"
            strokeLinejoin="round"
            points={cpuPoints}
          />
        </svg>
      </div>

      {/* Modes + Recommended Improvements */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-6 rounded-2xl bg-[var(--surface-container-low)] border border-[var(--outline-variant)] p-6 flex flex-col gap-4">
          <h2 className="font-headline text-xl font-semibold text-[var(--on-surface)]">
            Modos de funcionamiento
          </h2>
          <div className="flex flex-col gap-2.5">
            {PERFORMANCE_MODES.map((mode) => {
              const active = activeMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => onSelectMode(mode.id)}
                  aria-pressed={active}
                  className={`rounded-xl p-4 flex items-center justify-between gap-4 text-left border transition-all duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bright-blue)] ${
                    active
                      ? 'bg-[var(--surface-container-high)] border-[var(--bright-blue)] shadow-[0_0_14px_var(--glow-accent)]'
                      : 'bg-[var(--surface-container)] border-[var(--outline-variant)] hover:border-[var(--electric-blue)]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="font-title text-[15px] font-semibold text-[var(--on-surface)]">
                      {mode.title}
                    </p>
                    <p className="text-xs text-[var(--on-surface-variant)] mt-0.5">
                      {mode.description}
                    </p>
                  </div>
                  <ModeIcon mode={mode.id} active={active} />
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6 rounded-2xl bg-[var(--surface-container-low)] border border-[var(--outline-variant)] p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-4">
            <h2 className="font-headline text-xl font-semibold text-[var(--on-surface)]">
              Mejoras recomendadas
            </h2>
            <div className="flex flex-col gap-2.5">
              {IMPROVEMENT_OPTIONS.map((opt) => {
                const checked = checkedIds.includes(opt.id);
                return (
                  <label
                    key={opt.id}
                    className={`rounded-xl bg-[var(--surface-container)] border p-4 flex items-start gap-3 cursor-pointer transition-colors ${
                      checked
                        ? 'border-[var(--electric-blue)]/80'
                        : 'border-[var(--outline-variant)] hover:border-[var(--electric-blue)]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleOption(opt.id)}
                      className="mt-0.5 h-4 w-4 rounded border-[var(--electric-blue)] bg-[var(--surface-container-highest)] accent-[var(--bright-blue)] focus:ring-[var(--bright-blue)] shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="text-sm font-medium text-[var(--on-surface)] block">
                        {opt.label}
                      </span>
                      <span className="text-xs text-[var(--on-surface-variant)] block mt-0.5">
                        {opt.description}
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={handleApply}
            disabled={isApplying}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[var(--bright-blue)] text-[var(--deep-void)] border border-[var(--bright-blue)] shadow-[0_0_20px_var(--glow-cta)] hover:shadow-[0_0_28px_var(--glow-cta-hover)] disabled:opacity-70 disabled:cursor-wait transition-all duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bright-blue)]"
          >
            <Zap className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
            <span className="font-label text-sm font-semibold">
              {isApplying ? 'Aplicando mejoras...' : 'Aplicar Mejoras'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
