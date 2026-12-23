import React, { useMemo, useState } from 'react';
import { Search, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import { WidgetSpec } from '../core/catalog500';
import { WidgetOverride } from '../core/layoutEngine';
import { CATEGORY_LIST, DOMAIN_PALETTES, SystemCategory } from '../core/theme';
import { TileIcon } from './WidgetIcons';

interface WidgetManagerViewProps {
  widgets: WidgetSpec[];
  overrides: Record<string, WidgetOverride>;
  onToggleWidget: (id: string) => void;
  onToggleCategory: (category: SystemCategory, enable: boolean) => void;
  onCustomizeWidget: (widget: WidgetSpec) => void;
  onEnableAll: () => void;
  onKeepOnlyFeatured: () => void;
  embedded?: boolean;
  onBack?: () => void;
}

type StatusFilter = 'all' | 'enabled' | 'disabled' | 'apps';

export const WidgetManagerView: React.FC<WidgetManagerViewProps> = ({
  widgets,
  overrides,
  onToggleWidget,
  onToggleCategory,
  onCustomizeWidget,
  onEnableAll,
  onKeepOnlyFeatured,
  embedded = false,
  onBack,
}) => {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [catFilter, setCatFilter] = useState<SystemCategory | 'all'>('all');

  const enabledCount = useMemo(
    () => widgets.filter((w) => !overrides[w.id]?.disabled).length,
    [widgets, overrides],
  );
  const disabledCount = widgets.length - enabledCount;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return widgets.filter((w) => {
      const ov = overrides[w.id];
      const isDisabled = Boolean(ov?.disabled);
      if (status === 'enabled' && isDisabled) return false;
      if (status === 'disabled' && !isDisabled) return false;
      if (status === 'apps' && !w.isAppSlot) return false;
      if (catFilter !== 'all' && w.category !== catFilter) return false;
      if (q) {
        const title = (ov?.title ?? w.title).toLowerCase();
        const sub = (ov?.subtitle ?? w.subtitle).toLowerCase();
        const alias = w.aliases ? w.aliases.join(' ').toLowerCase() : '';
        if (!`${title} ${sub} ${alias} ${w.category} ${w.domain}`.includes(q)) return false;
      }
      return true;
    });
  }, [widgets, overrides, status, catFilter, query]);

  return (
    <div className={embedded ? 'w-full pt-1' : 'mx-auto max-w-[1400px] px-4 sm:px-6 py-6'}>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-[#F4ECE4]">
            Управление виджетами
          </h2>
          <p className="mt-1 text-sm text-[#D8D8DF]/75 tabular-nums">
            Включено: <strong className="text-[#B8D8BA]">{enabledCount}</strong> · Выключено: <strong className="text-[#F4C5B4]">{disabledCount}</strong> · Все 500 виджетов живут на рабочем столе.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="rounded-full bg-[#232327] px-4 py-2 text-xs font-semibold text-[#F4ECE4] hover:bg-[#2F2F36] transition whitespace-nowrap"
            >
              На рабочий стол
            </button>
          )}
          <button
            type="button"
            onClick={onEnableAll}
            className="rounded-full bg-[#B8D8BA] px-4 py-2 text-xs font-semibold text-[#18331D] hover:brightness-105 transition whitespace-nowrap"
          >
            Включить все 500
          </button>
          <button
            type="button"
            onClick={onKeepOnlyFeatured}
            className="rounded-full bg-[#232327] px-4 py-2 text-xs font-semibold text-[#F4ECE4] hover:bg-[#2F2F36] transition whitespace-nowrap"
          >
            Только основные
          </button>
        </div>
      </div>

      {/* Category Bulk Switches */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2.5 mb-6">
        {CATEGORY_LIST.map((cat) => {
          const inCat = widgets.filter((w) => w.category === cat.id);
          const onCount = inCat.filter((w) => !overrides[w.id]?.disabled).length;
          const allOff = onCount === 0;
          const pal = DOMAIN_PALETTES[cat.defaultDomain];
          return (
            <div
              key={cat.id}
              className="rounded-[18px] bg-[#1C1C20] border border-[#2A2A32] p-3 flex flex-col justify-between gap-2.5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#F4ECE4] truncate">{cat.shortLabel}</span>
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: allOff ? '#3A3A42' : pal.container }}
                  />
                </div>
                <div className="font-mono text-[10px] text-[#D8D8DF]/60 tabular-nums mt-0.5">
                  {onCount} / {inCat.length} вкл
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onToggleCategory(cat.id, allOff)}
                  className="flex-1 rounded-full py-1 text-[11px] font-semibold transition"
                  style={{
                    backgroundColor: allOff ? pal.container : '#232327',
                    color: allOff ? pal.onContainer : '#D8D8DF',
                  }}
                >
                  {allOff ? 'Включить' : 'Выключить'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Search & Status Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
        <div className="relative w-full sm:w-80">
          <Search size={14} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#D8D8DF]/55" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск виджета по названию…"
            aria-label="Поиск виджета в списке управления"
            className="w-full rounded-full bg-[#1C1C20] border border-[#2C2C33] py-2 pl-9 pr-8 text-xs text-[#F4ECE4] placeholder:text-[#D8D8DF]/45 focus:outline-none focus:border-[#B8D8BA]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Очистить поиск"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#D8D8DF]/60"
            >
              <X size={13} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {(
            [
              ['all', `Все (${widgets.length})`],
              ['enabled', `Вкл (${enabledCount})`],
              ['disabled', `Выкл (${disabledCount})`],
              ['apps', 'Приложения'],
            ] as Array<[StatusFilter, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setStatus(id)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition ${
                status === id
                  ? 'bg-[#F4ECE4] text-[#1E1C1A]'
                  : 'bg-[#232327] text-[#D8D8DF]/80 hover:text-[#F4ECE4]'
              }`}
            >
              {label}
            </button>
          ))}

          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value as SystemCategory | 'all')}
            aria-label="Фильтр по категории"
            className="rounded-full bg-[#232327] border border-[#2C2C33] px-3 py-1.5 text-xs text-[#F4ECE4] shrink-0"
          >
            <option value="all">Все категории</option>
            {CATEGORY_LIST.map((c) => (
              <option key={c.id} value={c.id}>{c.labelRu}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Widget Rows Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-[22px] bg-[#1C1C20] py-12 text-center text-sm text-[#D8D8DF]/70">
          Ничего не найдено по текущему фильтру.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {filtered.slice(0, 120).map((w) => {
            const ov = overrides[w.id];
            const disabled = Boolean(ov?.disabled);
            const domain = ov?.domain ?? w.domain;
            const pal = DOMAIN_PALETTES[domain];
            const title = ov?.title ?? w.title;
            const icon = ov?.icon ?? w.icon;

            return (
              <div
                key={w.id}
                className={`flex items-center justify-between gap-3 rounded-[16px] p-3 border transition ${
                  disabled
                    ? 'bg-[#17171A] border-[#26262C] opacity-65'
                    : 'bg-[#1C1C20] border-[#2A2A32]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px]"
                    style={{ backgroundColor: pal.container, color: pal.onContainer }}
                  >
                    <TileIcon name={icon} size={18} color={pal.onContainer} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-[#F4ECE4] truncate">{title}</span>
                      {w.isAppSlot && (
                        <ShieldCheck size={12} className="text-[#C5E3F6] shrink-0" aria-label="Защищённый слот приложения" />
                      )}
                    </div>
                    <div className="font-mono text-[10px] text-[#D8D8DF]/55 truncate">
                      {w.id} · {ov?.colSpan ?? w.colSpan}×{ov?.rowSpan ?? w.rowSpan} · {ov?.subtitle ?? w.subtitle}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onCustomizeWidget(w)}
                    aria-label={`Настроить ${title}`}
                    className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#232327] text-[#D8D8DF] hover:bg-[#32323A] transition"
                  >
                    <SlidersHorizontal size={13} />
                  </button>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={!disabled}
                    aria-label={`${disabled ? 'Включить' : 'Выключить'} ${title}`}
                    onClick={() => onToggleWidget(w.id)}
                    className="relative h-6 w-11 rounded-full transition-colors"
                    style={{ backgroundColor: !disabled ? pal.container : '#2E2E35' }}
                  >
                    <span
                      className="absolute left-0 top-1 h-4 w-4 rounded-full transition-transform duration-150"
                      style={{
                        backgroundColor: !disabled ? pal.onContainer : '#8E8E98',
                        transform: !disabled ? 'translateX(24px)' : 'translateX(4px)',
                      }}
                    />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {filtered.length > 120 && (
        <p className="mt-4 text-center text-xs text-[#D8D8DF]/55">
          Показаны первые 120 из {filtered.length}. Уточните поиск по названию или категории.
        </p>
      )}
    </div>
  );
};
