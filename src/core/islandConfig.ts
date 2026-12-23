export type IslandStyle = 'island' | 'notch';

export type AnimationPresetId =
  | 'spring'
  | 'smooth'
  | 'silk'
  | 'snappy'
  | 'bounce'
  | 'minimal'
  | 'none';

export interface AnimationPreset {
  id: AnimationPresetId;
  labelRu: string;
  descRu: string;
  durationMs: number;
  easing: string;
}

export const ANIMATION_PRESETS: AnimationPreset[] = [
  {
    id: 'spring',
    labelRu: 'Пружина',
    descRu: 'Живой отклик с лёгким перелётом',
    durationMs: 320,
    easing: 'cubic-bezier(0.22, 1.25, 0.36, 1)',
  },
  {
    id: 'smooth',
    labelRu: 'Плавная',
    descRu: 'Классическая мягкая кривая Material',
    durationMs: 260,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
  },
  {
    id: 'silk',
    labelRu: 'Шёлк',
    descRu: 'Медленное кинематографичное раскрытие',
    durationMs: 420,
    easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
  },
  {
    id: 'snappy',
    labelRu: 'Быстрая',
    descRu: 'Мгновенная реакция без задержек',
    durationMs: 145,
    easing: 'cubic-bezier(0.2, 0, 0, 1)',
  },
  {
    id: 'bounce',
    labelRu: 'Упругая',
    descRu: 'Выраженный игривый пружинный скачок',
    durationMs: 440,
    easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  },
  {
    id: 'minimal',
    labelRu: 'Минимальная',
    descRu: 'Только мягкое проявление прозрачности',
    durationMs: 180,
    easing: 'ease-out',
  },
  {
    id: 'none',
    labelRu: 'Выключено',
    descRu: 'Мгновенное переключение (0 мс)',
    durationMs: 0,
    easing: 'linear',
  },
];

export function getAnimationPreset(id: AnimationPresetId): AnimationPreset {
  return ANIMATION_PRESETS.find((p) => p.id === id) ?? ANIMATION_PRESETS[0];
}

export type CollapsedPriorityId = 'alert' | 'pomodoro' | 'media' | 'system' | 'clock';

export interface PriorityMeta<T extends string> {
  id: T;
  labelRu: string;
  descRu: string;
}

export const COLLAPSED_PRIORITY_META: Record<CollapsedPriorityId, PriorityMeta<CollapsedPriorityId>> = {
  alert: {
    id: 'alert',
    labelRu: 'Напоминания',
    descRu: 'Активные уведомления и завершение таймера',
  },
  pomodoro: {
    id: 'pomodoro',
    labelRu: 'Помодоро',
    descRu: 'Кольцо прогресса и обратный отсчёт',
  },
  media: {
    id: 'media',
    labelRu: 'Медиа-плеер',
    descRu: 'Текущий трек, пауза и эквалайзер',
  },
  system: {
    id: 'system',
    labelRu: 'Система',
    descRu: 'Загрузка CPU и температура',
  },
  clock: {
    id: 'clock',
    labelRu: 'Часы',
    descRu: 'Компактное время и дата',
  },
};

export type IslandTabId = 'player' | 'timer' | 'system' | 'weather' | 'utilities';

export const EXPANDED_TAB_META: Record<IslandTabId, PriorityMeta<IslandTabId>> = {
  player: { id: 'player', labelRu: 'Плеер', descRu: 'Музыка, очередь и громкость' },
  timer: { id: 'timer', labelRu: 'Таймер', descRu: 'Помодоро, напоминания и заметки' },
  system: { id: 'system', labelRu: 'Система', descRu: 'Датчики ПК и микшер' },
  weather: { id: 'weather', labelRu: 'Погода', descRu: 'Прогноз и календарь' },
  utilities: { id: 'utilities', labelRu: 'Утилиты', descRu: 'Калькулятор и буфер обмена' },
};

export type TimerPlacement = 'island' | 'floating';
export type CoverShape = 'circle' | 'rounded';
export type CoverRingMode = 'both' | 'glow' | 'progress' | 'off';
export type IslandAlign = 'left' | 'center' | 'right';
export type IslandWidthPreset = 'compact' | 'normal' | 'wide';
export type EqualizerStyle = 'bars' | 'wave' | 'dots';
export type DoubleClickAction = 'toggle_play' | 'next_track' | 'open_timer' | 'none';

export interface IslandPreferences {
  style: IslandStyle; // 'island' | 'notch'
  animation: AnimationPresetId;
  notchWidthPx: number;
  islandCornerRadius: number;
  autoCollapseSec: number; // 0 = off
  showCpuInPill: boolean;
  showEqInPill: boolean;
  showSecondsInClock: boolean;
  hoverToExpand: boolean;
  openDefaultTabMode: 'priority' | 'last';
  collapsedPriority: CollapsedPriorityId[];
  collapsedEnabled: Record<CollapsedPriorityId, boolean>;
  expandedPriority: IslandTabId[];
  expandedEnabled: Record<IslandTabId, boolean>;
  timerPlacement: TimerPlacement;
  timerFocusMin: number;
  timerBreakMin: number;
  timerFloatingPos: { x: number; y: number };
  // Enhanced appearance & media controls
  coverShape: CoverShape;
  coverSpin: boolean;
  coverRingMode: CoverRingMode;
  coverGlowIntensity: number; // 0..100
  align: IslandAlign;
  topOffsetPx: number; // 0..48
  widthPreset: IslandWidthPreset;
  opacityPct: number; // 65..100
  blurPx: number; // 0..24
  borderWidthPx: number; // 0..3
  equalizerStyle: EqualizerStyle;
  showMiniProgressInPill: boolean;
  showArtistInPill: boolean;
  wheelVolume: boolean;
  doubleClickAction: DoubleClickAction;
  // Monitor integration & visibility controls
  enabled: boolean;
  monitorEdgeAnchor: boolean;
  reserveMonitorTop: boolean;
  autoHideFullscreen: boolean;
}

