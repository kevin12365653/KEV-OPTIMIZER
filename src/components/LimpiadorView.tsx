import { Search, Brush, CheckCircle2, FileText } from 'lucide-react';
import type { NativeScanResult } from '../services/systemBridge';
import { CLEANER_CATEGORIES, TOTAL_POSSIBLE_MB } from '../data/mockData';
import { NeonGauge } from './NeonGauge';

interface LimpiadorViewProps {
  isNative: boolean;
  nativeScan: NativeScanResult | null;
  selectedCategories: string[];
  isCleaned: boolean;
  isScanning: boolean;
  scanProgress: number;
  scanStatus: string;
  onToggleCategory: (id: string) => void;
  onAnalyze: () => void;
  onRequestClean: () => void;
}

export function LimpiadorView({
  isNative,
  nativeScan,
  selectedCategories,
  isCleaned,
  isScanning,
  scanProgress,
  scanStatus,
  onToggleCategory,
  onAnalyze,
  onRequestClean,
}: LimpiadorViewProps) {
  const categories = CLEANER_CATEGORIES.map((cat) => {
    if (isNative && nativeScan && nativeScan[cat.id]) {
      const scan = nativeScan[cat.id];
      return {
        ...cat,
        sizeMb: scan.sizeMb,
        filePath: scan.paths[0] ?? cat.filePath,
        fileCount: scan.files,
      };
    }
    return { ...cat, fileCount: 1 };
  });

  const visibleItems = isCleaned
    ? []
    : categories.filter((cat) => selectedCategories.includes(cat.id));

  const maxMb = isNative
    ? Math.max(
        1,
        categories.reduce((sum, item) => sum + item.sizeMb, 0),
      )
    : TOTAL_POSSIBLE_MB;

  const totalMb = visibleItems.reduce((sum, item) => sum + item.sizeMb, 0);
  const totalGbLabel = `${(totalMb / 1024).toFixed(2)} GB`;
  const gaugePct = totalMb === 0 ? 0 : Math.min(100, (totalMb / maxMb) * 100);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-[28px] leading-[34px] font-bold tracking-tight text-[var(--on-surface)]">
            Limpiador del Sistema
          </h1>
          <p className="text-sm text-[var(--on-surface-variant)] mt-0.5">
            Analiza y libera espacio de forma segura sin eliminar archivos personales ni del sistema.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onAnalyze}
            disabled={isScanning}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[var(--surface-container-high)] text-[var(--on-surface)] border border-[var(--electric-blue)] hover:border-[var(--bright-blue)] disabled:opacity-70 disabled:cursor-wait transition-colors duration-150 ease-out whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bright-blue)]"
          >
            <Search className="w-[18px] h-[18px] text-[var(--bright-blue)] shrink-0" aria-hidden="true" />
            <span className="font-label text-sm font-semibold">
              {isScanning ? 'Analizando...' : 'Analizar PC'}
            </span>
          </button>

          <button
            type="button"
            onClick={onRequestClean}
            disabled={isScanning}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[var(--bright-blue)] text-[var(--deep-void)] border border-[var(--bright-blue)] shadow-[0_0_18px_var(--glow-cta)] hover:shadow-[0_0_26px_var(--glow-cta-hover)] disabled:opacity-70 transition-all duration-150 ease-out whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bright-blue)]"
          >
            <Brush className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
            <span className="font-label text-sm font-semibold">Limpiar Ahora</span>
          </button>
        </div>
      </div>

      {/* Circular Gauge + Scan Progress */}
      <div className="rounded-2xl bg-[var(--surface-container-low)] border border-[var(--electric-blue)]/50 p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center shadow-[0_0_20px_var(--glow-hero)]">
        <div className="lg:col-span-4 flex flex-col items-center justify-center">
          <NeonGauge
            percentage={gaugePct}
            valueLabel={totalGbLabel}
            subtitle="RECUPERABLE"
            sizeClass="w-40 h-40"
            valueClassName="font-mono text-[22px] leading-[28px] font-bold"
          />
        </div>

        <div className="lg:col-span-8 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-base font-semibold text-[var(--on-surface)]">
              Progreso del análisis
            </h2>
            <span className="font-mono text-xs text-[var(--bright-blue)] tabular-nums">
              {scanProgress}%
            </span>
          </div>
          <div className="h-3 w-full rounded-full bg-[var(--surface-container-highest)] overflow-hidden">
            <div
              className="bar-fill h-full w-full bg-[var(--bright-blue)] rounded-full"
              style={{ transform: `scaleX(${scanProgress / 100})` }}
            />
          </div>
          <p className="text-sm text-[var(--on-surface-variant)]">{scanStatus}</p>
        </div>
      </div>

      {/* Categories + Found Files List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-5 rounded-2xl bg-[var(--surface-container-low)] border border-[var(--outline-variant)] p-6 flex flex-col gap-4">
          <h2 className="font-title text-base font-semibold text-[var(--on-surface)]">
            Categorías de limpieza
          </h2>
          <div className="flex flex-col gap-2.5">
            {categories.map((cat) => {
              const checked = selectedCategories.includes(cat.id);
              return (
                <label
                  key={cat.id}
                  className={`rounded-xl bg-[var(--surface-container)] border p-3.5 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                    checked
                      ? 'border-[var(--electric-blue)]/80'
                      : 'border-[var(--outline-variant)] hover:border-[var(--electric-blue)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleCategory(cat.id)}
                      className="h-4 w-4 rounded border-[var(--electric-blue)] bg-[var(--surface-container-highest)] accent-[var(--bright-blue)] focus:ring-[var(--bright-blue)] shrink-0"
                    />
                    <span className="text-sm text-[var(--on-surface)] truncate">
                      {cat.label}
                    </span>
                  </div>
                  <span className="font-mono text-xs text-[var(--bright-blue)] tabular-nums shrink-0">
                    {isCleaned ? '0 MB' : `${cat.sizeMb} MB`}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl bg-[var(--surface-container-low)] border border-[var(--outline-variant)] p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-base font-semibold text-[var(--on-surface)]">
              Lista de archivos encontrados
            </h2>
            <span className="font-mono text-xs text-[var(--on-surface-variant)] tabular-nums whitespace-nowrap">
              {visibleItems.length} {visibleItems.length === 1 ? 'categoría' : 'categorías'}
            </span>
          </div>

          <div className="flex flex-col gap-2.5 flex-1">
            {visibleItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center gap-2 rounded-xl bg-[var(--surface-container)] border border-[var(--outline-variant)] p-8 flex-1 min-h-[180px]">
                <CheckCircle2
                  className={`w-8 h-8 ${
                    isCleaned ? 'text-[var(--success)]' : 'text-[var(--bright-blue)]'
                  }`}
                  aria-hidden="true"
                />
                <p className="text-sm text-[var(--on-surface-variant)] max-w-sm">
                  {isCleaned
                    ? 'Tu equipo está limpio. Pulsa «Analizar PC» para volver a comprobar.'
                    : 'Selecciona al menos una categoría para ver los archivos detectados.'}
                </p>
              </div>
            ) : (
              visibleItems.map((file) => (
                <div
                  key={file.id}
                  className="rounded-xl bg-[var(--surface-container)] border border-[var(--outline-variant)] px-4 py-3 flex items-center justify-between gap-4 hover:border-[var(--electric-blue)]/60 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText
                      className="w-4 h-4 text-[var(--on-surface-variant)] shrink-0"
                      aria-hidden="true"
                    />
                    <span className="font-mono text-xs text-[var(--on-surface)] truncate">
                      {file.filePath}
                    </span>
                  </div>
                  <span className="font-mono text-xs text-[var(--bright-blue)] tabular-nums shrink-0">
                    {file.sizeMb} MB
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
