import { DEFAULT_FESTIVE_SETTINGS, FESTIVE_THEMES, FestiveSettings, FestiveThemeId } from './festiveConfig';
import {
  DEFAULT_ISLAND_PREFS,
  IslandPreferences,
} from './islandConfig';
import { DEFAULT_SETTINGS, DashboardSettings } from './layoutEngine';
import { DEFAULT_WALLPAPER_SETTINGS, WallpaperSettings } from './wallpaperConfig';

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function safeRecord<T extends Record<string, unknown>>(value: unknown, fallback: T): T {
  return isPlainObject(value) ? (value as T) : fallback;
}

export function safeArray<T>(value: unknown, fallback: T[]): T[] {
  return Array.isArray(value) ? (value as T[]) : fallback;
}

export function sanitizeDashboardSettings(raw: unknown): DashboardSettings {
  const obj = isPlainObject(raw) ? raw : {};
  const cellPx = typeof obj.cellPx === 'number' && Number.isFinite(obj.cellPx) ? obj.cellPx : DEFAULT_SETTINGS.cellPx;
  const gapPx = typeof obj.gapPx === 'number' && Number.isFinite(obj.gapPx) ? obj.gapPx : DEFAULT_SETTINGS.gapPx;
  const tickMs = typeof obj.tickMs === 'number' && Number.isFinite(obj.tickMs) ? obj.tickMs : DEFAULT_SETTINGS.tickMs;
  return {
    ...DEFAULT_SETTINGS,
    ...(obj as Partial<DashboardSettings>),
    cellPx: Math.max(40, Math.min(180, cellPx)),
    gapPx: Math.max(0, Math.min(32, gapPx)),
    tickMs: Math.max(250, Math.min(10000, tickMs)),
  };
}

export function sanitizeFestiveSettings(raw: unknown): FestiveSettings {
  const obj = isPlainObject(raw) ? raw : {};
  const rawTheme = obj.themeId;
  const themeId: FestiveThemeId =
    typeof rawTheme === 'string' && rawTheme in FESTIVE_THEMES
      ? (rawTheme as FestiveThemeId)
      : DEFAULT_FESTIVE_SETTINGS.themeId;
  return {
    ...DEFAULT_FESTIVE_SETTINGS,
    ...(obj as Partial<FestiveSettings>),
    themeId,
  };
}

export function sanitizeIslandPrefs(raw: unknown): IslandPreferences {
  const obj = isPlainObject(raw) ? raw : {};
  const rawCollapsedOrder = Array.isArray(obj.collapsedPriority)
    ? obj.collapsedPriority.filter((id): id is IslandPreferences['collapsedPriority'][number] =>
        DEFAULT_ISLAND_PREFS.collapsedPriority.includes(id as IslandPreferences['collapsedPriority'][number]),
      )
    : [];
  const rawExpandedOrder = Array.isArray(obj.expandedPriority)
    ? obj.expandedPriority.filter((id): id is IslandPreferences['expandedPriority'][number] =>
        DEFAULT_ISLAND_PREFS.expandedPriority.includes(id as IslandPreferences['expandedPriority'][number]),
      )
    : [];
  const rawPos = isPlainObject(obj.timerFloatingPos) ? obj.timerFloatingPos : {};
  const posX = typeof rawPos.x === 'number' && Number.isFinite(rawPos.x) ? rawPos.x : DEFAULT_ISLAND_PREFS.timerFloatingPos.x;
  const posY = typeof rawPos.y === 'number' && Number.isFinite(rawPos.y) ? rawPos.y : DEFAULT_ISLAND_PREFS.timerFloatingPos.y;

  return {
    ...DEFAULT_ISLAND_PREFS,
    ...(obj as Partial<IslandPreferences>),
    collapsedPriority:
      rawCollapsedOrder.length > 0 ? rawCollapsedOrder : DEFAULT_ISLAND_PREFS.collapsedPriority,
    expandedPriority:
      rawExpandedOrder.length > 0 ? rawExpandedOrder : DEFAULT_ISLAND_PREFS.expandedPriority,
    collapsedEnabled: {
      ...DEFAULT_ISLAND_PREFS.collapsedEnabled,
      ...(isPlainObject(obj.collapsedEnabled) ? (obj.collapsedEnabled as Partial<IslandPreferences['collapsedEnabled']>) : {}),
    },
    expandedEnabled: {
      ...DEFAULT_ISLAND_PREFS.expandedEnabled,
      ...(isPlainObject(obj.expandedEnabled) ? (obj.expandedEnabled as Partial<IslandPreferences['expandedEnabled']>) : {}),
    },
    timerFloatingPos: { x: posX, y: posY },
    enabled: typeof obj.enabled === 'boolean' ? obj.enabled : DEFAULT_ISLAND_PREFS.enabled,
    monitorEdgeAnchor:
      typeof obj.monitorEdgeAnchor === 'boolean'
        ? obj.monitorEdgeAnchor
        : DEFAULT_ISLAND_PREFS.monitorEdgeAnchor,
    reserveMonitorTop:
      typeof obj.reserveMonitorTop === 'boolean'
        ? obj.reserveMonitorTop
        : DEFAULT_ISLAND_PREFS.reserveMonitorTop,
    autoHideFullscreen:
      typeof obj.autoHideFullscreen === 'boolean'
        ? obj.autoHideFullscreen
        : DEFAULT_ISLAND_PREFS.autoHideFullscreen,
  };
}

export function sanitizeWallpaperSettings(raw: unknown): WallpaperSettings {
  const obj = isPlainObject(raw) ? raw : {};
  const rawWe = isPlainObject(obj.wallpaperEngine) ? obj.wallpaperEngine : {};
  return {
    ...DEFAULT_WALLPAPER_SETTINGS,
    ...(obj as Partial<WallpaperSettings>),
    savedUrls: Array.isArray(obj.savedUrls) ? (obj.savedUrls as WallpaperSettings['savedUrls']) : [],
    wallpaperEngine: {
      ...DEFAULT_WALLPAPER_SETTINGS.wallpaperEngine,
      ...(rawWe as Partial<WallpaperSettings['wallpaperEngine']>),
    },
  };
}
