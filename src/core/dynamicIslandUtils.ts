export interface IslandTrack {
  id: string;
  title: string;
  artist: string;
  source: string;
  durationSec: number;
  accent: string;
  ink: string;
  coverPattern: 'bars' | 'rings' | 'blocks' | 'wave';
}

export interface IslandReminder {
  id: string;
  time: string;
  title: string;
  description: string;
  done: boolean;
}

export interface IslandNote {
  id: string;
  title: string;
  body: string;
  createdAt: number;
}

export interface IslandNotification {
  id: string;
  title: string;
  body: string;
  time: string;
  category: 'system' | 'reminder' | 'timer' | 'app';
  read: boolean;
}

export interface IslandCalendarEvent {
  id: string;
  date: string; // YYYY-MM-DD
  time: string;
  title: string;
}

export interface IslandClipboardItem {
  id: string;
  text: string;
  pinned: boolean;
  createdAt: number;
}

export interface IslandMixerChannel {
  id: string;
  label: string;
  volume: number; // 0..100
  muted: boolean;
}

export interface IslandWeatherCity {
  id: 'kyiv' | 'warsaw' | 'berlin';
  name: string;
  lat: number;
  lon: number;
  fallbackTemp: number;
  fallbackFeels: number;
  fallbackWind: number;
  fallbackHumidity: number;
  fallbackCondition: string;
}

export const ISLAND_TRACKS: IslandTrack[] = [
  {
    id: 'trk-1',
    title: 'Night Compile',
    artist: 'Lo-Fi Kernel',
    source: 'Spotify · PipeWire',
    durationSec: 222,
    accent: '#D5C8F2',
    ink: '#261847',
    coverPattern: 'rings',
  },
  {
    id: 'trk-2',
    title: 'Sage Signal',
    artist: 'Zero Latency',
    source: 'Local FLAC · WASAPI',
    durationSec: 196,
    accent: '#B8D8BA',
    ink: '#18331D',
    coverPattern: 'bars',
  },
  {
    id: 'trk-3',
    title: 'Warm Terminal',
    artist: 'Rust & Coffee',
    source: 'Spotify · PipeWire',
    durationSec: 248,
    accent: '#F5DFB0',
    ink: '#3D2D04',
    coverPattern: 'blocks',
  },
  {
    id: 'trk-4',
    title: 'Amber Dusk',
    artist: 'Pixel Synth',
    source: 'MPD · ALSA',
    durationSec: 210,
    accent: '#F4C5B4',
    ink: '#471C10',
    coverPattern: 'wave',
  },
];

export const WEATHER_CITIES: IslandWeatherCity[] = [
  {
    id: 'kyiv',
    name: 'Киев',
    lat: 50.4501,
    lon: 30.5234,
    fallbackTemp: 2,
    fallbackFeels: 0,
    fallbackWind: 14,
    fallbackHumidity: 72,
    fallbackCondition: 'Переменная облачность',
  },
  {
    id: 'warsaw',
    name: 'Варшава',
    lat: 52.2297,
    lon: 21.0122,
    fallbackTemp: 1,
    fallbackFeels: -2,
    fallbackWind: 18,
    fallbackHumidity: 76,
    fallbackCondition: 'Облачно',
  },
  {
    id: 'berlin',
    name: 'Берлин',
    lat: 52.52,
    lon: 13.405,
    fallbackTemp: 4,
    fallbackFeels: 1,
    fallbackWind: 16,
    fallbackHumidity: 68,
    fallbackCondition: 'Лёгкий ветер',
  },
];

export const DEFAULT_REMINDERS: IslandReminder[] = [
  {
    id: 'rem-1',
    time: '15:30',
    title: 'Сделать разминку',
    description: 'Отдохни от монитора на 5 минут',
    done: false,
  },
  {
    id: 'rem-2',
    time: '18:00',
    title: 'Запустить релизную сборку',
    description: 'Проверить модули после рефакторинга',
    done: false,
  },
];

export const DEFAULT_NOTES: IslandNote[] = [
  {
    id: 'note-1',
    title: 'Идеи для островка',
    body: 'Добавить горячую клавишу Ctrl+Space для быстрого переключения.',
    createdAt: Date.now() - 3600_000,
  },
  {
    id: 'note-2',
    title: 'Шпаргалка Rust',
    body: 'cargo run — запустить проект\ncargo test — прогнать тесты',
    createdAt: Date.now() - 7200_000,
  },
];

export const DEFAULT_NOTIFICATIONS: IslandNotification[] = [
  {
    id: 'ntf-1',
    title: 'Система готова',
    body: 'Динамический островок синхронизирован с телеметрией дашборда.',
    time: 'Сейчас',
    category: 'system',
    read: false,
  },
  {
    id: 'ntf-2',
    title: 'Напоминание на сегодня',
    body: '15:30 · Сделать разминку — отдохни от монитора.',
    time: '5 мин назад',
    category: 'reminder',
    read: false,
  },
];

export const DEFAULT_CALENDAR_EVENTS: IslandCalendarEvent[] = [
  {
    id: 'evt-1',
    date: '2026-12-21',
    time: '14:00',
    title: 'Тестирование Notch на Windows & Linux',
  },
  {
    id: 'evt-2',
    date: '2026-12-21',
    time: '19:00',
    title: 'Созвон с друзьями в Discord',
  },
];

export const DEFAULT_CLIPBOARD: IslandClipboardItem[] = [
  {
    id: 'clp-1',
    text: 'cargo run --release',
    pinned: true,
    createdAt: Date.now() - 60_000,
  },
  {
    id: 'clp-2',
    text: 'https://rustup.rs/',
    pinned: false,
    createdAt: Date.now() - 180_000,
  },
];

