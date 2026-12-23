import React, { useEffect, useMemo, useState } from 'react';
import { Move, Search, Shapes, ShieldCheck, X } from 'lucide-react';
import {
  build500Widgets,
  filterWidgets,
  getCatalogStats,
  WidgetSpec,
} from './core/catalog500';
import {
  DEFAULT_SETTINGS,
  DashboardSettings,
  WidgetOverride,
} from './core/layoutEngine';
import {
  DEFAULT_LAUNCHER_APPS,
  findLauncherAppByWidget,
  LauncherApp,
} from './core/launcherApps';
import {
  CATEGORY_LIST,
  ColorDomain,
  DOMAIN_ORDER,
  DOMAIN_PALETTES,
  SystemCategory,
} from './core/theme';
import { ActiveView, TopBar } from './components/TopBar';
import { BentoWidget, WidgetLiveState } from './components/BentoWidget';
import { WidgetInspectorModal } from './components/WidgetInspectorModal';
import { LauncherView } from './components/LauncherView';
import { WidgetManagerView } from './components/WidgetManagerView';
import { SettingsDrawer } from './components/SettingsDrawer';
import { DesktopAppWindow, OpenWindowState } from './components/DesktopAppWindow';
import { TileIcon } from './components/WidgetIcons';
import { DynamicIsland } from './components/DynamicIsland';
import {
  DEFAULT_FESTIVE_SETTINGS,
  FESTIVE_THEMES,
  FestiveSettings,
  getThemedPalette,
} from './core/festiveConfig';
import { FestiveThemeProvider } from './core/FestiveThemeContext';
import { SnowCanvas } from './components/SnowCanvas';
import { FestiveStudioPanel } from './components/FestiveStudioPanel';
import { NewYearGreetingModal } from './components/NewYearGreetingModal';
import {
  DEFAULT_ISLAND_PREFS,
  getReservedTopPx,
  IslandPreferences,
} from './core/islandConfig';
import { DEFAULT_WALLPAPER_SETTINGS, WallpaperSettings } from './core/wallpaperConfig';
import { WallpaperLayer } from './components/WallpaperLayer';
import { WallpaperStudioModal } from './components/WallpaperStudioModal';
import {
  safeArray,
  safeRecord,
  sanitizeDashboardSettings,
  sanitizeFestiveSettings,
  sanitizeIslandPrefs,
  sanitizeWallpaperSettings,
} from './core/safeState';

