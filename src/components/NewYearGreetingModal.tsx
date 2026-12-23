import React, { useEffect, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Copy, Gift, Sparkles, X } from 'lucide-react';
import {
  FESTIVE_THEMES,
  FestiveThemeId,
  getNewYearCountdown,
  NEW_YEAR_GREETINGS,
} from '../core/festiveConfig';

interface NewYearGreetingModalProps {
  open: boolean;
  themeId: FestiveThemeId;
  onClose: () => void;
  onNotify?: (msg: string) => void;
}

const pad2 = (n: number) => String(n).padStart(2, '0');

export const NewYearGreetingModal: React.FC<NewYearGreetingModalProps> = ({
  open,
  themeId,
  onClose,
  onNotify,
}) => {
  const [idx, setIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [countdown, setCountdown] = useState(() => getNewYearCountdown());

  useEffect(() => {
    if (!open) return;
    setCountdown(getNewYearCountdown());
    const id = window.setInterval(() => setCountdown(getNewYearCountdown()), 1000);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const theme = FESTIVE_THEMES[themeId];
  const current = NEW_YEAR_GREETINGS[idx % NEW_YEAR_GREETINGS.length];

  const handleCopy = () => {
    const full = `${current.title}\n${current.text}`;
    try {
      navigator.clipboard?.writeText(full);
    } catch {}
    setCopied(true);
    onNotify?.('Поздравление скопировано!');
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Новогоднее поздравление"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4"
      onClick={onClose}
    >
      <div
        className="island-pop-in relative w-full max-w-lg rounded-[28px] border p-6 overflow-hidden"
        style={{
          backgroundColor: theme.islandBg,
          borderColor: theme.accent,
          color: '#F4ECE4',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 mb-5">
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold"
            style={{ backgroundColor: theme.accent, color: theme.accentInk }}
          >
            <Gift size={13} />
            {current.tag}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть поздравление"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#23232A] text-[#D8D8DF] hover:bg-[#32323D]"
          >
            <X size={15} />
          </button>
        </div>

        {/* Flat procedural snowflake star emblem */}
        <div className="flex flex-col items-center text-center mb-5">
          <svg viewBox="0 0 120 120" className="h-24 w-24 mb-3" aria-hidden="true">
            <circle cx="60" cy="60" r="52" fill={theme.islandCardBg} stroke={theme.islandCardBorder} strokeWidth="2" />
            <g stroke={theme.accent} strokeWidth="3.5" strokeLinecap="round" transform="translate(60,60)">
              <line x1="0" y1="-36" x2="0" y2="36" />
              <line x1="-31.2" y1="-18" x2="31.2" y2="18" />
              <line x1="-31.2" y1="18" x2="31.2" y2="-18" />
              {[0, 60, 120, 180, 240, 300].map((deg) => (
                <g key={deg} transform={`rotate(${deg})`}>
                  <line x1="0" y1="-22" x2="-9" y2="-30" strokeWidth="2.6" />
                  <line x1="0" y1="-22" x2="9" y2="-30" strokeWidth="2.6" />
                  <circle cx="0" cy="-41" r="3" fill={theme.secondaryAccent} stroke="none" />
                </g>
              ))}
              <circle r="7" fill={theme.secondaryAccent} stroke="none" />
            </g>
          </svg>

          <h2 className="text-2xl font-bold tracking-tight" style={{ color: '#F4ECE4' }}>
            {current.title}
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#D8D8DF]/85 max-w-md">
            {current.text}
          </p>
        </div>

        {/* Live New Year Countdown */}
        <div
          className="rounded-[20px] border p-4 mb-5 text-center"
          style={{
            backgroundColor: theme.islandCardBg,
            borderColor: theme.islandCardBorder,
          }}
        >
          {countdown.isHolidayWeek ? (
            <div className="flex items-center justify-center gap-2 text-sm font-bold" style={{ color: theme.accent }}>
              <Sparkles size={16} />
              С Новым {countdown.targetYear} годом!
            </div>
          ) : (
            <>
              <div className="text-[11px] font-semibold text-[#D8D8DF]/65 mb-2">
                До {countdown.targetYear} года осталось
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { label: 'дней', value: String(countdown.days) },
                  { label: 'часов', value: pad2(countdown.hours) },
                  { label: 'минут', value: pad2(countdown.minutes) },
                  { label: 'секунд', value: pad2(countdown.seconds) },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="rounded-[12px] py-2 px-1"
                    style={{ backgroundColor: theme.canvasBg }}
                  >
                    <div
                      className="font-mono text-xl font-bold tabular-nums leading-none"
                      style={{ color: theme.accent }}
                    >
                      {unit.value}
                    </div>
                    <div className="text-[10px] text-[#D8D8DF]/60 mt-1">{unit.label}</div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIdx((i) => (i - 1 + NEW_YEAR_GREETINGS.length) % NEW_YEAR_GREETINGS.length)}
              aria-label="Предыдущее поздравление"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#23232A] text-[#F4ECE4] hover:bg-[#32323D]"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="font-mono text-[11px] text-[#D8D8DF]/70 tabular-nums px-1">
              {idx + 1} / {NEW_YEAR_GREETINGS.length}
            </span>
            <button
              type="button"
              onClick={() => setIdx((i) => (i + 1) % NEW_YEAR_GREETINGS.length)}
              aria-label="Следующее поздравление"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#23232A] text-[#F4ECE4] hover:bg-[#32323D]"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition hover:brightness-105"
            style={{ backgroundColor: theme.accent, color: theme.accentInk }}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'Скопировано' : 'Скопировать'}
          </button>
        </div>
      </div>
    </div>
  );
};
