export type ColorDomain =
  | 'sage'
  | 'lavender'
  | 'peach'
  | 'amber'
  | 'sky'
  | 'cream'
  | 'graphite';

export type SystemCategory =
  | 'cpu_gpu'
  | 'memory'
  | 'storage'
  | 'network'
  | 'thermals'
  | 'media'
  | 'launcher'
  | 'productivity'
  | 'tiling'
  | 'terminal'
  | 'notifications'
  | 'system';

export interface DomainPalette {
  id: ColorDomain;
  label: string;
  labelRu: string;
  rustVariant: string;
  container: string;
  onContainer: string;
  track: string;
  muted: string;
  outlineBg: string;
  description: string;
}

export const CANVAS_BG = '#141416';
export const CANVAS_ALT = '#161618';
export const OUTLINE_SURFACE = '#1C1C20';

export const GRID_METRICS = {
  cellPx: 48,
  gapPx: 8,
  radiusMicro: 14,
  radiusCard: 22,
  pillRadius: 9999,
  outlineStroke: 1.5,
} as const;

export const DOMAIN_ORDER: ColorDomain[] = [
  'sage',
  'lavender',
  'peach',
  'amber',
  'sky',
  'cream',
  'graphite',
];

export const DOMAIN_PALETTES: Record<ColorDomain, DomainPalette> = {
  sage: {
    id: 'sage',
    label: 'Sage',
    labelRu: 'Шалфей',
    rustVariant: 'Domain::Sage',
    container: '#B8D8BA',
    onContainer: '#18331D',
    track: '#8FB392',
    muted: 'rgba(24, 51, 29, 0.25)',
    outlineBg: '#1C1C20',
    description: 'CPU, GPU, VRAM, RAM, SSD, сеть, графики нагрузки',
  },
  lavender: {
    id: 'lavender',
    label: 'Lavender',
    labelRu: 'Лаванда',
    rustVariant: 'Domain::Lavender',
    container: '#D5C8F2',
    onContainer: '#261847',
    track: '#A897CC',
    muted: 'rgba(38, 24, 71, 0.25)',
    outlineBg: '#1C1C20',
    description: 'Приложения, аудиоплеер, waveform, звук, Wi-Fi/VPN',
  },
  peach: {
    id: 'peach',
    label: 'Peach',
    labelRu: 'Персик',
    rustVariant: 'Domain::Peach',
    container: '#F4C5B4',
    onContainer: '#471C10',
    track: '#C99583',
    muted: 'rgba(71, 28, 16, 0.25)',
    outlineBg: '#1C1C20',
    description: 'Температуры, сенсоры, уведомления, терминал',
  },
  amber: {
    id: 'amber',
    label: 'Amber',
    labelRu: 'Янтарь',
    rustVariant: 'Domain::Amber',
    container: '#F5DFB0',
    onContainer: '#3D2D04',
    track: '#CBB380',
    muted: 'rgba(61, 45, 4, 0.25)',
    outlineBg: '#1C1C20',
    description: 'Таймеры, яркость, заметки, скрипты и команды',
  },
  sky: {
    id: 'sky',
    label: 'Sky',
    labelRu: 'Небо',
    rustVariant: 'Domain::Sky',
    container: '#C5E3F6',
    onContainer: '#0E3144',
    track: '#94B7CC',
    muted: 'rgba(14, 49, 68, 0.25)',
    outlineBg: '#1C1C20',
    description: 'Тайлинг окон, календарь, чек-листы, трафик, поиск',
  },
  cream: {
    id: 'cream',
    label: 'Cream',
    labelRu: 'Крем',
    rustVariant: 'Domain::Cream',
    container: '#F4ECE4',
    onContainer: '#1E1C1A',
    track: '#CEC3B7',
    muted: 'rgba(30, 28, 26, 0.22)',
    outlineBg: '#1C1C20',
    description: 'Файлы, папки, код {}, <>, системные утилиты',
  },
  graphite: {
    id: 'graphite',
    label: 'Graphite',
    labelRu: 'Графит',
    rustVariant: 'Domain::Graphite',
    container: '#232327',
    onContainer: '#D8D8DF',
    track: '#3A3A42',
    muted: 'rgba(216, 216, 223, 0.22)',
    outlineBg: '#1C1C20',
    description: 'Неактивные микро-плитки, приватность, системный статус',
  },
};

export interface CategoryMeta {
  id: SystemCategory;
  labelRu: string;
  shortLabel: string;
  defaultDomain: ColorDomain;
  osSource: string;
}

export const CATEGORY_LIST: CategoryMeta[] = [
  { id: 'cpu_gpu', labelRu: 'CPU / GPU / NPU', shortLabel: 'CPU/GPU', defaultDomain: 'sage', osSource: '/proc/stat · NVML · PDH' },
  { id: 'memory', labelRu: 'Память и кэш', shortLabel: 'Память', defaultDomain: 'sage', osSource: '/proc/meminfo · GlobalMemoryStatusEx' },
  { id: 'storage', labelRu: 'Накопители и I/O', shortLabel: 'Диски', defaultDomain: 'sage', osSource: 'sysfs/nvme · SMART · WMI' },
  { id: 'network', labelRu: 'Сеть и трафик', shortLabel: 'Сеть', defaultDomain: 'sky', osSource: '/proc/net/dev · GetIfTable2' },
  { id: 'thermals', labelRu: 'Температуры и кулеры', shortLabel: 'Сенсоры', defaultDomain: 'peach', osSource: 'hwmon · LibreHardwareMonitor' },
  { id: 'media', labelRu: 'Аудио и медиа', shortLabel: 'Медиа', defaultDomain: 'lavender', osSource: 'PipeWire / MPRIS · WASAPI' },
  { id: 'launcher', labelRu: 'Быстрый запуск', shortLabel: 'Запуск', defaultDomain: 'lavender', osSource: 'XDG .desktop · ShellExecute' },
  { id: 'productivity', labelRu: 'Таймеры и заметки', shortLabel: 'Таймеры', defaultDomain: 'amber', osSource: 'Local Clock · ICS / Notes' },
  { id: 'tiling', labelRu: 'Тайлинг окон', shortLabel: 'Окна', defaultDomain: 'sky', osSource: 'Hyprland / Sway · DWM Snap' },
  { id: 'terminal', labelRu: 'Терминал и скрипты', shortLabel: 'Консоль', defaultDomain: 'amber', osSource: 'PTY / zsh · PowerShell' },
  { id: 'notifications', labelRu: 'Уведомления и приватность', shortLabel: 'Сигналы', defaultDomain: 'peach', osSource: 'D-Bus Notify · Toast Center' },
  { id: 'system', labelRu: 'Система и файлы', shortLabel: 'Система', defaultDomain: 'cream', osSource: 'systemd · Docker · Explorer' },
];

export const CATEGORY_MAP: Record<SystemCategory, CategoryMeta> = CATEGORY_LIST.reduce(
  (acc, c) => {
    acc[c.id] = c;
    return acc;
  },
  {} as Record<SystemCategory, CategoryMeta>,
);

export function spanPixels(units: number, cellPx: number = GRID_METRICS.cellPx, gapPx: number = GRID_METRICS.gapPx): number {
  return units * cellPx + (units - 1) * gapPx;
}