const STORAGE_OVERRIDES = 'pixel-bento:overrides:v2';
const STORAGE_SETTINGS = 'pixel-bento:settings:v2';
const STORAGE_ORDER = 'pixel-bento:order:v2';
const STORAGE_APPS = 'pixel-bento:apps:v2';
const STORAGE_FESTIVE = 'pixel-bento:festive:v1';
const STORAGE_ISLAND_PREFS = 'pixel-bento:island-prefs:v1';
const STORAGE_WALLPAPER = 'pixel-bento:wallpaper:v1';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const baseWidgets = useMemo(() => build500Widgets(), []);

  const [overrides, setOverrides] = useState<Record<string, WidgetOverride>>(() =>
    safeRecord(readJson<unknown>(STORAGE_OVERRIDES, {}), {}),
  );
  const [settings, setSettings] = useState<DashboardSettings>(() =>
    sanitizeDashboardSettings(readJson<unknown>(STORAGE_SETTINGS, {})),
  );
  const [customOrder, setCustomOrder] = useState<string[]>(() =>
    safeArray<unknown>(readJson<unknown>(STORAGE_ORDER, []), []).filter(
      (id): id is string => typeof id === 'string',
    ),
  );
  const [apps, setApps] = useState<LauncherApp[]>(() =>
    safeArray(readJson<unknown>(STORAGE_APPS, DEFAULT_LAUNCHER_APPS), DEFAULT_LAUNCHER_APPS),
  );
  const [festive, setFestive] = useState<FestiveSettings>(() =>
    sanitizeFestiveSettings(readJson<unknown>(STORAGE_FESTIVE, {})),
  );
  const [islandPrefs, setIslandPrefs] = useState<IslandPreferences>(() =>
    sanitizeIslandPrefs(readJson<unknown>(STORAGE_ISLAND_PREFS, {})),
  );
  const [wallpaper, setWallpaper] = useState<WallpaperSettings>(() =>
    sanitizeWallpaperSettings(readJson<unknown>(STORAGE_WALLPAPER, {})),
  );

  const [activeView, setActiveView] = useState<ActiveView>('grid');
  const [desktopMode, setDesktopMode] = useState<'grid' | 'manage'>('grid');
  const [browserFullscreen, setBrowserFullscreen] = useState(false);
  const [desktopShellMode, setDesktopShellMode] = useState(false);
  const [domainFilter, setDomainFilter] = useState<ColorDomain | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<SystemCategory | 'all'>('all');
  const [query, setQuery] = useState('');
  const [onlyUniqueShapes, setOnlyUniqueShapes] = useState(false);
  const [onlyOutlined, setOnlyOutlined] = useState(false);
  const [onlyApps, setOnlyApps] = useState(false);

  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [quickLauncherOpen, setQuickLauncherOpen] = useState(false);
  const [festiveStudioOpen, setFestiveStudioOpen] = useState(false);
  const [greetingOpen, setGreetingOpen] = useState(false);
  const [wallpaperOpen, setWallpaperOpen] = useState(false);
  const [mediaRevision, setMediaRevision] = useState(0);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [openWindows, setOpenWindows] = useState<OpenWindowState[]>([]);
  const [zCounter, setZCounter] = useState(40);
  const [liveMap, setLiveMap] = useState<Record<string, WidgetLiveState>>({});

  // Persist user customizations
  useEffect(() => {
    try { localStorage.setItem(STORAGE_OVERRIDES, JSON.stringify(overrides)); } catch {}
  }, [overrides]);
  useEffect(() => {
    try { localStorage.setItem(STORAGE_SETTINGS, JSON.stringify(settings)); } catch {}
  }, [settings]);
  useEffect(() => {
    try { localStorage.setItem(STORAGE_ORDER, JSON.stringify(customOrder)); } catch {}
  }, [customOrder]);
  useEffect(() => {
    try { localStorage.setItem(STORAGE_APPS, JSON.stringify(apps)); } catch {}
  }, [apps]);
  useEffect(() => {
    try { localStorage.setItem(STORAGE_FESTIVE, JSON.stringify(festive)); } catch {}
  }, [festive]);
  useEffect(() => {
    try { localStorage.setItem(STORAGE_ISLAND_PREFS, JSON.stringify(islandPrefs)); } catch {}
  }, [islandPrefs]);
  useEffect(() => {
    try { localStorage.setItem(STORAGE_WALLPAPER, JSON.stringify(wallpaper)); } catch {}
  }, [wallpaper]);

  // Ctrl+K / Cmd+K Quick Launcher shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickLauncherOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Detect browser fullscreen & F11 mode via standard Fullscreen API + CSS display-mode media query
  useEffect(() => {
    const mq =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(display-mode: fullscreen)')
        : null;
    const checkFullscreen = () => {
      const nextFs = Boolean(document.fullscreenElement) || Boolean(mq?.matches);
      setBrowserFullscreen(nextFs);
      if (!document.fullscreenElement) {
        setDesktopShellMode(false);
      }
    };
    checkFullscreen();
    document.addEventListener('fullscreenchange', checkFullscreen);
    mq?.addEventListener('change', checkFullscreen);
    return () => {
      document.removeEventListener('fullscreenchange', checkFullscreen);
      mq?.removeEventListener('change', checkFullscreen);
    };
  }, []);

  const flashNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => {
      setNotice((curr) => (curr === msg ? null : curr));
    }, 2800);
  };

  // Merge base specs with custom order and overrides
  const mergedWidgets = useMemo<WidgetSpec[]>(() => {
    const baseById = new Map(baseWidgets.map((w) => [w.id, w]));
    const ordered: WidgetSpec[] = [];
    const seen = new Set<string>();

    const applyOverride = (w: WidgetSpec): WidgetSpec => {
      const ov = overrides[w.id];
      if (!ov) return w;
      return {
        ...w,
        title: ov.title ?? w.title,
        subtitle: ov.subtitle ?? w.subtitle,
        domain: ov.domain ?? w.domain,
        colSpan: ov.colSpan ?? w.colSpan,
        rowSpan: ov.rowSpan ?? w.rowSpan,
        outlined: ov.outlined ?? w.outlined,
        pill: ov.pill ?? w.pill,
        icon: ov.icon ?? w.icon,
        command: ov.command ?? w.command,
        shapeId: ov.shapeId === null ? undefined : ov.shapeId ?? w.shapeId,
      };
    };

    for (const id of customOrder) {
      const found = baseById.get(id);
      if (found && !seen.has(id)) {
        seen.add(id);
        ordered.push(applyOverride(found));
      }
    }
    for (const w of baseWidgets) {
      if (!seen.has(w.id)) {
        ordered.push(applyOverride(w));
      }
    }
    return ordered;
  }, [baseWidgets, customOrder, overrides]);

  const catalogStats = useMemo(() => getCatalogStats(mergedWidgets), [mergedWidgets]);
  const disabledCount = useMemo(
    () => baseWidgets.filter((w) => overrides[w.id]?.disabled).length,
    [baseWidgets, overrides],
  );
  const enabledWidgets = useMemo(
    () => mergedWidgets.filter((w) => !overrides[w.id]?.disabled),
    [mergedWidgets, overrides],
  );

  const visibleWidgets = useMemo(
    () =>
      filterWidgets(enabledWidgets, {
        domain: domainFilter,
        category: categoryFilter,
        query,
        onlyUniqueShapes,
        onlyOutlined,
        onlyApps,
      }),
    [enabledWidgets, domainFilter, categoryFilter, query, onlyUniqueShapes, onlyOutlined, onlyApps],
  );

  // Subtle live hardware telemetry pulse
  useEffect(() => {
    if (!settings.liveTick) return;
    const timer = window.setInterval(() => {
      setLiveMap((prev) => {
        const next: Record<string, WidgetLiveState> = { ...prev };
        const t = Date.now() / 1000;
        const sample = baseWidgets.slice(0, 54);
        for (const w of sample) {
          if (w.kind === 'gauge_arc' && w.unit === '%') {
            const base = w.value ?? 18;
            const drift = Math.round(Math.sin(t * 0.9 + w.index * 1.4) * 5);
            const val = Math.max(4, Math.min(96, base + drift));
            next[w.id] = { ...next[w.id], value: val, percent: val };
          } else if (w.kind === 'gauge_dial') {
            const base = w.value ?? 1140;
            const val = Math.max(620, Math.round(base + Math.sin(t * 0.7 + w.index) * 140));
            next[w.id] = {
              ...next[w.id],
              value: val,
              percent: Math.round(((val - 480) / 2000) * 100),
            };
          } else if (w.kind === 'sparkline' || w.kind === 'waveform') {
            const baseSeries = prev[w.id]?.series ?? w.series ?? [];
            if (baseSeries.length > 4) {
              const shifted = baseSeries.slice(1);
              const last = Math.max(
                0.14,
                Math.min(0.96, 0.5 + 0.36 * Math.sin(t * 1.8 + w.index)),
              );
              shifted.push(Math.round(last * 100) / 100);
              next[w.id] = { ...next[w.id], series: shifted };
            }
          }
        }
        return next;
      });
    }, settings.tickMs);
    return () => window.clearInterval(timer);
  }, [settings.liveTick, settings.tickMs, baseWidgets]);

  const handleUpdateWidgetState = (id: string, patch: Partial<WidgetLiveState>) => {
    setLiveMap((prev) => ({
      ...prev,
      [id]: { ...prev[id], ...patch },
    }));
  };

  const handleUpdateOverride = (id: string, patch: WidgetOverride) => {
    setOverrides((prev) => ({
      ...prev,
      [id]: { ...prev[id], ...patch },
    }));
  };

  const handleResetOverride = (id: string) => {
    setOverrides((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    flashNotice('Виджет сброшен к стандартным настройкам');
  };

  const handleToggleWidgetEnabled = (id: string) => {
    setOverrides((prev) => ({
      ...prev,
      [id]: { ...prev[id], disabled: !prev[id]?.disabled },
    }));
  };

  const handleToggleCategory = (category: SystemCategory, enable: boolean) => {
    setOverrides((prev) => {
      const next = { ...prev };
      for (const w of baseWidgets) {
        if (w.category === category) {
          next[w.id] = { ...next[w.id], disabled: !enable };
        }
      }
      return next;
    });
  };

  const handleEnableAll = () => {
    setOverrides((prev) => {
      const next = { ...prev };
      for (const key of Object.keys(next)) {
        if (next[key]?.disabled) {
          next[key] = { ...next[key], disabled: false };
        }
      }
      return next;
    });
    flashNotice('Все 500 виджетов включены');
  };

  const handleKeepOnlyFeatured = () => {
    setOverrides((prev) => {
      const next = { ...prev };
      for (const w of baseWidgets) {
        next[w.id] = { ...next[w.id], disabled: !w.featured };
      }
      return next;
    });
    flashNotice('Оставлен только основной компактный набор');
  };

  const handleResetAll = () => {
    setOverrides({});
    setSettings(DEFAULT_SETTINGS);
    setCustomOrder([]);
    setApps(DEFAULT_LAUNCHER_APPS);
    setFestive(DEFAULT_FESTIVE_SETTINGS);
    setIslandPrefs(DEFAULT_ISLAND_PREFS);
    setWallpaper(DEFAULT_WALLPAPER_SETTINGS);
    flashNotice('Все настройки PixelPUG сброшены');
  };

  const handleMoveOrder = (id: string, direction: -1 | 1) => {
    const ids = mergedWidgets.map((w) => w.id);
    const idx = ids.indexOf(id);
    const targetIdx = idx + direction;
    if (idx < 0 || targetIdx < 0 || targetIdx >= ids.length) return;

    // Enforce layer guard: a desktop widget cannot swap directly onto a protected app slot!
    const source = mergedWidgets[idx];
    const target = mergedWidgets[targetIdx];
    if (settings.lockWidgetsBelowApps && !source.isAppSlot && target.isAppSlot) {
      flashNotice(`Заблокировано: нельзя поставить виджет поверх приложения «${target.title}»`);
      return;
    }

    const next = [...ids];
    const [item] = next.splice(idx, 1);
    next.splice(targetIdx, 0, item);
    setCustomOrder(next);
  };

  const handleDropWidget = (targetId: string) => {
    if (!draggingId || draggingId === targetId) {
      setDraggingId(null);
      return;
    }
    const source = mergedWidgets.find((w) => w.id === draggingId);
    const target = mergedWidgets.find((w) => w.id === targetId);
    if (!source || !target) {
      setDraggingId(null);
      return;
    }

    if (settings.lockWidgetsBelowApps && !source.isAppSlot && target.isAppSlot) {
      setDraggingId(null);
      flashNotice(`Заблокировано: нельзя поставить виджет поверх приложения «${target.title}»`);
      return;
    }

    const ids = mergedWidgets.map((w) => w.id);
    const fromIdx = ids.indexOf(draggingId);
    const toIdx = ids.indexOf(targetId);
    if (fromIdx >= 0 && toIdx >= 0) {
      const next = [...ids];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      setCustomOrder(next);
      flashNotice(`Перемещён «${source.title}»`);
    }
    setDraggingId(null);
  };

  const hasFullscreenWindow = openWindows.some((w) => !w.minimized && w.fullscreen);
  const isFullscreen = (browserFullscreen && !desktopShellMode) || hasFullscreenWindow;
  const reservedTopPx = getReservedTopPx(islandPrefs, isFullscreen);
  const windowMinTopPx = reservedTopPx + 58;

  const handleToggleDesktopFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        setDesktopShellMode(false);
        flashNotice('Выход из режима на весь монитор');
      } else {
        setDesktopShellMode(true);
        await document.documentElement.requestFullscreen();
        flashNotice('Островок и виджеты развёрнуты на весь монитор');
      }
    } catch {
      setDesktopShellMode(false);
      flashNotice('Полный экран недоступен в этом окне — откройте приложение отдельно');
    }
  };

  const handleLaunchApp = (app: LauncherApp) => {
    setZCounter((z) => {
      const nextZ = z + 1;
      setOpenWindows((prev) => {
        const exists = prev.find((w) => w.app.id === app.id);
        if (exists) {
          return prev.map((w) =>
            w.app.id === app.id ? { ...w, minimized: false, zIndex: nextZ } : w,
          );
        }
        const offset = (prev.length % 5) * 28;
        return [
          ...prev,
          {
            app,
            x: Math.min(Math.max(16, window.innerWidth - 410), 120 + offset),
            y: Math.min(Math.max(windowMinTopPx + 8, window.innerHeight - 280), windowMinTopPx + 24 + offset),
            zIndex: nextZ,
            minimized: false,
            fullscreen: false,
          },
        ];
      });
      return nextZ;
    });
    flashNotice(`Запущено окно: ${app.name} (поверх виджетов)`);
  };

  const handleLaunchFromWidget = (widget: WidgetSpec) => {
    const matched = findLauncherAppByWidget(widget.title, apps);
    if (matched) {
      handleLaunchApp(matched);
      return;
    }
    handleLaunchApp({
      id: `app-widget-${widget.id}`,
      name: widget.title,
      subtitle: widget.subtitle,
      category: 'system',
      domain: widget.domain,
      icon: widget.icon,
      command: widget.command ?? widget.title.toLowerCase(),
      aliases: [],
      windowSummary: [
        `Источник: ${widget.osSource}`,
        `Команда: ${widget.command ?? widget.title.toLowerCase()}`,
        'Слой окна: строго поверх виджетов рабочего стола',
      ],
    });
  };

  const handleToggleFavorite = (id: string) => {
    setApps((prev) =>
      prev.map((a) => (a.id === id ? { ...a, favorite: !a.favorite } : a)),
    );
  };

  const handleAddApp = (app: LauncherApp) => {
    setApps((prev) => [app, ...prev]);
    flashNotice(`Добавлено приложение «${app.name}»`);
  };

  const inspectedWidget = useMemo(
    () => (inspectedId ? baseWidgets.find((w) => w.id === inspectedId) ?? null : null),
    [inspectedId, baseWidgets],
  );

  const resetFilters = () => {
    setDomainFilter('all');
    setCategoryFilter('all');
    setQuery('');
    setOnlyUniqueShapes(false);
    setOnlyOutlined(false);
    setOnlyApps(false);
  };

  const hasActiveFilters =
    domainFilter !== 'all' ||
    categoryFilter !== 'all' ||
    query.trim().length > 0 ||
    onlyUniqueShapes ||
    onlyOutlined ||
    onlyApps;

  const activeTheme = FESTIVE_THEMES[festive.themeId] ?? FESTIVE_THEMES.classic;
  const effectiveCanvasBg = festive.themeId === 'classic' ? settings.canvasBg : activeTheme.canvasBg;
  const updateFestive = (patch: Partial<FestiveSettings>) =>
    setFestive((prev) => ({ ...prev, ...patch }));
  const updateIslandPrefs = (patch: Partial<IslandPreferences>) =>
    setIslandPrefs((prev) => ({ ...prev, ...patch }));
  const updateWallpaper = (patch: Partial<WallpaperSettings>) =>
    setWallpaper((prev) => ({ ...prev, ...patch }));
  const wallpaperActive = wallpaper.source !== 'none';

  return (
    <FestiveThemeProvider themeId={festive.themeId}>
      <div
        className="relative min-h-screen text-[#D8D8DF] transition-colors duration-300"
        style={{ backgroundColor: effectiveCanvasBg }}
      >
        <WallpaperLayer wallpaper={wallpaper} mediaRevision={mediaRevision} />

        <TopBar
          activeView={activeView}
          onChangeView={(view) => {
            setActiveView(view);
            if (view === 'grid') setDesktopMode('grid');
          }}
          liveTick={settings.liveTick}
          onToggleLive={() => setSettings((s) => ({ ...s, liveTick: !s.liveTick }))}
          editMode={settings.editMode}
          onToggleEditMode={() => {
            setSettings((s) => {
              const next = !s.editMode;
              flashNotice(
                next
                  ? 'Режим раскладки включён: перетаскивайте виджеты (слоты приложений защищены)'
                  : 'Режим раскладки выключен',
              );
              return { ...s, editMode: next };
            });
          }}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenQuickLauncher={() => setQuickLauncherOpen(true)}
          festive={festive}
          onOpenFestiveStudio={() => setFestiveStudioOpen(true)}
          onOpenGreeting={() => setGreetingOpen(true)}
          onOpenWallpapers={() => setWallpaperOpen(true)}
          wallpaperActive={wallpaperActive}
          notchActive={islandPrefs.style === 'notch'}
          islandEnabled={islandPrefs.enabled}
          onToggleIsland={() => {
            const next = !islandPrefs.enabled;
            updateIslandPrefs({ enabled: next });
            flashNotice(next ? 'Островок включён' : 'Островок выключен');
          }}
          reservedTopPx={reservedTopPx}
          isFullscreen={isFullscreen}
          isDesktopFullscreen={desktopShellMode && browserFullscreen}
          onToggleDesktopFullscreen={handleToggleDesktopFullscreen}
          onNotify={flashNotice}
        />

        <DynamicIsland
          liveTick={settings.liveTick}
          festive={festive}
          prefs={islandPrefs}
          isFullscreen={isFullscreen}
          onChangePrefs={updateIslandPrefs}
          onToggleSound={() => updateFestive({ soundEnabled: !festive.soundEnabled })}
          onOpenFestiveStudio={() => setFestiveStudioOpen(true)}
          onNotify={flashNotice}
        />

        <SnowCanvas enabled={festive.snowEnabled} />

        {/* Non-blocking status toast */}
        {notice && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-[60] rounded-full px-4 py-1.5 text-xs font-semibold border whitespace-nowrap max-w-[92vw] truncate island-pop-in"
            style={{
              backgroundColor: activeTheme.accent,
              color: activeTheme.accentInk,
              borderColor: activeTheme.islandBorder,
            }}
          >
            {notice}
          </div>
        )}

      {/* Desktop Widget Layer (strictly below app windows at z-10) */}
      <main
        className="relative z-10 w-full pb-20 transition-all duration-300"
        style={{
          paddingTop: `${
            reservedTopPx +
            56 +
            (islandPrefs.enabled && !isFullscreen && !islandPrefs.monitorEdgeAnchor && islandPrefs.style !== 'notch'
              ? 64
              : 8)
          }px`,
        }}
      >
        {activeView === 'grid' && (
          <div className="mx-auto max-w-[1600px] px-4 sm:px-6 pt-3">
            {/* Compact Toolbar */}
            <div className="flex flex-col gap-3 mb-5">
              <div
                className={`flex flex-wrap items-center justify-between gap-3 transition-colors ${
                  wallpaperActive ? 'rounded-[18px] bg-[#141416]/75 border border-[#2C2C33]/80 px-3.5 py-2' : ''
                }`}
              >
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[#F4ECE4]">
                    Рабочий стол
                  </h1>
                  <div
                    role="tablist"
                    aria-label="Режим рабочего стола"
                    className="flex items-center rounded-full bg-[#1C1C20] border border-[#2C2C33] p-0.5"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={desktopMode === 'grid'}
                      data-testid="desktop-mode-grid"
                      onClick={() => setDesktopMode('grid')}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition whitespace-nowrap ${
                        desktopMode === 'grid'
                          ? 'bg-[#B8D8BA] text-[#18331D]'
                          : 'text-[#D8D8DF]/75 hover:text-[#F4ECE4]'
                      }`}
                    >
                      Виджеты
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={desktopMode === 'manage'}
                      data-testid="desktop-mode-manage"
                      onClick={() => setDesktopMode('manage')}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition whitespace-nowrap ${
                        desktopMode === 'manage'
                          ? 'bg-[#B8D8BA] text-[#18331D]'
                          : 'text-[#D8D8DF]/75 hover:text-[#F4ECE4]'
                      }`}
                    >
                      Управление{disabledCount > 0 ? ` (${disabledCount} выкл)` : ''}
                    </button>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#D8D8DF]/65 tabular-nums">
                    <span data-testid="visible-count">
                      {visibleWidgets.length} / {mergedWidgets.length} вкл
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{catalogStats.uniqueShapesCount} форм</span>
                    <span className="hidden sm:inline" aria-hidden="true">·</span>
                    <span className="hidden sm:inline-flex items-center gap-1 text-[#B8D8BA]">
                      <ShieldCheck size={12} aria-hidden="true" />
                      ниже окон
                    </span>
                  </div>
                </div>

                {/* Search Input by Name */}
                {desktopMode === 'grid' && (
                  <div className="relative w-full sm:w-80">
                    <Search
                      size={14}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#D8D8DF]/55"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Поиск: спотифай, дискорд, впн…"
                      aria-label="Поиск виджетов по названию"
                      className="w-full rounded-full bg-[#1C1C20] border border-[#2C2C33] py-1.5 pl-9 pr-8 text-xs text-[#F4ECE4] placeholder:text-[#D8D8DF]/45 focus:outline-none focus:border-[#B8D8BA]"
                    />
                    {query && (
                      <button
                        type="button"
                        onClick={() => setQuery('')}
                        aria-label="Очистить поиск"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#D8D8DF]/60 hover:text-[#F4ECE4]"
                      >
                        <X size={13} />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {desktopMode === 'manage' && (
                <WidgetManagerView
                  widgets={baseWidgets}
                  overrides={overrides}
                  onToggleWidget={handleToggleWidgetEnabled}
                  onToggleCategory={handleToggleCategory}
                  onCustomizeWidget={(w) => setInspectedId(w.id)}
                  onEnableAll={handleEnableAll}
                  onKeepOnlyFeatured={handleKeepOnlyFeatured}
                  embedded
                  onBack={() => setDesktopMode('grid')}
                />
              )}

              {/* Filter Controls Row */}
              {desktopMode === 'grid' && (
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                <button
                  type="button"
                  onClick={() => setDomainFilter('all')}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    domainFilter === 'all'
                      ? 'bg-[#F4ECE4] text-[#1E1C1A]'
                      : 'bg-[#232327] text-[#D8D8DF]/80 hover:text-[#F4ECE4]'
                  }`}
                >
                  Все ({enabledWidgets.length})
                </button>

                {DOMAIN_ORDER.map((domain) => {
                  const p = getThemedPalette(domain, festive.themeId);
                  const active = domainFilter === domain;
                  return (
                    <button
                      key={domain}
                      type="button"
                      onClick={() => setDomainFilter(active ? 'all' : domain)}
                      aria-pressed={active}
                      className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition ${
                        active ? 'ring-2 ring-[#F4ECE4]' : 'hover:brightness-105'
                      }`}
                      style={{
                        backgroundColor: active ? p.container : '#232327',
                        color: active
                          ? p.onContainer
                          : domain === 'graphite'
                            ? p.onContainer
                            : p.container,
                        border: !active && domain === 'graphite' ? '1px solid #3A3A42' : 'none',
                      }}
                    >
                      <span>{p.labelRu}</span>
                      <span className="font-mono text-[10px] opacity-75 tabular-nums">
                        {catalogStats.domainCounts[domain]}
                      </span>
                    </button>
                  );
                })}

                <span className="h-5 w-px bg-[#2C2C33] mx-1 shrink-0" aria-hidden="true" />

                <button
                  type="button"
                  onClick={() => setOnlyApps((v) => !v)}
                  aria-pressed={onlyApps}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition ${
                    onlyApps
                      ? 'bg-[#C5E3F6] text-[#0E3144]'
                      : 'bg-[#232327] text-[#D8D8DF]/80 hover:text-[#F4ECE4]'
                  }`}
                >
                  <ShieldCheck size={13} aria-hidden="true" />
                  Приложения
                </button>

                <button
                  type="button"
                  onClick={() => setOnlyUniqueShapes((v) => !v)}
                  aria-pressed={onlyUniqueShapes}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition ${
                    onlyUniqueShapes
                      ? 'bg-[#D5C8F2] text-[#261847]'
                      : 'bg-[#232327] text-[#D8D8DF]/80 hover:text-[#F4ECE4]'
                  }`}
                >
                  <Shapes size={13} aria-hidden="true" />
                  150 форм
                </button>

                <button
                  type="button"
                  onClick={() => setOnlyOutlined((v) => !v)}
                  aria-pressed={onlyOutlined}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition ${
                    onlyOutlined
                      ? 'bg-[#1C1C20] text-[#F5DFB0] border border-[#F5DFB0]'
                      : 'bg-[#232327] text-[#D8D8DF]/80 hover:text-[#F4ECE4]'
                  }`}
                >
                  Контурные
                </button>

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value as SystemCategory | 'all')}
                  aria-label="Фильтр по системной категории"
                  className="rounded-full bg-[#232327] border border-[#2C2C33] px-3 py-1.5 text-xs font-medium text-[#F4ECE4] shrink-0 focus:outline-none focus:border-[#B8D8BA]"
                >
                  <option value="all">Все категории (12)</option>
                  {CATEGORY_LIST.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.labelRu}
                    </option>
                  ))}
                </select>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="rounded-full px-3 py-1.5 text-xs font-medium text-[#F4C5B4] hover:bg-[#232327] whitespace-nowrap shrink-0 transition"
                  >
                    Сбросить
                  </button>
                )}
              </div>
              )}

              {desktopMode === 'grid' && settings.editMode && (
                <div className="flex items-center justify-between gap-2 rounded-[14px] bg-[#1C1C20] border border-[#F5DFB0]/50 px-4 py-2 text-xs text-[#F5DFB0]">
                  <span className="flex items-center gap-2">
                    <Move size={14} />
                    Режим раскладки: перетаскивайте виджеты. Слоты приложений обведены пунктиром — поверх них поставить виджет нельзя.
                  </span>
                  <button
                    type="button"
                    onClick={() => setSettings((s) => ({ ...s, editMode: false }))}
                    className="rounded-full bg-[#F5DFB0] text-[#3D2D04] px-3 py-0.5 font-semibold shrink-0"
                  >
                    Готово
                  </button>
                </div>
              )}
            </div>

            {/* Bento Mosaic Grid */}
            {desktopMode === 'grid' && (visibleWidgets.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-[26px] bg-[#1C1C20] py-16 px-6 text-center">
                <p className="text-base font-semibold text-[#F4ECE4]">
                  Ни один виджет не найден
                </p>
                <p className="mt-1.5 text-sm text-[#D8D8DF]/65">
                  Попробуйте запрос «спотифай», «дискорд», «впн», «игра» или сбросьте фильтры.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 rounded-full bg-[#B8D8BA] px-5 py-2 text-xs font-semibold text-[#18331D] hover:brightness-105 transition"
                >
                  Сбросить фильтры
                </button>
              </div>
            ) : (
              <div
                data-testid="bento-grid"
                className="grid w-full justify-start"
                style={{
                  gridTemplateColumns: `repeat(auto-fill, minmax(${settings.cellPx}px, 1fr))`,
                  gridAutoRows: `${settings.cellPx}px`,
                  gridAutoFlow: 'dense',
                  gap: `${settings.gapPx}px`,
                  opacity: wallpaperActive ? wallpaper.widgetOpacityPct / 100 : 1,
                }}
              >
                {visibleWidgets.map((widget) => (
                  <BentoWidget
                    key={widget.id}
                    widget={widget}
                    live={liveMap[widget.id]}
                    editMode={settings.editMode}
                    isDragging={draggingId === widget.id}
                    onDragStartWidget={setDraggingId}
                    onDropOnWidget={handleDropWidget}
                    onInspect={(w) => {
                      if (w.kind === 'search_pill') {
                        setQuickLauncherOpen(true);
                        return;
                      }
                      setInspectedId(w.id);
                    }}
                    onUpdateState={handleUpdateWidgetState}
                  />
                ))}
              </div>
            ))}
          </div>
        )}

        {activeView === 'launcher' && (
          <LauncherView
            apps={apps}
            onLaunch={handleLaunchApp}
            onToggleFavorite={handleToggleFavorite}
            onAddApp={handleAddApp}
            onNotify={flashNotice}
            openAppIds={openWindows.map((w) => w.app.id)}
            settings={settings}
            festive={festive}
            islandPrefs={islandPrefs}
            wallpaper={wallpaper}
            onChangeSettings={(patch) => setSettings((s) => ({ ...s, ...patch }))}
            onChangeFestive={updateFestive}
            onChangeIslandPrefs={updateIslandPrefs}
            onChangeWallpaper={updateWallpaper}
            onOpenFestiveStudio={() => setFestiveStudioOpen(true)}
            onOpenWallpapers={() => setWallpaperOpen(true)}
            onOpenGreeting={() => setGreetingOpen(true)}
            onEnableAll={handleEnableAll}
            onKeepOnlyFeatured={handleKeepOnlyFeatured}
            onResetAll={handleResetAll}
            customizedCount={Object.keys(overrides).length}
            disabledCount={disabledCount}
          />
        )}

      </main>

      {/* Open App Windows Layer (strictly ABOVE widgets at z-40+) */}
      {openWindows.map((win) => (
        <DesktopAppWindow
          key={win.app.id}
          win={win}
          minTopPx={windowMinTopPx}
          onFocus={(id) => {
            setZCounter((z) => {
              const nz = z + 1;
              setOpenWindows((prev) =>
                prev.map((w) => (w.app.id === id ? { ...w, zIndex: nz } : w)),
              );
              return nz;
            });
          }}
          onMinimize={(id) =>
            setOpenWindows((prev) =>
              prev.map((w) => (w.app.id === id ? { ...w, minimized: true, fullscreen: false } : w)),
            )
          }
          onToggleFullscreen={(id) =>
            setOpenWindows((prev) =>
              prev.map((w) => {
                if (w.app.id !== id) return w;
                const nextFs = !w.fullscreen;
                flashNotice(
                  nextFs
                    ? `Полный экран (F11): ${w.app.name}`
                    : `Обычный режим: ${w.app.name}`,
                );
                return { ...w, fullscreen: nextFs };
              }),
            )
          }
          onClose={(id) =>
            setOpenWindows((prev) => prev.filter((w) => w.app.id !== id))
          }
          onMove={(id, x, y) =>
            setOpenWindows((prev) =>
              prev.map((w) => (w.app.id === id ? { ...w, x, y } : w)),
            )
          }
        />
      ))}

      {/* Minimal Taskbar Dock when desktop apps are open */}
      {openWindows.length > 0 && (
        <div
          aria-label="Открытые приложения"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1.5 rounded-full bg-[#1C1C20] border border-[#32323A] px-2.5 py-1.5 max-w-[95vw] overflow-x-auto no-scrollbar"
        >
          {openWindows.map((win) => {
            const p = getThemedPalette(win.app.domain, festive.themeId);
            return (
              <button
                key={win.app.id}
                type="button"
                onClick={() => handleLaunchApp(win.app)}
                className="flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition"
                style={{
                  backgroundColor: win.minimized ? '#232327' : p.container,
                  color: win.minimized ? p.container : p.onContainer,
                }}
              >
                <TileIcon name={win.app.icon} size={14} color={win.minimized ? p.container : p.onContainer} />
                {win.app.name}
              </button>
            );
          })}
        </div>
      )}

      {/* Full Widget Customizer Modal */}
      <WidgetInspectorModal
        widget={inspectedWidget}
        override={inspectedWidget ? overrides[inspectedWidget.id] : undefined}
        live={inspectedWidget ? liveMap[inspectedWidget.id] : undefined}
        onClose={() => setInspectedId(null)}
        onUpdateState={handleUpdateWidgetState}
        onUpdateOverride={handleUpdateOverride}
        onResetOverride={handleResetOverride}
        onMoveOrder={handleMoveOrder}
        onLaunchApp={handleLaunchFromWidget}
      />

      {/* Quick Launcher Modal (Ctrl+K) */}
      {quickLauncherOpen && (
        <LauncherView
          apps={apps}
          onLaunch={handleLaunchApp}
          onToggleFavorite={handleToggleFavorite}
          onAddApp={handleAddApp}
          onNotify={flashNotice}
          openAppIds={openWindows.map((w) => w.app.id)}
          settings={settings}
          festive={festive}
          islandPrefs={islandPrefs}
          wallpaper={wallpaper}
          onChangeSettings={(patch) => setSettings((s) => ({ ...s, ...patch }))}
          onChangeFestive={updateFestive}
          onChangeIslandPrefs={updateIslandPrefs}
          onChangeWallpaper={updateWallpaper}
          onOpenFestiveStudio={() => setFestiveStudioOpen(true)}
          onOpenWallpapers={() => setWallpaperOpen(true)}
          onOpenGreeting={() => setGreetingOpen(true)}
          onEnableAll={handleEnableAll}
          onKeepOnlyFeatured={handleKeepOnlyFeatured}
          onResetAll={handleResetAll}
          customizedCount={Object.keys(overrides).length}
          disabledCount={disabledCount}
          onOpenFullLauncherSettings={() => setActiveView('launcher')}
          compactModal
          onCloseModal={() => setQuickLauncherOpen(false)}
        />
      )}

      {/* Festive Theme & 60-Decor Studio Modal */}
      <FestiveStudioPanel
        open={festiveStudioOpen}
        festive={festive}
        onChange={updateFestive}
        onClose={() => setFestiveStudioOpen(false)}
        onOpenGreeting={() => setGreetingOpen(true)}
      />

      {/* New Year Greeting & Countdown Modal */}
      <NewYearGreetingModal
        open={greetingOpen}
        themeId={festive.themeId}
        onClose={() => setGreetingOpen(false)}
        onNotify={flashNotice}
      />

      {/* Wallpaper Studio Modal */}
      <WallpaperStudioModal
        open={wallpaperOpen}
        themeId={festive.themeId}
        wallpaper={wallpaper}
        onChange={updateWallpaper}
        onMediaUpdated={() => setMediaRevision((n) => n + 1)}
        onClose={() => setWallpaperOpen(false)}
        onNotify={flashNotice}
      />

      {/* Global Settings Slide-Over Drawer */}
      <SettingsDrawer
        open={settingsOpen}
        settings={settings}
        festive={festive}
        islandPrefs={islandPrefs}
        wallpaper={wallpaper}
        onChangeFestive={updateFestive}
        onChangeIslandPrefs={updateIslandPrefs}
        onChangeWallpaper={updateWallpaper}
        onOpenFestiveStudio={() => setFestiveStudioOpen(true)}
        onOpenWallpapers={() => setWallpaperOpen(true)}
        onOpenGreeting={() => setGreetingOpen(true)}
        onClose={() => setSettingsOpen(false)}
        onChange={(patch) => setSettings((s) => ({ ...s, ...patch }))}
        onEnableAll={handleEnableAll}
        onKeepOnlyFeatured={handleKeepOnlyFeatured}
        onResetAll={handleResetAll}
        customizedCount={Object.keys(overrides).length}
        disabledCount={disabledCount}
      />
      </div>
    </FestiveThemeProvider>
  );
}
