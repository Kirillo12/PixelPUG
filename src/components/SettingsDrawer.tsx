import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { DashboardSettings } from '../core/layoutEngine';
import { FestiveSettings } from '../core/festiveConfig';
import { IslandPreferences } from '../core/islandConfig';
import { WallpaperSettings } from '../core/wallpaperConfig';
import { SettingsSections } from './SettingsSections';

interface SettingsDrawerProps {
  open: boolean;
  settings: DashboardSettings;
  festive: FestiveSettings;
  islandPrefs: IslandPreferences;
  wallpaper: WallpaperSettings;
  onChangeFestive: (patch: Partial<FestiveSettings>) => void;
  onChangeIslandPrefs: (patch: Partial<IslandPreferences>) => void;
  onChangeWallpaper: (patch: Partial<WallpaperSettings>) => void;
  onOpenFestiveStudio: () => void;
  onOpenWallpapers: () => void;
  onOpenGreeting?: () => void;
  onClose: () => void;
  onChange: (patch: Partial<DashboardSettings>) => void;
  onEnableAll: () => void;
  onKeepOnlyFeatured: () => void;
  onResetAll: () => void;
  customizedCount: number;
  disabledCount: number;
}

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({
  open,
  settings,
  festive,
  islandPrefs,
  wallpaper,
  onChangeFestive,
  onChangeIslandPrefs,
  onChangeWallpaper,
  onOpenFestiveStudio,
  onOpenWallpapers,
  onOpenGreeting,
  onClose,
  onChange,
  onEnableAll,
  onKeepOnlyFeatured,
  onResetAll,
  customizedCount,
  disabledCount,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Настройки PixelPUG"
      className="fixed inset-0 z-50 flex justify-end bg-black/65"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-[#1C1C20] border-l border-[#2C2C33] p-5 overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-bold text-[#F4ECE4]">Настройки PixelPUG</h2>
            <p className="text-xs text-[#D8D8DF]/65 mt-0.5 tabular-nums">
              Изменено плиток: {customizedCount} · Выключено: {disabledCount}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть настройки"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#232327] text-[#D8D8DF] hover:bg-[#32323A]"
          >
            <X size={16} />
          </button>
        </div>

        <SettingsSections
          settings={settings}
          festive={festive}
          islandPrefs={islandPrefs}
          wallpaper={wallpaper}
          onChangeFestive={onChangeFestive}
          onChangeIslandPrefs={onChangeIslandPrefs}
          onChangeWallpaper={onChangeWallpaper}
          onChangeSettings={onChange}
          onOpenFestiveStudio={onOpenFestiveStudio}
          onOpenWallpapers={onOpenWallpapers}
          onOpenGreeting={onOpenGreeting}
          onEnableAll={onEnableAll}
          onKeepOnlyFeatured={onKeepOnlyFeatured}
          onResetAll={onResetAll}
          activeSection="all"
          onBeforeModalOpen={onClose}
        />
      </div>
    </div>
  );
};
