import logoImg from '../assets/images/kev_optimizer_logo_1798643535815.jpg';
import type { AppSettings, CleanerCategory, PerformanceMode } from '../types';

export const LOGO_SRC = logoImg;

export const CLEANER_CATEGORIES: CleanerCategory[] = [
  {
    id: 'win-temp',
    label: 'Archivos temporales de Windows',
    shortLabel: 'Temporales Windows',
    sizeMb: 860,
    filePath: 'C:\\Windows\\Temp\\kev_cache_01.tmp',
  },
  {
    id: 'cache',
    label: 'Archivos de caché',
    shortLabel: 'Caché',
    sizeMb: 540,
    filePath: 'C:\\Users\\Usuario\\AppData\\Local\\Temp\\shader_cache.bin',
  },
  {
    id: 'app-temp',
    label: 'Archivos temporales de aplicaciones',
    shortLabel: 'Temporales Apps',
    sizeMb: 420,
    filePath: 'C:\\Users\\Usuario\\AppData\\Roaming\\Apps\\logs_antiguos.log',
  },
  {
    id: 'browser',
    label: 'Archivos de navegación',
    shortLabel: 'Navegación',
    sizeMb: 310,
    filePath: 'C:\\Users\\Usuario\\AppData\\Local\\Edge\\Cache_Data',
  },
  {
    id: 'recycle',
    label: 'Papelera de reciclaje',
    shortLabel: 'Papelera',
    sizeMb: 389,
    filePath: 'Papelera de reciclaje (elementos temporales)',
  },
];

export const TOTAL_POSSIBLE_MB = CLEANER_CATEGORIES.reduce(
  (sum, item) => sum + item.sizeMb,
  0,
);

export const PERFORMANCE_MODES: Array<{
  id: PerformanceMode;
  title: string;
  description: string;
  tempCelsius: number;
  baseCpu: number;
  gpuPct: number;
  scoreBonus: number;
}> = [
  {
    id: 'Equilibrado',
    title: 'Modo Equilibrado',
    description: 'Balance automático entre potencia y consumo eléctrico.',
    tempCelsius: 54,
    baseCpu: 36,
    gpuPct: 44,
    scoreBonus: 0,
  },
  {
    id: 'Alto rendimiento',
    title: 'Modo Alto rendimiento',
    description: 'Máxima frecuencia de CPU y GPU para gaming y renderizado.',
    tempCelsius: 61,
    baseCpu: 48,
    gpuPct: 62,
    scoreBonus: 3,
  },
  {
    id: 'Ahorro de energía',
    title: 'Modo Ahorro de energía',
    description: 'Reduce temperaturas, ruido de ventiladores y consumo.',
    tempCelsius: 46,
    baseCpu: 22,
    gpuPct: 26,
    scoreBonus: -2,
  },
];

export const IMPROVEMENT_OPTIONS = [
  {
    id: 'close-bg',
    label: 'Cerrar procesos innecesarios',
    description: 'Libera ciclos de CPU ocupados por tareas inactivas.',
    defaultChecked: true,
  },
  {
    id: 'optimize-ram',
    label: 'Optimizar el uso de memoria RAM',
    description: 'Limpia cachés en espera sin cerrar tus aplicaciones abiertas.',
    defaultChecked: true,
  },
  {
    id: 'improve-startup',
    label: 'Mejorar el inicio de Windows',
    description: 'Pospone aplicaciones secundarias durante el arranque.',
    defaultChecked: false,
  },
];

export const DEFAULT_SETTINGS: AppSettings = {
  bgOpt: true,
  autoStart: false,
  notifications: true,
  notifyUpdates: true,
  autoClean: false,
  confirmDelete: true,
  defaultMode: 'Equilibrado',
  theme: 'neon',
  language: 'es',
};

export const INITIAL_CPU_HISTORY = [38, 42, 39, 45, 41, 37, 43, 39, 38];
export const INITIAL_RAM_HISTORY = [62, 63, 61, 64, 62, 63, 61, 62, 62];
