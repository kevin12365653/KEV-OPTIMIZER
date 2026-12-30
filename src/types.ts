export type ViewId = 'inicio' | 'rendimiento' | 'limpiador' | 'configuracion';

export type PerformanceMode =
  | 'Equilibrado'
  | 'Alto rendimiento'
  | 'Ahorro de energía';

export type VisualTheme = 'neon' | 'stealth';

export interface CleanerCategory {
  id: string;
  label: string;
  shortLabel: string;
  sizeMb: number;
  filePath: string;
}

export interface ToastState {
  id: number;
  message: string;
  variant: 'success' | 'error' | 'info';
}

export interface AppSettings {
  bgOpt: boolean;
  autoStart: boolean;
  notifications: boolean;
  notifyUpdates: boolean;
  autoClean: boolean;
  confirmDelete: boolean;
  defaultMode: PerformanceMode;
  theme: VisualTheme;
  language: 'es';
}

export interface PersistedAppState {
  perfMode: PerformanceMode;
  isOptimized: boolean;
  isCleaned: boolean;
  selectedCategories: string[];
  settings: AppSettings;
}
