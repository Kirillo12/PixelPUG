import React, { useMemo, useState } from 'react';
import {
  ExternalLink,
  Gift,
  Image as ImageIcon,
  Plus,
  Search,
  SlidersHorizontal,
  Snowflake,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import {
  APP_CATEGORIES,
  AppCategory,
  filterLauncherApps,
  LauncherApp,
} from '../core/launcherApps';
import { ColorDomain, DOMAIN_ORDER, DOMAIN_PALETTES } from '../core/theme';
import {
  FESTIVE_THEMES,
  FestiveSettings,
  getThemedPalette,
} from '../core/festiveConfig';
import { DashboardSettings } from '../core/layoutEngine';
import { IslandPreferences } from '../core/islandConfig';
import { WallpaperSettings } from '../core/wallpaperConfig';
import { TileIconKey } from '../core/catalog500';
import { ICON_PICKER_OPTIONS, TileIcon } from './WidgetIcons';
import { SETTINGS_TABS, SettingsSectionId, SettingsSections } from './SettingsSections';
import { PWAInstallButton } from './PWAInstallButton';

interface LauncherViewProps {
  apps: LauncherApp[];
  onLaunch: (app: LauncherApp) => void;
  onToggleFavorite: (id: string) => void;
  onAddApp: (app: LauncherApp) => void;
  onNotify?: (msg: string) => void;
  openAppIds: string[];
  settings: DashboardSettings;
  festive: FestiveSettings;
  islandPrefs: IslandPreferences;
  wallpaper: WallpaperSettings;
  onChangeSettings: (patch: Partial<DashboardSettings>) => void;
  onChangeFestive: (patch: Partial<FestiveSettings>) => void;
  onChangeIslandPrefs: (patch: Partial<IslandPreferences>) => void;
  onChangeWallpaper: (patch: Partial<WallpaperSettings>) => void;
  onOpenFestiveStudio: () => void;
  onOpenWallpapers: () => void;
  onOpenGreeting: () => void;
  onEnableAll: () => void;
  onKeepOnlyFeatured: () => void;
  onResetAll: () => void;
  customizedCount: number;
  disabledCount: number;
  onOpenFullLauncherSettings?: () => void;
  compactModal?: boolean;
  onCloseModal?: () => void;
}

export const LauncherView: React.FC<LauncherViewProps> = ({
  apps,
  onLaunch,
  onToggleFavorite,
  onAddApp,
  onNotify,
  openAppIds,
  settings,
  festive,
  islandPrefs,
  wallpaper,
  onChangeSettings,
  onChangeFestive,
  onChangeIslandPrefs,
  onChangeWallpaper,
  onOpenFestiveStudio,
  onOpenWallpapers,
  onOpenGreeting,
  onEnableAll,
  onKeepOnlyFeatured,
  onResetAll,
  customizedCount,
  disabledCount,
  onOpenFullLauncherSettings,
  compactModal = false,
  onCloseModal,
}) => {
  const theme = FESTIVE_THEMES[festive.themeId];
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<AppCategory>('all');
  const [showCreate, setShowCreate] = useState(false);
  const [settingsTab, setSettingsTab] = useState<SettingsSectionId>('island');

  // Create app form state
  const [newName, setNewName] = useState('');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [newCommand, setNewCommand] = useState('');
  const [newCategory, setNewCategory] = useState<Exclude<AppCategory, 'all'>>('system');
  const [newDomain, setNewDomain] = useState<ColorDomain>('lavender');
  const [newIcon, setNewIcon] = useState<TileIconKey>('globe');

  const filtered = useMemo(
    () => filterLauncherApps(apps, category, query),
    [apps, category, query],
  );

  const favorites = useMemo(
    () => filtered.filter((a) => a.favorite),
    [filtered],
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newName.trim();
    if (!clean) return;
    const created: LauncherApp = {
      id: `app-custom-${Date.now()}`,
      name: clean,
      subtitle: newSubtitle.trim() || 'Пользовательское приложение',
      category: newCategory,
      domain: newDomain,
      icon: newIcon,
      command: newCommand.trim() || clean.toLowerCase(),
      aliases: [clean.toLowerCase()],
      favorite: true,
      windowSummary: [
        `Команда запуска: ${newCommand.trim() || clean.toLowerCase()}`,
        'Слой окна: поверх виджетов рабочего стола',
      ],
    };
    onAddApp(created);
    setNewName('');
    setNewSubtitle('');
    setNewCommand('');
    setShowCreate(false);
  };

  const inner = (
    <div className={compactModal ? 'p-5' : 'mx-auto max-w-[1440px] px-4 sm:px-6 py-6'}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-5">
        <div>
          <h1 className={`${compactModal ? 'text-xl' : 'text-2xl'} font-bold tracking-tight text-[#F4ECE4]`}>
            Лаунчер PixelPUG
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#D8D8DF]/70">
            Быстрый запуск приложений, установка PixelPUG одной кнопкой и все настройки дашборда в одном месте.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {!compactModal && (
            <>
              <PWAInstallButton
                accentColor={theme.domains.sky.container}
                accentInk={theme.domains.sky.onContainer}
                onNotify={onNotify}
              />
              <button
                type="button"
                onClick={() => setShowCreate((v) => !v)}
                className="flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold hover:brightness-105 transition whitespace-nowrap"
                style={{ backgroundColor: theme.domains.sage.container, color: theme.domains.sage.onContainer }}
              >
                <Plus size={14} strokeWidth={2.4} />
                Добавить приложение
              </button>
            </>
          )}
          {compactModal && onOpenFullLauncherSettings && (
            <button
              type="button"
              onClick={() => {
                onCloseModal?.();
                onOpenFullLauncherSettings();
              }}
              className="flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition hover:brightness-105"
              style={{ backgroundColor: theme.accent, color: theme.accentInk }}
            >
              <SlidersHorizontal size={13} />
              Все настройки
            </button>
          )}
          {compactModal && onCloseModal && (
            <button
              type="button"
              onClick={onCloseModal}
              aria-label="Закрыть лаунчер"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#232327] text-[#D8D8DF] hover:bg-[#303038]"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Full PixelPUG Settings Hub inside Launcher */}
      {!compactModal ? (
        <section
          aria-label="Все настройки PixelPUG в лаунчере"
          data-testid="launcher-settings-hub"
          className="scroll-mt-24 mb-6 rounded-[24px] border p-4 sm:p-5 space-y-4"
          style={{
            backgroundColor: theme.islandCardBg,
            borderColor: theme.islandCardBorder,
          }}
        >
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px]"
                style={{ backgroundColor: theme.accent, color: theme.accentInk }}
              >
                <SlidersHorizontal size={16} strokeWidth={2.4} />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base font-bold text-[#F4ECE4] leading-tight">
                  Все настройки PixelPUG
                </h2>
                <p className="text-[11px] text-[#D8D8DF]/65 truncate tabular-nums">
                  Изменено плиток: {customizedCount} · Выключено: {disabledCount} · {!islandPrefs.enabled ? 'Островок выкл' : islandPrefs.style === 'notch' ? 'Режим Notch' : 'Dynamic Island'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                role="switch"
                aria-checked={festive.snowEnabled}
                data-testid="launcher-snow-switch"
                onClick={() => onChangeFestive({ snowEnabled: !festive.snowEnabled })}
                className="flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold transition hover:brightness-105"
                style={{
                  backgroundColor: festive.snowEnabled ? theme.accent : theme.canvasBg,
                  color: festive.snowEnabled ? theme.accentInk : '#F4ECE4',
                  borderColor: festive.snowEnabled ? theme.accent : theme.islandCardBorder,
                }}
              >
                <Snowflake size={13} />
                Снег: {festive.snowEnabled ? 'Вкл' : 'Выкл'}
              </button>
              <button
                type="button"
                onClick={onOpenWallpapers}
                className="flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition hover:brightness-110"
                style={{
                  backgroundColor: theme.canvasBg,
                  borderColor: theme.islandCardBorder,
                  color: theme.domains.lavender.container,
                }}
              >
                <ImageIcon size={13} />
                Обои (36+)
              </button>
              <button
                type="button"
                onClick={onOpenFestiveStudio}
                className="flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition hover:brightness-110"
                style={{
                  backgroundColor: theme.canvasBg,
                  borderColor: theme.islandCardBorder,
                  color: '#F4ECE4',
                }}
              >
                <Sparkles size={13} style={{ color: theme.accent }} />
                Декор 15×4
              </button>
              <button
                type="button"
                onClick={onOpenGreeting}
                className="flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition hover:brightness-110"
                style={{
                  backgroundColor: theme.canvasBg,
                  borderColor: theme.islandCardBorder,
                  color: theme.secondaryAccent,
                }}
              >
                <Gift size={13} />
                Поздравление
              </button>
            </div>
          </div>

          {/* Settings Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {SETTINGS_TABS.map((tab) => {
              const active = settingsTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSettingsTab(tab.id)}
                  aria-pressed={active}
                  className="rounded-full px-3 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 transition"
                  style={{
                    backgroundColor: active ? theme.accent : theme.canvasBg,
                    color: active ? theme.accentInk : '#D8D8DF',
                    border: `1px solid ${active ? theme.accent : theme.islandCardBorder}`,
                  }}
                >
                  {tab.labelRu}
                </button>
              );
            })}
          </div>

          <SettingsSections
            settings={settings}
            festive={festive}
            islandPrefs={islandPrefs}
            wallpaper={wallpaper}
            onChangeFestive={onChangeFestive}
            onChangeIslandPrefs={onChangeIslandPrefs}
            onChangeWallpaper={onChangeWallpaper}
            onChangeSettings={onChangeSettings}
            onOpenFestiveStudio={onOpenFestiveStudio}
            onOpenWallpapers={onOpenWallpapers}
            onOpenGreeting={onOpenGreeting}
            onEnableAll={onEnableAll}
            onKeepOnlyFeatured={onKeepOnlyFeatured}
            onResetAll={onResetAll}
            activeSection={settingsTab}
            wide
          />
        </section>
      ) : (
        /* Compact modal keeps quick snow toggle right above search */
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            role="switch"
            aria-checked={festive.snowEnabled}
            data-testid="launcher-snow-switch"
            onClick={() => onChangeFestive({ snowEnabled: !festive.snowEnabled })}
            className="flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold transition"
            style={{
              backgroundColor: festive.snowEnabled ? theme.accent : theme.canvasBg,
              color: festive.snowEnabled ? theme.accentInk : '#F4ECE4',
              borderColor: festive.snowEnabled ? theme.accent : theme.islandCardBorder,
            }}
          >
            <Snowflake size={13} />
            Снег: {festive.snowEnabled ? 'Вкл' : 'Выкл'}
          </button>
          <button
            type="button"
            onClick={() => {
              onCloseModal?.();
              onOpenWallpapers();
            }}
            className="flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold"
            style={{
              backgroundColor: theme.islandCardBg,
              borderColor: theme.islandCardBorder,
              color: '#F4ECE4',
            }}
          >
            <ImageIcon size={13} style={{ color: theme.domains.lavender.container }} />
            Обои
          </button>
        </div>
      )}

      {/* Search & Category Tabs */}
      <div className={`flex flex-col gap-3 mb-5 ${compactModal ? '' : 'sm:flex-row sm:items-center sm:justify-between'}`}>
        <div className={`relative w-full ${compactModal ? '' : 'sm:w-96'}`}>
          <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#D8D8DF]/55" aria-hidden="true" />
          <input
            type="search"
            autoFocus={compactModal}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск: спотифай, дискорд, впн, игра…"
            aria-label="Поиск приложений в лаунчере"
            className="w-full rounded-full bg-[#1C1C20] border border-[#2E2E36] py-2 pl-10 pr-8 text-xs sm:text-sm text-[#F4ECE4] placeholder:text-[#D8D8DF]/45 focus:outline-none focus:border-[#D5C8F2]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Очистить поиск приложений"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#D8D8DF]/60 hover:text-[#F4ECE4]"
            >
              <X size={13} />
            </button>
          )}
        </div>

        <div className={`flex items-center gap-1.5 ${compactModal ? 'flex-wrap' : 'overflow-x-auto no-scrollbar'}`}>
          {APP_CATEGORIES.map((c) => {
            const active = category === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                className="rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition"
                style={
                  active
                    ? { backgroundColor: theme.domains.lavender.container, color: theme.domains.lavender.onContainer }
                    : { backgroundColor: '#232327', color: 'rgba(216,216,223,0.82)' }
                }
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Add Custom App Form (with optional Preview Upload or URL) */}
      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="mb-6 rounded-[22px] bg-[#1C1C20] border border-[#2C2C33] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
        >
          <input
            type="text"
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Название приложения"
            aria-label="Название нового приложения"
            className="rounded-full bg-[#141416] border border-[#2C2C33] px-3.5 py-2 text-xs text-[#F4ECE4] focus:outline-none focus:border-[#B8D8BA]"
          />
          <input
            type="text"
            value={newSubtitle}
            onChange={(e) => setNewSubtitle(e.target.value)}
            placeholder="Описание (необязательно)"
            aria-label="Описание нового приложения"
            className="rounded-full bg-[#141416] border border-[#2C2C33] px-3.5 py-2 text-xs text-[#F4ECE4] focus:outline-none focus:border-[#B8D8BA]"
          />
          <input
            type="text"
            value={newCommand}
            onChange={(e) => setNewCommand(e.target.value)}
            placeholder="Команда запуска (напр. firefox)"
            aria-label="Команда запуска"
            className="rounded-full bg-[#141416] border border-[#2C2C33] px-3.5 py-2 font-mono text-xs text-[#F4ECE4] focus:outline-none focus:border-[#B8D8BA]"
          />
          <div className="flex items-center gap-2">
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as Exclude<AppCategory, 'all'>)}
              aria-label="Категория приложения"
              className="flex-1 rounded-full bg-[#141416] border border-[#2C2C33] px-3 py-2 text-xs text-[#F4ECE4]"
            >
              {APP_CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
            <select
              value={newIcon}
              onChange={(e) => setNewIcon(e.target.value as TileIconKey)}
              aria-label="Иконка приложения"
              className="flex-1 rounded-full bg-[#141416] border border-[#2C2C33] px-3 py-2 text-xs text-[#F4ECE4]"
            >
              {ICON_PICKER_OPTIONS.map((i) => (
                <option key={i.key} value={i.key}>{i.label}</option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-1.5">
              {DOMAIN_ORDER.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setNewDomain(d)}
                  aria-label={`Цвет ${DOMAIN_PALETTES[d].labelRu}`}
                  className={`h-6 w-6 rounded-full ${newDomain === d ? 'ring-2 ring-[#F4ECE4]' : ''}`}
                  style={{ backgroundColor: getThemedPalette(d, festive.themeId).container }}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="rounded-full bg-[#232327] px-4 py-1.5 text-xs font-medium text-[#D8D8DF]"
              >
                Отмена
              </button>
              <button
                type="submit"
                className="rounded-full px-4 py-1.5 text-xs font-semibold"
                style={{ backgroundColor: theme.domains.sage.container, color: theme.domains.sage.onContainer }}
              >
                Сохранить
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Favorites Strip */}
      {!compactModal && favorites.length > 0 && query === '' && category === 'all' && (
        <div className="mb-6">
          <div className="text-xs font-medium text-[#D8D8DF]/60 mb-2.5">Избранные</div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2.5">
            {favorites.map((app) => {
              const p = getThemedPalette(app.domain, festive.themeId);
              const isOpen = openAppIds.includes(app.id);
              return (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => onLaunch(app)}
                  className="bento-tile relative overflow-hidden flex flex-col items-center justify-center gap-2 rounded-[22px] p-4 text-center min-h-[104px]"
                  style={{ backgroundColor: p.container, color: p.onContainer }}
                >
                  <TileIcon name={app.icon} size={30} color={p.onContainer} />
                  <span className="text-xs font-bold leading-none truncate max-w-full">
                    {app.name}
                  </span>
                  {isOpen && (
                    <span className="text-[10px] font-semibold opacity-75">Открыто</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* All Filtered Apps */}
      {filtered.length === 0 ? (
        <div className="rounded-[22px] bg-[#1C1C20] py-12 text-center">
          <p className="text-sm font-semibold text-[#F4ECE4]">Приложения не найдены</p>
          <p className="mt-1 text-xs text-[#D8D8DF]/60">Попробуйте запрос «спотифай», «дискорд», «впн» или «игра».</p>
        </div>
      ) : (
        <div className={`grid gap-3 ${compactModal ? 'grid-cols-1 sm:grid-cols-2 max-h-[50vh] overflow-y-auto pr-1' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'}`}>
          {filtered.map((app) => {
            const p = getThemedPalette(app.domain, festive.themeId);
            const isOpen = openAppIds.includes(app.id);
            return (
              <div
                key={app.id}
                data-testid={`launcher-app-${app.id}`}
                className="bento-tile flex items-center justify-between gap-2.5 rounded-[20px] p-3.5 overflow-hidden"
                style={{ backgroundColor: p.container, color: p.onContainer }}
              >
                <button
                  type="button"
                  onClick={() => {
                    onLaunch(app);
                    if (compactModal && onCloseModal) onCloseModal();
                  }}
                  className="flex flex-1 items-center gap-3 text-left min-w-0"
                >
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] overflow-hidden"
                    style={{ backgroundColor: p.muted }}
                  >
                    <TileIcon name={app.icon} size={24} color={p.onContainer} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold leading-tight truncate">{app.name}</span>
                      {isOpen && (
                        <span className="text-[10px] font-semibold opacity-70 shrink-0">· Открыто</span>
                      )}
                    </div>
                    <div className="text-xs opacity-80 truncate">{app.subtitle}</div>
                    <div className="font-mono text-[10px] opacity-65 truncate mt-0.5">{app.command}</div>
                  </div>
                </button>

                <div className="flex flex-col items-center gap-1 shrink-0">
                  <button
                    type="button"
                    aria-label={app.favorite ? `Убрать ${app.name} из избранного` : `Добавить ${app.name} в избранное`}
                    onClick={() => onToggleFavorite(app.id)}
                    className="flex h-7 w-7 items-center justify-center rounded-full hover:opacity-80"
                    style={{ backgroundColor: p.muted, color: p.onContainer }}
                  >
                    <Star size={13} fill={app.favorite ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    type="button"
                    aria-label={`Запустить ${app.name}`}
                    onClick={() => {
                      onLaunch(app);
                      if (compactModal && onCloseModal) onCloseModal();
                    }}
                    className="flex h-7 w-7 items-center justify-center rounded-full hover:opacity-80"
                    style={{ backgroundColor: p.onContainer, color: p.container }}
                  >
                    <ExternalLink size={12} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  if (compactModal) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Быстрый лаунчер"
        className="fixed inset-0 z-[65] flex items-center justify-center bg-black/70 p-4"
        onClick={onCloseModal}
      >
        <div
          className="island-pop-in w-full max-w-2xl rounded-[26px] border overflow-hidden"
          style={{ backgroundColor: theme.canvasBg, borderColor: theme.islandBorder }}
          onClick={(e) => e.stopPropagation()}
        >
          {inner}
        </div>
      </div>
    );
  }

  return inner;
};
