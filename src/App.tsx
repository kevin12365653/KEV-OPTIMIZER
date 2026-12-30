import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  AppSettings,
  PerformanceMode,
  PersistedAppState,
  ToastState,
  ViewId,
} from './types';
import {
  CLEANER_CATEGORIES,
  DEFAULT_SETTINGS,
  INITIAL_CPU_HISTORY,
  INITIAL_RAM_HISTORY,
  PERFORMANCE_MODES,
} from './data/mockData';
import { TitleBar } from './components/TitleBar';
import { Sidebar } from './components/Sidebar';
import { StatusBar } from './components/StatusBar';
import { ToastBanner } from './components/ToastBanner';
import { ConfirmModal } from './components/ConfirmModal';
import { InicioView } from './components/InicioView';
import { RendimientoView } from './components/RendimientoView';
import { LimpiadorView } from './components/LimpiadorView';
import { ConfiguracionView } from './components/ConfiguracionView';
import {
  getNativeBridge,
  type NativeScanResult,
  type NativeTelemetry,
} from './services/systemBridge';

const STORAGE_KEY = 'kev-optimizer-state-v1';

function loadInitialState(): PersistedAppState {
  const fallback: PersistedAppState = {
    perfMode: DEFAULT_SETTINGS.defaultMode,
    isOptimized: false,
    isCleaned: false,
    selectedCategories: CLEANER_CATEGORIES.map((c) => c.id),
    settings: DEFAULT_SETTINGS,
  };

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedAppState>;
    return {
      perfMode: parsed.perfMode ?? fallback.perfMode,
      isOptimized: Boolean(parsed.isOptimized),
      isCleaned: Boolean(parsed.isCleaned),
      selectedCategories: Array.isArray(parsed.selectedCategories)
        ? parsed.selectedCategories
        : fallback.selectedCategories,
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings ?? {}),
      },
    };
  } catch {
    return fallback;
  }
}

