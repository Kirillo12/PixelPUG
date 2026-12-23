import React from 'react';
import {
  Gift,
  Image as ImageIcon,
  Minimize2,
  Monitor,
  Move,
  PanelTop,
  PanelTopClose,
  Pause,
  Play,
  Search,
  SlidersHorizontal,
  Snowflake,
} from 'lucide-react';
import { FESTIVE_THEMES, FestiveSettings } from '../core/festiveConfig';
import { FestiveDecorLayer } from './FestiveDecorLayer';
import { PWAInstallButton } from './PWAInstallButton';

export type ActiveView = 'grid' | 'launcher';

interface TopBarProps {
  activeView: ActiveView;
  onChangeView: (view: ActiveView) => void;
  liveTick: boolean;
  onToggleLive: () => void;
  editMode: boolean;
  onToggleEditMode: () => void;
  onOpenSettings: () => void;
  onOpenQuickLauncher: () => void;
  festive: FestiveSettings;
  onOpenFestiveStudio: () => void;
  onOpenGreeting: () => void;
  onOpenWallpapers: () => void;
  wallpaperActive: boolean;
  notchActive: boolean;
  islandEnabled: boolean;
  onToggleIsland: () => void;
  reservedTopPx: number;
  isFullscreen: boolean;
  isDesktopFullscreen: boolean;
  onToggleDesktopFullscreen: () => void;
  onNotify?: (msg: string) => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  onChangeView,
  liveTick,
  onToggleLive,
  editMode,
  onToggleEditMode,
  onOpenSettings,
  onOpenQuickLauncher,
  festive,
  onOpenFestiveStudio,
  onOpenGreeting,
  onOpenWallpapers,
  wallpaperActive,
  notchActive,
  islandEnabled,
  onToggleIsland,
  reservedTopPx,
  isFullscreen,
  isDesktopFullscreen,
  onToggleDesktopFullscreen,
  onNotify,
}) => {
  const theme = FESTIVE_THEMES[festive.themeId] ?? FESTIVE_THEMES.classic;
  const effectiveNotch = notchActive && islandEnabled && !isFullscreen && reservedTopPx === 0;
  const navItems: Array<{ id: ActiveView; label: string }> = [
    { id: 'grid', label: 'Рабочий стол' },
    { id: 'launcher', label: 'Лаунчер' },
  ];

  return (
    <header
      data-testid="top-bar"
      className="fixed top-0 left-0 right-0 z-30 w-full border-b transition-all duration-300"
      style={{
        backgroundColor: theme.headerBg,
        borderColor: theme.islandCardBorder,
      }}
    >
      {/* Reserved monitor top work-area strip holding the Dynamic Island / Notch */}
      {reservedTopPx > 0 && (
        <div
          data-testid="monitor-island-strip"
          aria-hidden="true"
          className="w-full border-b transition-all duration-300"
          style={{
            height: `${reservedTopPx}px`,
            backgroundColor: '#0A0C10',
            borderColor: 'rgba(255,255,255,0.06)',
          }}
        />
      )}
      <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between gap-3 px-4 sm:px-6">
        {/* Zone 1: Brand Wordmark + Nav (shifts left only if Notch overlaps header row) */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => onChangeView('grid')}
            className="text-base font-bold tracking-tight text-[#F4ECE4] whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity focus-visible:outline-2 focus-visible:outline-[#B8D8BA] focus-visible:outline-offset-4 rounded"
          >
            PixelPUG
          </button>
          {effectiveNotch && (
            <nav aria-label="Разделы дашборда" className="hidden lg:flex items-center gap-1 overflow-x-auto no-scrollbar">
              {navItems.map((item) => {
                const active = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => onChangeView(item.id)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-full whitespace-nowrap shrink-0 transition-colors ${
                      active ? '' : 'text-[#D8D8DF]/80 hover:text-[#F4ECE4] hover:bg-[#232327]'
                    }`}
                    style={
                      active
                        ? { backgroundColor: theme.domains.sage.container, color: theme.domains.sage.onContainer }
                        : undefined
                    }
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          )}
        </div>

        {/* Zone 2: Clean centered view tabs */}
        {!effectiveNotch && (
          <nav aria-label="Разделы дашборда" className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {navItems.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => onChangeView(item.id)}
                  className={`px-3 py-1.5 text-xs sm:text-[13px] font-medium rounded-full whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#B8D8BA] ${
                    active ? '' : 'text-[#D8D8DF]/80 hover:text-[#F4ECE4] hover:bg-[#232327]'
                  }`}
                  style={
                    active
                      ? { backgroundColor: theme.domains.sage.container, color: theme.domains.sage.onContainer }
                      : undefined
                  }
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        )}

        {/* Zone 3: Desktop micro-tile controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <PWAInstallButton
            compact
            accentColor={theme.accent}
            accentInk={theme.accentInk}
            onNotify={onNotify}
          />
          <button
            type="button"
            onClick={onToggleIsland}
            aria-label={islandEnabled ? 'Выключить островок' : 'Включить островок'}
            aria-pressed={islandEnabled}
            data-testid="toggle-island-btn"
            title={islandEnabled ? 'Выключить островок на мониторе' : 'Включить островок на мониторе'}
            className="flex h-8 w-8 items-center justify-center rounded-[10px] transition-colors hover:brightness-110"
            style={{
              backgroundColor: islandEnabled ? theme.domains.sky.container : '#232327',
              color: islandEnabled ? theme.domains.sky.onContainer : '#D8D8DF',
            }}
          >
            {islandEnabled ? <PanelTop size={14} strokeWidth={2.2} /> : <PanelTopClose size={14} strokeWidth={2.2} />}
          </button>
          <button
            type="button"
            onClick={onToggleDesktopFullscreen}
            aria-label={isDesktopFullscreen ? 'Свернуть из полного монитора' : 'На весь монитор'}
            aria-pressed={isDesktopFullscreen}
            data-testid="toggle-monitor-fullscreen"
            title={
              isDesktopFullscreen
                ? 'Выйти из режима на весь монитор'
                : 'Развернуть островок и виджеты на весь монитор (без рамок)'
            }
            className="flex h-8 w-8 items-center justify-center rounded-[10px] transition-colors hover:brightness-110"
            style={{
              backgroundColor: isDesktopFullscreen ? theme.domains.sage.container : '#232327',
              color: isDesktopFullscreen ? theme.domains.sage.onContainer : '#D8D8DF',
            }}
          >
            {isDesktopFullscreen ? <Minimize2 size={14} strokeWidth={2.2} /> : <Monitor size={14} strokeWidth={2.2} />}
          </button>
          <button
            type="button"
            onClick={onOpenWallpapers}
            aria-label="Обои PixelPUG"
            title="Обои: 36 векторных и HD, свои фото, видео, ссылки и Wallpaper Engine"
            className="flex h-8 w-8 items-center justify-center rounded-[10px] transition-colors hover:brightness-110"
            style={{
              backgroundColor: wallpaperActive ? theme.domains.lavender.container : theme.islandCardBg,
              color: wallpaperActive ? theme.domains.lavender.onContainer : '#D8D8DF',
            }}
          >
            <ImageIcon size={14} strokeWidth={2.2} />
          </button>

          <button
            type="button"
            onClick={onOpenGreeting}
            aria-label="Новогоднее поздравление"
            title="Поздравление с Новым годом и отсчёт"
            className="flex h-8 w-8 items-center justify-center rounded-[10px] transition-colors hover:brightness-110"
            style={{ backgroundColor: theme.islandCardBg, color: theme.secondaryAccent }}
          >
            <Gift size={14} strokeWidth={2.2} />
          </button>

          <button
            type="button"
            onClick={onOpenFestiveStudio}
            aria-label="Новогоднее оформление и декор"
            title="Темы, снег, мишура, огоньки, бусы, гирлянды (по 15 видов)"
            className="flex h-8 w-8 items-center justify-center rounded-[10px] transition-colors hover:brightness-105"
            style={{
              backgroundColor: festive.snowEnabled ? theme.accent : theme.islandCardBg,
              color: festive.snowEnabled ? theme.accentInk : '#D8D8DF',
            }}
          >
            <Snowflake size={14} strokeWidth={2.2} />
          </button>

          <button
            type="button"
            onClick={onOpenQuickLauncher}
            aria-label="Быстрый лаунчер"
            title="Быстрый поиск и запуск (Ctrl+K)"
            className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#232327] text-[#D8D8DF] hover:bg-[#2E2E34] transition-colors"
          >
            <Search size={14} strokeWidth={2.2} />
          </button>

          <button
            type="button"
            onClick={onToggleEditMode}
            aria-label={editMode ? 'Выйти из режима раскладки' : 'Режим раскладки и перетаскивания'}
            title="Режим раскладки (без наложений на приложения)"
            className="hidden sm:flex h-8 w-8 items-center justify-center rounded-[10px] transition-colors"
            style={
              editMode
                ? { backgroundColor: theme.accent, color: theme.accentInk }
                : { backgroundColor: '#232327', color: '#D8D8DF' }
            }
          >
            <Move size={14} strokeWidth={2.2} />
          </button>

          <button
            type="button"
            onClick={onToggleLive}
            aria-label={liveTick ? 'Пауза телеметрии' : 'Запуск телеметрии'}
            title={liveTick ? 'Пауза живой симуляции' : 'Включить живую симуляцию'}
            className="hidden sm:flex h-8 w-8 items-center justify-center rounded-[10px] transition-colors"
            style={
              liveTick
                ? { backgroundColor: theme.domains.sage.container, color: theme.domains.sage.onContainer }
                : { backgroundColor: '#232327', color: '#D8D8DF' }
            }
          >
            {liveTick ? <Pause size={14} strokeWidth={2.2} /> : <Play size={14} strokeWidth={2.2} />}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Настройки дашборда"
            title="Настройки дашборда и сетки"
            className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#232327] text-[#D8D8DF] hover:bg-[#C5E3F6] hover:text-[#0E3144] transition-colors"
          >
            <SlidersHorizontal size={14} strokeWidth={2.2} />
          </button>
        </div>
      </div>

      {/* Optional festive garland along bottom edge of TopBar */}
      {festive.decorOnTopBar && (
        <FestiveDecorLayer
          festive={festive}
          width={1440}
          heightClass="h-5"
          className="pointer-events-none absolute left-0 right-0 -bottom-3.5 z-20 opacity-92"
        />
      )}
    </header>
  );
};