export const DEFAULT_ISLAND_PREFS: IslandPreferences = {
  style: 'island',
  animation: 'spring',
  notchWidthPx: 290,
  islandCornerRadius: 26,
  autoCollapseSec: 0,
  showCpuInPill: true,
  showEqInPill: true,
  showSecondsInClock: false,
  hoverToExpand: false,
  openDefaultTabMode: 'priority',
  collapsedPriority: ['alert', 'pomodoro', 'media', 'system', 'clock'],
  collapsedEnabled: {
    alert: true,
    pomodoro: true,
    media: true,
    system: true,
    clock: false,
  },
  expandedPriority: ['player', 'timer', 'system', 'weather', 'utilities'],
  expandedEnabled: {
    player: true,
    timer: true,
    system: true,
    weather: true,
    utilities: true,
  },
  timerPlacement: 'island',
  timerFocusMin: 25,
  timerBreakMin: 5,
  timerFloatingPos: { x: 24, y: 780 },
  coverShape: 'circle',
  coverSpin: true,
  coverRingMode: 'both',
  coverGlowIntensity: 80,
  align: 'center',
  topOffsetPx: 10,
  widthPreset: 'normal',
  opacityPct: 94,
  blurPx: 14,
  borderWidthPx: 1,
  equalizerStyle: 'bars',
  showMiniProgressInPill: true,
  showArtistInPill: false,
  wheelVolume: true,
  doubleClickAction: 'toggle_play',
  enabled: true,
  monitorEdgeAnchor: true,
  reserveMonitorTop: true,
  autoHideFullscreen: true,
};

export function moveItem<T>(list: T[], index: number, delta: -1 | 1): T[] {
  const target = index + delta;
  if (index < 0 || index >= list.length || target < 0 || target >= list.length) {
    return list;
  }
  const next = [...list];
  const [item] = next.splice(index, 1);
  next.splice(target, 0, item);
  return next;
}

export function sanitizeDurationMin(raw: number, fallback = 25): number {
  if (!Number.isFinite(raw)) return fallback;
  return Math.max(1, Math.min(180, Math.round(raw)));
}

export function resolveCollapsedActivity(
  prefs: Pick<IslandPreferences, 'collapsedPriority' | 'collapsedEnabled'>,
  active: {
    hasAlert: boolean;
    hasPomodoro: boolean;
    isPlaying: boolean;
    hasMedia: boolean;
  },
): CollapsedPriorityId {
  for (const id of prefs.collapsedPriority) {
    if (!prefs.collapsedEnabled[id]) continue;
    if (id === 'alert' && active.hasAlert) return 'alert';
    if (id === 'pomodoro' && active.hasPomodoro) return 'pomodoro';
    if (id === 'media' && active.hasMedia && active.isPlaying) return 'media';
    if (id === 'system') return 'system';
    if (id === 'clock') return 'clock';
  }
  // Fallbacks if nothing matched active condition
  for (const id of prefs.collapsedPriority) {
    if (prefs.collapsedEnabled[id]) {
      if (id === 'media' && active.hasMedia) return 'media';
      if (id === 'pomodoro') return 'pomodoro';
      if (id === 'system') return 'system';
      if (id === 'clock') return 'clock';
    }
  }
  return 'media';
}

export function getVisibleExpandedTabs(
  prefs: Pick<IslandPreferences, 'expandedPriority' | 'expandedEnabled'>,
): IslandTabId[] {
  const visible = prefs.expandedPriority.filter((id) => prefs.expandedEnabled[id]);
  return visible.length > 0 ? visible : ['player'];
}

export function isIslandVisible(
  prefs: Pick<IslandPreferences, 'enabled' | 'autoHideFullscreen'>,
  isFullscreen: boolean,
): boolean {
  if (!prefs.enabled) return false;
  if (prefs.autoHideFullscreen && isFullscreen) return false;
  return true;
}

export function getReservedTopPx(
  prefs: Pick<
    IslandPreferences,
    'enabled' | 'autoHideFullscreen' | 'reserveMonitorTop' | 'monitorEdgeAnchor' | 'style' | 'topOffsetPx'
  >,
  isFullscreen: boolean,
): number {
  if (!isIslandVisible(prefs, isFullscreen)) return 0;
  if (!prefs.reserveMonitorTop) return 0;
  if (prefs.style === 'notch') return 50;
  if (!prefs.monitorEdgeAnchor) return 0;
  const offset = Number.isFinite(prefs.topOffsetPx) ? Math.max(0, Math.min(48, prefs.topOffsetPx)) : 8;
  return Math.max(54, 48 + offset + 4);
}
