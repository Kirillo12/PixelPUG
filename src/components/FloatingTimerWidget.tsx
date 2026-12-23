import React, { useEffect, useRef, useState } from 'react';
import { GripVertical, Minimize2, Pause, Play, RotateCcw } from 'lucide-react';
import { formatMmSs } from '../core/dynamicIslandUtils';
import { FestiveTheme } from '../core/festiveConfig';

interface FloatingTimerWidgetProps {
  mode: 'focus' | 'break';
  remainingSec: number;
  totalSec: number;
  running: boolean;
  position: { x: number; y: number };
  theme: FestiveTheme;
  onMove: (pos: { x: number; y: number }) => void;
  onToggleRunning: () => void;
  onReset: () => void;
  onSwitchMode: (mode: 'focus' | 'break') => void;
  onDockToIsland: () => void;
}

export const FloatingTimerWidget: React.FC<FloatingTimerWidgetProps> = ({
  mode,
  remainingSec,
  totalSec,
  running,
  position,
  theme,
  onMove,
  onToggleRunning,
  onReset,
  onSwitchMode,
  onDockToIsland,
}) => {
  const [dragging, setDragging] = useState(false);
  const offsetRef = useRef({ x: 0, y: 0 });
  const nodeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!dragging) return;
    const onPointerMove = (e: PointerEvent) => {
      const el = nodeRef.current;
      const maxX = Math.max(8, window.innerWidth - (el?.offsetWidth ?? 210) - 8);
      const maxY = Math.max(60, window.innerHeight - (el?.offsetHeight ?? 90) - 8);
      const x = Math.max(8, Math.min(maxX, e.clientX - offsetRef.current.x));
      const y = Math.max(60, Math.min(maxY, e.clientY - offsetRef.current.y));
      onMove({ x: Math.round(x), y: Math.round(y) });
    };
    const onPointerUp = () => setDragging(false);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [dragging, onMove]);

  useEffect(() => {
    const clamp = () => {
      const el = nodeRef.current;
      const w = el?.offsetWidth ?? 230;
      const h = el?.offsetHeight ?? 62;
      const maxX = Math.max(8, window.innerWidth - w - 12);
      const maxY = Math.max(60, window.innerHeight - h - 18);
      const nx = Math.max(8, Math.min(maxX, position.x));
      const ny = Math.max(60, Math.min(maxY, position.y));
      if (nx !== position.x || ny !== position.y) {
        onMove({ x: Math.round(nx), y: Math.round(ny) });
      }
    };
    clamp();
    window.addEventListener('resize', clamp);
    return () => window.removeEventListener('resize', clamp);
  }, [position.x, position.y, onMove]);

  const progress = totalSec > 0 ? Math.max(0, Math.min(1, remainingSec / totalSec)) : 0;
  const ringR = 17;
  const ringC = 2 * Math.PI * ringR;
  const dashOffset = ringC * (1 - progress);
  const accent = mode === 'focus' ? theme.domains.peach.container : theme.domains.sage.container;
  const ink = mode === 'focus' ? theme.domains.peach.onContainer : theme.domains.sage.onContainer;

  return (
    <div
      ref={nodeRef}
      data-testid="floating-timer"
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        backgroundColor: theme.islandBg,
        borderColor: accent,
      }}
      className="fixed z-45 flex items-center gap-2.5 rounded-[22px] border px-2.5 py-2 text-[#F4ECE4] select-none"
    >
      {/* Drag Handle */}
      <button
        type="button"
        onPointerDown={(e) => {
          const rect = nodeRef.current?.getBoundingClientRect();
          if (!rect) return;
          offsetRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
          setDragging(true);
        }}
        aria-label="Перетащить таймер"
        title="Перетащите таймер в любое место экрана"
        className="flex h-9 w-5 cursor-grab items-center justify-center rounded-lg text-[#D8D8DF]/55 hover:text-[#F4ECE4] active:cursor-grabbing"
      >
        <GripVertical size={15} />
      </button>

      {/* Progress Ring */}
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center">
        <svg viewBox="0 0 44 44" className="h-10 w-10 -rotate-90" aria-hidden="true">
          <circle cx="22" cy="22" r={ringR} fill="none" stroke="#282B34" strokeWidth="3.5" />
          <circle
            cx="22"
            cy="22"
            r={ringR}
            fill="none"
            stroke={accent}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray={ringC}
            strokeDashoffset={dashOffset}
            style={{ transition: 'stroke-dashoffset 450ms cubic-bezier(0.22, 1, 0.36, 1)' }}
          />
        </svg>
        <span
          className={`absolute h-2 w-2 rounded-full ${running ? 'pomodoro-pulse' : ''}`}
          style={{ backgroundColor: accent }}
        />
      </div>

      {/* Mode + Time */}
      <div className="flex flex-col leading-none pr-1">
        <button
          type="button"
          onClick={() => onSwitchMode(mode === 'focus' ? 'break' : 'focus')}
          className="text-left text-[9.5px] font-bold uppercase tracking-wide opacity-85 hover:opacity-100"
          style={{ color: accent }}
        >
          {mode === 'focus' ? 'Фокус' : 'Пауза'}
        </button>
        <span className="font-mono text-base font-bold tabular-nums mt-0.5">
          {formatMmSs(remainingSec)}
        </span>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onToggleRunning}
          aria-label={running ? 'Пауза таймера' : 'Запустить таймер'}
          className="flex h-7 w-7 items-center justify-center rounded-full transition active:scale-90"
          style={{ backgroundColor: accent, color: ink }}
        >
          {running ? <Pause size={12} fill="currentColor" /> : <Play size={12} fill="currentColor" />}
        </button>
        <button
          type="button"
          onClick={onReset}
          aria-label="Сбросить таймер"
          className="flex h-7 w-7 items-center justify-center rounded-full bg-[#242731] text-[#D8D8DF] hover:text-[#F4ECE4]"
        >
          <RotateCcw size={12} />
        </button>
        <button
          type="button"
          onClick={onDockToIsland}
          aria-label="Вернуть таймер в островок"
          title="Вернуть в Dynamic Island / Notch"
          className="flex h-7 w-7 items-center justify-center rounded-full bg-[#242731] text-[#D8D8DF] hover:text-[#F4ECE4]"
        >
          <Minimize2 size={12} />
        </button>
      </div>
    </div>
  );
};
