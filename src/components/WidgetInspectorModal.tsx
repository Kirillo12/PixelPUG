import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink, RotateCcw, ShieldCheck, X } from 'lucide-react';
import { TileIconKey, WidgetSpec } from '../core/catalog500';
import { WidgetOverride } from '../core/layoutEngine';
import { buildAll150Shapes } from '../core/shapes';
import { CATEGORY_MAP, ColorDomain, DOMAIN_ORDER, DOMAIN_PALETTES } from '../core/theme';
import { BentoWidget, WidgetLiveState } from './BentoWidget';
import { ICON_PICKER_OPTIONS, TileIcon } from './WidgetIcons';
import { FilledSlider } from './ui/FilledSlider';

interface WidgetInspectorModalProps {
  widget: WidgetSpec | null;
  override?: WidgetOverride;
  live?: WidgetLiveState;
  onClose: () => void;
  onUpdateState: (id: string, patch: Partial<WidgetLiveState>) => void;
  onUpdateOverride: (id: string, patch: WidgetOverride) => void;
  onResetOverride: (id: string) => void;
  onMoveOrder: (id: string, direction: -1 | 1) => void;
  onLaunchApp?: (widget: WidgetSpec) => void;
}

type ModalTab = 'design' | 'behavior' | 'shape';

const SPAN_PRESETS: Array<{ label: string; colSpan: 1 | 2 | 3 | 4; rowSpan: 1 | 2 }> = [
  { label: '1×1', colSpan: 1, rowSpan: 1 },
  { label: '2×1', colSpan: 2, rowSpan: 1 },
  { label: '3×1', colSpan: 3, rowSpan: 1 },
  { label: '4×1', colSpan: 4, rowSpan: 1 },
  { label: '1×2', colSpan: 1, rowSpan: 2 },
  { label: '2×2', colSpan: 2, rowSpan: 2 },
];

