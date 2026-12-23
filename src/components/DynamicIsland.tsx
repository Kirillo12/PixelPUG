import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Clock, Cpu, Pause, Pin, PinOff, Play, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import {
  DEFAULT_CALENDAR_EVENTS,
  DEFAULT_CLIPBOARD,
  DEFAULT_MIXER,
  DEFAULT_NOTES,
  DEFAULT_REMINDERS,
  detectBrowserEnvironment,
  formatMmSs,
  formatNowTime,
  getWeatherDescriptionRu,
  ISLAND_TRACKS,
  IslandCalendarEvent,
  IslandClipboardItem,
  IslandMixerChannel,
  IslandNote,
  IslandReminder,
  IslandWeatherCity,
  WEATHER_CITIES,
} from '../core/dynamicIslandUtils';
import { FESTIVE_THEMES, FestiveSettings } from '../core/festiveConfig';
import {
  EXPANDED_TAB_META,
  getVisibleExpandedTabs,
  isIslandVisible,
  IslandPreferences,
  IslandTabId,
  resolveCollapsedActivity,
  sanitizeDurationMin,
} from '../core/islandConfig';
import { playReminderSound, playTimerCompleteSound } from '../core/soundEffects';
import { FestiveDecorLayer } from './FestiveDecorLayer';
import { FloatingTimerWidget } from './FloatingTimerWidget';
import { IslandPlayerTab } from './island/IslandPlayerTab';
import { IslandTimerTab } from './island/IslandTimerTab';
import { IslandSystemTab } from './island/IslandSystemTab';
import { IslandWeatherTab, WeatherSnapshot } from './island/IslandWeatherTab';
import { IslandUtilitiesTab } from './island/IslandUtilitiesTab';
import { TrackCoverArt } from './TrackCoverArt';

export type { IslandTabId };

interface DynamicIslandProps {
  liveTick: boolean;
  festive: FestiveSettings;
  prefs: IslandPreferences;
  isFullscreen?: boolean;
  onChangePrefs: (patch: Partial<IslandPreferences>) => void;
  onToggleSound: () => void;
  onOpenFestiveStudio?: () => void;
  onNotify?: (msg: string) => void;
}

const STORAGE_ISLAND = 'pixel-bento:island:v2';

interface PersistedIslandState {
  reminders: IslandReminder[];
  notes: IslandNote[];
  events: IslandCalendarEvent[];
  clipboard: IslandClipboardItem[];
  mixer: IslandMixerChannel[];
  cityId: IslandWeatherCity['id'];
  outputDevice: string;
  likedIds: string[];
  pinned: boolean;
}

function loadIslandState(): PersistedIslandState {
  try {
    const raw = localStorage.getItem(STORAGE_ISLAND);
    if (!raw) throw new Error('empty');
    const parsed = JSON.parse(raw) as Partial<PersistedIslandState> | null;
    if (!parsed || typeof parsed !== 'object') throw new Error('invalid');
    return {
      reminders: Array.isArray(parsed.reminders) ? parsed.reminders : DEFAULT_REMINDERS,
      notes: Array.isArray(parsed.notes) ? parsed.notes : DEFAULT_NOTES,
      events: Array.isArray(parsed.events) ? parsed.events : DEFAULT_CALENDAR_EVENTS,
      clipboard: Array.isArray(parsed.clipboard) ? parsed.clipboard : DEFAULT_CLIPBOARD,
      mixer: Array.isArray(parsed.mixer) ? parsed.mixer : DEFAULT_MIXER,
      cityId: typeof parsed.cityId === 'string' ? parsed.cityId : 'kyiv',
      outputDevice: typeof parsed.outputDevice === 'string' ? parsed.outputDevice : 'Всё устройство',
      likedIds: Array.isArray(parsed.likedIds) ? parsed.likedIds : ['trk-1'],
      pinned: Boolean(parsed.pinned),
    };
  } catch {
    return {
      reminders: DEFAULT_REMINDERS,
      notes: DEFAULT_NOTES,
      events: DEFAULT_CALENDAR_EVENTS,
      clipboard: DEFAULT_CLIPBOARD,
      mixer: DEFAULT_MIXER,
      cityId: 'kyiv',
      outputDevice: 'Всё устройство',
      likedIds: ['trk-1'],
      pinned: false,
    };
  }
}

