import type { PerformanceMode } from '../types';

export interface NativeTelemetry {
  cpuPct: number;
  cpuCores: number;
  cpuSpeedGhz: number;
  cpuModel: string;
  ramPct: number;
  ramUsedGb: number;
  ramTotalGb: number;
  diskPct: number;
  diskFreeGb: number;
  diskTotalGb: number;
  processCount: number;
  uptimeHours: number;
}

export interface NativeCategoryScan {
  sizeMb: number;
  files: number;
  paths: string[];
}

export type NativeScanResult = Record<string, NativeCategoryScan>;

export interface NativeCleanResult {
  freedMb: number;
  removedFiles: number;
}

export interface NativeWindowState {
  isMaximized: boolean;
  isFullScreen: boolean;
}

export interface KevNativeBridge {
  isDesktop: boolean;
  getTelemetry: () => Promise<NativeTelemetry>;
  scanJunk: () => Promise<NativeScanResult>;
  cleanJunk: (categoryIds: string[]) => Promise<NativeCleanResult>;
  setPowerMode: (mode: PerformanceMode) => Promise<{ ok: boolean; error?: string }>;
  getWindowState: () => Promise<NativeWindowState>;
  minimizeWindow: () => void;
  maximizeWindow: () => void;
  toggleFullscreen: () => void;
  closeWindow: () => void;
  onWindowStateChange: (callback: (state: NativeWindowState) => void) => () => void;
}

declare global {
  interface Window {
    kevNative?: KevNativeBridge;
  }
}

export function getNativeBridge(): KevNativeBridge | null {
  if (typeof window !== 'undefined' && window.kevNative?.isDesktop) {
    return window.kevNative;
  }
  return null;
}
