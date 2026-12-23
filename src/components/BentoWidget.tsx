import React from 'react';
import { Pause, Play, Repeat, Shuffle, SkipBack, SkipForward } from 'lucide-react';
import { WidgetSpec } from '../core/catalog500';
import { getShapeById } from '../core/shapes';
import { OUTLINE_SURFACE } from '../core/theme';
import { getThemedPalette } from '../core/festiveConfig';
import { useFestiveTheme } from '../core/FestiveThemeContext';
import { TileIcon } from './WidgetIcons';

export interface WidgetLiveState {
  percent?: number;
  value?: number;
  active?: boolean;
  series?: number[];
  checked?: boolean[];
}

interface BentoWidgetProps {
  widget: WidgetSpec;
  live?: WidgetLiveState;
  editMode?: boolean;
  isDragging?: boolean;
  onInspect: (widget: WidgetSpec) => void;
  onUpdateState: (id: string, patch: Partial<WidgetLiveState>) => void;
  onDragStartWidget?: (id: string) => void;
  onDropOnWidget?: (targetId: string) => void;
}

function buildSquigglyPath(width: number, height: number, progressRatio: number): string {
  const cy = height / 2;
  const endX = Math.max(8, width * progressRatio);
  const amp = 4.2;
  const freq = 0.22;
  let d = `M 0 ${cy.toFixed(1)}`;
  for (let x = 2; x <= endX; x += 3) {
    const y = cy + Math.sin(x * freq) * amp;
    d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}

export const BentoWidget: React.FC<BentoWidgetProps> = ({
  widget,
  live,
  editMode = false,
  isDragging = false,
  onInspect,
  onUpdateState,
  onDragStartWidget,
  onDropOnWidget,
}) => {
  const themeId = useFestiveTheme();
  const pal = getThemedPalette(widget.domain, themeId);
  const shape = widget.shapeId ? getShapeById(widget.shapeId) : undefined;

  const isOutlined = Boolean(widget.outlined);
  const outlinedAccent = widget.domain === 'graphite' ? pal.onContainer : pal.container;
  const bg = isOutlined ? OUTLINE_SURFACE : pal.container;
  const fg = isOutlined ? outlinedAccent : pal.onContainer;
  const track = isOutlined ? 'rgba(255,255,255,0.16)' : pal.track;
  const muted = isOutlined ? `${outlinedAccent}2E` : pal.muted;

  const percent = live?.percent ?? widget.percent ?? 50;
  const active = live?.active ?? widget.active ?? true;
  const displayValue = live?.value ?? widget.value;
  const series = live?.series ?? widget.series ?? [0.3, 0.7, 0.5, 0.9, 0.4, 0.8, 0.6, 0.5, 0.85, 0.45];

  const isBig = widget.colSpan >= 2 && widget.rowSpan >= 2;
  const radiusClass = widget.pill
    ? 'rounded-full'
    : isBig
      ? 'rounded-[22px]'
      : 'rounded-[14px]';

  const handleWheelSlider = (e: React.WheelEvent) => {
    if (widget.kind !== 'slider_h' && widget.kind !== 'slider_v') return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 4 : -4;
    const next = Math.max(0, Math.min(100, percent + delta));
    onUpdateState(widget.id, { percent: next, value: next });
  };

  const handleClickHorizontalSlider = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const next = Math.round(ratio * 100);
    onUpdateState(widget.id, { percent: next, value: next });
  };

  const handleClickVerticalSlider = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, 1 - (e.clientY - rect.top) / rect.height));
    const next = Math.round(ratio * 100);
    onUpdateState(widget.id, { percent: next, value: next });
  };

  const handlePrimaryClick = () => {
    if (widget.kind === 'toggle' || widget.kind === 'launcher' || widget.kind === 'badge_status') {
      onUpdateState(widget.id, { active: !active });
      onInspect(widget);
      return;
    }
    onInspect(widget);
  };

  const formatMetric = (v: number | undefined, unit?: string) => {
    if (v === undefined) return '';
    if (unit === 'ms' && v < 1) return v.toFixed(3);
    if (unit === 'MB/s' || unit === 'GHz' || unit === '°C') {
      return Number.isInteger(v) ? `${v}.0` : String(Math.round(v * 10) / 10);
    }
    return String(Math.round(v));
  };

  const renderContent = () => {
    switch (widget.kind) {
      case 'gauge_arc': {
        const size = isBig ? 86 : 44;
        const stroke = isBig ? 7 : 4.5;
        const r = (size - stroke) / 2 - 2;
        const arcLen = 2 * Math.PI * r * 0.74;
        const dashOffset = arcLen * (1 - Math.max(0, Math.min(100, percent)) / 100);
        return (
          <div className="relative flex h-full w-full flex-col items-center justify-center p-1.5">
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-[224deg]" aria-hidden="true">
              <circle
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={track}
                strokeWidth={stroke}
                strokeLinecap="round"
                strokeDasharray={`${arcLen} ${2 * Math.PI * r}`}
              />
              <circle
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={fg}
                strokeWidth={stroke}
                strokeLinecap="round"
                strokeDasharray={`${arcLen} ${2 * Math.PI * r}`}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pt-1">
              <span
                className={`font-bold tabular-nums leading-none tracking-tight ${isBig ? 'text-[17px]' : 'text-[11px]'}`}
                style={{ color: fg }}
              >
                {formatMetric(displayValue, widget.unit)}
                {widget.unit && <span className={isBig ? 'text-[10px] font-semibold' : 'text-[8px]'}>{widget.unit === 'GB' ? ' GB' : widget.unit}</span>}
              </span>
              {isBig && (
                <span className="mt-1 text-[9.5px] font-semibold leading-none opacity-85 truncate max-w-[68px]" style={{ color: fg }}>
                  {widget.title}
                </span>
              )}
            </div>
          </div>
        );
      }

      case 'gauge_dial': {
        const angle = -110 + (Math.max(0, Math.min(100, percent)) / 100) * 220;
        const ticks = Array.from({ length: 13 }, (_, i) => -110 + (i / 12) * 220);
        return (
          <div className="relative flex h-full w-full flex-col items-center justify-center p-1">
            <svg width="88" height="74" viewBox="0 0 88 74" aria-hidden="true">
              {ticks.map((deg, idx) => {
                const rad = ((deg - 90) * Math.PI) / 180;
                const x1 = 44 + Math.cos(rad) * 28;
                const y1 = 44 + Math.sin(rad) * 28;
                const x2 = 44 + Math.cos(rad) * (idx % 3 === 0 ? 35 : 33);
                const y2 = 44 + Math.sin(rad) * (idx % 3 === 0 ? 35 : 33);
                return (
                  <line
                    key={idx}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={idx / 12 <= percent / 100 ? fg : track}
                    strokeWidth={idx % 3 === 0 ? 2.4 : 1.6}
                    strokeLinecap="round"
                  />
                );
              })}
              <g transform={`rotate(${angle} 44 44)`}>
                <line x1="44" y1="44" x2="44" y2="21" stroke={fg} strokeWidth="3.2" strokeLinecap="round" />
              </g>
              <circle cx="44" cy="44" r="4.5" fill={fg} />
            </svg>
            <div className="flex flex-col items-center -mt-3">
              <span className="text-[11px] font-bold tabular-nums leading-none" style={{ color: fg }}>
                {formatMetric(displayValue, widget.unit)} {widget.unit ?? ''}
              </span>
              <span className="text-[9px] font-semibold opacity-80 leading-tight mt-0.5" style={{ color: fg }}>
                {widget.subtitle}
              </span>
            </div>
          </div>
        );
      }

      case 'gauge_ring': {
        const size = isBig ? 66 : 38;
        const stroke = isBig ? 6 : 3.5;
        const r = (size - stroke) / 2 - 1;
        const c = 2 * Math.PI * r;
        const offset = c * (1 - Math.max(0, Math.min(100, percent)) / 100);
        return (
          <div className="relative flex h-full w-full items-center justify-center">
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
              <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
              <circle
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={fg}
                strokeWidth={stroke}
                strokeLinecap="round"
                strokeDasharray={c}
                strokeDashoffset={offset}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <TileIcon name={widget.icon} size={isBig ? 20 : 13} color={fg} strokeWidth={2.1} />
            </div>
          </div>
        );
      }

      case 'stat_pill': {
        const showInlineTitle = widget.colSpan >= 3 || displayValue === undefined;
        return (
          <div className="flex h-full w-full items-center justify-between gap-1.5 px-3">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="shrink-0 flex items-center justify-center">
                <TileIcon name={widget.icon} size={14} color={fg} strokeWidth={2.2} />
              </span>
              {showInlineTitle && (
                <span className="truncate text-[10px] font-semibold opacity-80 leading-none" style={{ color: fg }}>
                  {widget.title}
                </span>
              )}
            </div>
            <span className="shrink-0 font-mono text-[11px] font-bold tabular-nums leading-none" style={{ color: fg }}>
              {displayValue !== undefined ? formatMetric(displayValue, widget.unit) : widget.subtitle}
              {displayValue !== undefined && widget.unit ? ` ${widget.unit}` : ''}
            </span>
          </div>
        );
      }

      case 'sparkline': {
        const barH = isBig ? 62 : 24;
        return (
          <div className="flex h-full w-full flex-col justify-end px-2.5 py-2">
            {isBig && (
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[10px] font-semibold truncate" style={{ color: fg }}>
                  {widget.title}
                </span>
                <TileIcon name={widget.icon} size={12} color={fg} />
              </div>
            )}
            <div className="flex h-full max-h-[64px] w-full items-end gap-[2.5px]" style={{ height: `${barH}px` }}>
              {series.map((v, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-full transition-transform duration-150"
                  style={{
                    height: `${Math.max(18, Math.round(v * 100))}%`,
                    backgroundColor: i % 5 === 0 ? track : fg,
                    opacity: i % 5 === 0 ? 0.85 : 0.92,
                  }}
                />
              ))}
            </div>
          </div>
        );
      }

      case 'waveform': {
        return (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 px-3 py-2">
            <div className="flex w-full items-center gap-2">
              {!isBig && <TileIcon name={widget.icon} size={14} color={fg} strokeWidth={2.2} />}
              <div className={`flex flex-1 items-center justify-center gap-[2.5px] ${isBig ? 'h-12' : 'h-6'}`}>
                {series.map((v, i) => (
                  <div
                    key={i}
                    className="w-[3px] rounded-full"
                    style={{
                      height: `${Math.max(20, Math.round(v * 100))}%`,
                      backgroundColor: fg,
                      opacity: i < series.length * 0.72 ? 1 : 0.35,
                    }}
                  />
                ))}
              </div>
            </div>
            {isBig && (
              <div className="flex items-center gap-3 pt-1">
                <SkipBack size={13} color={fg} />
                <Play size={14} color={fg} fill={fg} />
                <SkipForward size={13} color={fg} />
              </div>
            )}
          </div>
        );
      }

      case 'squiggly_media': {
        return (
          <div className="flex h-full w-full items-center gap-2.5 px-3.5">
            <TileIcon name={widget.icon} size={16} color={fg} strokeWidth={2.2} />
            <div className="relative flex flex-1 items-center overflow-hidden">
              <svg viewBox="0 0 180 20" className="h-5 w-full" preserveAspectRatio="none" aria-hidden="true">
                <line x1="0" y1="10" x2="180" y2="10" stroke={track} strokeWidth="2.4" strokeLinecap="round" />
                <path d={buildSquigglyPath(180, 20, percent / 100)} fill="none" stroke={fg} strokeWidth="2.6" strokeLinecap="round" />
                <circle cx={Math.max(8, 180 * (percent / 100))} cy="10" r="4" fill={fg} />
              </svg>
            </div>
          </div>
        );
      }

      case 'media_controls': {
        return (
          <div className="flex h-full w-full items-center justify-between px-3.5">
            <TileIcon name="volume" size={14} color={fg} />
            <div className="flex items-center gap-3">
              <Shuffle size={12} color={fg} opacity={0.75} />
              <SkipBack size={13} color={fg} fill={fg} />
              <span
                role="button"
                tabIndex={0}
                aria-label={active ? 'Пауза трека' : 'Воспроизвести трек'}
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateState(widget.id, { active: !active });
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    e.stopPropagation();
                    onUpdateState(widget.id, { active: !active });
                  }
                }}
                className="flex h-7 w-7 items-center justify-center rounded-full"
                style={{ backgroundColor: fg, color: bg }}
              >
                {active ? <Pause size={12} fill="currentColor" /> : <Play size={12} fill="currentColor" />}
              </span>
              <SkipForward size={13} color={fg} fill={fg} />
              <Repeat size={12} color={fg} opacity={0.75} />
            </div>
            <TileIcon name="music" size={14} color={fg} />
          </div>
        );
      }

      case 'segmented': {
        const count = widget.segments ?? 4;
        const filled = Math.max(1, Math.round((percent / 100) * count));
        return (
          <div className="flex h-full w-full items-center justify-between gap-1 px-2">
            <div className="flex items-center gap-1 min-w-0">
              <TileIcon name={widget.icon} size={11} color={fg} strokeWidth={2.2} />
              <span className="truncate text-[9.5px] font-semibold leading-none" style={{ color: fg }}>
                {widget.title}
              </span>
            </div>
            <div className="flex items-center gap-[2px] shrink-0">
              {Array.from({ length: count }).map((_, idx) => (
                <span
                  key={idx}
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: idx < filled ? fg : track }}
                />
              ))}
            </div>
          </div>
        );
      }

      case 'slider_h': {
        return (
          <div
            className="flex h-full w-full items-center gap-2 px-3 cursor-ew-resize"
            onClick={handleClickHorizontalSlider}
          >
            <TileIcon name={widget.icon} size={14} color={fg} strokeWidth={2.2} />
            <div className="relative h-2 flex-1 rounded-full overflow-hidden" style={{ backgroundColor: track }}>
              <div className="h-full rounded-full" style={{ width: `${percent}%`, backgroundColor: fg }} />
            </div>
            <span className="font-mono text-[10px] font-semibold tabular-nums shrink-0" style={{ color: fg }}>
              {percent}%
            </span>
          </div>
        );
      }

      case 'slider_v': {
        return (
          <div
            className="flex h-full w-full flex-col items-center justify-between py-2 px-1 cursor-ns-resize"
            onClick={handleClickVerticalSlider}
          >
            <span className="font-mono text-[8.5px] font-bold tabular-nums leading-none" style={{ color: fg }}>
              {percent}%
            </span>
            <div className="relative w-3 flex-1 rounded-full overflow-hidden my-1" style={{ backgroundColor: track }}>
              <div
                className="absolute bottom-0 left-0 right-0 rounded-full"
                style={{ height: `${percent}%`, backgroundColor: fg }}
              />
            </div>
            <TileIcon name={widget.icon} size={13} color={fg} strokeWidth={2.2} />
          </div>
        );
      }

      case 'toggle': {
        return (
          <div className="flex h-full w-full items-center justify-between gap-1.5 px-2.5">
            <div className="flex items-center gap-1.5 min-w-0">
              <TileIcon name={widget.icon} size={13} color={fg} strokeWidth={2.2} />
              <span className="truncate text-[10.5px] font-semibold leading-none" style={{ color: fg }}>
                {widget.title}
              </span>
            </div>
            <span
              className="relative h-4 w-7 shrink-0 rounded-full transition-colors"
              style={{ backgroundColor: active ? fg : track }}
            >
              <span
                className="absolute top-0.5 h-3 w-3 rounded-full transition-transform duration-150"
                style={{
                  backgroundColor: bg,
                  transform: active ? 'translateX(14px)' : 'translateX(2px)',
                }}
              />
            </span>
          </div>
        );
      }

      case 'launcher': {
        return (
          <div className="flex h-full w-full items-center justify-between gap-1.5 px-2.5">
            <div className="flex items-center gap-1.5 min-w-0">
              <TileIcon name={widget.icon} size={15} color={fg} strokeWidth={2.2} />
              <span className="truncate text-[11px] font-semibold leading-none" style={{ color: fg }}>
                {widget.title}
              </span>
            </div>
            {widget.active !== undefined && (
              <span
                className="h-1.5 w-1.5 rounded-full shrink-0"
                style={{ backgroundColor: active ? fg : track }}
              />
            )}
          </div>
        );
      }

      case 'tiling': {
        return (
          <div className="flex h-full w-full items-center justify-between gap-2 px-3">
            <TileIcon name={widget.icon} size={18} color={fg} />
            <span className="truncate text-[10px] font-semibold leading-none" style={{ color: fg }}>
              {widget.title}
            </span>
          </div>
        );
      }

      case 'terminal': {
        return (
          <div className="flex h-full w-full flex-col justify-between p-2.5">
            <div className="flex items-center justify-between gap-1">
              <div className="flex items-center gap-1 min-w-0">
                <span className="font-mono text-[10.5px] font-bold leading-none shrink-0 opacity-75" style={{ color: fg }}>
                  {'>_'}
                </span>
                <span className="font-mono text-[10.5px] font-bold leading-none truncate" style={{ color: fg }}>
                  {widget.title}
                </span>
              </div>
              {isBig && widget.icon !== 'terminal' && (
                <TileIcon name={widget.icon} size={12} color={fg} strokeWidth={2.1} />
              )}
            </div>
            <div className="flex items-center justify-between gap-1">
              <span
                className="font-mono text-[9.5px] font-medium truncate rounded px-1.5 py-0.5"
                style={{ backgroundColor: muted, color: fg }}
              >
                {widget.subtitle}
              </span>
              {isBig && (
                <span className="font-mono text-[9px] opacity-70 shrink-0" style={{ color: fg }}>
                  OK
                </span>
              )}
            </div>
          </div>
        );
      }

      case 'skeleton_card': {
        return (
          <div className="flex h-full w-full flex-col justify-between p-2.5">
            <div className="flex items-center justify-between gap-1">
              <TileIcon name={widget.icon} size={13} color={fg} strokeWidth={2.2} />
              {widget.alert ? (
                <TileIcon name="alert" size={11} color={fg} strokeWidth={2.4} />
              ) : (
                <span className="font-mono text-[9px] font-semibold opacity-75 truncate" style={{ color: fg }}>
                  {widget.subtitle}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <div className="truncate text-[11px] font-bold leading-tight" style={{ color: fg }}>
                {widget.title}
              </div>
              {isBig && (
                <div className="mt-1.5 h-1.5 w-full rounded-full overflow-hidden" style={{ backgroundColor: track }}>
                  <div className="h-full rounded-full" style={{ width: `${percent}%`, backgroundColor: fg }} />
                </div>
              )}
            </div>
          </div>
        );
      }

      case 'calendar_card': {
        return (
          <div className="flex h-full w-full flex-col justify-between p-3">
            <div className="flex items-center justify-between">
              <TileIcon name={widget.icon} size={16} color={fg} strokeWidth={2.2} />
              <span className="font-mono text-[10px] font-semibold opacity-80" style={{ color: fg }}>
                {widget.subtitle}
              </span>
            </div>
            <div>
              <div className="text-[12px] font-bold leading-tight truncate mb-1" style={{ color: fg }}>
                {widget.title}
              </div>
              <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ backgroundColor: track }}>
                <div className="h-full rounded-full" style={{ width: `${percent}%`, backgroundColor: fg }} />
              </div>
            </div>
          </div>
        );
      }

      case 'search_pill': {
        return (
          <div className="flex h-full w-full items-center gap-2 px-3">
            <TileIcon name="search" size={14} color={fg} strokeWidth={2.3} />
            <span className="truncate text-[11px] font-medium opacity-85" style={{ color: fg }}>
              {widget.title}…
            </span>
          </div>
        );
      }

      case 'checklist': {
        return (
          <div className="flex h-full w-full items-center gap-2 px-2.5">
            <span
              className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full"
              style={{
                border: `1.8px solid ${fg}`,
                backgroundColor: active ? fg : 'transparent',
                color: bg,
              }}
            >
              {active && <TileIcon name="check" size={10} color={bg} strokeWidth={3} />}
            </span>
            <div className="min-w-0 flex-1">
              <div className={`truncate text-[10.5px] font-semibold leading-tight ${active ? 'line-through opacity-70' : ''}`} style={{ color: fg }}>
                {widget.title}
              </div>
            </div>
          </div>
        );
      }

      case 'badge_status': {
        return (
          <div className="flex h-full w-full items-center justify-between gap-1.5 px-2.5">
            <div className="flex items-center gap-1.5 min-w-0">
              <TileIcon name={widget.icon} size={12} color={fg} strokeWidth={2.2} />
              <span className="truncate text-[10.5px] font-semibold leading-none" style={{ color: fg }}>
                {widget.title}
              </span>
            </div>
            <span
              className="h-2 w-2 rounded-full shrink-0"
              style={{ backgroundColor: active ? fg : track }}
            />
          </div>
        );
      }

      case 'icon_tile':
      default: {
        return (
          <div className="relative flex h-full w-full flex-col items-center justify-center gap-0.5 p-1.5">
            {widget.alert && (
              <span className="absolute top-2 right-2">
                <TileIcon name="alert" size={isBig ? 13 : 9} color={fg} strokeWidth={2.4} />
              </span>
            )}
            <TileIcon
              name={widget.icon}
              size={isBig ? 26 : 17}
              color={fg}
              strokeWidth={isBig ? 2 : 2.1}
            />
            {isBig && !widget.shapeId && (
              <span className="truncate max-w-[80%] text-[10px] font-bold leading-none mt-1" style={{ color: fg }}>
                {widget.title}
              </span>
            )}
            {isBig && widget.shapeId && (
              <span className="truncate max-w-[68%] text-[8.5px] font-bold leading-none mt-0.5 opacity-90" style={{ color: fg }}>
                {displayValue !== undefined ? `${formatMetric(displayValue, widget.unit)}${widget.unit ?? ''}` : widget.title}
              </span>
            )}
          </div>
        );
      }
    }
  };

  const spanStyle: React.CSSProperties = {
    gridColumn: `span ${widget.colSpan} / span ${widget.colSpan}`,
    gridRow: `span ${widget.rowSpan} / span ${widget.rowSpan}`,
    opacity: isDragging ? 0.55 : 1,
  };

  const dragProps = editMode
    ? {
        draggable: true,
        onDragStart: () => onDragStartWidget?.(widget.id),
        onDragOver: (e: React.DragEvent) => {
          e.preventDefault();
        },
        onDrop: (e: React.DragEvent) => {
          e.preventDefault();
          onDropOnWidget?.(widget.id);
        },
      }
    : {};

  if (shape) {
    return (
      <button
        type="button"
        style={spanStyle}
        onClick={handlePrimaryClick}
        onWheel={handleWheelSlider}
        {...dragProps}
        aria-label={`${widget.title} (${widget.domain}, ${shape.name})`}
        title={`${widget.title} · ${shape.name}${editMode ? (widget.isAppSlot ? ' · Защищённое приложение' : ' · Перетащите') : ''}`}
        className={`bento-tile relative h-full w-full overflow-hidden bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-[#F4ECE4] focus-visible:outline-offset-2 rounded-[14px] ${
          editMode ? 'cursor-grab active:cursor-grabbing ring-1 ring-dashed ring-[#F4ECE4]/40' : ''
        }`}
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio={shape.aspectHint === 'wide' || shape.aspectHint === 'tall' ? 'none' : 'xMidYMid meet'}
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <path
            d={shape.path}
            fill={bg}
            fillRule={shape.evenOdd ? 'evenodd' : 'nonzero'}
            stroke={isOutlined ? outlinedAccent : 'none'}
            strokeWidth={isOutlined ? 3 : 0}
          />
        </svg>
        <div className="relative z-10 h-full w-full">{renderContent()}</div>
      </button>
    );
  }

  return (
    <button
      type="button"
      style={{
        ...spanStyle,
        backgroundColor: bg,
        border: isOutlined
          ? `1.5px solid ${outlinedAccent}`
          : editMode && widget.isAppSlot
            ? '1.5px dashed #F5DFB0'
            : editMode
              ? '1px dashed rgba(244,236,228,0.35)'
              : 'none',
      }}
      onClick={handlePrimaryClick}
      onWheel={handleWheelSlider}
      {...dragProps}
      aria-label={`${widget.title}${displayValue !== undefined ? ` ${displayValue}${widget.unit ?? ''}` : ''} (${widget.domain})`}
      title={`${widget.title} · ${widget.subtitle}${editMode ? (widget.isAppSlot ? ' · Защищённое приложение' : ' · Перетащите') : ''}`}
      className={`bento-tile relative h-full w-full overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-[#F4ECE4] focus-visible:outline-offset-2 ${radiusClass} ${
        editMode ? 'cursor-grab active:cursor-grabbing' : ''
      }`}
    >
      {renderContent()}
    </button>
  );
};
