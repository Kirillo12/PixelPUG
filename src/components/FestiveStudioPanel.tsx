import React, { useEffect, useState } from 'react';
import { Gift, Snowflake, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import {
  ALL_DECOR_MAP,
  DecorCategory,
  FESTIVE_THEME_ORDER,
  FESTIVE_THEMES,
  FestiveSettings,
} from '../core/festiveConfig';
import { DecorPreviewSvg } from './FestiveDecorLayer';

interface FestiveStudioPanelProps {
  open: boolean;
  festive: FestiveSettings;
  onChange: (patch: Partial<FestiveSettings>) => void;
  onClose: () => void;
  onOpenGreeting: () => void;
}

const DECOR_TABS: Array<{
  id: DecorCategory;
  label: string;
  enabledKey: keyof Pick<FestiveSettings, 'tinselEnabled' | 'lightsEnabled' | 'beadsEnabled' | 'garlandEnabled'>;
  idKey: keyof Pick<FestiveSettings, 'tinselId' | 'lightsId' | 'beadsId' | 'garlandId'>;
}> = [
  { id: 'garland', label: 'Гирлянды (15)', enabledKey: 'garlandEnabled', idKey: 'garlandId' },
  { id: 'lights', label: 'Огоньки (15)', enabledKey: 'lightsEnabled', idKey: 'lightsId' },
  { id: 'tinsel', label: 'Мишура (15)', enabledKey: 'tinselEnabled', idKey: 'tinselId' },
  { id: 'beads', label: 'Бусы (15)', enabledKey: 'beadsEnabled', idKey: 'beadsId' },
];

export const FestiveStudioPanel: React.FC<FestiveStudioPanelProps> = ({
  open,
  festive,
  onChange,
  onClose,
  onOpenGreeting,
}) => {
  const [activeDecor, setActiveDecor] = useState<DecorCategory>('garland');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const theme = FESTIVE_THEMES[festive.themeId];
  const currentMeta = DECOR_TABS.find((t) => t.id === activeDecor)!;
  const variants = ALL_DECOR_MAP[activeDecor];
  const isCategoryEnabled = festive[currentMeta.enabledKey];
  const selectedId = festive[currentMeta.idKey];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Новогодняя студия оформления"
      className="fixed inset-0 z-[65] flex items-center justify-center bg-black/70 p-4"
      onClick={onClose}
    >
      <div
        className="island-pop-in w-full max-w-4xl max-h-[88vh] flex flex-col rounded-[26px] border overflow-hidden"
        style={{
          backgroundColor: theme.islandBg,
          borderColor: theme.islandBorder,
          color: '#F4ECE4',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between gap-3 px-5 py-4 border-b"
          style={{ borderColor: theme.islandCardBorder }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
              style={{ backgroundColor: theme.accent, color: theme.accentInk }}
            >
              <Sparkles size={17} />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-bold tracking-tight truncate">
                Новогодняя студия
              </h2>
              <p className="text-xs text-[#D8D8DF]/65 truncate">
                5 зимних тем · снег на островке · 60 видов декора (по 15 в каждой группе)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenGreeting();
              }}
              className="hidden sm:flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition hover:brightness-105"
              style={{ backgroundColor: theme.secondaryAccent, color: theme.secondaryInk }}
            >
              <Gift size={14} />
              Поздравление
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть новогоднюю студию"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#23232A] text-[#D8D8DF] hover:bg-[#32323D]"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Quick Toggles Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              role="switch"
              aria-checked={festive.snowEnabled}
              onClick={() => onChange({ snowEnabled: !festive.snowEnabled })}
              className="flex items-center justify-between rounded-[16px] border px-4 py-3 text-left transition"
              style={{
                backgroundColor: theme.islandCardBg,
                borderColor: festive.snowEnabled ? theme.accent : theme.islandCardBorder,
              }}
            >
              <span className="flex items-center gap-2 text-xs font-bold">
                <Snowflake size={15} style={{ color: theme.accent }} />
                Снег на экране и островке
              </span>
              <span
                className="relative h-5 w-9 shrink-0 rounded-full transition-colors"
                style={{ backgroundColor: festive.snowEnabled ? theme.accent : '#2E3038' }}
              >
                <span
                  className="absolute left-0 top-0.5 h-4 w-4 rounded-full transition-transform duration-150"
                  style={{
                    backgroundColor: festive.snowEnabled ? theme.accentInk : '#8A8D96',
                    transform: festive.snowEnabled ? 'translateX(18px)' : 'translateX(2px)',
                  }}
                />
              </span>
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={festive.soundEnabled}
              onClick={() => onChange({ soundEnabled: !festive.soundEnabled })}
              className="flex items-center justify-between rounded-[16px] border px-4 py-3 text-left transition"
              style={{
                backgroundColor: theme.islandCardBg,
                borderColor: festive.soundEnabled ? theme.accent : theme.islandCardBorder,
              }}
            >
              <span className="flex items-center gap-2 text-xs font-bold">
                {festive.soundEnabled ? (
                  <Volume2 size={15} style={{ color: theme.accent }} />
                ) : (
                  <VolumeX size={15} className="text-[#D8D8DF]/50" />
                )}
                Звуки таймера и напоминаний
              </span>
              <span
                className="relative h-5 w-9 shrink-0 rounded-full transition-colors"
                style={{ backgroundColor: festive.soundEnabled ? theme.accent : '#2E3038' }}
              >
                <span
                  className="absolute left-0 top-0.5 h-4 w-4 rounded-full transition-transform duration-150"
                  style={{
                    backgroundColor: festive.soundEnabled ? theme.accentInk : '#8A8D96',
                    transform: festive.soundEnabled ? 'translateX(18px)' : 'translateX(2px)',
                  }}
                />
              </span>
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={festive.decorOnTopBar}
              onClick={() => onChange({ decorOnTopBar: !festive.decorOnTopBar })}
              className="flex items-center justify-between rounded-[16px] border px-4 py-3 text-left transition"
              style={{
                backgroundColor: theme.islandCardBg,
                borderColor: festive.decorOnTopBar ? theme.accent : theme.islandCardBorder,
              }}
            >
              <span className="text-xs font-bold">Декор на верхней панели</span>
              <span
                className="relative h-5 w-9 shrink-0 rounded-full transition-colors"
                style={{ backgroundColor: festive.decorOnTopBar ? theme.accent : '#2E3038' }}
              >
                <span
                  className="absolute left-0 top-0.5 h-4 w-4 rounded-full transition-transform duration-150"
                  style={{
                    backgroundColor: festive.decorOnTopBar ? theme.accentInk : '#8A8D96',
                    transform: festive.decorOnTopBar ? 'translateX(18px)' : 'translateX(2px)',
                  }}
                />
              </span>
            </button>
          </div>

          {/* 5 New Year Themes */}
          <div>
            <div className="text-xs font-bold text-[#D8D8DF]/75 mb-2.5">
              Новогодние темы для виджетов и Dynamic Island
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {FESTIVE_THEME_ORDER.map((id) => {
                const t = FESTIVE_THEMES[id];
                const active = festive.themeId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onChange({ themeId: id })}
                    aria-pressed={active}
                    className="rounded-[16px] border p-2.5 text-left transition hover:brightness-105"
                    style={{
                      backgroundColor: t.canvasBg,
                      borderColor: active ? t.accent : t.islandCardBorder,
                    }}
                  >
                    <div className="flex items-center gap-1 mb-2">
                      <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: t.domains.sage.container }} />
                      <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: t.domains.peach.container }} />
                      <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: t.domains.amber.container }} />
                      <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: t.domains.sky.container }} />
                    </div>
                    <div className="text-xs font-bold truncate" style={{ color: '#F4ECE4' }}>
                      {t.shortRu}
                    </div>
                    <div className="text-[10px] truncate opacity-65" style={{ color: '#D8D8DF' }}>
                      {active ? 'Активна' : t.labelRu}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Decor Category Tabs + 15-Variant Gallery */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {DECOR_TABS.map((tab) => {
                  const active = activeDecor === tab.id;
                  const on = festive[tab.enabledKey];
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveDecor(tab.id)}
                      className="flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold whitespace-nowrap transition"
                      style={{
                        backgroundColor: active ? theme.accent : theme.islandCardBg,
                        color: active ? theme.accentInk : '#D8D8DF',
                        border: `1px solid ${active ? theme.accent : theme.islandCardBorder}`,
                      }}
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{
                          backgroundColor: on ? (active ? theme.accentInk : theme.accent) : '#555A64',
                        }}
                      />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={isCategoryEnabled}
                onClick={() => onChange({ [currentMeta.enabledKey]: !isCategoryEnabled } as Partial<FestiveSettings>)}
                className="flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: isCategoryEnabled ? theme.accent : theme.islandCardBg,
                  color: isCategoryEnabled ? theme.accentInk : '#D8D8DF',
                  borderColor: isCategoryEnabled ? theme.accent : theme.islandCardBorder,
                }}
              >
                {isCategoryEnabled ? 'Включено на островке' : 'Выключено'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
              {variants.map((variant) => {
                const selected = selectedId === variant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() =>
                      onChange({
                        [currentMeta.idKey]: variant.id,
                        [currentMeta.enabledKey]: true,
                      } as Partial<FestiveSettings>)
                    }
                    className="rounded-[16px] border p-2.5 text-left transition hover:brightness-110"
                    style={{
                      backgroundColor: theme.islandCardBg,
                      borderColor: selected ? theme.accent : theme.islandCardBorder,
                    }}
                  >
                    <div
                      className="relative rounded-[10px] px-1 pt-2 pb-1 mb-2 overflow-hidden"
                      style={{ backgroundColor: theme.canvasBg }}
                    >
                      <span
                        className="absolute top-1 right-1 font-mono text-[9px] font-bold leading-none rounded px-1 py-0.5"
                        style={{
                          backgroundColor: selected ? theme.accent : '#25272F',
                          color: selected ? theme.accentInk : '#D8D8DF',
                        }}
                      >
                        #{String(variant.index + 1).padStart(2, '0')}
                      </span>
                      <DecorPreviewSvg category={activeDecor} variant={variant} />
                    </div>
                    <div className="text-[11px] font-bold leading-snug text-[#F4ECE4]">
                      {variant.name}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
