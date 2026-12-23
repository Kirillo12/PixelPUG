import React, { useState } from 'react';
import { Bell, Check, ExternalLink, FileText, Minimize2, Pause, Play, Plus, RotateCcw, Trash2, Volume2, VolumeX } from 'lucide-react';
import {
  formatMmSs,
  IslandNote,
  IslandReminder,
} from '../../core/dynamicIslandUtils';
import { FestiveTheme } from '../../core/festiveConfig';
import { TimerPlacement } from '../../core/islandConfig';

interface IslandTimerTabProps {
  mode: 'focus' | 'break';
  remainingSec: number;
  totalSec: number;
  focusMin: number;
  breakMin: number;
  timerPlacement: TimerPlacement;
  running: boolean;
  soundEnabled: boolean;
  theme: FestiveTheme;
  alertBanner: string | null;
  reminders: IslandReminder[];
  notes: IslandNote[];
  onSwitchMode: (mode: 'focus' | 'break') => void;
  onChangeDurations: (focusMin: number, breakMin: number) => void;
  onTogglePlacement: () => void;
  onToggleRunning: () => void;
  onResetTimer: () => void;
  onToggleSound: () => void;
  onPreviewTimerSound: () => void;
  onPreviewReminderSound: () => void;
  onDismissBanner: () => void;
  onAddReminder: (title: string, time: string, description: string) => void;
  onToggleReminder: (id: string) => void;
  onTestReminder: (reminder: IslandReminder) => void;
  onAddNote: (title: string, body: string) => void;
  onDeleteNote: (id: string) => void;
}

