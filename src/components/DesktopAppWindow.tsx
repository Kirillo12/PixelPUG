import React, { useRef } from 'react';
import { Maximize2, Minimize2, Minus, ShieldCheck, X } from 'lucide-react';
import { LauncherApp } from '../core/launcherApps';
import { DOMAIN_PALETTES } from '../core/theme';
import { TileIcon } from './WidgetIcons';

export interface OpenWindowState {
  app: LauncherApp;
  x: number;
  y: number;
  zIndex: number;
  minimized: boolean;
  fullscreen?: boolean;
}

interface DesktopAppWindowProps {
  win: OpenWindowState;
  minTopPx: number;
  onFocus: (id: string) => void;
  onClose: (id: string) => void;
  onMinimize: (id: string) => void;
  onToggleFullscreen: (id: string) => void;
  onMove: (id: string, x: number, y: number) => void;
}

export const DesktopAppWindow: React.FC<DesktopAppWindowProps> = ({
  win,
  minTopPx,
  onFocus,
  onClose,
  onMinimize,
  onToggleFullscreen,
  onMove,
}) => {
  const dragRef = useRef<{ dx: number; dy: number } | null>(null);
  const pal = DOMAIN_PALETTES[win.app.domain];
  const isFullscreen = Boolean(win.fullscreen);

  if (win.minimized) return null;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isFullscreen) return;
    if ((e.target as HTMLElement).closest('button')) return;
    onFocus(win.app.id);
    dragRef.current = { dx: e.clientX - win.x, dy: e.clientY - win.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isFullscreen || !dragRef.current) return;
    const maxX = Math.max(16, window.innerWidth - 360);
    const maxY = Math.max(minTopPx, window.innerHeight - 180);
    const nextX = Math.max(12, Math.min(maxX, e.clientX - dragRef.current.dx));
    const nextY = Math.max(minTopPx, Math.min(maxY, e.clientY - dragRef.current.dy));
    onMove(win.app.id, nextX, nextY);
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const clampedY = Math.max(minTopPx, win.y);

  return (
    <section
      role="region"
      aria-label={`Окно приложения ${win.app.name}`}
      data-testid={`app-window-${win.app.id}`}
      data-fullscreen={isFullscreen ? 'true' : 'false'}
      onMouseDown={() => onFocus(win.app.id)}
      style={
        isFullscreen
          ? { zIndex: 100 }
          : {
              left: `${win.x}px`,
              top: `${clampedY}px`,
              zIndex: win.zIndex,
              borderColor: pal.container,
            }
      }
      className={
        isFullscreen
          ? 'fixed inset-0 flex h-screen w-screen flex-col rounded-none border-0 bg-[#1C1C20] overflow-hidden'
          : 'fixed w-[calc(100vw-24px)] max-w-[380px] rounded-[22px] bg-[#1C1C20] border-2 overflow-hidden'
      }
    >
      <div
        style={{ backgroundColor: pal.container, color: pal.onContainer }}
        className={`flex items-center justify-between px-4 py-2.5 select-none touch-none ${
          isFullscreen ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
        }`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <div className="flex items-center gap-2 min-w-0">
          <TileIcon name={win.app.icon} size={18} color={pal.onContainer} />
          <div className="min-w-0">
            <div className="text-sm font-bold leading-none truncate">{win.app.name}</div>
            <div className="text-[10px] font-medium opacity-80 leading-tight truncate mt-0.5">
              {win.app.subtitle}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            aria-label={isFullscreen ? `Выйти из полного экрана ${win.app.name}` : `На весь экран (F11) ${win.app.name}`}
            title={isFullscreen ? 'Выйти из полного экрана (F11)' : 'На весь экран (F11) — скрывает островок'}
            data-testid={`app-fullscreen-${win.app.id}`}
            onClick={() => onToggleFullscreen(win.app.id)}
            className="flex h-7 w-7 items-center justify-center rounded-[9px] hover:opacity-80 transition"
            style={{ backgroundColor: pal.muted, color: pal.onContainer }}
          >
            {isFullscreen ? <Minimize2 size={13} strokeWidth={2.5} /> : <Maximize2 size={13} strokeWidth={2.5} />}
          </button>
          {!isFullscreen && (
            <button
              type="button"
              aria-label={`Свернуть ${win.app.name}`}
              onClick={() => onMinimize(win.app.id)}
              className="flex h-7 w-7 items-center justify-center rounded-[9px] hover:opacity-80 transition"
              style={{ backgroundColor: pal.muted, color: pal.onContainer }}
            >
              <Minus size={13} strokeWidth={2.5} />
            </button>
          )}
          <button
            type="button"
            aria-label={`Закрыть ${win.app.name}`}
            onClick={() => onClose(win.app.id)}
            className="flex h-7 w-7 items-center justify-center rounded-[9px] hover:opacity-80 transition"
            style={{ backgroundColor: pal.muted, color: pal.onContainer }}
          >
            <X size={13} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      <div
        className={`space-y-3 bg-[#1C1C20] border-t border-[#2C2C33] ${
          isFullscreen ? 'flex-1 overflow-auto p-6 sm:p-10' : 'p-4'
        }`}
      >
        <div className={isFullscreen ? 'mx-auto max-w-3xl space-y-3' : 'space-y-1.5'}>
          {win.app.windowSummary.map((line, i) => (
            <div
              key={i}
              className={`rounded-[12px] bg-[#141416] text-[#F4ECE4] ${
                isFullscreen ? 'px-5 py-4 text-sm' : 'px-3 py-2 text-xs'
              }`}
            >
              {line}
            </div>
          ))}
        </div>

        <div
          className={`flex items-center justify-between gap-2 pt-1 text-[11px] text-[#D8D8DF]/65 ${
            isFullscreen ? 'mx-auto max-w-3xl pt-4' : ''
          }`}
        >
          <span className="flex items-center gap-1.5 text-[#B8D8BA]">
            <ShieldCheck size={13} aria-hidden="true" />
            {isFullscreen
              ? 'Полноэкранный режим (F11): островок автоматически скрыт'
              : 'Виджеты строго ниже этого окна'}
          </span>
          <code className="font-mono text-[10px] truncate max-w-[140px] text-[#F5DFB0]">
            {win.app.command.split(' ')[0]}
          </code>
        </div>
      </div>
    </section>
  );
};
