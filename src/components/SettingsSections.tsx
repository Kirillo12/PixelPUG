import React from 'react';
import {
  ArrowDown,
  ArrowUp,
  Clock,
  Gift,
  Grid2x2,
  Image as ImageIcon,
  Layers,
  ListOrdered,
  RotateCcw,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Volume2,
  Wand2,
} from 'lucide-react';
import { CANVAS_PRESETS, DashboardSettings } from '../core/layoutEngine';
import { FESTIVE_THEME_ORDER, FESTIVE_THEMES, FestiveSettings } from '../core/festiveConfig';
import {
  ANIMATION_PRESETS,
  COLLAPSED_PRIORITY_META,
  DEFAULT_ISLAND_PREFS,
  EXPANDED_TAB_META,
  getAnimationPreset,
  IslandPreferences,
  moveItem,
  sanitizeDurationMin,
} from '../core/islandConfig';
import { getBuiltinWallpaperById, WallpaperSettings } from '../core/wallpaperConfig';
import { FilledSlider } from './ui/FilledSlider';

export type SettingsSectionId =
  | 'all'
  | 'island'
  | 'animations'
  | 'priorities'
  | 'timer'
  | 'wallpapers'
  | 'festive'
  | 'grid';

export const SETTINGS_TABS: Array<{ id: SettingsSectionId; labelRu: string }> = [
  { id: 'island', labelRu: 'Островок и Notch' },
  { id: 'animations', labelRu: 'Анимации' },
  { id: 'priorities', labelRu: 'Приоритеты' },
  { id: 'timer', labelRu: 'Таймер' },
  { id: 'wallpapers', labelRu: 'Обои' },
  { id: 'festive', labelRu: 'Праздник и звук' },
  { id: 'grid', labelRu: 'Сетка и система' },
  { id: 'all', labelRu: 'Все сразу' },
];

export interface SettingsSectionsProps {
  settings: DashboardSettings;
  festive: FestiveSettings;
  islandPrefs: IslandPreferences;
  wallpaper: WallpaperSettings;
  onChangeFestive: (patch: Partial<FestiveSettings>) => void;
  onChangeIslandPrefs: (patch: Partial<IslandPreferences>) => void;
  onChangeWallpaper: (patch: Partial<WallpaperSettings>) => void;
  onChangeSettings: (patch: Partial<DashboardSettings>) => void;
  onOpenFestiveStudio: () => void;
  onOpenWallpapers: () => void;
  onOpenGreeting?: () => void;
  onEnableAll: () => void;
  onKeepOnlyFeatured: () => void;
  onResetAll: () => void;
  /** Which section to display; 'all' shows all sections stacked. */
  activeSection?: SettingsSectionId;
  /** Optional callback invoked right before opening a modal overlay (e.g. closing drawer). */
  onBeforeModalOpen?: () => void;
  /** Compact 2-column grid layout when used inside wide Launcher view */
  wide?: boolean;
}

const SwitchRow: React.FC<{
  label: string;
  checked: boolean;
  activeColor: string;
  activeInk: string;
  onToggle: () => void;
  icon?: React.ReactNode;
}> = ({ label, checked, activeColor, activeInk, onToggle, icon }) => (
  <div className="flex items-center justify-between gap-3">
    <span className="flex items-center gap-2 text-xs font-medium text-[#F4ECE4]">
      {icon}
      {label}
    </span>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      className="relative h-6 w-11 shrink-0 rounded-full transition-colors"
      style={{ backgroundColor: checked ? activeColor : '#2E2E35' }}
    >
      <span
        className="absolute left-0 top-1 h-4 w-4 rounded-full transition-transform duration-150"
        style={{
          backgroundColor: checked ? activeInk : '#8E8E98',
          transform: checked ? 'translateX(24px)' : 'translateX(4px)',
        }}
      />
    </button>
  </div>
);