export const IslandTimerTab: React.FC<IslandTimerTabProps> = ({
  mode,
  remainingSec,
  totalSec,
  focusMin,
  breakMin,
  timerPlacement,
  running,
  soundEnabled,
  theme,
  alertBanner,
  reminders,
  notes,
  onSwitchMode,
  onChangeDurations,
  onTogglePlacement,
  onToggleRunning,
  onResetTimer,
  onToggleSound,
  onPreviewTimerSound,
  onPreviewReminderSound,
  onDismissBanner,
  onAddReminder,
  onToggleReminder,
  onTestReminder,
  onAddNote,
  onDeleteNote,
}) => {
  const [remTitle, setRemTitle] = useState('');
  const [remTime, setRemTime] = useState('19:30');
  const [remDesc, setRemDesc] = useState('');

  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');

  const progressRatio = totalSec > 0 ? Math.max(0, Math.min(1, remainingSec / totalSec)) : 0;
  const r = 42;
  const c = 2 * Math.PI * r;
  const dashOffset = c * (1 - progressRatio);
  const ringColor = mode === 'focus' ? theme.domains.peach.container : theme.domains.sage.container;
  const modeFocusBg = theme.domains.peach.container;
  const modeFocusFg = theme.domains.peach.onContainer;
  const modeBreakBg = theme.domains.sage.container;
  const modeBreakFg = theme.domains.sage.onContainer;

  const handleSubmitReminder = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = remTitle.trim();
    if (!clean) return;
    onAddReminder(clean, remTime || '19:30', remDesc.trim() || 'Запланировано в островке');
    setRemTitle('');
    setRemDesc('');
  };

  const handleSubmitNote = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = noteTitle.trim();
    const cleanBody = noteBody.trim();
    if (!cleanTitle && !cleanBody) return;
    onAddNote(cleanTitle || 'Заметка', cleanBody || '—');
    setNoteTitle('');
    setNoteBody('');
  };

  return (
    <div className="space-y-2.5">
      {/* Inline alert banner (replaces removed Notifications tab) */}
      {alertBanner && (
        <div
          role="status"
          className="tab-fade-in flex items-center justify-between gap-2 rounded-[14px] px-3 py-2 text-xs font-bold"
          style={{ backgroundColor: theme.accent, color: theme.accentInk }}
        >
          <span className="truncate flex items-center gap-1.5">
            <Bell size={13} />
            {alertBanner}
          </span>
          <button
            type="button"
            onClick={onDismissBanner}
            className="rounded-full px-2 py-0.5 text-[10px] font-bold opacity-80 hover:opacity-100"
            style={{ backgroundColor: theme.islandBg, color: theme.accent }}
          >
            ОК
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Column 1: Pomodoro Timer */}
        <div
          className="rounded-[20px] border p-3.5 flex flex-col items-center justify-between gap-3"
          style={{ backgroundColor: theme.islandCardBg, borderColor: theme.islandCardBorder }}
        >
          <div className="flex w-full items-center justify-between gap-1.5">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onSwitchMode('focus')}
                className="rounded-[10px] px-2.5 py-1 text-[11px] font-bold transition-all"
                style={{
                  backgroundColor: mode === 'focus' ? modeFocusBg : '#262830',
                  color: mode === 'focus' ? modeFocusFg : '#D8D8DF',
                }}
              >
                Фокус {focusMin}м
              </button>
              <button
                type="button"
                onClick={() => onSwitchMode('break')}
                className="rounded-[10px] px-2.5 py-1 text-[11px] font-bold transition-all"
                style={{
                  backgroundColor: mode === 'break' ? modeBreakBg : '#262830',
                  color: mode === 'break' ? modeBreakFg : '#D8D8DF',
                }}
              >
                Пауза {breakMin}м
              </button>
            </div>
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Выключить звуки таймера' : 'Включить звуки таймера'}
              title={soundEnabled ? 'Звуки включены' : 'Звуки выключены'}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors"
              style={{
                backgroundColor: soundEnabled ? theme.accent : '#262830',
                color: soundEnabled ? theme.accentInk : '#8E929E',
              }}
            >
              {soundEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
            </button>
          </div>

          <div className="relative flex h-28 w-28 items-center justify-center">
            <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
              <circle cx="50" cy="50" r={r} fill="none" stroke="#2D303A" strokeWidth="7" />
              <circle
                cx="50"
                cy="50"
                r={r}
                fill="none"
                stroke={ringColor}
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={c}
                strokeDashoffset={dashOffset}
                style={{ transition: 'stroke-dashoffset 450ms cubic-bezier(0.22, 1, 0.36, 1), stroke 250ms ease' }}
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span
                data-testid="island-timer-value"
                className="font-mono text-2xl font-bold text-[#F4ECE4] tabular-nums leading-none"
              >
                {formatMmSs(remainingSec)}
              </span>
              <span className="text-[10px] font-semibold mt-1 opacity-70" style={{ color: ringColor }}>
                {running ? (mode === 'focus' ? 'в фокусе' : 'отдых') : 'готово'}
              </span>
            </div>
          </div>

          <div className="flex w-full flex-col gap-2">
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={onToggleRunning}
                className="flex items-center gap-1.5 rounded-[10px] px-4 py-1.5 text-xs font-bold transition hover:brightness-105 active:scale-95"
                style={{ backgroundColor: theme.accent, color: theme.accentInk }}
              >
                {running ? <Pause size={12} fill="currentColor" /> : <Play size={12} fill="currentColor" />}
                {running ? 'Пауза' : 'Старт'}
              </button>
              <button
                type="button"
                onClick={onResetTimer}
                className="flex items-center gap-1 rounded-[10px] bg-[#282A33] px-3 py-1.5 text-xs font-semibold text-[#F4ECE4] hover:bg-[#343742] transition active:scale-95"
              >
                <RotateCcw size={12} />
                Сброс
              </button>
            </div>

            {/* Custom focus/break duration inputs */}
            <div className="flex items-center justify-between gap-1.5 text-[10px] text-[#D8D8DF]/70">
              <label className="flex items-center gap-1">
                <span>Фок.</span>
                <input
                  type="number"
                  min={1}
                  max={180}
                  value={focusMin}
                  onChange={(e) => onChangeDurations(Number(e.target.value), breakMin)}
                  aria-label="Минуты фокуса"
                  className="w-11 rounded-[6px] border border-[#2C303A] bg-[#101216] px-1 py-0.5 text-center font-mono text-[10.5px] text-[#F4ECE4]"
                />
                <span>м</span>
              </label>
              <label className="flex items-center gap-1">
                <span>Пауза</span>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={breakMin}
                  onChange={(e) => onChangeDurations(focusMin, Number(e.target.value))}
                  aria-label="Минуты паузы"
                  className="w-10 rounded-[6px] border border-[#2C303A] bg-[#101216] px-1 py-0.5 text-center font-mono text-[10.5px] text-[#F4ECE4]"
                />
                <span>м</span>
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-1 pt-1 border-t" style={{ borderColor: theme.islandCardBorder }}>
              <button
                type="button"
                onClick={onTogglePlacement}
                className="flex items-center gap-1 rounded-[8px] px-2 py-1 text-[10px] font-bold transition hover:brightness-105"
                style={{
                  backgroundColor: timerPlacement === 'floating' ? theme.domains.sky.container : '#22252D',
                  color: timerPlacement === 'floating' ? theme.domains.sky.onContainer : '#D8D8DF',
                }}
              >
                {timerPlacement === 'floating' ? <Minimize2 size={10} /> : <ExternalLink size={10} />}
                {timerPlacement === 'floating' ? 'В островок' : 'На своё место'}
              </button>
              <button
                type="button"
                onClick={onPreviewTimerSound}
                className="rounded-[8px] bg-[#22252D] px-2 py-1 text-[10px] font-semibold text-[#D8D8DF] hover:text-[#F4ECE4] hover:bg-[#2E323C] transition"
              >
                Звук таймера
              </button>
              <button
                type="button"
                onClick={onPreviewReminderSound}
                className="rounded-[8px] bg-[#22252D] px-2 py-1 text-[10px] font-semibold text-[#D8D8DF] hover:text-[#F4ECE4] hover:bg-[#2E323C] transition"
              >
                Звук напоминания
              </button>
            </div>
          </div>
        </div>

        {/* Column 2: Reminders */}
        <div
          className="rounded-[20px] border p-3 flex flex-col justify-between gap-2.5"
          style={{ backgroundColor: theme.islandCardBg, borderColor: theme.islandCardBorder }}
        >
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#F4ECE4]">
            <Bell size={13} style={{ color: theme.accent }} />
            <span>Напоминания</span>
          </div>

          <div className="flex flex-col gap-1.5 overflow-y-auto max-h-[136px] pr-0.5">
            {reminders.map((rem) => (
              <div
                key={rem.id}
                className="rounded-[12px] border p-2 flex items-start justify-between gap-2 transition-colors"
                style={{ backgroundColor: theme.canvasBg, borderColor: theme.islandCardBorder }}
              >
                <div className="min-w-0 flex-1">
                  <div
                    className={`text-[11px] font-bold truncate ${
                      rem.done ? 'line-through text-[#D8D8DF]/45' : 'text-[#F4ECE4]'
                    }`}
                  >
                    {rem.time} · {rem.title}
                  </div>
                  <div className="text-[10px] text-[#D8D8DF]/60 truncate mt-0.5">
                    {rem.description}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onTestReminder(rem)}
                    className="rounded-[7px] px-2 py-0.5 text-[10px] font-bold transition hover:brightness-105"
                    style={{
                      backgroundColor: theme.domains.sky.container,
                      color: theme.domains.sky.onContainer,
                    }}
                  >
                    Тест
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleReminder(rem.id)}
                    aria-label="Отметить напоминание"
                    className="flex h-5 w-5 items-center justify-center rounded-[7px] transition-colors"
                    style={{
                      backgroundColor: rem.done ? theme.domains.sage.container : '#30333D',
                      color: rem.done ? theme.domains.sage.onContainer : '#D8D8DF',
                    }}
                  >
                    <Check size={11} strokeWidth={2.8} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleSubmitReminder}
            className="flex flex-col gap-1.5 pt-1 border-t"
            style={{ borderColor: theme.islandCardBorder }}
          >
            <div className="flex gap-1.5">
              <input
                type="text"
                value={remTitle}
                onChange={(e) => setRemTitle(e.target.value)}
                placeholder="Название…"
                aria-label="Название напоминания"
                className="min-w-0 flex-1 rounded-[9px] bg-[#101216] border border-[#2C303A] px-2.5 py-1 text-[11px] text-[#F4ECE4] placeholder:text-[#D8D8DF]/40 focus:outline-none"
              />
              <input
                type="text"
                inputMode="numeric"
                maxLength={5}
                value={remTime}
                onChange={(e) => setRemTime(e.target.value)}
                placeholder="19:30"
                aria-label="Время напоминания"
                className="w-[62px] shrink-0 rounded-[9px] bg-[#101216] border border-[#2C303A] px-2 py-1 text-center text-[11px] font-mono text-[#F4ECE4] focus:outline-none"
              />
            </div>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={remDesc}
                onChange={(e) => setRemDesc(e.target.value)}
                placeholder="Описание…"
                aria-label="Описание напоминания"
                className="min-w-0 flex-1 rounded-[9px] bg-[#101216] border border-[#2C303A] px-2.5 py-1 text-[11px] text-[#F4ECE4] placeholder:text-[#D8D8DF]/40 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Добавить напоминание"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[9px] hover:brightness-105 transition"
                style={{ backgroundColor: theme.accent, color: theme.accentInk }}
              >
                <Plus size={14} strokeWidth={2.5} />
              </button>
            </div>
          </form>
        </div>

        {/* Column 3: Quick Notes */}
        <div
          className="rounded-[20px] border p-3 flex flex-col justify-between gap-2.5"
          style={{ backgroundColor: theme.islandCardBg, borderColor: theme.islandCardBorder }}
        >
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#F4ECE4]">
            <FileText size={13} style={{ color: theme.secondaryAccent }} />
            <span>Быстрые заметки</span>
          </div>

          <div className="flex flex-col gap-1.5 overflow-y-auto max-h-[136px] pr-0.5">
            {notes.map((note) => (
              <div
                key={note.id}
                className="rounded-[12px] border p-2 flex items-start justify-between gap-2"
                style={{ backgroundColor: theme.canvasBg, borderColor: theme.islandCardBorder }}
              >
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-bold text-[#F4ECE4] truncate">{note.title}</div>
                  <div className="text-[10px] text-[#D8D8DF]/65 line-clamp-2 whitespace-pre-line mt-0.5">
                    {note.body}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteNote(note.id)}
                  aria-label="Удалить заметку"
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[7px] hover:bg-[#3A221E] transition-colors"
                  style={{ color: theme.domains.peach.container }}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleSubmitNote}
            className="flex flex-col gap-1.5 pt-1 border-t"
            style={{ borderColor: theme.islandCardBorder }}
          >
            <input
              type="text"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="Заголовок заметки…"
              aria-label="Заголовок заметки"
              className="w-full rounded-[9px] bg-[#101216] border border-[#2C303A] px-2.5 py-1 text-[11px] text-[#F4ECE4] placeholder:text-[#D8D8DF]/40 focus:outline-none"
            />
            <div className="flex gap-1.5">
              <input
                type="text"
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
                placeholder="Текст заметки…"
                aria-label="Текст заметки"
                className="min-w-0 flex-1 rounded-[9px] bg-[#101216] border border-[#2C303A] px-2.5 py-1 text-[11px] text-[#F4ECE4] placeholder:text-[#D8D8DF]/40 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Добавить заметку"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[9px] hover:brightness-105 transition"
                style={{ backgroundColor: theme.accent, color: theme.accentInk }}
              >
                <Plus size={14} strokeWidth={2.5} />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