export const WidgetInspectorModal: React.FC<WidgetInspectorModalProps> = ({
  widget,
  override,
  live,
  onClose,
  onUpdateState,
  onUpdateOverride,
  onResetOverride,
  onMoveOrder,
  onLaunchApp,
}) => {
  const [tab, setTab] = useState<ModalTab>('design');
  const allShapes = useMemo(() => buildAll150Shapes(), []);

  useEffect(() => {
    if (!widget) return;
    setTab('design');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [widget, onClose]);

  if (!widget) return null;

  const merged: WidgetSpec = {
    ...widget,
    title: override?.title ?? widget.title,
    subtitle: override?.subtitle ?? widget.subtitle,
    domain: override?.domain ?? widget.domain,
    colSpan: override?.colSpan ?? widget.colSpan,
    rowSpan: override?.rowSpan ?? widget.rowSpan,
    outlined: override?.outlined ?? widget.outlined,
    pill: override?.pill ?? widget.pill,
    icon: override?.icon ?? widget.icon,
    command: override?.command ?? widget.command,
    shapeId:
      override?.shapeId === null
        ? undefined
        : override?.shapeId ?? widget.shapeId,
  };

  const disabled = Boolean(override?.disabled);
  const pal = DOMAIN_PALETTES[merged.domain];
  const cat = CATEGORY_MAP[widget.category];
  const currentPercent = live?.percent ?? widget.percent ?? 50;
  const currentActive = live?.active ?? widget.active ?? true;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Настройка виджета ${merged.title}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[90vh] flex flex-col rounded-[26px] bg-[#1C1C20] border border-[#2C2C33] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 pt-5 pb-3 border-b border-[#2A2A32]">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[11px] text-[#D8D8DF]/60 font-mono mb-1">
              <span>{widget.id} · {cat.labelRu}</span>
              {widget.isAppSlot && (
                <span className="inline-flex items-center gap-1 text-[#C5E3F6]">
                  <ShieldCheck size={12} /> Приложение
                </span>
              )}
            </div>
            <h2 className="text-xl font-bold text-[#F4ECE4] leading-tight truncate">
              {merged.title}
            </h2>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onUpdateOverride(widget.id, { disabled: !disabled })}
              className="rounded-full px-3 py-1.5 text-xs font-semibold transition"
              style={{
                backgroundColor: disabled ? '#2E2E35' : '#B8D8BA',
                color: disabled ? '#D8D8DF' : '#18331D',
              }}
            >
              {disabled ? 'Выкл' : 'Вкл'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть настройку"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#232327] text-[#D8D8DF] hover:bg-[#32323A]"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {/* Live Preview */}
          <div className="flex items-center justify-center rounded-[20px] bg-[#141416] p-6">
            <div
              className="grid gap-2"
              style={{
                gridTemplateColumns: `repeat(${merged.colSpan}, 50px)`,
                gridTemplateRows: `repeat(${merged.rowSpan}, 50px)`,
              }}
            >
              <BentoWidget
                widget={merged}
                live={live}
                onInspect={() => {}}
                onUpdateState={onUpdateState}
              />
            </div>
          </div>

          {/* Modal Tabs */}
          <div className="flex items-center gap-1.5">
            {(
              [
                ['design', 'Внешний вид'],
                ['shape', 'Форма и иконка'],
                ['behavior', 'Поведение и слой'],
              ] as Array<[ModalTab, string]>
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  tab === id
                    ? 'bg-[#F4ECE4] text-[#1E1C1A]'
                    : 'bg-[#232327] text-[#D8D8DF]/80 hover:text-[#F4ECE4]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === 'design' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="edit-widget-title" className="block text-[11px] font-medium text-[#D8D8DF]/70 mb-1">
                    Название
                  </label>
                  <input
                    id="edit-widget-title"
                    type="text"
                    value={merged.title}
                    onChange={(e) => onUpdateOverride(widget.id, { title: e.target.value })}
                    className="w-full rounded-full bg-[#141416] border border-[#2C2C33] px-3.5 py-2 text-xs text-[#F4ECE4] focus:outline-none focus:border-[#B8D8BA]"
                  />
                </div>
                <div>
                  <label htmlFor="edit-widget-subtitle" className="block text-[11px] font-medium text-[#D8D8DF]/70 mb-1">
                    Подпись
                  </label>
                  <input
                    id="edit-widget-subtitle"
                    type="text"
                    value={merged.subtitle}
                    onChange={(e) => onUpdateOverride(widget.id, { subtitle: e.target.value })}
                    className="w-full rounded-full bg-[#141416] border border-[#2C2C33] px-3.5 py-2 text-xs text-[#F4ECE4] focus:outline-none focus:border-[#B8D8BA]"
                  />
                </div>
              </div>

              {/* Domain Color */}
              <div>
                <div className="text-[11px] font-medium text-[#D8D8DF]/70 mb-1.5">Цветовой домен</div>
                <div className="flex flex-wrap gap-1.5">
                  {DOMAIN_ORDER.map((d: ColorDomain) => {
                    const p = DOMAIN_PALETTES[d];
                    const active = merged.domain === d;
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => onUpdateOverride(widget.id, { domain: d })}
                        className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                          active ? 'ring-2 ring-[#F4ECE4]' : 'hover:opacity-90'
                        }`}
                        style={{ backgroundColor: p.container, color: p.onContainer }}
                      >
                        {p.labelRu}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Size presets */}
              <div>
                <div className="text-[11px] font-medium text-[#D8D8DF]/70 mb-1.5">Размер на сетке</div>
                <div className="grid grid-cols-6 gap-1.5">
                  {SPAN_PRESETS.map((sp) => {
                    const active = merged.colSpan === sp.colSpan && merged.rowSpan === sp.rowSpan;
                    return (
                      <button
                        key={sp.label}
                        type="button"
                        onClick={() => onUpdateOverride(widget.id, { colSpan: sp.colSpan, rowSpan: sp.rowSpan })}
                        className={`rounded-full py-1.5 font-mono text-xs font-semibold transition ${
                          active
                            ? 'bg-[#B8D8BA] text-[#18331D]'
                            : 'bg-[#232327] text-[#D8D8DF] hover:bg-[#2F2F36]'
                        }`}
                      >
                        {sp.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Style toggles */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onUpdateOverride(widget.id, { outlined: !merged.outlined })}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition ${
                    merged.outlined
                      ? 'bg-[#141416] text-[#F5DFB0] border-[#F5DFB0]'
                      : 'bg-[#232327] text-[#D8D8DF] border-transparent'
                  }`}
                >
                  Тёмный с обводкой
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateOverride(widget.id, { pill: !merged.pill })}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    merged.pill
                      ? 'bg-[#D5C8F2] text-[#261847]'
                      : 'bg-[#232327] text-[#D8D8DF]'
                  }`}
                >
                  Капсула (Pill)
                </button>
              </div>
            </div>
          )}

          {tab === 'shape' && (
            <div className="space-y-4">
              <div>
                <div className="text-[11px] font-medium text-[#D8D8DF]/70 mb-1.5">Иконка (включая бренды)</div>
                <div className="grid grid-cols-6 sm:grid-cols-8 gap-1.5 max-h-40 overflow-y-auto pr-1">
                  {ICON_PICKER_OPTIONS.map((opt) => {
                    const active = merged.icon === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        title={opt.label}
                        aria-label={`Иконка ${opt.label}`}
                        onClick={() => onUpdateOverride(widget.id, { icon: opt.key as TileIconKey })}
                        className={`flex h-9 items-center justify-center rounded-[10px] transition ${
                          active ? 'ring-2 ring-[#F4ECE4]' : 'hover:bg-[#2A2A32]'
                        }`}
                        style={{
                          backgroundColor: active ? pal.container : '#141416',
                          color: active ? pal.onContainer : '#D8D8DF',
                        }}
                      >
                        <TileIcon name={opt.key} size={17} color={active ? pal.onContainer : '#D8D8DF'} />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-medium text-[#D8D8DF]/70">Процедурная форма (150 вариантов)</span>
                  <button
                    type="button"
                    onClick={() => onUpdateOverride(widget.id, { shapeId: null })}
                    className="text-[11px] text-[#F4C5B4] hover:underline"
                  >
                    Стандартная плитка
                  </button>
                </div>
                <div className="grid grid-cols-6 sm:grid-cols-8 gap-1.5 max-h-44 overflow-y-auto pr-1">
                  {allShapes.map((shape) => {
                    const active = merged.shapeId === shape.id;
                    return (
                      <button
                        key={shape.id}
                        type="button"
                        title={shape.name}
                        aria-label={`Форма ${shape.name}`}
                        onClick={() => onUpdateOverride(widget.id, { shapeId: shape.id })}
                        className={`flex h-10 items-center justify-center rounded-[10px] bg-[#141416] p-1.5 ${
                          active ? 'ring-2 ring-[#F4ECE4]' : 'hover:bg-[#232327]'
                        }`}
                      >
                        <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
                          <path
                            d={shape.path}
                            fill={pal.container}
                            fillRule={shape.evenOdd ? 'evenodd' : 'nonzero'}
                          />
                        </svg>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'behavior' && (
            <div className="space-y-4">
              {/* Live simulation */}
              <div className="rounded-[16px] bg-[#141416] p-3.5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="inspector-range" className="text-[#D8D8DF]/80 font-medium">
                    Симуляция значения
                  </label>
                  <span className="font-mono font-semibold tabular-nums" style={{ color: pal.container }}>
                    {currentPercent}%
                  </span>
                </div>
                <FilledSlider
                  id="inspector-range"
                  min={0}
                  max={100}
                  value={currentPercent}
                  fillColor={pal.container}
                  onValueChange={(v) => {
                    onUpdateState(widget.id, { percent: v, value: widget.unit === '%' ? v : widget.value });
                  }}
                />
              </div>

              <div>
                <label htmlFor="edit-widget-cmd" className="block text-[11px] font-medium text-[#D8D8DF]/70 mb-1">
                  Команда запуска / действие
                </label>
                <input
                  id="edit-widget-cmd"
                  type="text"
                  value={merged.command ?? ''}
                  placeholder="Напр. spotify, code ., wg-quick up wg0"
                  onChange={(e) => onUpdateOverride(widget.id, { command: e.target.value })}
                  className="w-full rounded-full bg-[#141416] border border-[#2C2C33] px-3.5 py-2 font-mono text-xs text-[#F5DFB0] focus:outline-none focus:border-[#B8D8BA]"
                />
              </div>

              {/* Layer protection rule */}
              <div className="rounded-[16px] bg-[#141416] p-3.5 flex items-center justify-between gap-3">
                <div className="text-xs text-[#D8D8DF]/80 leading-relaxed">
                  <div className="font-semibold text-[#B8D8BA] flex items-center gap-1.5 mb-0.5">
                    <ShieldCheck size={14} />
                    {widget.isAppSlot ? 'Слой приложения' : 'Слой рабочего стола'}
                  </div>
                  {widget.isAppSlot
                    ? 'Другие виджеты не могут перекрывать этот слот приложения.'
                    : 'Этот виджет всегда остаётся под окнами приложений.'}
                </div>
                <span className="rounded-full bg-[#232327] px-3 py-1 font-mono text-[10px] text-[#F4ECE4] shrink-0">
                  {widget.isAppSlot ? 'Protected' : 'Below Apps'}
                </span>
              </div>

              {/* Toggle active */}
              <div className="flex items-center justify-between rounded-[16px] bg-[#141416] px-4 py-3">
                <span className="text-xs text-[#D8D8DF]/80">Статус индикатора</span>
                <button
                  type="button"
                  onClick={() => onUpdateState(widget.id, { active: !currentActive })}
                  className="rounded-full px-3.5 py-1 text-xs font-semibold"
                  style={{
                    backgroundColor: currentActive ? pal.container : '#232327',
                    color: currentActive ? pal.onContainer : '#D8D8DF',
                  }}
                >
                  {currentActive ? 'Активен' : 'Пауза'}
                </button>
              </div>

              {/* Order */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onMoveOrder(widget.id, -1)}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#232327] py-2 text-xs font-semibold text-[#F4ECE4] hover:bg-[#2F2F36]"
                >
                  <ArrowLeft size={13} /> Сдвинуть влево
                </button>
                <button
                  type="button"
                  onClick={() => onMoveOrder(widget.id, 1)}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#232327] py-2 text-xs font-semibold text-[#F4ECE4] hover:bg-[#2F2F36]"
                >
                  Сдвинуть вправо <ArrowRight size={13} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-6 py-4 border-t border-[#2A2A32] bg-[#18181C]">
          <button
            type="button"
            onClick={() => onResetOverride(widget.id)}
            className="flex items-center gap-1.5 rounded-full bg-[#232327] px-3.5 py-2 text-xs font-semibold text-[#F4C5B4] hover:bg-[#2F2F36]"
          >
            <RotateCcw size={13} />
            Сбросить
          </button>

          <div className="flex items-center gap-2">
            {onLaunchApp && (widget.isAppSlot || merged.command) && (
              <button
                type="button"
                onClick={() => {
                  onLaunchApp(merged);
                  onClose();
                }}
                className="flex items-center gap-1.5 rounded-full bg-[#D5C8F2] px-4 py-2 text-xs font-semibold text-[#261847] hover:brightness-105"
              >
                <ExternalLink size={13} />
                Открыть окно
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-[#B8D8BA] px-5 py-2 text-xs font-semibold text-[#18331D] hover:brightness-105"
            >
              Готово
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