export const SettingsSections: React.FC<SettingsSectionsProps> = ({
  settings,
  festive,
  islandPrefs,
  wallpaper,
  onChangeFestive,
  onChangeIslandPrefs,
  onChangeWallpaper,
  onChangeSettings,
  onOpenFestiveStudio,
  onOpenWallpapers,
  onOpenGreeting,
  onEnableAll,
  onKeepOnlyFeatured,
  onResetAll,
  activeSection = 'all',
  onBeforeModalOpen,
  wide = false,
}) => {
  const theme = FESTIVE_THEMES[festive.themeId];
  const activeAnim = getAnimationPreset(islandPrefs.animation);
  const show = (id: Exclude<SettingsSectionId, 'all'>) =>
    activeSection === 'all' || activeSection === id;

  const wallpaperLabel =
    wallpaper.source === 'none'
      ? 'Выключены (цвет темы)'
      : wallpaper.source === 'builtin'
        ? getBuiltinWallpaperById(wallpaper.builtinId).name
        : wallpaper.source === 'custom_image'
          ? wallpaper.customImageName || 'Своё фото'
          : wallpaper.source === 'custom_video'
            ? wallpaper.customVideoName || 'Живое видео'
            : wallpaper.source === 'url_live'
              ? 'Живые обои по ссылке'
              : wallpaper.wallpaperEngine.projectName || 'Wallpaper Engine';

  const enabledExpandedCount = islandPrefs.expandedPriority.filter(
    (id) => islandPrefs.expandedEnabled[id],
  ).length;

  const wrapperClass =
    wide && activeSection === 'all'
      ? 'columns-1 lg:columns-2 gap-4 space-y-4'
      : 'space-y-4';

  const cardClass =
    wide && activeSection === 'all'
      ? 'break-inside-avoid rounded-[20px] bg-[#141416] border border-[#24262E] p-4 space-y-3.5'
      : 'rounded-[20px] bg-[#141416] border border-[#24262E] p-4 space-y-3.5';

  return (
    <div className={wrapperClass}>
      {/* 1. Dynamic Island & Notch */}
      {show('island') && (
        <div className={cardClass}>
          <div className="flex items-center gap-2 text-xs font-bold text-[#F4ECE4]">
            <Layers size={14} style={{ color: theme.accent }} />
            Островок и Notch
          </div>

          <div className="space-y-2 pb-2 border-b border-[#24262E]">
            <SwitchRow
              label="Показывать островок / Notch"
              checked={islandPrefs.enabled}
              activeColor={theme.accent}
              activeInk={theme.accentInk}
              onToggle={() => onChangeIslandPrefs({ enabled: !islandPrefs.enabled })}
            />
            <SwitchRow
              label="На краю монитора (над панелью)"
              checked={islandPrefs.monitorEdgeAnchor}
              activeColor={theme.accent}
              activeInk={theme.accentInk}
              onToggle={() => onChangeIslandPrefs({ monitorEdgeAnchor: !islandPrefs.monitorEdgeAnchor })}
            />
            <SwitchRow
              label="Подстраивать окна под островок"
              checked={islandPrefs.reserveMonitorTop}
              activeColor={theme.accent}
              activeInk={theme.accentInk}
              onToggle={() => onChangeIslandPrefs({ reserveMonitorTop: !islandPrefs.reserveMonitorTop })}
            />
            <SwitchRow
              label="Скрывать в полноэкранном режиме (F11)"
              checked={islandPrefs.autoHideFullscreen}
              activeColor={theme.accent}
              activeInk={theme.accentInk}
              onToggle={() => onChangeIslandPrefs({ autoHideFullscreen: !islandPrefs.autoHideFullscreen })}
            />
            {!islandPrefs.enabled && (
              <p className="text-[11px] text-[#F4C5B4]">
                Островок сейчас выключен. Включите переключатель выше или кнопку на верхней панели.
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-1.5 rounded-full bg-[#1F2026] p-1">
            <button
              type="button"
              onClick={() => onChangeIslandPrefs({ style: 'island' })}
              className="rounded-full py-1.5 text-xs font-bold transition"
              style={{
                backgroundColor: islandPrefs.style === 'island' ? theme.accent : 'transparent',
                color: islandPrefs.style === 'island' ? theme.accentInk : '#D8D8DF',
              }}
            >
              Dynamic Island
            </button>
            <button
              type="button"
              onClick={() => onChangeIslandPrefs({ style: 'notch' })}
              className="rounded-full py-1.5 text-xs font-bold transition"
              style={{
                backgroundColor: islandPrefs.style === 'notch' ? theme.accent : 'transparent',
                color: islandPrefs.style === 'notch' ? theme.accentInk : '#D8D8DF',
              }}
            >
              Notch (Вырез)
            </button>
          </div>

          {islandPrefs.style === 'notch' ? (
            <div>
              <div className="flex justify-between text-xs mb-1">
                <label className="text-[#D8D8DF]">Ширина Notch</label>
                <span className="font-mono text-[#B8D8BA] tabular-nums">{islandPrefs.notchWidthPx}px</span>
              </div>
              <FilledSlider
                min={220}
                max={440}
                step={10}
                value={islandPrefs.notchWidthPx}
                fillColor="#B8D8BA"
                onValueChange={(v) => onChangeIslandPrefs({ notchWidthPx: v })}
              />
            </div>
          ) : (
            <div>
              <div className="flex justify-between text-xs mb-1">
                <label className="text-[#D8D8DF]">Скругление раскрытого островка</label>
                <span className="font-mono text-[#C5E3F6] tabular-nums">{islandPrefs.islandCornerRadius}px</span>
              </div>
              <FilledSlider
                min={16}
                max={36}
                step={2}
                value={islandPrefs.islandCornerRadius}
                fillColor="#C5E3F6"
                onValueChange={(v) => onChangeIslandPrefs({ islandCornerRadius: v })}
              />
            </div>
          )}

          {/* Cover Art & Luminous Ring */}
          <div className="space-y-2.5 pt-2 border-t border-[#24262E]">
            <div className="text-[11px] font-semibold text-[#D8D8DF]/80">Обложка трека и свечение</div>
            <div className="grid grid-cols-2 gap-1.5">
              {([
                { id: 'circle', label: 'Круглая (винил)' },
                { id: 'rounded', label: 'Сквиркл' },
              ] as const).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeIslandPrefs({ coverShape: opt.id })}
                  className="rounded-full py-1.5 text-[11px] font-bold transition"
                  style={{
                    backgroundColor: islandPrefs.coverShape === opt.id ? theme.domains.lavender.container : '#1F2026',
                    color: islandPrefs.coverShape === opt.id ? theme.domains.lavender.onContainer : '#D8D8DF',
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-4 gap-1">
              {([
                { id: 'both', label: 'Оба' },
                { id: 'glow', label: 'Свечение' },
                { id: 'progress', label: 'Сечение' },
                { id: 'off', label: 'Выкл' },
              ] as const).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeIslandPrefs({ coverRingMode: opt.id })}
                  className="rounded-full py-1 text-[10.5px] font-bold transition"
                  style={{
                    backgroundColor: islandPrefs.coverRingMode === opt.id ? theme.accent : '#1F2026',
                    color: islandPrefs.coverRingMode === opt.id ? theme.accentInk : '#D8D8DF',
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-[#D8D8DF]">Яркость свечения</span>
                <span className="font-mono text-[#D5C8F2] tabular-nums">{islandPrefs.coverGlowIntensity}%</span>
              </div>
              <FilledSlider
                min={0}
                max={100}
                step={5}
                value={islandPrefs.coverGlowIntensity}
                fillColor="#D5C8F2"
                onValueChange={(v) => onChangeIslandPrefs({ coverGlowIntensity: v })}
              />
            </div>

            <SwitchRow
              label="Вращать круглую обложку при игре"
              checked={islandPrefs.coverSpin}
              activeColor={theme.accent}
              activeInk={theme.accentInk}
              onToggle={() => onChangeIslandPrefs({ coverSpin: !islandPrefs.coverSpin })}
            />
          </div>

          {/* Position, Size & Glass Surface */}
          <div className="space-y-2.5 pt-2 border-t border-[#24262E]">
            <div className="text-[11px] font-semibold text-[#D8D8DF]/80">Позиция, размер и фон</div>
            <div className="grid grid-cols-3 gap-1">
              {([
                { id: 'left', label: 'Слева' },
                { id: 'center', label: 'По центру' },
                { id: 'right', label: 'Справа' },
              ] as const).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeIslandPrefs({ align: opt.id })}
                  className="rounded-full py-1 text-[11px] font-bold transition"
                  style={{
                    backgroundColor: islandPrefs.align === opt.id ? theme.domains.sky.container : '#1F2026',
                    color: islandPrefs.align === opt.id ? theme.domains.sky.onContainer : '#D8D8DF',
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-1">
              {([
                { id: 'compact', label: 'Узкий' },
                { id: 'normal', label: 'Обычный' },
                { id: 'wide', label: 'Широкий' },
              ] as const).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeIslandPrefs({ widthPreset: opt.id })}
                  className="rounded-full py-1 text-[11px] font-bold transition"
                  style={{
                    backgroundColor: islandPrefs.widthPreset === opt.id ? theme.domains.sage.container : '#1F2026',
                    color: islandPrefs.widthPreset === opt.id ? theme.domains.sage.onContainer : '#D8D8DF',
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div>
                <div className="flex justify-between text-[11px] mb-1 text-[#D8D8DF]/80">
                  <span>Прозрачность</span>
                  <span className="font-mono tabular-nums">{islandPrefs.opacityPct}%</span>
                </div>
                <FilledSlider
                  min={65}
                  max={100}
                  value={islandPrefs.opacityPct}
                  fillColor={theme.accent}
                  onValueChange={(v) => onChangeIslandPrefs({ opacityPct: v })}
                />
              </div>
              <div>
                <div className="flex justify-between text-[11px] mb-1 text-[#D8D8DF]/80">
                  <span>Размытие фона</span>
                  <span className="font-mono tabular-nums">{islandPrefs.blurPx}px</span>
                </div>
                <FilledSlider
                  min={0}
                  max={24}
                  value={islandPrefs.blurPx}
                  fillColor="#C5E3F6"
                  onValueChange={(v) => onChangeIslandPrefs({ blurPx: v })}
                />
              </div>
              {islandPrefs.style === 'island' && (
                <div>
                  <div className="flex justify-between text-[11px] mb-1 text-[#D8D8DF]/80">
                    <span>Отступ сверху</span>
                    <span className="font-mono tabular-nums">{islandPrefs.topOffsetPx}px</span>
                  </div>
                  <FilledSlider
                    min={0}
                    max={48}
                    value={islandPrefs.topOffsetPx}
                    fillColor="#B8D8BA"
                    onValueChange={(v) => onChangeIslandPrefs({ topOffsetPx: v })}
                  />
                </div>
              )}
              <div>
                <div className="flex justify-between text-[11px] mb-1 text-[#D8D8DF]/80">
                  <span>Толщина рамки</span>
                  <span className="font-mono tabular-nums">{islandPrefs.borderWidthPx}px</span>
                </div>
                <FilledSlider
                  min={0}
                  max={3}
                  value={islandPrefs.borderWidthPx}
                  fillColor="#F4C5B4"
                  onValueChange={(v) => onChangeIslandPrefs({ borderWidthPx: v })}
                />
              </div>
            </div>
          </div>

          {/* Equalizer & Gestures */}
          <div className="space-y-2.5 pt-2 border-t border-[#24262E]">
            <div className="text-[11px] font-semibold text-[#D8D8DF]/80">Эквалайзер и жесты</div>
            <div className="grid grid-cols-3 gap-1">
              {([
                { id: 'bars', label: 'Полосы' },
                { id: 'wave', label: 'Волна' },
                { id: 'dots', label: 'Точки' },
              ] as const).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeIslandPrefs({ equalizerStyle: opt.id })}
                  className="rounded-full py-1 text-[11px] font-bold transition"
                  style={{
                    backgroundColor: islandPrefs.equalizerStyle === opt.id ? theme.accent : '#1F2026',
                    color: islandPrefs.equalizerStyle === opt.id ? theme.accentInk : '#D8D8DF',
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="space-y-1">
              <div className="text-[11px] text-[#D8D8DF]/75">Двойной клик по островку</div>
              <div className="grid grid-cols-2 gap-1">
                {([
                  { id: 'toggle_play', label: 'Пауза / Плей' },
                  { id: 'next_track', label: 'Следующий трек' },
                  { id: 'open_timer', label: 'Открыть таймер' },
                  { id: 'none', label: 'Ничего' },
                ] as const).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeIslandPrefs({ doubleClickAction: opt.id })}
                    className="rounded-full py-1 text-[10.5px] font-semibold transition"
                    style={{
                      backgroundColor: islandPrefs.doubleClickAction === opt.id ? theme.domains.lavender.container : '#1F2026',
                      color: islandPrefs.doubleClickAction === opt.id ? theme.domains.lavender.onContainer : '#D8D8DF',
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <SwitchRow
              label="Колёсико мыши меняет громкость"
              checked={islandPrefs.wheelVolume}
              activeColor={theme.accent}
              activeInk={theme.accentInk}
              onToggle={() => onChangeIslandPrefs({ wheelVolume: !islandPrefs.wheelVolume })}
            />
            <SwitchRow
              label="Полоска прогресса в свёрнутом"
              checked={islandPrefs.showMiniProgressInPill}
              activeColor={theme.accent}
              activeInk={theme.accentInk}
              onToggle={() => onChangeIslandPrefs({ showMiniProgressInPill: !islandPrefs.showMiniProgressInPill })}
            />
            <SwitchRow
              label="Показывать исполнителя в свёрнутом"
              checked={islandPrefs.showArtistInPill}
              activeColor={theme.accent}
              activeInk={theme.accentInk}
              onToggle={() => onChangeIslandPrefs({ showArtistInPill: !islandPrefs.showArtistInPill })}
            />
            <SwitchRow
              label="Раскрывать при наведении"
              checked={islandPrefs.hoverToExpand}
              activeColor={theme.accent}
              activeInk={theme.accentInk}
              onToggle={() => onChangeIslandPrefs({ hoverToExpand: !islandPrefs.hoverToExpand })}
            />
            <SwitchRow
              label="Показывать CPU в свёрнутом"
              checked={islandPrefs.showCpuInPill}
              activeColor={theme.accent}
              activeInk={theme.accentInk}
              onToggle={() => onChangeIslandPrefs({ showCpuInPill: !islandPrefs.showCpuInPill })}
            />
            <SwitchRow
              label="Показывать эквалайзер в свёрнутом"
              checked={islandPrefs.showEqInPill}
              activeColor={theme.accent}
              activeInk={theme.accentInk}
              onToggle={() => onChangeIslandPrefs({ showEqInPill: !islandPrefs.showEqInPill })}
            />
            <SwitchRow
              label="Показывать секунды в часах"
              checked={islandPrefs.showSecondsInClock}
              activeColor={theme.accent}
              activeInk={theme.accentInk}
              onToggle={() => onChangeIslandPrefs({ showSecondsInClock: !islandPrefs.showSecondsInClock })}
            />
          </div>

          <div className="space-y-1.5 pt-1 border-t border-[#24262E]">
            <div className="text-[11px] font-semibold text-[#D8D8DF]/75">Авто-сворачивание</div>
            <div className="flex gap-1.5">
              {[
                { label: 'Выкл', sec: 0 },
                { label: '5с', sec: 5 },
                { label: '10с', sec: 10 },
                { label: '20с', sec: 20 },
                { label: '30с', sec: 30 },
              ].map((opt) => (
                <button
                  key={opt.sec}
                  type="button"
                  onClick={() => onChangeIslandPrefs({ autoCollapseSec: opt.sec })}
                  className="flex-1 rounded-full py-1 text-[11px] font-semibold transition"
                  style={{
                    backgroundColor: islandPrefs.autoCollapseSec === opt.sec ? theme.domains.amber.container : '#232327',
                    color: islandPrefs.autoCollapseSec === opt.sec ? theme.domains.amber.onContainer : '#D8D8DF',
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold text-[#D8D8DF]/75">Какая вкладка открывается</div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => onChangeIslandPrefs({ openDefaultTabMode: 'priority' })}
                className="rounded-full py-1 text-[11px] font-semibold transition"
                style={{
                  backgroundColor: islandPrefs.openDefaultTabMode === 'priority' ? theme.domains.lavender.container : '#232327',
                  color: islandPrefs.openDefaultTabMode === 'priority' ? theme.domains.lavender.onContainer : '#D8D8DF',
                }}
              >
                По приоритету
              </button>
              <button
                type="button"
                onClick={() => onChangeIslandPrefs({ openDefaultTabMode: 'last' })}
                className="rounded-full py-1 text-[11px] font-semibold transition"
                style={{
                  backgroundColor: islandPrefs.openDefaultTabMode === 'last' ? theme.domains.lavender.container : '#232327',
                  color: islandPrefs.openDefaultTabMode === 'last' ? theme.domains.lavender.onContainer : '#D8D8DF',
                }}
              >
                Последняя
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Animation Presets */}
      {show('animations') && (
        <div className={cardClass}>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-bold text-[#F4ECE4]">
              <Wand2 size={14} style={{ color: theme.domains.lavender.container }} />
              Выбор анимации
            </span>
            <span className="font-mono text-[10px] text-[#D8D8DF]/60">{activeAnim.durationMs} мс</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-2 gap-1.5">
            {ANIMATION_PRESETS.map((preset) => {
              const active = islandPrefs.animation === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onChangeIslandPrefs({ animation: preset.id })}
                  className="flex items-center justify-between rounded-[12px] px-3 py-2 text-xs font-semibold transition border"
                  style={{
                    backgroundColor: active ? theme.domains.lavender.container : '#1E1F25',
                    color: active ? theme.domains.lavender.onContainer : '#D8D8DF',
                    borderColor: active ? theme.domains.lavender.container : '#2B2D36',
                  }}
                >
                  <span>{preset.labelRu}</span>
                  <span className="font-mono text-[10px] opacity-75">{preset.durationMs}</span>
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-[#D8D8DF]/65">{activeAnim.descRu}</p>
        </div>
      )}

      {/* 3. Collapsed & Expanded Priorities */}
      {show('priorities') && (
        <div className={wide && activeSection === 'priorities' ? 'grid grid-cols-1 lg:grid-cols-2 gap-4' : 'space-y-4'}>
          <div className={cardClass}>
            <div className="flex items-center gap-2 text-xs font-bold text-[#F4ECE4]">
              <ListOrdered size={14} style={{ color: theme.domains.peach.container }} />
              Приоритеты (когда островок закрыт)
            </div>
            <p className="text-[11px] text-[#D8D8DF]/60">
              Верхний активный пункт показывается в свёрнутой капсуле или Notch.
            </p>
            <div className="space-y-1.5">
              {islandPrefs.collapsedPriority.map((id, idx) => {
                const meta = COLLAPSED_PRIORITY_META[id];
                const enabled = islandPrefs.collapsedEnabled[id];
                return (
                  <div
                    key={id}
                    className="flex items-center justify-between gap-2 rounded-[12px] bg-[#1C1D24] border border-[#2A2C35] px-2.5 py-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono text-[10px] text-[#D8D8DF]/50 w-4">{idx + 1}.</span>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#F4ECE4] truncate">{meta.labelRu}</div>
                        <div className="text-[10px] text-[#D8D8DF]/55 truncate">{meta.descRu}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        aria-label={`Поднять ${meta.labelRu}`}
                        disabled={idx === 0}
                        onClick={() =>
                          onChangeIslandPrefs({
                            collapsedPriority: moveItem(islandPrefs.collapsedPriority, idx, -1),
                          })
                        }
                        className="flex h-6 w-6 items-center justify-center rounded-md bg-[#262832] text-[#D8D8DF] disabled:opacity-30 hover:bg-[#323542]"
                      >
                        <ArrowUp size={12} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Опустить ${meta.labelRu}`}
                        disabled={idx === islandPrefs.collapsedPriority.length - 1}
                        onClick={() =>
                          onChangeIslandPrefs({
                            collapsedPriority: moveItem(islandPrefs.collapsedPriority, idx, 1),
                          })
                        }
                        className="flex h-6 w-6 items-center justify-center rounded-md bg-[#262832] text-[#D8D8DF] disabled:opacity-30 hover:bg-[#323542]"
                      >
                        <ArrowDown size={12} />
                      </button>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={enabled}
                        aria-label={`Включить ${meta.labelRu}`}
                        onClick={() =>
                          onChangeIslandPrefs({
                            collapsedEnabled: {
                              ...islandPrefs.collapsedEnabled,
                              [id]: !enabled,
                            },
                          })
                        }
                        className="ml-1 relative h-5 w-9 rounded-full transition-colors"
                        style={{ backgroundColor: enabled ? theme.domains.sage.container : '#2E2E35' }}
                      >
                        <span
                          className="absolute left-0 top-0.5 h-4 w-4 rounded-full transition-transform duration-150"
                          style={{
                            backgroundColor: enabled ? theme.domains.sage.onContainer : '#8E8E98',
                            transform: enabled ? 'translateX(18px)' : 'translateX(2px)',
                          }}
                        />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className={cardClass}>
            <div className="flex items-center gap-2 text-xs font-bold text-[#F4ECE4]">
              <ListOrdered size={14} style={{ color: theme.domains.sky.container }} />
              Приоритеты (когда островок раскрыт)
            </div>
            <div className="space-y-1.5">
              {islandPrefs.expandedPriority.map((id, idx) => {
                const meta = EXPANDED_TAB_META[id];
                const enabled = islandPrefs.expandedEnabled[id];
                const isLastEnabled = enabled && enabledExpandedCount <= 1;
                return (
                  <div
                    key={id}
                    className="flex items-center justify-between gap-2 rounded-[12px] bg-[#1C1D24] border border-[#2A2C35] px-2.5 py-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono text-[10px] text-[#D8D8DF]/50 w-4">{idx + 1}.</span>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#F4ECE4] truncate">{meta.labelRu}</div>
                        <div className="text-[10px] text-[#D8D8DF]/55 truncate">{meta.descRu}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        aria-label={`Поднять вкладку ${meta.labelRu}`}
                        disabled={idx === 0}
                        onClick={() =>
                          onChangeIslandPrefs({
                            expandedPriority: moveItem(islandPrefs.expandedPriority, idx, -1),
                          })
                        }
                        className="flex h-6 w-6 items-center justify-center rounded-md bg-[#262832] text-[#D8D8DF] disabled:opacity-30 hover:bg-[#323542]"
                      >
                        <ArrowUp size={12} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Опустить вкладку ${meta.labelRu}`}
                        disabled={idx === islandPrefs.expandedPriority.length - 1}
                        onClick={() =>
                          onChangeIslandPrefs({
                            expandedPriority: moveItem(islandPrefs.expandedPriority, idx, 1),
                          })
                        }
                        className="flex h-6 w-6 items-center justify-center rounded-md bg-[#262832] text-[#D8D8DF] disabled:opacity-30 hover:bg-[#323542]"
                      >
                        <ArrowDown size={12} />
                      </button>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={enabled}
                        disabled={isLastEnabled}
                        aria-label={`Показать вкладку ${meta.labelRu}`}
                        onClick={() =>
                          onChangeIslandPrefs({
                            expandedEnabled: {
                              ...islandPrefs.expandedEnabled,
                              [id]: !enabled,
                            },
                          })
                        }
                        className="ml-1 relative h-5 w-9 rounded-full transition-colors disabled:opacity-50"
                        style={{ backgroundColor: enabled ? theme.domains.sky.container : '#2E2E35' }}
                      >
                        <span
                          className="absolute left-0 top-0.5 h-4 w-4 rounded-full transition-transform duration-150"
                          style={{
                            backgroundColor: enabled ? theme.domains.sky.onContainer : '#8E8E98',
                            transform: enabled ? 'translateX(18px)' : 'translateX(2px)',
                          }}
                        />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 4. Timer Placement & Custom Durations */}
      {show('timer') && (
        <div className={cardClass}>
          <div className="flex items-center gap-2 text-xs font-bold text-[#F4ECE4]">
            <Clock size={14} style={{ color: theme.domains.peach.container }} />
            Таймер Помодоро
          </div>
          <div className="grid grid-cols-2 gap-1.5 rounded-full bg-[#1F2026] p-1">
            <button
              type="button"
              onClick={() => onChangeIslandPrefs({ timerPlacement: 'island' })}
              className="rounded-full py-1.5 text-xs font-bold transition"
              style={{
                backgroundColor: islandPrefs.timerPlacement === 'island' ? theme.domains.peach.container : 'transparent',
                color: islandPrefs.timerPlacement === 'island' ? theme.domains.peach.onContainer : '#D8D8DF',
              }}
            >
              В островке
            </button>
            <button
              type="button"
              onClick={() => onChangeIslandPrefs({ timerPlacement: 'floating' })}
              className="rounded-full py-1.5 text-xs font-bold transition"
              style={{
                backgroundColor: islandPrefs.timerPlacement === 'floating' ? theme.domains.peach.container : 'transparent',
                color: islandPrefs.timerPlacement === 'floating' ? theme.domains.peach.onContainer : '#D8D8DF',
              }}
            >
              На своё место
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <label className="flex flex-col gap-1 text-[11px] text-[#D8D8DF]/75">
              Фокус (мин)
              <input
                type="number"
                min={1}
                max={180}
                value={islandPrefs.timerFocusMin}
                onChange={(e) =>
                  onChangeIslandPrefs({ timerFocusMin: sanitizeDurationMin(Number(e.target.value), 25) })
                }
                className="rounded-[10px] border border-[#2C2F38] bg-[#1C1D24] px-3 py-1.5 font-mono text-xs text-[#F4ECE4]"
              />
            </label>
            <label className="flex flex-col gap-1 text-[11px] text-[#D8D8DF]/75">
              Пауза (мин)
              <input
                type="number"
                min={1}
                max={60}
                value={islandPrefs.timerBreakMin}
                onChange={(e) =>
                  onChangeIslandPrefs({ timerBreakMin: Math.min(60, sanitizeDurationMin(Number(e.target.value), 5)) })
                }
                className="rounded-[10px] border border-[#2C2F38] bg-[#1C1D24] px-3 py-1.5 font-mono text-xs text-[#F4ECE4]"
              />
            </label>
          </div>
          {islandPrefs.timerPlacement === 'floating' && (
            <button
              type="button"
              onClick={() => onChangeIslandPrefs({ timerFloatingPos: DEFAULT_ISLAND_PREFS.timerFloatingPos })}
              className="w-full rounded-full bg-[#232327] py-1.5 text-xs font-semibold text-[#D8D8DF] hover:text-[#F4ECE4]"
            >
              Сбросить позицию таймера
            </button>
          )}
        </div>
      )}

      {/* 5. Wallpapers Quick Panel */}
      {show('wallpapers') && (
        <div className={cardClass}>
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-xs font-bold text-[#F4ECE4]">
              <ImageIcon size={14} style={{ color: theme.domains.lavender.container }} />
              Обои PixelPUG
            </span>
            <span className="text-[11px] text-[#D8D8DF]/65 truncate max-w-[180px]">{wallpaperLabel}</span>
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <label className="text-[#D8D8DF]">Плотность виджетов на обоях</label>
              <span className="font-mono text-[#D5C8F2] tabular-nums">{wallpaper.widgetOpacityPct}%</span>
            </div>
            <FilledSlider
              min={55}
              max={100}
              step={1}
              value={wallpaper.widgetOpacityPct}
              fillColor="#D5C8F2"
              onValueChange={(v) => onChangeWallpaper({ widgetOpacityPct: v })}
            />
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <div className="flex justify-between text-[11px] mb-1 text-[#D8D8DF]/80">
                <span>Затемнение</span>
                <span className="font-mono">{wallpaper.dimPct}%</span>
              </div>
              <FilledSlider
                min={0}
                max={85}
                value={wallpaper.dimPct}
                fillColor="#D5C8F2"
                onValueChange={(v) => onChangeWallpaper({ dimPct: v })}
              />
            </div>
            <div>
              <div className="flex justify-between text-[11px] mb-1 text-[#D8D8DF]/80">
                <span>Размытие</span>
                <span className="font-mono">{wallpaper.blurPx}px</span>
              </div>
              <FilledSlider
                min={0}
                max={24}
                value={wallpaper.blurPx}
                fillColor="#D5C8F2"
                onValueChange={(v) => onChangeWallpaper({ blurPx: v })}
              />
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              onBeforeModalOpen?.();
              onOpenWallpapers();
            }}
            className="flex w-full items-center justify-center gap-1.5 rounded-full py-2 text-xs font-bold transition hover:brightness-105"
            style={{
              backgroundColor: theme.domains.lavender.container,
              color: theme.domains.lavender.onContainer,
            }}
          >
            <ImageIcon size={13} />
            Открыть студию обоев (42+, видео, ссылки, WE)
          </button>
        </div>
      )}

      {/* 6. Festive, Snow, Themes & Sound */}
      {show('festive') && (
        <div className={cardClass}>
          <SwitchRow
            label="Снег на экране и островке"
            checked={festive.snowEnabled}
            activeColor={theme.accent}
            activeInk={theme.accentInk}
            onToggle={() => onChangeFestive({ snowEnabled: !festive.snowEnabled })}
            icon={<Snowflake size={14} style={{ color: theme.accent }} />}
          />
          <SwitchRow
            label="Звуки таймера и напоминаний"
            checked={festive.soundEnabled}
            activeColor={theme.accent}
            activeInk={theme.accentInk}
            onToggle={() => onChangeFestive({ soundEnabled: !festive.soundEnabled })}
            icon={<Volume2 size={14} style={{ color: theme.secondaryAccent }} />}
          />
          <SwitchRow
            label="Декор на верхней панели"
            checked={festive.decorOnTopBar}
            activeColor={theme.accent}
            activeInk={theme.accentInk}
            onToggle={() => onChangeFestive({ decorOnTopBar: !festive.decorOnTopBar })}
            icon={<Sparkles size={14} style={{ color: theme.domains.amber.container }} />}
          />

          <div className="space-y-1.5 pt-1 border-t border-[#24262E]">
            <div className="text-[11px] font-semibold text-[#D8D8DF]/75">Новогодняя тема</div>
            <div className="flex flex-wrap gap-1.5">
              {FESTIVE_THEME_ORDER.map((id) => {
                const t = FESTIVE_THEMES[id];
                const active = festive.themeId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onChangeFestive({ themeId: id })}
                    aria-pressed={active}
                    className="flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold transition"
                    style={{
                      backgroundColor: active ? t.accent : '#1C1D24',
                      color: active ? t.accentInk : '#D8D8DF',
                      border: `1px solid ${active ? t.accent : '#2A2C35'}`,
                    }}
                  >
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: t.swatch }} />
                    {t.shortRu}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                onBeforeModalOpen?.();
                onOpenFestiveStudio();
              }}
              className="flex flex-1 min-w-[160px] items-center justify-center gap-1.5 rounded-full py-2 text-xs font-bold transition hover:brightness-105"
              style={{
                backgroundColor: theme.accent,
                color: theme.accentInk,
              }}
            >
              <Sparkles size={13} />
              Декор 15×4
            </button>
            {onOpenGreeting && (
              <button
                type="button"
                onClick={() => {
                  onBeforeModalOpen?.();
                  onOpenGreeting();
                }}
                className="flex items-center justify-center gap-1.5 rounded-full border border-[#2C2F38] bg-[#1C1D24] px-4 py-2 text-xs font-bold transition hover:brightness-110"
                style={{ color: theme.secondaryAccent }}
              >
                <Gift size={13} />
                Поздравление
              </button>
            )}
          </div>
        </div>
      )}

      {/* 7. Grid, Layer Protection, Canvas Colors, Telemetry, Bulk & Reset */}
      {show('grid') && (
        <div className={cardClass}>
          <div className="flex items-center gap-2 text-xs font-bold text-[#F4ECE4]">
            <Grid2x2 size={14} style={{ color: '#B8D8BA' }} />
            Сетка и рабочий стол
          </div>

          <div className="rounded-[14px] bg-[#1C1D24] p-3 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#B8D8BA]">
              <ShieldCheck size={14} />
              Защита слоёв рабочего стола
            </div>
            <SwitchRow
              label="Блокировать перекрытие приложений"
              checked={settings.lockWidgetsBelowApps}
              activeColor="#B8D8BA"
              activeInk="#18331D"
              onToggle={() => onChangeSettings({ lockWidgetsBelowApps: !settings.lockWidgetsBelowApps })}
            />
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <label className="text-[#F4ECE4] font-medium">Размер ячейки сетки</label>
                <span className="font-mono text-[#B8D8BA] tabular-nums">{settings.cellPx}px</span>
              </div>
              <FilledSlider
                min={38}
                max={64}
                step={2}
                value={settings.cellPx}
                fillColor="#B8D8BA"
                onValueChange={(v) => onChangeSettings({ cellPx: v })}
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <label className="text-[#F4ECE4] font-medium">Отступ между плитками</label>
                <span className="font-mono text-[#C5E3F6] tabular-nums">{settings.gapPx}px</span>
              </div>
              <FilledSlider
                min={4}
                max={16}
                step={2}
                value={settings.gapPx}
                fillColor="#C5E3F6"
                onValueChange={(v) => onChangeSettings({ gapPx: v })}
              />
            </div>
          </div>

          <div className="space-y-2 pt-1 border-t border-[#24262E]">
            <div className="text-[11px] font-semibold text-[#D8D8DF]/75">Оттенок фона окна</div>
            <div className="grid grid-cols-2 gap-1.5">
              {CANVAS_PRESETS.map((preset) => {
                const active = settings.canvasBg === preset.hex;
                return (
                  <button
                    key={preset.hex}
                    type="button"
                    onClick={() => onChangeSettings({ canvasBg: preset.hex })}
                    className={`flex items-center gap-2 rounded-[12px] px-3 py-1.5 text-xs font-medium border transition ${
                      active
                        ? 'border-[#B8D8BA] bg-[#1C1C20] text-[#F4ECE4]'
                        : 'border-[#2A2A32] bg-[#1C1C20] text-[#D8D8DF]/75'
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-[#3A3A42]"
                      style={{ backgroundColor: preset.hex }}
                    />
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 pt-1 border-t border-[#24262E]">
            <SwitchRow
              label="Живая симуляция датчиков"
              checked={settings.liveTick}
              activeColor="#B8D8BA"
              activeInk="#18331D"
              onToggle={() => onChangeSettings({ liveTick: !settings.liveTick })}
            />
            <div className="flex items-center gap-2">
              {[
                { label: '1s', ms: 1000 },
                { label: '1.8s', ms: 1800 },
                { label: '4s', ms: 4000 },
              ].map((opt) => (
                <button
                  key={opt.ms}
                  type="button"
                  onClick={() => onChangeSettings({ tickMs: opt.ms })}
                  className={`flex-1 rounded-full py-1 font-mono text-xs font-semibold transition ${
                    settings.tickMs === opt.ms
                      ? 'bg-[#F5DFB0] text-[#3D2D04]'
                      : 'bg-[#232327] text-[#D8D8DF]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5 pt-1 border-t border-[#24262E]">
            <div className="text-[11px] font-semibold text-[#D8D8DF]/75">Быстрое управление виджетами</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={onEnableAll}
                className="rounded-full bg-[#B8D8BA] py-1.5 text-xs font-semibold text-[#18331D] hover:brightness-105 transition"
              >
                Включить все 500
              </button>
              <button
                type="button"
                onClick={onKeepOnlyFeatured}
                className="rounded-full bg-[#232327] py-1.5 text-xs font-semibold text-[#F4ECE4] hover:bg-[#2F2F36] transition"
              >
                Основной набор
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onResetAll}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#F4C5B4] py-2 text-xs font-semibold text-[#471C10] hover:brightness-105 transition"
          >
            <RotateCcw size={13} />
            Сбросить все настройки
          </button>
        </div>
      )}
    </div>
  );
};