export const DEFAULT_MIXER: IslandMixerChannel[] = [
  { id: 'master', label: 'Всё устройство', volume: 72, muted: false },
  { id: 'spotify', label: 'Spotify / Плеер', volume: 80, muted: false },
  { id: 'discord', label: 'Discord', volume: 65, muted: false },
  { id: 'browser', label: 'Браузер', volume: 54, muted: false },
  { id: 'games', label: 'Игры', volume: 60, muted: false },
];

export function formatMmSs(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatNowTime(date: Date = new Date()): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

export function formatDateKey(year: number, monthIndex0: number, day: number): string {
  return `${year}-${String(monthIndex0 + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export const MONTHS_RU = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
];

export function getWeatherDescriptionRu(wmoCode: number): string {
  if (wmoCode === 0) return 'Ясно';
  if (wmoCode === 1 || wmoCode === 2) return 'Переменная облачность';
  if (wmoCode === 3) return 'Пасмурно';
  if (wmoCode === 45 || wmoCode === 48) return 'Туман';
  if (wmoCode >= 51 && wmoCode <= 57) return 'Морось';
  if (wmoCode >= 61 && wmoCode <= 67) return 'Дождь';
  if (wmoCode >= 71 && wmoCode <= 77) return 'Снег';
  if (wmoCode >= 80 && wmoCode <= 82) return 'Ливень';
  if (wmoCode >= 85 && wmoCode <= 86) return 'Снегопад';
  if (wmoCode >= 95) return 'Гроза';
  return 'Облачно';
}

export function sortClipboardItems(items: IslandClipboardItem[]): IslandClipboardItem[] {
  return [...items].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.createdAt - a.createdAt;
  });
}

/**
 * Safe recursive-descent arithmetic evaluator (no eval / new Function).
 * Supports +, -, *, /, %, parentheses, unary minus, unicode × ÷ −, and decimals.
 */
export function evaluateExpression(rawInput: string): { ok: true; value: string } | { ok: false; error: string } {
  const normalized = rawInput
    .replaceAll('×', '*')
    .replaceAll('÷', '/')
    .replaceAll('−', '-')
    .replaceAll(',', '.')
    .replace(/\s+/g, '');

  if (!normalized) {
    return { ok: true, value: '0' };
  }

  if (!/^[0-9+\-*/%().]+$/.test(normalized)) {
    return { ok: false, error: 'Ошибка' };
  }

  let pos = 0;

  const peek = () => normalized[pos];
  const consume = () => normalized[pos++];

  const parseNumber = (): number => {
    const start = pos;
    let seenDot = false;
    while (pos < normalized.length) {
      const ch = normalized[pos];
      if (ch >= '0' && ch <= '9') {
        pos++;
      } else if (ch === '.' && !seenDot) {
        seenDot = true;
        pos++;
      } else {
        break;
      }
    }
    const token = normalized.slice(start, pos);
    if (!token || token === '.') {
      throw new Error('Invalid number');
    }
    return Number(token);
  };

  const parseFactor = (): number => {
    if (peek() === '+') {
      consume();
      return parseFactor();
    }
    if (peek() === '-') {
      consume();
      return -parseFactor();
    }
    if (peek() === '(') {
      consume();
      const val = parseExpression();
      if (peek() !== ')') throw new Error('Missing closing parenthesis');
      consume();
      return val;
    }
    return parseNumber();
  };

  const parseTerm = (): number => {
    let left = parseFactor();
    while (peek() === '*' || peek() === '/' || peek() === '%') {
      const op = consume();
      const right = parseFactor();
      if (op === '*') left *= right;
      else if (op === '/') {
        if (right === 0) throw new Error('Division by zero');
        left /= right;
      } else {
        if (right === 0) throw new Error('Modulo by zero');
        left %= right;
      }
    }
    return left;
  };

  const parseExpression = (): number => {
    let left = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = consume();
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  };

  try {
    const result = parseExpression();
    if (pos !== normalized.length || !Number.isFinite(result)) {
      return { ok: false, error: 'Ошибка' };
    }
    const rounded = Math.round(result * 1e10) / 1e10;
    return { ok: true, value: String(rounded) };
  } catch {
    return { ok: false, error: 'Ошибка' };
  }
}

export function getMonthCalendarCells(year: number, monthIndex0: number): Array<number | null> {
  const firstDayJs = new Date(year, monthIndex0, 1).getDay(); // 0=Sun..6=Sat
  const offsetMon = (firstDayJs + 6) % 7; // 0=Mon..6=Sun
  const daysInMonth = new Date(year, monthIndex0 + 1, 0).getDate();
  const cells: Array<number | null> = [];
  for (let i = 0; i < offsetMon; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export function detectBrowserEnvironment(): { browser: string; os: string; threads: number } {
  if (typeof navigator === 'undefined') {
    return { browser: 'Desktop', os: 'Linux / Windows', threads: 4 };
  }
  const ua = navigator.userAgent;
  let browser = 'Browser';
  if (ua.includes('Edg/')) browser = 'Edge';
  else if (ua.includes('OPR/')) browser = 'Opera';
  else if (ua.includes('Firefox/')) browser = 'Firefox';
  else if (ua.includes('Chrome/')) browser = 'Chrome';
  else if (ua.includes('Safari/')) browser = 'Safari';

  let os = 'Desktop OS';
  if (ua.includes('Windows NT 10')) os = 'Windows 10/11';
  else if (ua.includes('Windows')) os = 'Windows';
  else if (ua.includes('Mac OS X')) os = 'macOS';
  else if (ua.includes('Linux')) os = 'Linux';
  else if (ua.includes('Android')) os = 'Android';

  return {
    browser,
    os,
    threads: navigator.hardwareConcurrency || 4,
  };
}
