import React, { useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';
import {
  formatDateKey,
  getMonthCalendarCells,
  IslandCalendarEvent,
  IslandWeatherCity,
  MONTHS_RU,
  WEATHER_CITIES,
} from '../../core/dynamicIslandUtils';

export interface WeatherSnapshot {
  temp: number;
  feelsLike: number;
  windKmh: number;
  humidity: number;
  condition: string;
  live: boolean;
}

interface IslandWeatherTabProps {
  selectedDate: string; // YYYY-MM-DD
  onSelectDate: (date: string) => void;
  events: IslandCalendarEvent[];
  onAddEvent: (date: string, time: string, title: string) => void;
  onDeleteEvent: (id: string) => void;
  cityId: IslandWeatherCity['id'];
  onSelectCity: (cityId: IslandWeatherCity['id']) => void;
  weather: WeatherSnapshot;
  loadingWeather: boolean;
}

const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

export const IslandWeatherTab: React.FC<IslandWeatherTabProps> = ({
  selectedDate,
  onSelectDate,
  events,
  onAddEvent,
  onDeleteEvent,
  cityId,
  onSelectCity,
  weather,
  loadingWeather,
}) => {
  const parsed = selectedDate.split('-').map(Number);
  const selYear = parsed[0] || 2026;
  const selMonth0 = (parsed[1] || 12) - 1;
  const selDay = parsed[2] || 21;

  const [viewYear, setViewYear] = useState(selYear);
  const [viewMonth0, setViewMonth0] = useState(selMonth0);
  const [evtTime, setEvtTime] = useState('20:00');
  const [evtTitle, setEvtTitle] = useState('');

  const allCells = getMonthCalendarCells(viewYear, viewMonth0);
  // Show compact 2-row slice containing selected day or first 14 days so height matches reference card cleanly
  const selectedCellIdx = allCells.findIndex(
    (d) => d === selDay && viewYear === selYear && viewMonth0 === selMonth0,
  );
  const targetRow = selectedCellIdx >= 0 ? Math.floor(selectedCellIdx / 7) : 0;
  const maxStartRow = Math.max(0, Math.floor((allCells.length - 1) / 7) - 1);
  const startRow = Math.min(targetRow, maxStartRow);
  const visibleCells = allCells.slice(startRow * 7, startRow * 7 + 14);

  const dayEvents = events.filter((e) => e.date === selectedDate);
  const eventDates = new Set(events.map((e) => e.date));

  const shiftMonth = (delta: -1 | 1) => {
    const next = new Date(viewYear, viewMonth0 + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth0(next.getMonth());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = evtTitle.trim();
    if (!clean) return;
    onAddEvent(selectedDate, evtTime || '20:00', clean);
    setEvtTitle('');
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-[1.25fr_0.85fr] gap-3">
      {/* Left Card: Calendar & Events */}
      <div className="rounded-[20px] bg-[#18181C] border border-[#26262D] p-3.5 flex flex-col justify-between gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Calendar size={14} className="text-[#F5DFB0]" />
            <span className="text-sm font-bold text-[#F4ECE4]">
              {MONTHS_RU[viewMonth0]} <span className="text-[#D8D8DF]/60 font-medium">{viewYear}</span>
            </span>
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label="Предыдущий месяц"
              className="flex h-6 w-6 items-center justify-center rounded-md bg-[#24242A] text-[#D8D8DF] hover:text-[#F4ECE4]"
            >
              <ChevronLeft size={13} />
            </button>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="Следующий месяц"
              className="flex h-6 w-6 items-center justify-center rounded-md bg-[#24242A] text-[#D8D8DF] hover:text-[#F4ECE4]"
            >
              <ChevronRight size={13} />
            </button>
          </div>
          <span className="font-mono text-[11px] text-[#D8D8DF]/70 tabular-nums">{selectedDate}</span>
        </div>

        {/* Weekday Headers + 2-week compact grid */}
        <div className="grid grid-cols-7 gap-1 text-center">
          {WEEKDAYS.map((w) => (
            <span key={w} className="text-[10px] font-semibold text-[#D8D8DF]/55 pb-0.5">
              {w}
            </span>
          ))}
          {visibleCells.map((day, idx) => {
            if (day === null) {
              return <span key={`empty-${idx}`} className="h-7" />;
            }
            const dateKey = formatDateKey(viewYear, viewMonth0, day);
            const active = dateKey === selectedDate;
            const hasEvent = eventDates.has(dateKey);
            return (
              <button
                key={dateKey}
                type="button"
                onClick={() => onSelectDate(dateKey)}
                className={`relative flex h-7 items-center justify-center rounded-[8px] font-mono text-xs font-bold tabular-nums transition-colors ${
                  active
                    ? 'bg-[#F5DFB0] text-[#3D2D04]'
                    : 'bg-[#28282F] text-[#F4ECE4] hover:bg-[#34343D]'
                }`}
              >
                {day}
                {hasEvent && !active && (
                  <span className="absolute bottom-1 h-1 w-1 rounded-full bg-[#F4C5B4]" />
                )}
              </button>
            );
          })}
        </div>

        {/* Selected Date Events */}
        <div className="flex flex-col gap-1.5 max-h-[68px] overflow-y-auto pr-0.5">
          {dayEvents.length === 0 ? (
            <div className="rounded-[10px] bg-[#222228] px-3 py-2 text-[11px] text-[#D8D8DF]/55">
              На {selectedDate} событий пока нет.
            </div>
          ) : (
            dayEvents.map((evt) => (
              <div
                key={evt.id}
                className="flex items-center justify-between gap-2 rounded-[10px] bg-[#24242A] border border-[#31313A] px-2.5 py-1.5"
              >
                <span className="text-[11px] font-semibold text-[#F4ECE4] truncate">
                  <span className="font-mono text-[#F5DFB0]">{evt.time}</span> · {evt.title}
                </span>
                <button
                  type="button"
                  onClick={() => onDeleteEvent(evt.id)}
                  aria-label="Удалить событие"
                  className="text-[#F4C5B4]/80 hover:text-[#F4C5B4] shrink-0"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleSubmit} className="flex gap-1.5">
          <input
            type="text"
            inputMode="numeric"
            maxLength={5}
            value={evtTime}
            onChange={(e) => setEvtTime(e.target.value)}
            placeholder="20:00"
            aria-label="Время события"
            className="w-[64px] shrink-0 rounded-[9px] bg-[#121215] border border-[#2C2C33] px-2 py-1 text-center text-[11px] font-mono text-[#F4ECE4] focus:outline-none focus:border-[#F5DFB0]"
          />
          <input
            type="text"
            value={evtTitle}
            onChange={(e) => setEvtTitle(e.target.value)}
            placeholder="Новое событие…"
            aria-label="Название события"
            className="min-w-0 flex-1 rounded-[9px] bg-[#121215] border border-[#2C2C33] px-2.5 py-1 text-[11px] text-[#F4ECE4] placeholder:text-[#D8D8DF]/40 focus:outline-none focus:border-[#F5DFB0]"
          />
          <button
            type="submit"
            aria-label="Добавить событие"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[9px] bg-[#F5DFB0] text-[#3D2D04] hover:brightness-105"
          >
            <Plus size={14} strokeWidth={2.5} />
          </button>
        </form>
      </div>

      {/* Right Card: Weather */}
      <div className="rounded-[20px] bg-[#18181C] border border-[#26262D] p-3.5 flex flex-col justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-1 mb-3">
            {WEATHER_CITIES.map((city) => {
              const active = city.id === cityId;
              return (
                <button
                  key={city.id}
                  type="button"
                  onClick={() => onSelectCity(city.id)}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
                    active
                      ? 'bg-[#C5E3F6] text-[#0E3144]'
                      : 'bg-[#24242A] text-[#D8D8DF]/75 hover:text-[#F4ECE4]'
                  }`}
                >
                  {city.name}
                </button>
              );
            })}
          </div>

          <div className="flex items-baseline gap-2.5">
            <span className="text-4xl font-bold text-[#F4ECE4] tabular-nums tracking-tight">
              {loadingWeather ? '…' : `${weather.temp}°C`}
            </span>
            <span className="text-xs font-semibold text-[#F4ECE4]/90 leading-snug">
              {loadingWeather ? 'Обновление…' : weather.condition}
            </span>
          </div>
          {!loadingWeather && (
            <p className="mt-1 text-[10px] font-mono text-[#D8D8DF]/50">
              {weather.live ? 'Open-Meteo · сейчас' : 'Локальный прогноз'}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5 pt-3 border-t border-[#2A2A32] text-xs">
          <div className="flex items-center justify-between">
            <span className="text-[#D8D8DF]/65">Ощущается как</span>
            <span className="font-mono font-bold text-[#F4ECE4] tabular-nums">{weather.feelsLike}°C</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#D8D8DF]/65">Ветер</span>
            <span className="font-mono font-bold text-[#F4ECE4] tabular-nums">{weather.windKmh} км/ч</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#D8D8DF]/65">Влажность</span>
            <span className="font-mono font-bold text-[#F4ECE4] tabular-nums">{weather.humidity}%</span>
          </div>
        </div>
      </div>
    </div>
  );
};
