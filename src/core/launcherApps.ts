import { TileIconKey } from './catalog500';
import { ColorDomain } from './theme';

export type AppCategory = 'all' | 'games' | 'social' | 'media' | 'dev' | 'system';

export interface LauncherApp {
  id: string;
  name: string;
  subtitle: string;
  category: Exclude<AppCategory, 'all'>;
  domain: ColorDomain;
  icon: TileIconKey;
  command: string;
  aliases: string[];
  favorite?: boolean;
  /** Preview rows shown when the simulated desktop app window is opened */
  windowSummary: string[];
}

export const APP_CATEGORIES: Array<{ id: AppCategory; label: string }> = [
  { id: 'all', label: 'Все' },
  { id: 'games', label: 'Игры' },
  { id: 'social', label: 'Связь' },
  { id: 'media', label: 'Медиа' },
  { id: 'dev', label: 'Разработка' },
  { id: 'system', label: 'Система' },
];

export const DEFAULT_LAUNCHER_APPS: LauncherApp[] = [
  {
    id: 'app-spotify',
    name: 'Spotify',
    subtitle: 'Музыка · 320 kbps',
    category: 'media',
    domain: 'sage',
    icon: 'spotify',
    command: 'spotify --enable-features=UseOzonePlatform',
    aliases: ['спотифай', 'музыка', 'music', 'audio', 'трек'],
    favorite: true,
    windowSummary: ['Плейлист: Focus Lo-Fi Sessions', 'Выход: PipeWire 48kHz / 24-bit', 'Громкость: 64% · Эквалайзер включён'],
  },
  {
    id: 'app-discord',
    name: 'Discord',
    subtitle: 'Голос и серверы',
    category: 'social',
    domain: 'lavender',
    icon: 'discord',
    command: 'discord --use-tray-icon',
    aliases: ['дискорд', 'дс', 'чат', 'voice', 'голос'],
    favorite: true,
    windowSummary: ['Голосовой канал: #dev-room', 'Пинг до RTC: 28 ms (frankfurt)', 'Микрофон: Krisp Шумоподавление'],
  },
  {
    id: 'app-steam',
    name: 'Steam',
    subtitle: 'Игры · Proton 9',
    category: 'games',
    domain: 'sky',
    icon: 'steam',
    command: 'steam -silent',
    aliases: ['стим', 'игра', 'игры', 'game', 'games', 'gaming'],
    favorite: true,
    windowSummary: ['Библиотека: 142 игры · 8 установлены', 'Shader Pre-Caching: активен', 'FPS оверлей: MangoHud'],
  },
  {
    id: 'app-vpn',
    name: 'WireGuard VPN',
    subtitle: 'Защищённый туннель',
    category: 'system',
    domain: 'lavender',
    icon: 'wireguard',
    command: 'wg-quick up wg0',
    aliases: ['впн', 'vpn', 'wireguard', 'туннель', 'прокси', 'щит'],
    favorite: true,
    windowSummary: ['Узел: de-fra-04.wg (TLS 1.3)', 'Трафик: ↓ 4.2 MB/s · ↑ 1.1 MB/s', 'Задержка: 31 ms · Kill Switch включён'],
  },
  {
    id: 'app-browser',
    name: 'Browser',
    subtitle: 'Веб · 14 вкладок',
    category: 'system',
    domain: 'sky',
    icon: 'browser',
    command: 'chromium --enable-gpu-rasterization',
    aliases: ['браузер', 'хром', 'chrome', 'web', 'интернет', 'сайт'],
    favorite: true,
    windowSummary: ['Профиль: Основной (Wayland)', 'ОЗУ: 1.8 GB / 32 GB', 'Аппаратное ускорение: Vulkan'],
  },
  {
    id: 'app-vscode',
    name: 'VS Code',
    subtitle: 'Rust & TypeScript',
    category: 'dev',
    domain: 'sky',
    icon: 'vscode',
    command: 'code .',
    aliases: ['код', 'редактор', 'vscode', 'ide', 'разработка'],
    favorite: true,
    windowSummary: ['Проект: pixelpug-rs', 'rust-analyzer: готов', 'Ветка: main · 0 ошибок'],
  },
  {
    id: 'app-telegram',
    name: 'Telegram',
    subtitle: 'Сообщения и каналы',
    category: 'social',
    domain: 'sky',
    icon: 'telegram',
    command: 'telegram-desktop',
    aliases: ['телеграм', 'тг', 'tg', 'чат', 'мессенджер'],
    favorite: false,
    windowSummary: ['Непрочитанных диалогов: 3', 'Автозагрузка медиа: Wi-Fi', 'Локальный кэш: 420 MB'],
  },
  {
    id: 'app-docker',
    name: 'Docker',
    subtitle: 'Контейнеры · 4 active',
    category: 'dev',
    domain: 'sky',
    icon: 'docker',
    command: 'docker ps',
    aliases: ['докер', 'контейнер', 'сервер', 'containers'],
    favorite: false,
    windowSummary: ['postgres:16 — Up 3 days', 'redis:7 — Up 3 days', 'nginx:alpine — Up 12 hours'],
  },
  {
    id: 'app-obs',
    name: 'OBS Studio',
    subtitle: 'Запись · 1080p60',
    category: 'media',
    domain: 'graphite',
    icon: 'obs',
    command: 'obs --startreplaybuffer',
    aliases: ['обс', 'запись', 'стрим', 'stream', 'screen'],
    favorite: false,
    windowSummary: ['Кодировщик: NVENC H.264 / AV1', 'Битрейт: 12 000 kbps', 'Пропущено кадров: 0%'],
  },
  {
    id: 'app-obsidian',
    name: 'Obsidian',
    subtitle: 'База знаний · Vault',
    category: 'dev',
    domain: 'lavender',
    icon: 'obsidian',
    command: 'obsidian',
    aliases: ['обсидиан', 'заметки', 'notes', 'wiki'],
    favorite: false,
    windowSummary: ['Хранилище: System Docs', 'Заметок: 318 файлов Markdown', 'Синхронизация: локальный Git'],
  },
  {
    id: 'app-terminal',
    name: 'Terminal',
    subtitle: 'zsh · Ghostty',
    category: 'dev',
    domain: 'amber',
    icon: 'terminal',
    command: 'ghostty',
    aliases: ['терминал', 'консоль', 'shell', 'bash', 'zsh', 'powershell'],
    favorite: true,
    windowSummary: ['Сессия: zsh 5.9 (pts/0)', 'Шрифт: JetBrains Mono 13px', 'Аптайм: 4ч 22м'],
  },
  {
    id: 'app-files',
    name: 'Files',
    subtitle: 'Файловый менеджер',
    category: 'system',
    domain: 'cream',
    icon: 'folder',
    command: 'nautilus ~',
    aliases: ['файлы', 'проводник', 'папки', 'explorer', 'home'],
    favorite: false,
    windowSummary: ['/home/user · 640 GB свободно', 'Закладки: Projects, Downloads, Docs', 'Индексация: активна'],
  },
];

export function filterLauncherApps(
  apps: LauncherApp[],
  category: AppCategory,
  query: string,
): LauncherApp[] {
  const q = query.trim().toLowerCase();
  return apps.filter((app) => {
    if (category !== 'all' && app.category !== category) return false;
    if (!q) return true;
    const hay = `${app.name} ${app.subtitle} ${app.command} ${app.aliases.join(' ')}`.toLowerCase();
    return hay.includes(q);
  });
}

export function findLauncherAppByWidget(
  title: string,
  apps: LauncherApp[],
): LauncherApp | undefined {
  const t = title.toLowerCase();
  return apps.find(
    (a) =>
      a.name.toLowerCase() === t ||
      (t.includes('vpn') && a.id === 'app-vpn') ||
      (t.includes('game') && a.id === 'app-steam') ||
      (t.includes('steam') && a.id === 'app-steam') ||
      (t.includes('spotify') && a.id === 'app-spotify') ||
      (t.includes('discord') && a.id === 'app-discord') ||
      (t.includes('browser') && a.id === 'app-browser') ||
      (t.includes('terminal') && a.id === 'app-terminal') ||
      (t.includes('shell') && a.id === 'app-terminal') ||
      (t.includes('files') && a.id === 'app-files'),
  );
}