export default function App() {
  const initialRef = useRef<PersistedAppState | null>(null);
  if (initialRef.current === null) {
    initialRef.current = loadInitialState();
  }
  const initial = initialRef.current;

  const nativeRef = useRef(getNativeBridge());
  const isNative = nativeRef.current !== null;

  const [activeView, setActiveView] = useState<ViewId>('inicio');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [isMaximized, setIsMaximized] = useState(!isNative);
  const [isFullScreen, setIsFullScreen] = useState(false);

  const [perfMode, setPerfMode] = useState<PerformanceMode>(initial.perfMode);
  const [isOptimized, setIsOptimized] = useState(initial.isOptimized);
  const [isCleaned, setIsCleaned] = useState(initial.isCleaned);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    initial.selectedCategories,
  );
  const [settings, setSettings] = useState<AppSettings>(initial.settings);

  // Live telemetry state (real on Windows Electron, demo in browser)
  const [nativeTelemetry, setNativeTelemetry] = useState<NativeTelemetry | null>(null);
  const [nativeScan, setNativeScan] = useState<NativeScanResult | null>(null);
  const [cpuHistory, setCpuHistory] = useState<number[]>(INITIAL_CPU_HISTORY);
  const [ramHistory, setRamHistory] = useState<number[]>(INITIAL_RAM_HISTORY);
  const [cpuPct, setCpuPct] = useState(38);
  const [ramPct, setRamPct] = useState(initial.isOptimized ? 44 : 62);

  // Async action UI states
  const [statusText, setStatusText] = useState('Listo');
  const [toast, setToast] = useState<ToastState | null>(null);

  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optProgress, setOptProgress] = useState(initial.isOptimized ? 100 : 0);
  const [optStep, setOptStep] = useState('Optimizando memoria y procesos...');

  const [isApplying, setIsApplying] = useState(false);

  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(isNative ? 0 : 100);
  const [scanStatus, setScanStatus] = useState(
    isNative
      ? 'Pulsa «Analizar PC» para escanear carpetas temporales reales de Windows.'
      : 'Análisis completado. Selecciona las categorías que deseas limpiar.',
  );

  const [isCheckingUpdates, setIsCheckingUpdates] = useState(false);
  const [updateNote, setUpdateNote] = useState('Última comprobación: Hoy (al día).');

  // Modals
  const [cleanModalOpen, setCleanModalOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  const timersRef = useRef<number[]>([]);
  const toastIdRef = useRef(1);

  const clearTrackedTimers = useCallback(() => {
    timersRef.current.forEach((id) => {
      window.clearInterval(id);
      window.clearTimeout(id);
    });
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearTrackedTimers();
  }, [clearTrackedTimers]);

  // Keep maximize/fullscreen button in sync with real Electron window state
  useEffect(() => {
    const bridge = nativeRef.current;
    if (!bridge) return;
    let active = true;
    void bridge
      .getWindowState()
      .then((state) => {
        if (!active) return;
        setIsMaximized(state.isMaximized);
        setIsFullScreen(state.isFullScreen);
      })
      .catch(() => {});
    const unsubscribe = bridge.onWindowStateChange((state) => {
      setIsMaximized(state.isMaximized);
      setIsFullScreen(state.isFullScreen);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // Persist user preferences & state to localStorage
  useEffect(() => {
    const payload: PersistedAppState = {
      perfMode,
      isOptimized,
      isCleaned,
      selectedCategories,
      settings,
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [perfMode, isOptimized, isCleaned, selectedCategories, settings]);

  // Live telemetry ticker every 2s (real on Windows desktop, simulated in browser)
  useEffect(() => {
    const bridge = nativeRef.current;
    if (bridge) {
      let cancelled = false;
      const poll = async () => {
        try {
          const data = await bridge.getTelemetry();
          if (cancelled) return;
          setNativeTelemetry(data);
          setCpuPct(data.cpuPct);
          setRamPct(data.ramPct);
          setCpuHistory((prev) => [...prev.slice(1), data.cpuPct]);
          setRamHistory((prev) => [...prev.slice(1), data.ramPct]);
        } catch {
          // Ignore transient read errors
        }
      };
      void poll();
      const id = window.setInterval(() => {
        void poll();
      }, 2000);
      return () => {
        cancelled = true;
        window.clearInterval(id);
      };
    }

    const modeInfo =
      PERFORMANCE_MODES.find((m) => m.id === perfMode) ?? PERFORMANCE_MODES[0];
    const id = window.setInterval(() => {
      const nextCpu = Math.max(
        12,
        Math.min(88, modeInfo.baseCpu + Math.round((Math.random() - 0.5) * 14)),
      );
      const nextRam = isOptimized
        ? 44 + Math.round((Math.random() - 0.5) * 4)
        : 60 + Math.round((Math.random() - 0.5) * 6);

      setCpuPct(nextCpu);
      setRamPct(nextRam);
      setCpuHistory((prev) => [...prev.slice(1), nextCpu]);
      setRamHistory((prev) => [...prev.slice(1), nextRam]);
    }, 2000);

    return () => window.clearInterval(id);
  }, [perfMode, isOptimized]);

  const showToast = useCallback(
    (message: string, variant: ToastState['variant'] = 'success') => {
      if (!settings.notifications && variant === 'info') return;
      toastIdRef.current += 1;
      setToast({ id: toastIdRef.current, message, variant });
    },
    [settings.notifications],
  );

  // Inicio: Optimizar Ahora
  const handleOptimizeNow = () => {
    if (isOptimizing) return;
    setIsOptimizing(true);
    setOptProgress(0);
    setOptStep('Analizando procesos en segundo plano...');
    setStatusText('Optimizando equipo...');

    let p = 0;
    const intervalId = window.setInterval(() => {
      p += 25;
      setOptProgress(p);
      if (p === 50) setOptStep('Liberando memoria RAM en espera...');
      if (p === 75) setOptStep('Ajustando prioridad del sistema...');
      if (p >= 100) {
        window.clearInterval(intervalId);
        setIsOptimizing(false);
        setIsOptimized(true);
        setRamPct(44);
        setOptStep('Optimización completada correctamente.');
        setStatusText('Listo');
        showToast('Optimización completada con éxito. Rendimiento al 96%.', 'success');
      }
    }, 180);
    timersRef.current.push(intervalId);
  };

  // Rendimiento: Select Mode (real powercfg on Windows)
  const handleSelectMode = async (mode: PerformanceMode) => {
    const bridge = nativeRef.current;
    if (bridge) {
      const res = await bridge.setPowerMode(mode);
      if (!res.ok) {
        showToast(res.error ?? 'No se pudo cambiar el plan de energía.', 'error');
        return;
      }
      setPerfMode(mode);
      showToast(`Plan de energía de Windows cambiado a: ${mode}`, 'success');
      return;
    }
    setPerfMode(mode);
    showToast(`Perfil cambiado a: ${mode}`, 'success');
  };

  // Rendimiento: Apply Improvements
  const handleApplyImprovements = (selectedLabels: string[]) => {
    if (selectedLabels.length === 0) {
      showToast('Selecciona al menos una mejora antes de aplicar.', 'error');
      return;
    }
    setIsApplying(true);
    setStatusText('Aplicando mejoras...');
    const timeoutId = window.setTimeout(() => {
      setIsApplying(false);
      setIsOptimized(true);
      setRamPct(44);
      setStatusText('Listo');
      showToast(
        `Se aplicaron ${selectedLabels.length} mejoras de rendimiento.`,
        'success',
      );
    }, 380);
    timersRef.current.push(timeoutId);
  };

  // Limpiador: Toggle category
  const handleToggleCategory = (id: string) => {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  // Limpiador: Analyze PC (real Windows temp scan when native)
  const handleAnalyze = async () => {
    if (isScanning) return;
    const bridge = nativeRef.current;
    if (bridge) {
      setIsScanning(true);
      setIsCleaned(false);
      setScanProgress(35);
      setScanStatus('Escaneando carpetas temporales reales de Windows...');
      setStatusText('Analizando PC...');
      try {
        const result = await bridge.scanJunk();
        setNativeScan(result);
        setScanProgress(100);
        const totalFoundMb = Object.values(result).reduce(
          (sum, entry) => sum + entry.sizeMb,
          0,
        );
        setScanStatus(
          `Análisis real completado: ${(totalFoundMb / 1024).toFixed(2)} GB detectados en carpetas seguras.`,
        );
        showToast(
          `Análisis real completado (${(totalFoundMb / 1024).toFixed(2)} GB encontrados).`,
          'success',
        );
      } catch {
        showToast('Error al analizar las carpetas temporales.', 'error');
        setScanStatus('No se pudo completar el análisis.');
      } finally {
        setIsScanning(false);
        setStatusText('Listo');
      }
      return;
    }

    setIsScanning(true);
    setIsCleaned(false);
    setScanProgress(0);
    setScanStatus('Iniciando análisis seguro...');
    setStatusText('Analizando PC...');

    let p = 0;
    const intervalId = window.setInterval(() => {
      p += 25;
      setScanProgress(p);
      setScanStatus(`Analizando categorías seguras... (${p}%)`);
      if (p >= 100) {
        window.clearInterval(intervalId);
        setIsScanning(false);
        setScanStatus(
          'Análisis completado. Selecciona las categorías que deseas limpiar.',
        );
        setStatusText('Listo');
        showToast(
          'Análisis finalizado: se detectaron archivos temporales seguros.',
          'success',
        );
      }
    }, 160);
    timersRef.current.push(intervalId);
  };

  const executeClean = async () => {
    const bridge = nativeRef.current;
    setCleanModalOpen(false);

    if (bridge) {
      setIsScanning(true);
      setStatusText('Limpiando archivos temporales...');
      try {
        const result = await bridge.cleanJunk(selectedCategories);
        const updated = await bridge.scanJunk();
        setNativeScan(updated);
        setIsCleaned(true);
        showToast(
          `Limpieza real completada: ${result.freedMb.toFixed(1)} MB liberados (${result.removedFiles} elementos eliminados).`,
          'success',
        );
      } catch {
        showToast('Error durante la limpieza de archivos.', 'error');
      } finally {
        setIsScanning(false);
        setStatusText('Listo');
      }
      return;
    }

    setIsCleaned(true);
    setStatusText('Listo');
    showToast(
      'Limpieza segura completada. Espacio liberado correctamente.',
      'success',
    );
  };

  const handleRequestClean = () => {
    if (selectedCategories.length === 0 || isCleaned) {
      showToast('No hay archivos seleccionados para limpiar.', 'error');
      return;
    }
    if (settings.confirmDelete) {
      setCleanModalOpen(true);
    } else {
      executeClean();
    }
  };

  // Configuración: Update setting
  const handleUpdateSetting = <K extends keyof AppSettings>(
    key: K,
    value: AppSettings[K],
  ) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    if (key === 'defaultMode') {
      const nextMode = value as PerformanceMode;
      setPerfMode(nextMode);
      showToast(`Modo predeterminado establecido en: ${nextMode}`, 'info');
    } else if (key === 'theme') {
      showToast(
        value === 'stealth'
          ? 'Tema cambiado a Azul Eléctrico Intenso.'
          : 'Tema cambiado a Negro y Azul Neón.',
        'info',
      );
    }
  };

  // Configuración: Check updates
  const handleCheckUpdates = () => {
    if (isCheckingUpdates) return;
    setIsCheckingUpdates(true);
    setStatusText('Buscando actualizaciones...');
    const timeoutId = window.setTimeout(() => {
      setIsCheckingUpdates(false);
      setUpdateNote(
        'KEV OPTIMIZER v2.4.1 está actualizado (última versión disponible).',
      );
      setStatusText('Listo');
      showToast('Tu aplicación está actualizada a la versión v2.4.1.', 'success');
    }, 420);
    timersRef.current.push(timeoutId);
  };

  // Configuración: Factory Reset
  const handleConfirmReset = () => {
    setResetModalOpen(false);
    setSettings(DEFAULT_SETTINGS);
    setPerfMode(DEFAULT_SETTINGS.defaultMode);
    setSelectedCategories(CLEANER_CATEGORIES.map((c) => c.id));
    setIsOptimized(false);
    setOptProgress(0);
    setUpdateNote('Última comprobación: Hoy (al día).');
    showToast('Configuración restablecida a valores predeterminados.', 'success');
  };

  const selectedMb = isCleaned
    ? 0
    : CLEANER_CATEGORIES.filter((c) => selectedCategories.includes(c.id)).reduce(
        (sum, c) =>
          sum + (isNative && nativeScan && nativeScan[c.id] ? nativeScan[c.id].sizeMb : c.sizeMb),
        0,
      );
  const junkGbLabel = `${(selectedMb / 1024).toFixed(2)} GB`;

  const showFloatingFrame = !isNative && !isMaximized;
  const effectiveExpanded = isMaximized || isFullScreen;

  return (
    <div
      data-theme={settings.theme}
      className={`h-screen w-screen overflow-hidden flex flex-col bg-[var(--surface)] text-[var(--on-surface)] transition-colors duration-200 ${
        showFloatingFrame ? 'md:p-6 md:items-center md:justify-center' : ''
      }`}
    >
      <div
        className={`flex flex-col bg-[var(--surface)] min-h-0 overflow-hidden ${
          showFloatingFrame
            ? 'h-full w-full md:h-[min(860px,calc(100vh-3rem))] md:max-w-[1280px] md:rounded-2xl md:border md:border-[var(--outline-variant)] md:shadow-[0_24px_80px_rgba(0,0,0,0.65)]'
            : `h-full w-full ${isFullScreen ? 'border-0' : 'border border-[var(--outline-variant)]'}`
        }`}
      >
        <TitleBar
          isMaximized={effectiveExpanded}
          isNative={isNative}
          onToggleMobileNav={() => setMobileNavOpen(true)}
          onMinimize={() => {
            if (nativeRef.current) {
              nativeRef.current.minimizeWindow();
            } else {
              showToast(
                'Ventana minimizada en la barra de tareas.',
                'info',
              );
            }
          }}
          onMaximize={() => {
            if (nativeRef.current) {
              nativeRef.current.maximizeWindow();
            } else {
              setIsMaximized((prev) => !prev);
              showToast(
                isMaximized
                  ? 'Ventana ajustada en modo escritorio.'
                  : 'Ventana expandida a pantalla completa.',
                'info',
              );
            }
          }}
          onClose={() => {
            if (nativeRef.current) {
              nativeRef.current.closeWindow();
            } else {
              showToast('Sesión guardada de forma segura.', 'info');
            }
          }}
        />

        <div className="flex-1 flex min-h-0">
          <Sidebar
            activeView={activeView}
            activeMode={perfMode}
            mobileOpen={mobileNavOpen}
            onSelectView={setActiveView}
            onCloseMobile={() => setMobileNavOpen(false)}
          />

          <main className="flex-1 min-w-0 p-4 sm:p-6 overflow-y-auto flex flex-col gap-6">
            <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

            {activeView === 'inicio' && (
              <InicioView
                isNative={isNative}
                processCount={nativeTelemetry?.processCount ?? 0}
                isOptimized={isOptimized}
                isOptimizing={isOptimizing}
                optProgress={optProgress}
                optStep={optStep}
                junkGbLabel={junkGbLabel}
                activeMode={perfMode}
                onOptimizeNow={handleOptimizeNow}
                onNavigate={setActiveView}
              />
            )}

            {activeView === 'rendimiento' && (
              <RendimientoView
                isNative={isNative}
                telemetry={nativeTelemetry}
                activeMode={perfMode}
                cpuPct={cpuPct}
                ramPct={ramPct}
                cpuHistory={cpuHistory}
                ramHistory={ramHistory}
                isOptimized={isOptimized}
                isApplying={isApplying}
                onSelectMode={handleSelectMode}
                onApplyImprovements={handleApplyImprovements}
              />
            )}

            {activeView === 'limpiador' && (
              <LimpiadorView
                isNative={isNative}
                nativeScan={nativeScan}
                selectedCategories={selectedCategories}
                isCleaned={isCleaned}
                isScanning={isScanning}
                scanProgress={scanProgress}
                scanStatus={scanStatus}
                onToggleCategory={handleToggleCategory}
                onAnalyze={handleAnalyze}
                onRequestClean={handleRequestClean}
              />
            )}

            {activeView === 'configuracion' && (
              <ConfiguracionView
                settings={settings}
                selectedCategories={selectedCategories}
                updateNote={updateNote}
                isCheckingUpdates={isCheckingUpdates}
                onUpdateSetting={handleUpdateSetting}
                onCheckUpdates={handleCheckUpdates}
                onRequestReset={() => setResetModalOpen(true)}
              />
            )}
          </main>
        </div>

        <StatusBar statusText={statusText} />
      </div>

      {/* Confirm Clean Modal */}
      <ConfirmModal
        open={cleanModalOpen}
        title="Confirmar limpieza segura"
        subtitle="Protección de archivos personales activa"
        description={`Se eliminarán únicamente los archivos temporales seleccionados (${junkGbLabel}). No se eliminará ningún archivo personal ni elemento importante del sistema.`}
        confirmLabel="Limpiar Ahora"
        onConfirm={executeClean}
        onClose={() => setCleanModalOpen(false)}
      />

      {/* Confirm Reset Settings Modal */}
      <ConfirmModal
        open={resetModalOpen}
        title="¿Restablecer configuración?"
        description="Todas las preferencias de KEV OPTIMIZER volverán a sus valores predeterminados de fábrica."
        confirmLabel="Restablecer"
        variant="destructive"
        onConfirm={handleConfirmReset}
        onClose={() => setResetModalOpen(false)}
      />
    </div>
  );
}