export const DynamicIsland: React.FC<DynamicIslandProps> = ({
  liveTick,
  festive,
  prefs,
  isFullscreen = false,
  onChangePrefs,
  onToggleSound,
  onOpenFestiveStudio,
  onNotify,
}) => {
  const theme = FESTIVE_THEMES[festive.themeId] ?? FESTIVE_THEMES.classic;
  const isNotch = prefs.style === 'notch';
  const animClass = `anim-${prefs.animation}`;
  const visible = isIslandVisible(prefs, isFullscreen);

  const [persisted, setPersisted] = useState<PersistedIslandState>(loadIslandState);
  const [expanded, setExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<IslandTabId>(() => getVisibleExpandedTabs(prefs)[0]);
  const [alertPulse, setAlertPulse] = useState<string | null>(null);
  const [clockText, setClockText] = useState(() => new Date());

  // Player state
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [elapsedSec, setElapsedSec] = useState(48);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);

  // Timer state (synced with custom focus/break durations)
  const focusMin = sanitizeDurationMin(prefs.timerFocusMin, 25);
  const breakMin = sanitizeDurationMin(prefs.timerBreakMin, 5);
  const [timerMode, setTimerMode] = useState<'focus' | 'break'>('focus');
  const [remainingSec, setRemainingSec] = useState(focusMin * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const prevDurationsRef = useRef({ focusMin, breakMin });

  // Sync idle timer if user changes durations in Settings
  useEffect(() => {
    const prev = prevDurationsRef.current;
    prevDurationsRef.current = { focusMin, breakMin };
    if (timerRunning) return;
    if (timerMode === 'focus' && prev.focusMin !== focusMin) {
      setRemainingSec(focusMin * 60);
    } else if (timerMode === 'break' && prev.breakMin !== breakMin) {
      setRemainingSec(breakMin * 60);
    }
  }, [focusMin, breakMin, timerMode, timerRunning]);

  // Visible tabs driven by expanded priority & toggles
  const visibleTabIds = useMemo(() => getVisibleExpandedTabs(prefs), [prefs]);
  useEffect(() => {
    if (!visibleTabIds.includes(activeTab)) {
      setActiveTab(visibleTabIds[0]);
    }
  }, [visibleTabIds, activeTab]);

  // Calendar selection
  const [selectedDate, setSelectedDate] = useState('2026-12-21');

  // Weather state
  const activeCity = useMemo(
    () => WEATHER_CITIES.find((c) => c.id === persisted.cityId) ?? WEATHER_CITIES[0],
    [persisted.cityId],
  );
  const [weather, setWeather] = useState<WeatherSnapshot>({
    temp: activeCity.fallbackTemp,
    feelsLike: activeCity.fallbackFeels,
    windKmh: activeCity.fallbackWind,
    humidity: activeCity.fallbackHumidity,
    condition: activeCity.fallbackCondition,
    live: false,
  });
  const [loadingWeather, setLoadingWeather] = useState(false);

  // Live hardware / browser info
  const env = useMemo(() => detectBrowserEnvironment(), []);
  const [cpuPct, setCpuPct] = useState(22);
  const [gpuPct, setGpuPct] = useState(17);
  const [ramPct, setRamPct] = useState(25);
  const [ramLabel, setRamLabel] = useState('2.0/8 ГБ');
  const [fps, setFps] = useState(60);

  const rootRef = useRef<HTMLDivElement>(null);
  const hoverCloseTimerRef = useRef<number | null>(null);
  const triggeredRemindersRef = useRef<Set<string>>(new Set());
  const soundEnabledRef = useRef(festive.soundEnabled);
  soundEnabledRef.current = festive.soundEnabled;

  // Persist island data
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ISLAND, JSON.stringify(persisted));
    } catch {}
  }, [persisted]);

  // Live clock tick (for collapsed Clock priority mode)
  useEffect(() => {
    const intervalMs = prefs.showSecondsInClock ? 1000 : 15000;
    const id = window.setInterval(() => setClockText(new Date()), intervalMs);
    return () => window.clearInterval(id);
  }, [prefs.showSecondsInClock]);

  const openPanel = (preferredTab?: IslandTabId) => {
    if (preferredTab && visibleTabIds.includes(preferredTab)) {
      setActiveTab(preferredTab);
    } else if (prefs.openDefaultTabMode === 'priority') {
      setActiveTab(visibleTabIds[0]);
    }
    setExpanded(true);
  };

  // Auto-collapse timer
  useEffect(() => {
    if (!expanded || persisted.pinned || prefs.autoCollapseSec <= 0) return;
    const id = window.setTimeout(() => setExpanded(false), prefs.autoCollapseSec * 1000);
    return () => window.clearTimeout(id);
  }, [expanded, persisted.pinned, prefs.autoCollapseSec, activeTab]);

  // Ctrl+Space shortcut to toggle Dynamic Island & Escape to collapse
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.code === 'Space') {
        e.preventDefault();
        setExpanded((v) => {
          if (!v && prefs.openDefaultTabMode === 'priority') {
            setActiveTab(visibleTabIds[0]);
          }
          return !v;
        });
      } else if (e.key === 'Escape' && expanded) {
        setExpanded(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [expanded, prefs.openDefaultTabMode, visibleTabIds]);

  // Collapse on outside click when not pinned
  useEffect(() => {
    if (!expanded || persisted.pinned) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setExpanded(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [expanded, persisted.pinned]);

  // Cleanup hover close timeout
  useEffect(() => {
    return () => {
      if (hoverCloseTimerRef.current) window.clearTimeout(hoverCloseTimerRef.current);
    };
  }, []);

  // Track playback timer
  useEffect(() => {
    if (!isPlaying) return;
    const current = ISLAND_TRACKS[trackIndex] ?? ISLAND_TRACKS[0];
    const id = window.setInterval(() => {
      setElapsedSec((prev) => {
        if (prev + 1 >= current.durationSec) {
          if (repeat) return 0;
          setTrackIndex((idx) =>
            shuffle
              ? (idx + 1 + Math.floor(Math.random() * (ISLAND_TRACKS.length - 1))) %
                ISLAND_TRACKS.length
              : (idx + 1) % ISLAND_TRACKS.length,
          );
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlaying, trackIndex, repeat, shuffle]);

  const showAlert = (title: string, kind: 'timer' | 'reminder') => {
    if (soundEnabledRef.current) {
      if (kind === 'timer') playTimerCompleteSound();
      else playReminderSound();
    }
    setAlertPulse(title);
    onNotify?.(title);
    window.setTimeout(() => {
      setAlertPulse((curr) => (curr === title ? null : curr));
    }, 4500);
  };

  // Pomodoro timer countdown + Web Audio chime on completion
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          showAlert(
            timerMode === 'focus'
              ? `Фокус ${focusMin}м завершён — пора отдохнуть!`
              : `Пауза ${breakMin}м окончена — можно продолжать!`,
            'timer',
          );
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, timerMode, focusMin, breakMin]);

  // Automatic scheduled HH:MM reminder check every 15s
  useEffect(() => {
    const checkReminders = () => {
      const now = new Date();
      const hhmm = formatNowTime();
      const dayKey = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
      for (const rem of persisted.reminders) {
        if (rem.done) continue;
        if (rem.time !== hhmm) continue;
        const guard = `${dayKey}:${rem.id}:${hhmm}`;
        if (triggeredRemindersRef.current.has(guard)) continue;
        triggeredRemindersRef.current.add(guard);
        showAlert(`Напоминание ${rem.time}: ${rem.title}`, 'reminder');
      }
    };
    checkReminders();
    const id = window.setInterval(checkReminders, 15000);
    return () => window.clearInterval(id);
  }, [persisted.reminders]);

  // Browser hardware + FPS sensor loop
  useEffect(() => {
    if (!liveTick) return;
    let frames = 0;
    let rafId = 0;
    let lastTime = performance.now();

    const measure = (now: number) => {
      frames++;
      if (now - lastTime >= 1000) {
        setFps(Math.min(240, Math.max(24, Math.round((frames * 1000) / (now - lastTime)))));
        frames = 0;
        lastTime = now;
      }
      rafId = requestAnimationFrame(measure);
    };
    rafId = requestAnimationFrame(measure);

    const sampleId = window.setInterval(() => {
      const t = Date.now() / 1000;
      setCpuPct(Math.round(20 + Math.sin(t * 0.8) * 7 + Math.cos(t * 0.3) * 3));
      setGpuPct(Math.round(16 + Math.cos(t * 0.6) * 5));

      const nav = navigator as Navigator & { deviceMemory?: number };
      const perf = performance as Performance & {
        memory?: { usedJSHeapSize: number; jsHeapSizeLimit: number };
      };
      const totalGb = nav.deviceMemory ?? 8;
      if (perf.memory && perf.memory.jsHeapSizeLimit > 0) {
        const usedGb = Math.max(0.4, Math.min(totalGb, perf.memory.usedJSHeapSize / 1024 ** 3 + 1.8));
        setRamPct(Math.round((usedGb / totalGb) * 100));
        setRamLabel(`${usedGb.toFixed(1)}/${totalGb} ГБ`);
      } else {
        const simGb = 2.0 + Math.sin(t * 0.35) * 0.2;
        setRamPct(Math.round((simGb / totalGb) * 100));
        setRamLabel(`${simGb.toFixed(1)}/${totalGb} ГБ`);
      }
    }, 1500);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearInterval(sampleId);
    };
  }, [liveTick]);

  // Fetch real weather via Open-Meteo when Weather tab is opened or city changes
  useEffect(() => {
    if (!expanded || activeTab !== 'weather') return;
    let cancelled = false;
    const fetchWeather = async () => {
      setLoadingWeather(true);
      try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${activeCity.lat}&longitude=${activeCity.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('weather fetch failed');
        const data = (await res.json()) as {
          current?: {
            temperature_2m?: number;
            apparent_temperature?: number;
            relative_humidity_2m?: number;
            wind_speed_10m?: number;
            weather_code?: number;
          };
        };
        if (cancelled || !data.current) return;
        setWeather({
          temp: Math.round(data.current.temperature_2m ?? activeCity.fallbackTemp),
          feelsLike: Math.round(data.current.apparent_temperature ?? activeCity.fallbackFeels),
          windKmh: Math.round(data.current.wind_speed_10m ?? activeCity.fallbackWind),
          humidity: Math.round(data.current.relative_humidity_2m ?? activeCity.fallbackHumidity),
          condition: getWeatherDescriptionRu(data.current.weather_code ?? 2),
          live: true,
        });
      } catch {
        if (!cancelled) {
          setWeather({
            temp: activeCity.fallbackTemp,
            feelsLike: activeCity.fallbackFeels,
            windKmh: activeCity.fallbackWind,
            humidity: activeCity.fallbackHumidity,
            condition: activeCity.fallbackCondition,
            live: false,
          });
        }
      } finally {
        if (!cancelled) setLoadingWeather(false);
      }
    };
    fetchWeather();
    return () => {
      cancelled = true;
    };
  }, [expanded, activeTab, activeCity]);

  const currentTrack = ISLAND_TRACKS[trackIndex] ?? ISLAND_TRACKS[0];
  const spotifyChannel = persisted.mixer.find((c) => c.id === 'spotify') ?? persisted.mixer[0];

  const copyText = (text: string) => {
    try {
      navigator.clipboard?.writeText(text);
    } catch {}
    setPersisted((p) => {
      const exists = p.clipboard.some((item) => item.text === text);
      if (exists) return p;
      return {
        ...p,
        clipboard: [
          { id: `clp-${Date.now()}`, text, pinned: false, createdAt: Date.now() },
          ...p.clipboard,
        ].slice(0, 18),
      };
    });
    onNotify?.(`Скопировано: ${text.slice(0, 32)}`);
  };

  const timerTotal = timerMode === 'focus' ? focusMin * 60 : breakMin * 60;
  const pomodoroActive = timerRunning || remainingSec < timerTotal;
  const pomodoroProgress = timerTotal > 0 ? Math.max(0, Math.min(1, (timerTotal - remainingSec) / timerTotal)) : 0;
  const pomodoroRemainingRatio = 1 - pomodoroProgress;
  const pomoColor = timerMode === 'focus' ? theme.domains.peach.container : theme.domains.sage.container;
  const pomoInk = timerMode === 'focus' ? theme.domains.peach.onContainer : theme.domains.sage.onContainer;

  const miniR = 8.5;
  const miniC = 2 * Math.PI * miniR;
  const miniDashOffset = miniC * (1 - pomodoroRemainingRatio);

  // Resolve what collapsed pill/notch should show based on user's priority order
  const collapsedActivity = useMemo(
    () =>
      resolveCollapsedActivity(prefs, {
        hasAlert: Boolean(alertPulse),
        hasPomodoro: pomodoroActive && prefs.timerPlacement !== 'floating',
        isPlaying,
        hasMedia: true,
      }),
    [prefs, alertPulse, pomodoroActive, isPlaying],
  );

  const formattedClock = useMemo(() => {
    const h = String(clockText.getHours()).padStart(2, '0');
    const m = String(clockText.getMinutes()).padStart(2, '0');
    if (!prefs.showSecondsInClock) return `${h}:${m}`;
    const s = String(clockText.getSeconds()).padStart(2, '0');
    return `${h}:${m}:${s}`;
  }, [clockText, prefs.showSecondsInClock]);

  const handleMouseEnter = () => {
    if (hoverCloseTimerRef.current) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
    if (prefs.hoverToExpand && !expanded) {
      openPanel();
    }
  };

  const handleMouseLeave = () => {
    if (prefs.hoverToExpand && expanded && !persisted.pinned) {
      hoverCloseTimerRef.current = window.setTimeout(() => setExpanded(false), 320);
    }
  };

  const handleChangeDurations = (nextFocus: number, nextBreak: number) => {
    const f = sanitizeDurationMin(nextFocus, 25);
    const b = Math.min(60, sanitizeDurationMin(nextBreak, 5));
    onChangePrefs({ timerFocusMin: f, timerBreakMin: b });
    if (!timerRunning) {
      setRemainingSec(timerMode === 'focus' ? f * 60 : b * 60);
    }
  };

  const handleToggleTimerPlacement = () => {
    const nextPlacement = prefs.timerPlacement === 'floating' ? 'island' : 'floating';
    onChangePrefs({ timerPlacement: nextPlacement });
    onNotify?.(
      nextPlacement === 'floating'
        ? 'Таймер откреплён — перетащите его на своё место'
        : 'Таймер возвращён в островок',
    );
  };

  const renderEqualizer = () => {
    if (prefs.equalizerStyle === 'wave') {
      return (
        <svg viewBox="0 0 28 14" className="w-7 h-3.5 shrink-0" aria-hidden="true">
          <path
            d={
              isPlaying
                ? `M 1 7 Q 5 ${2 + Math.sin(elapsedSec * 3) * 4}, 9 7 T 17 7 T 25 7`
                : 'M 1 7 L 27 7'
            }
            fill="none"
            stroke={currentTrack.accent}
            strokeWidth="2"
            strokeLinecap="round"
            style={{ transition: 'd 200ms ease' }}
          />
        </svg>
      );
    }
    if (prefs.equalizerStyle === 'dots') {
      return (
        <span className="flex items-center gap-[3px] h-3 shrink-0" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className={`h-1.5 w-1.5 rounded-full ${isPlaying ? 'eq-dot-live' : ''}`}
              style={{
                backgroundColor: currentTrack.accent,
                opacity: isPlaying ? 0.95 : 0.45,
                animationDelay: `${i * 0.12}s`,
              }}
            />
          ))}
        </span>
      );
    }
    return (
      <span className="flex items-end gap-[2px] h-3 shrink-0" aria-hidden="true">
        {[0.5, 0.9, 0.6, 1].map((base, i) => {
          const h = isPlaying
            ? Math.round((0.35 + Math.abs(Math.sin(elapsedSec * 2 + i * 1.1)) * 0.65) * 100)
            : Math.round(base * 45);
          return (
            <span
              key={i}
              className="w-[2.5px] rounded-full transition-all duration-300"
              style={{ height: `${h}%`, backgroundColor: currentTrack.accent }}
            />
          );
        })}
      </span>
    );
  };

  // Concave corner ears for macOS / iPhone-style hardware Notch
  const renderNotchEars = () => {
    if (!isNotch) return null;
    return (
      <>
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          aria-hidden="true"
          className="pointer-events-none absolute top-0 -left-[15px]"
        >
          <path d="M16 0 L0 0 A16 16 0 0 1 16 16 Z" fill={theme.islandBg} />
        </svg>
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          aria-hidden="true"
          className="pointer-events-none absolute top-0 -right-[15px]"
        >
          <path d="M0 0 L16 0 A16 16 0 0 0 0 16 Z" fill={theme.islandBg} />
        </svg>
      </>
    );
  };

  const collapsedBorderColor =
    collapsedActivity === 'pomodoro'
      ? pomoColor
      : collapsedActivity === 'alert'
        ? theme.accent
        : theme.islandBorder;

  const alignClass =
    prefs.align === 'left'
      ? 'left-4 sm:left-6'
      : prefs.align === 'right'
        ? 'right-4 sm:right-6'
        : 'left-1/2 -translate-x-1/2';

  const containerPositionClass = isNotch
    ? `fixed top-0 ${alignClass} z-[90] flex flex-col items-center max-w-[96vw] transition-all duration-300`
    : `fixed ${alignClass} z-[90] flex flex-col items-center max-w-[96vw] transition-all duration-300`;

  const expandedMaxW =
    prefs.widthPreset === 'compact'
      ? 'w-[min(94vw,640px)]'
      : prefs.widthPreset === 'wide'
        ? 'w-[min(96vw,880px)]'
        : 'w-[min(94vw,760px)]';

  const hexToRgba = (hex: string, alpha: number) => {
    const clean = hex.replace('#', '');
    if (clean.length !== 6) return hex;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${Math.max(0.5, Math.min(1, alpha))})`;
  };

  const islandSurfaceBg = hexToRgba(theme.islandBg, (prefs.opacityPct ?? 94) / 100);
  const trackProgressRatio = Math.min(1, Math.max(0, elapsedSec / currentTrack.durationSec));

  const handleWheelOnPill = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!prefs.wheelVolume) return;
    e.preventDefault();
    const step = e.deltaY < 0 ? 5 : -5;
    setPersisted((p) => ({
      ...p,
      mixer: p.mixer.map((ch) => {
        if (ch.id !== 'spotify') return ch;
        const nextVol = Math.max(0, Math.min(100, ch.volume + step));
        return { ...ch, volume: nextVol, muted: nextVol === 0 };
      }),
    }));
  };

  const handleDoubleClickPill = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefs.doubleClickAction === 'none') return;
    e.stopPropagation();
    if (prefs.doubleClickAction === 'toggle_play') setIsPlaying((p) => !p);
    else if (prefs.doubleClickAction === 'next_track') {
      setTrackIndex((idx) => (idx + 1) % ISLAND_TRACKS.length);
      setElapsedSec(0);
    } else if (prefs.doubleClickAction === 'open_timer') {
      openPanel('timer');
    }
  };

  const collapsedShellClass = isNotch
    ? 'relative flex h-[48px] items-center justify-center gap-2.5 rounded-b-[24px] px-4 cursor-pointer hover:brightness-110 transition-all duration-300 max-w-[94vw]'
    : 'relative overflow-visible group flex min-h-[46px] items-center gap-2.5 rounded-full pl-1.5 pr-3.5 py-1 cursor-pointer hover:brightness-110 transition-all duration-300 max-w-[94vw]';

  const islandTopPx = isNotch
    ? 0
    : prefs.monitorEdgeAnchor
      ? Math.max(0, prefs.topOffsetPx ?? 6)
      : 62 + (prefs.topOffsetPx ?? 8);

  if (!visible) {
    if (prefs.timerPlacement === 'floating' && !(isFullscreen && prefs.autoHideFullscreen)) {
      return (
        <FloatingTimerWidget
          mode={timerMode}
          remainingSec={remainingSec}
          totalSec={timerTotal}
          running={timerRunning}
          position={prefs.timerFloatingPos}
          theme={theme}
          onMove={(pos) => onChangePrefs({ timerFloatingPos: pos })}
          onToggleRunning={() => setTimerRunning((r) => !r)}
          onReset={() => {
            setTimerRunning(false);
            setRemainingSec(timerMode === 'focus' ? focusMin * 60 : breakMin * 60);
          }}
          onSwitchMode={(nextMode) => {
            setTimerMode(nextMode);
            setTimerRunning(false);
            setRemainingSec(nextMode === 'focus' ? focusMin * 60 : breakMin * 60);
          }}
          onDockToIsland={() => {
            onChangePrefs({ timerPlacement: 'island' });
            onNotify?.('Таймер возвращён в островок');
          }}
        />
      );
    }
    return null;
  }

  return (
    <>
      <div
        ref={rootRef}
        data-testid="dynamic-island"
        data-style={prefs.style}
        data-anchor={prefs.monitorEdgeAnchor ? 'monitor' : 'app'}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className={containerPositionClass}
        style={{
          top: `${islandTopPx}px`,
        }}
      >
        {!expanded ? (
          <div
            role="button"
            tabIndex={0}
            data-testid={collapsedActivity === 'pomodoro' ? 'collapsed-pomodoro-pill' : 'collapsed-island-pill'}
            onClick={() => openPanel(collapsedActivity === 'pomodoro' ? 'timer' : undefined)}
            onDoubleClick={handleDoubleClickPill}
            onWheel={handleWheelOnPill}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openPanel(collapsedActivity === 'pomodoro' ? 'timer' : undefined);
              }
            }}
            aria-label={isNotch ? 'Открыть Notch' : 'Открыть Dynamic Island'}
            title={`${isNotch ? 'Notch' : 'Dynamic Island'} (Ctrl+Space)`}
            className={`${animClass} ${collapsedShellClass}`}
            style={{
              backgroundColor: islandSurfaceBg,
              backdropFilter: prefs.blurPx > 0 ? `blur(${prefs.blurPx}px)` : undefined,
              WebkitBackdropFilter: prefs.blurPx > 0 ? `blur(${prefs.blurPx}px)` : undefined,
              borderColor: collapsedBorderColor,
              borderWidth: isNotch ? undefined : `${prefs.borderWidthPx ?? 1}px`,
              borderStyle: isNotch ? undefined : 'solid',
              minWidth: isNotch ? `${prefs.notchWidthPx}px` : undefined,
            }}
          >
            {renderNotchEars()}

            {collapsedActivity === 'pomodoro' && (
              <>
                <div className="relative flex h-7 w-7 shrink-0 items-center justify-center">
                  <svg viewBox="0 0 24 24" className="h-7 w-7 -rotate-90" aria-hidden="true">
                    <circle cx="12" cy="12" r={miniR} fill="none" stroke="#262A34" strokeWidth="2.6" />
                    <circle
                      cx="12"
                      cy="12"
                      r={miniR}
                      fill="none"
                      stroke={pomoColor}
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeDasharray={miniC}
                      strokeDashoffset={miniDashOffset}
                      style={{ transition: 'stroke-dashoffset 450ms cubic-bezier(0.22, 1, 0.36, 1)' }}
                    />
                  </svg>
                  <span
                    className={`absolute h-2 w-2 rounded-full ${timerRunning ? 'pomodoro-pulse' : ''}`}
                    style={{ backgroundColor: pomoColor }}
                  />
                </div>
                <div className="flex flex-col leading-none min-w-0 pr-1">
                  <span className="text-[9.5px] font-bold tracking-wide uppercase opacity-80" style={{ color: pomoColor }}>
                    {alertPulse ? 'Готово' : timerRunning ? (timerMode === 'focus' ? 'Фокус' : 'Пауза') : 'На паузе'}
                  </span>
                  <span className="font-mono text-[14px] font-bold text-[#F4ECE4] tabular-nums mt-0.5">
                    {formatMmSs(remainingSec)}
                  </span>
                </div>
                {prefs.collapsedEnabled.media && (
                  <>
                    <span className="h-5 w-px bg-[#2A2D36] shrink-0" aria-hidden="true" />
                    <TrackCoverArt
                      track={currentTrack}
                      playing={isPlaying}
                      progress={trackProgressRatio}
                      sizePx={22}
                      shape={prefs.coverShape}
                      ringMode={prefs.coverRingMode === 'off' ? 'off' : 'progress'}
                      glowIntensity={Math.round(prefs.coverGlowIntensity * 0.6)}
                      spin={prefs.coverSpin}
                      interactive
                      onTogglePlay={() => setIsPlaying((p) => !p)}
                    />
                  </>
                )}
                {prefs.showEqInPill && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsPlaying((p) => !p);
                    }}
                    aria-label={isPlaying ? 'Пауза музыки' : 'Включить музыку'}
                    className="hidden sm:flex items-center px-0.5 shrink-0"
                    title={currentTrack.title}
                  >
                    {renderEqualizer()}
                  </button>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setTimerRunning((r) => !r);
                  }}
                  aria-label={timerRunning ? 'Поставить таймер на паузу' : 'Продолжить таймер'}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-transform active:scale-90 hover:brightness-105"
                  style={{ backgroundColor: pomoColor, color: pomoInk }}
                >
                  {timerRunning ? <Pause size={12} fill="currentColor" /> : <Play size={12} fill="currentColor" />}
                </button>
                <span
                  className="pointer-events-none absolute bottom-0 left-3 right-3 h-[2px] overflow-hidden rounded-full bg-white/10"
                  aria-hidden="true"
                >
                  <span
                    className="block h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.round(pomodoroProgress * 100)}%`,
                      backgroundColor: pomoColor,
                    }}
                  />
                </span>
              </>
            )}

            {collapsedActivity === 'alert' && (
              <>
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0 pomodoro-pulse"
                  style={{ backgroundColor: theme.accent }}
                />
                <span
                  className="text-[11.5px] font-bold truncate max-w-[260px]"
                  style={{ color: theme.accent }}
                >
                  {alertPulse ?? 'Нет новых напоминаний'}
                </span>
              </>
            )}

            {collapsedActivity === 'system' && (
              <>
                <Cpu size={14} style={{ color: theme.domains.sage.container }} className="shrink-0" />
                <span className="font-mono text-[11px] font-bold text-[#F4ECE4] tabular-nums">
                  CPU {cpuPct}%
                </span>
                <span className="h-3.5 w-px bg-[#2A2D36] shrink-0" aria-hidden="true" />
                <span className="font-mono text-[11px] font-semibold tabular-nums" style={{ color: theme.domains.sky.container }}>
                  RAM {ramPct}%
                </span>
                <span className="hidden sm:inline font-mono text-[10.5px] opacity-75 tabular-nums">
                  {Math.round(35 + gpuPct * 0.52)}°C
                </span>
              </>
            )}

            {collapsedActivity === 'clock' && (
              <>
                <div className="flex items-center gap-1.5 shrink-0 pl-1">
                  <Clock size={14} style={{ color: theme.accent }} className="shrink-0" />
                  <span className="font-mono text-[13px] font-bold text-[#F4ECE4] tabular-nums whitespace-nowrap">
                    {formattedClock}
                  </span>
                </div>
                {prefs.collapsedEnabled.media && (
                  <>
                    <span className="h-5 w-px bg-[#2A2D36] shrink-0" aria-hidden="true" />
                    <div className="flex items-center gap-2 min-w-0 shrink-0">
                      <TrackCoverArt
                        track={currentTrack}
                        playing={isPlaying}
                        progress={trackProgressRatio}
                        sizePx={24}
                        shape={prefs.coverShape}
                        ringMode={prefs.coverRingMode}
                        glowIntensity={Math.round(prefs.coverGlowIntensity * 0.7)}
                        spin={prefs.coverSpin}
                        interactive
                        onTogglePlay={() => setIsPlaying((p) => !p)}
                      />
                      <span className="hidden sm:inline text-[11px] font-semibold text-[#F4ECE4] truncate max-w-[120px]">
                        {currentTrack.title}
                      </span>
                      {prefs.showEqInPill && renderEqualizer()}
                    </div>
                  </>
                )}
                {!prefs.collapsedEnabled.media && prefs.showCpuInPill && (
                  <>
                    <span className="h-3.5 w-px bg-[#2A2D36] shrink-0" aria-hidden="true" />
                    <span className="font-mono text-[10.5px] font-bold tabular-nums shrink-0" style={{ color: theme.accent }}>
                      {cpuPct}%
                    </span>
                  </>
                )}
              </>
            )}

            {collapsedActivity === 'media' && (
              <>
                <TrackCoverArt
                  track={currentTrack}
                  playing={isPlaying}
                  progress={trackProgressRatio}
                  sizePx={28}
                  shape={prefs.coverShape}
                  ringMode={prefs.coverRingMode}
                  glowIntensity={prefs.coverGlowIntensity}
                  spin={prefs.coverSpin}
                  interactive
                  onTogglePlay={() => setIsPlaying((p) => !p)}
                />
                <div className="flex flex-col leading-tight min-w-0 pl-0.5 max-w-[140px] sm:max-w-[185px]">
                  <span className="text-[11.5px] font-semibold text-[#F4ECE4] truncate">
                    {currentTrack.title}
                  </span>
                  {prefs.showArtistInPill && (
                    <span className="text-[9.5px] text-[#D8D8DF]/65 truncate">
                      {currentTrack.artist}
                    </span>
                  )}
                </div>
                {prefs.showEqInPill && renderEqualizer()}
                {prefs.showCpuInPill && (
                  <>
                    <span className="h-3.5 w-px bg-[#2A2D36] shrink-0" aria-hidden="true" />
                    <span
                      className="font-mono text-[10.5px] font-bold tabular-nums shrink-0"
                      style={{ color: theme.accent }}
                    >
                      {cpuPct}%
                    </span>
                  </>
                )}
                {prefs.showMiniProgressInPill && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 left-4 right-4 h-[2px] overflow-hidden rounded-full bg-white/10"
                  >
                    <span
                      className="block h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.round(trackProgressRatio * 100)}%`,
                        backgroundColor: currentTrack.accent,
                      }}
                    />
                  </span>
                )}
              </>
            )}
          </div>
        ) : (
          /* Expanded Dynamic Island / Notch Panel */
          <section
            aria-label={isNotch ? 'Notch' : 'Dynamic Island'}
            className={`${animClass} relative ${expandedMaxW} p-3.5 pt-8 text-[#F4ECE4] ${
              isNotch ? 'rounded-b-[28px]' : ''
            }`}
            style={{
              backgroundColor: islandSurfaceBg,
              backdropFilter: prefs.blurPx > 0 ? `blur(${prefs.blurPx}px)` : undefined,
              WebkitBackdropFilter: prefs.blurPx > 0 ? `blur(${prefs.blurPx}px)` : undefined,
              borderColor: theme.islandBorder,
              borderWidth: isNotch ? undefined : `${prefs.borderWidthPx ?? 1}px`,
              borderStyle: isNotch ? undefined : 'solid',
              borderRadius: isNotch ? undefined : `${prefs.islandCornerRadius}px`,
            }}
          >
            {renderNotchEars()}

            {/* Header Tab Bar ordered & filtered by expandedPriority */}
            <div
              className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b"
              style={{ borderColor: theme.islandCardBorder }}
            >
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar min-w-0">
                {visibleTabIds.map((tabId) => {
                  const active = tabId === activeTab;
                  return (
                    <button
                      key={tabId}
                      type="button"
                      onClick={() => setActiveTab(tabId)}
                      aria-pressed={active}
                      className="rounded-full px-3.5 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 transition-all duration-150 active:scale-95"
                      style={{
                        backgroundColor: active ? theme.accent : 'transparent',
                        color: active ? theme.accentInk : 'rgba(216,216,223,0.82)',
                      }}
                    >
                      {EXPANDED_TAB_META[tabId].labelRu}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={onToggleSound}
                  aria-label={festive.soundEnabled ? 'Выключить звуки' : 'Включить звуки'}
                  title={festive.soundEnabled ? 'Звуки таймера и напоминаний вкл' : 'Звуки выкл'}
                  className="flex h-7 w-7 items-center justify-center rounded-full transition-colors"
                  style={{
                    backgroundColor: festive.soundEnabled ? theme.islandCardBg : '#222229',
                    color: festive.soundEnabled ? theme.accent : '#8E929E',
                  }}
                >
                  {festive.soundEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
                </button>
                {onOpenFestiveStudio && (
                  <button
                    type="button"
                    onClick={onOpenFestiveStudio}
                    aria-label="Новогоднее оформление островка"
                    title="Темы, снег и 60 видов декора"
                    className="flex h-7 w-7 items-center justify-center rounded-full transition-colors hover:brightness-110"
                    style={{ backgroundColor: theme.islandCardBg, color: theme.accent }}
                  >
                    <Sparkles size={13} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setPersisted((p) => ({ ...p, pinned: !p.pinned }))}
                  aria-label={persisted.pinned ? 'Открепить островок' : 'Закрепить островок'}
                  title={persisted.pinned ? 'Островок закреплён' : 'Закрепить открытым'}
                  className="flex h-7 w-7 items-center justify-center rounded-full transition-colors"
                  style={{
                    backgroundColor: persisted.pinned ? theme.accent : '#222229',
                    color: persisted.pinned ? theme.accentInk : '#D8D8DF',
                  }}
                >
                  {persisted.pinned ? <Pin size={13} /> : <PinOff size={13} />}
                </button>
                <button
                  type="button"
                  onClick={() => setExpanded(false)}
                  aria-label={isNotch ? 'Свернуть Notch' : 'Свернуть Dynamic Island'}
                  title="Свернуть (Esc / Ctrl+Space)"
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-[#222229] text-[#D8D8DF] hover:bg-[#2F2F38] hover:text-[#F4ECE4] transition-colors"
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            {/* Active Tab Body */}
            <div key={activeTab} className={`${animClass} max-h-[70vh] overflow-y-auto no-scrollbar`}>
              {activeTab === 'player' && (
                <IslandPlayerTab
                  tracks={ISLAND_TRACKS}
                  trackIndex={trackIndex}
                  isPlaying={isPlaying}
                  elapsedSec={elapsedSec}
                  shuffle={shuffle}
                  repeat={repeat}
                  likedIds={persisted.likedIds}
                  volume={spotifyChannel.volume}
                  muted={spotifyChannel.muted}
                  coverShape={prefs.coverShape}
                  coverSpin={prefs.coverSpin}
                  coverRingMode={prefs.coverRingMode}
                  coverGlowIntensity={prefs.coverGlowIntensity}
                  equalizerStyle={prefs.equalizerStyle}
                  onSelectTrack={(idx) => {
                    setTrackIndex(idx);
                    setElapsedSec(0);
                    setIsPlaying(true);
                  }}
                  onTogglePlay={() => setIsPlaying((p) => !p)}
                  onPrev={() => {
                    setTrackIndex((idx) => (idx - 1 + ISLAND_TRACKS.length) % ISLAND_TRACKS.length);
                    setElapsedSec(0);
                  }}
                  onNext={() => {
                    setTrackIndex((idx) => (idx + 1) % ISLAND_TRACKS.length);
                    setElapsedSec(0);
                  }}
                  onSeek={(sec) => setElapsedSec(sec)}
                  onToggleShuffle={() => setShuffle((s) => !s)}
                  onToggleRepeat={() => setRepeat((r) => !r)}
                  onToggleLike={(id) =>
                    setPersisted((p) => ({
                      ...p,
                      likedIds: p.likedIds.includes(id)
                        ? p.likedIds.filter((x) => x !== id)
                        : [...p.likedIds, id],
                    }))
                  }
                  onChangeVolume={(vol) =>
                    setPersisted((p) => ({
                      ...p,
                      mixer: p.mixer.map((ch) =>
                        ch.id === 'spotify' ? { ...ch, volume: vol, muted: vol === 0 } : ch,
                      ),
                    }))
                  }
                  onToggleMute={() =>
                    setPersisted((p) => ({
                      ...p,
                      mixer: p.mixer.map((ch) =>
                        ch.id === 'spotify' ? { ...ch, muted: !ch.muted } : ch,
                      ),
                    }))
                  }
                />
              )}

              {activeTab === 'timer' && (
                <IslandTimerTab
                  mode={timerMode}
                  remainingSec={remainingSec}
                  totalSec={timerTotal}
                  focusMin={focusMin}
                  breakMin={breakMin}
                  timerPlacement={prefs.timerPlacement}
                  running={timerRunning}
                  soundEnabled={festive.soundEnabled}
                  theme={theme}
                  alertBanner={alertPulse}
                  reminders={persisted.reminders}
                  notes={persisted.notes}
                  onSwitchMode={(nextMode) => {
                    setTimerMode(nextMode);
                    setTimerRunning(false);
                    setRemainingSec(nextMode === 'focus' ? focusMin * 60 : breakMin * 60);
                  }}
                  onChangeDurations={handleChangeDurations}
                  onTogglePlacement={handleToggleTimerPlacement}
                  onToggleRunning={() => setTimerRunning((r) => !r)}
                  onResetTimer={() => {
                    setTimerRunning(false);
                    setRemainingSec(timerMode === 'focus' ? focusMin * 60 : breakMin * 60);
                  }}
                  onToggleSound={onToggleSound}
                  onPreviewTimerSound={() => {
                    playTimerCompleteSound();
                    setAlertPulse('Проверка звука окончания таймера');
                  }}
                  onPreviewReminderSound={() => {
                    playReminderSound();
                    setAlertPulse('Проверка звука напоминания');
                  }}
                  onDismissBanner={() => setAlertPulse(null)}
                  onAddReminder={(title, time, description) =>
                    setPersisted((p) => ({
                      ...p,
                      reminders: [
                        ...p.reminders,
                        { id: `rem-${Date.now()}`, title, time, description, done: false },
                      ],
                    }))
                  }
                  onToggleReminder={(id) =>
                    setPersisted((p) => ({
                      ...p,
                      reminders: p.reminders.map((r) => (r.id === id ? { ...r, done: !r.done } : r)),
                    }))
                  }
                  onTestReminder={(rem) => {
                    showAlert(`${rem.time} · ${rem.title}`, 'reminder');
                  }}
                  onAddNote={(title, body) =>
                    setPersisted((p) => ({
                      ...p,
                      notes: [
                        { id: `note-${Date.now()}`, title, body, createdAt: Date.now() },
                        ...p.notes,
                      ],
                    }))
                  }
                  onDeleteNote={(id) =>
                    setPersisted((p) => ({
                      ...p,
                      notes: p.notes.filter((n) => n.id !== id),
                    }))
                  }
                />
              )}

              {activeTab === 'system' && (
                <IslandSystemTab
                  cpuPct={cpuPct}
                  cpuTemp={Math.round(38 + cpuPct * 0.48)}
                  gpuPct={gpuPct}
                  gpuTemp={Math.round(35 + gpuPct * 0.52)}
                  ramPct={ramPct}
                  ramLabel={ramLabel}
                  browser={env.browser}
                  os={env.os}
                  threads={env.threads}
                  fps={fps}
                  outputDevice={persisted.outputDevice}
                  mixer={persisted.mixer}
                  onChangeOutputDevice={(outputDevice) =>
                    setPersisted((p) => ({ ...p, outputDevice }))
                  }
                  onChangeChannelVolume={(id, volume) =>
                    setPersisted((p) => ({
                      ...p,
                      mixer: p.mixer.map((ch) =>
                        ch.id === id ? { ...ch, volume, muted: volume === 0 } : ch,
                      ),
                    }))
                  }
                  onToggleChannelMute={(id) =>
                    setPersisted((p) => ({
                      ...p,
                      mixer: p.mixer.map((ch) => (ch.id === id ? { ...ch, muted: !ch.muted } : ch)),
                    }))
                  }
                />
              )}

              {activeTab === 'weather' && (
                <IslandWeatherTab
                  selectedDate={selectedDate}
                  onSelectDate={setSelectedDate}
                  events={persisted.events}
                  onAddEvent={(date, time, title) =>
                    setPersisted((p) => ({
                      ...p,
                      events: [...p.events, { id: `evt-${Date.now()}`, date, time, title }],
                    }))
                  }
                  onDeleteEvent={(id) =>
                    setPersisted((p) => ({
                      ...p,
                      events: p.events.filter((e) => e.id !== id),
                    }))
                  }
                  cityId={persisted.cityId}
                  onSelectCity={(cityId) => setPersisted((p) => ({ ...p, cityId }))}
                  weather={weather}
                  loadingWeather={loadingWeather}
                />
              )}

              {activeTab === 'utilities' && (
                <IslandUtilitiesTab
                  clipboardItems={persisted.clipboard}
                  onCopyToClipboard={copyText}
                  onAddClipboard={(text) =>
                    setPersisted((p) => ({
                      ...p,
                      clipboard: [
                        { id: `clp-${Date.now()}`, text, pinned: false, createdAt: Date.now() },
                        ...p.clipboard,
                      ],
                    }))
                  }
                  onTogglePinClipboard={(id) =>
                    setPersisted((p) => ({
                      ...p,
                      clipboard: p.clipboard.map((item) =>
                        item.id === id ? { ...item, pinned: !item.pinned } : item,
                      ),
                    }))
                  }
                  onDeleteClipboard={(id) =>
                    setPersisted((p) => ({
                      ...p,
                      clipboard: p.clipboard.filter((item) => item.id !== id),
                    }))
                  }
                />
              )}
            </div>
          </section>
        )}

        {/* Festive garland / lights / tinsel / beads */}
        <FestiveDecorLayer
          festive={festive}
          width={expanded ? 736 : isNotch ? prefs.notchWidthPx : collapsedActivity === 'pomodoro' ? 320 : 210}
          heightClass={expanded ? 'h-6' : 'h-4'}
          className={`pointer-events-none absolute z-30 transition-opacity duration-300 opacity-100 ${
            expanded ? 'top-1 left-4 right-4' : '-bottom-3.5 left-4 right-4'
          }`}
        />
      </div>

      {/* Detached freely-draggable Pomodoro timer */}
      {prefs.timerPlacement === 'floating' && (
        <FloatingTimerWidget
          mode={timerMode}
          remainingSec={remainingSec}
          totalSec={timerTotal}
          running={timerRunning}
          position={prefs.timerFloatingPos}
          theme={theme}
          onMove={(pos) => onChangePrefs({ timerFloatingPos: pos })}
          onToggleRunning={() => setTimerRunning((r) => !r)}
          onReset={() => {
            setTimerRunning(false);
            setRemainingSec(timerMode === 'focus' ? focusMin * 60 : breakMin * 60);
          }}
          onSwitchMode={(nextMode) => {
            setTimerMode(nextMode);
            setTimerRunning(false);
            setRemainingSec(nextMode === 'focus' ? focusMin * 60 : breakMin * 60);
          }}
          onDockToIsland={() => {
            onChangePrefs({ timerPlacement: 'island' });
            onNotify?.('Таймер возвращён в островок');
          }}
        />
      )}
    </>
  );
};
