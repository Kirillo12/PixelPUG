import React from 'react';
import {
  Activity,
  AlertTriangle,
  BatteryCharging,
  Bell,
  Bluetooth,
  Bookmark,
  Braces,
  Calendar,
  Camera,
  Check,
  ClipboardList,
  Clock,
  Code2,
  Cpu,
  Download,
  Eye,
  Fan,
  FileText,
  Folder,
  Gamepad2,
  Gauge,
  Globe,
  HardDrive,
  Hash,
  Headphones,
  Home,
  Hourglass,
  Keyboard,
  Link2,
  Lock,
  MemoryStick,
  MessageSquare,
  Mic,
  MicOff,
  Monitor,
  Moon,
  Mouse,
  Music2,
  Plus,
  Power,
  RefreshCw,
  Search,
  Settings,
  Shield,
  Sparkles,
  Sun,
  Terminal,
  Thermometer,
  Timer,
  Upload,
  Volume2,
  VolumeX,
  Wifi,
  Zap,
} from 'lucide-react';
import { TileIconKey } from '../core/catalog500';

interface Props {
  name: TileIconKey;
  size?: number;
  color: string;
  strokeWidth?: number;
}

export const TileIcon: React.FC<Props> = ({ name, size = 18, color, strokeWidth = 2 }) => {
  // Authentic recognizable brand vector marks (monochrome on_container for strict Material You contrast)
  if (name === 'spotify') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill={color} fillOpacity="0.16" stroke={color} strokeWidth="1.75" />
        <path
          d="M7.2 9.4c3.4-1 7-.7 9.9.9M7.9 12.6c2.8-.8 5.7-.5 8.1.8M8.6 15.6c2.1-.6 4.4-.4 6.2.6"
          stroke={color}
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (name === 'discord') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M19.27 5.33A16.7 16.7 0 0 0 15.14 4c-.18.32-.39.75-.53 1.09a15.4 15.4 0 0 0-5.22 0A11 11 0 0 0 8.85 4a16.6 16.6 0 0 0-4.13 1.33C2.1 9.25 1.39 13.07 1.74 16.84a16.9 16.9 0 0 0 5.07 2.57c.41-.56.77-1.15 1.08-1.78-.59-.22-1.16-.5-1.7-.82l.41-.32c3.28 1.52 6.84 1.52 10.08 0l.42.32c-.54.32-1.11.6-1.71.82.31.63.67 1.22 1.08 1.78a16.8 16.8 0 0 0 5.07-2.57c.42-4.37-.71-8.16-2.27-11.51ZM8.68 14.53c-.98 0-1.79-.9-1.79-2s.79-2 1.79-2c1 0 1.8.9 1.79 2 0 1.1-.79 2-1.79 2Zm6.64 0c-.98 0-1.79-.9-1.79-2s.79-2 1.79-2c1 0 1.8.9 1.79 2 0 1.1-.79 2-1.79 2Z"
          fill={color}
        />
      </svg>
    );
  }

  if (name === 'steam') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="10" stroke={color} strokeWidth="1.75" />
        <circle cx="15.4" cy="9.2" r="3.1" stroke={color} strokeWidth="1.7" />
        <circle cx="15.4" cy="9.2" r="1.15" fill={color} />
        <circle cx="9.2" cy="15.4" r="2.2" stroke={color} strokeWidth="1.6" />
        <path d="M13.2 11.4 10.8 13.8M3.3 12.9l4.2 1.8" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (name === 'wireguard') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 2.5 19.5 5.4v5.7c0 4.8-3.1 8.8-7.5 10.4-4.4-1.6-7.5-5.6-7.5-10.4V5.4L12 2.5Z"
          fill={color}
          fillOpacity="0.16"
          stroke={color}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="10.4" r="2.1" fill={color} />
        <path d="M12 12.5v3.8M10.4 14.8h3.2" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (name === 'browser') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9.6" stroke={color} strokeWidth="1.8" />
        <circle cx="12" cy="12" r="3.6" fill={color} />
        <path
          d="M12 8.4h8.6M8.9 13.8 4.6 6.4M15.1 13.8l-4.3 7.4"
          stroke={color}
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (name === 'telegram') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M21 4.2 3.1 11.1c-.9.35-.88 1.62.03 1.94l4.52 1.56 1.72 5.38c.26.82 1.3 1 1.82.3l2.44-3.3 4.86 3.58c.72.53 1.74.14 1.94-.74L22.9 5.65c.22-1-.74-1.82-1.9-1.45Z"
          stroke={color}
          strokeWidth="1.75"
          strokeLinejoin="round"
          fill={color}
          fillOpacity="0.16"
        />
        <path d="m7.7 14.6 9.8-6.4" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }

  if (name === 'vscode') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M16.8 3.2 20.5 5v14l-3.7 1.8L8.4 13l-3.8 2.9-1.8-1.1V9.2l1.8-1.1L8.4 11l8.4-7.8Z"
          fill={color}
          fillOpacity="0.18"
          stroke={color}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path d="M16.8 3.2v17.6" stroke={color} strokeWidth="1.7" />
      </svg>
    );
  }

  if (name === 'docker') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="4" y="9" width="3" height="2.6" rx="0.5" fill={color} />
        <rect x="7.8" y="9" width="3" height="2.6" rx="0.5" fill={color} />
        <rect x="11.6" y="9" width="3" height="2.6" rx="0.5" fill={color} />
        <rect x="7.8" y="5.6" width="3" height="2.6" rx="0.5" fill={color} />
        <rect x="11.6" y="5.6" width="3" height="2.6" rx="0.5" fill={color} />
        <path
          d="M2.5 13h14.4c1.2-.2 2.4-.9 3.2-2 .7.8.8 2 .3 3-1 3.1-4.1 5-8.5 5-5.2 0-9.1-2.2-9.4-6Z"
          fill={color}
          fillOpacity="0.22"
          stroke={color}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (name === 'obs') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" stroke={color} strokeWidth="1.75" />
        <circle cx="12" cy="8.2" r="2.6" fill={color} fillOpacity="0.85" />
        <circle cx="8.6" cy="14.2" r="2.6" fill={color} fillOpacity="0.85" />
        <circle cx="15.4" cy="14.2" r="2.6" fill={color} fillOpacity="0.85" />
      </svg>
    );
  }

  if (name === 'obsidian') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12.5 2.5 7 6.8 5 14.2 10.6 21l6.8-2.4 1.8-7.4-6.7-8.7Z"
          fill={color}
          fillOpacity="0.18"
          stroke={color}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path d="M12.5 2.5 11 13.5l6.4 5.1M11 13.5 5 14.2" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    );
  }

  if (name === 'linux') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <ellipse cx="12" cy="13.5" rx="5.6" ry="7" stroke={color} strokeWidth="1.7" fill={color} fillOpacity="0.14" />
        <circle cx="12" cy="6.6" r="3.4" stroke={color} strokeWidth="1.7" fill={color} fillOpacity="0.18" />
        <circle cx="10.8" cy="6.1" r="0.65" fill={color} />
        <circle cx="13.2" cy="6.1" r="0.65" fill={color} />
        <path d="M10.4 8h3.2L12 9.4 10.4 8Z" fill={color} />
        <path d="M6.8 19.8h3.5M13.7 19.8h3.5" stroke={color} strokeWidth="1.9" strokeLinecap="round" />
      </svg>
    );
  }

  if (name === 'windows') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3.5" y="3.5" width="7.4" height="7.4" rx="1.2" fill={color} />
        <rect x="13.1" y="3.5" width="7.4" height="7.4" rx="1.2" fill={color} />
        <rect x="3.5" y="13.1" width="7.4" height="7.4" rx="1.2" fill={color} />
        <rect x="13.1" y="13.1" width="7.4" height="7.4" rx="1.2" fill={color} />
      </svg>
    );
  }

  // Custom window-tiling glyphs inspired by the Sky Blue section in the reference
  if (name.startsWith('layout-')) {
    return (
      <svg width={size + 6} height={size} viewBox="0 0 28 20" fill="none" aria-hidden="true">
        <rect x="1" y="1" width="26" height="18" rx="3.5" stroke={color} strokeWidth="1.6" />
        {name === 'layout-2col' && (
          <>
            <rect x="3.5" y="3.5" width="9.5" height="13" rx="1.8" fill={color} fillOpacity="0.28" />
            <rect x="15" y="3.5" width="9.5" height="13" rx="1.8" fill={color} fillOpacity="0.72" />
          </>
        )}
        {name === 'layout-3col' && (
          <>
            <rect x="3.5" y="3.5" width="5.8" height="13" rx="1.5" fill={color} fillOpacity="0.3" />
            <rect x="11.1" y="3.5" width="5.8" height="13" rx="1.5" fill={color} fillOpacity="0.65" />
            <rect x="18.7" y="3.5" width="5.8" height="13" rx="1.5" fill={color} fillOpacity="0.3" />
          </>
        )}
        {(name === 'layout-grid' || name === 'layout-quad') && (
          <>
            <rect x="3.5" y="3.5" width="9.5" height="5.6" rx="1.4" fill={color} fillOpacity="0.7" />
            <rect x="15" y="3.5" width="9.5" height="5.6" rx="1.4" fill={color} fillOpacity="0.28" />
            <rect x="3.5" y="10.9" width="9.5" height="5.6" rx="1.4" fill={color} fillOpacity="0.28" />
            <rect x="15" y="10.9" width="9.5" height="5.6" rx="1.4" fill={color} fillOpacity="0.55" />
          </>
        )}
        {(name === 'layout-main-side' || name === 'layout-left-stack' || name === 'layout-right-stack') && (
          <>
            <rect x="3.5" y="3.5" width="12.5" height="13" rx="1.6" fill={color} fillOpacity="0.72" />
            <rect x="18" y="3.5" width="6.5" height="5.6" rx="1.4" fill={color} fillOpacity="0.3" />
            <rect x="18" y="10.9" width="6.5" height="5.6" rx="1.4" fill={color} fillOpacity="0.3" />
          </>
        )}
        {name === 'layout-top-bottom' && (
          <>
            <rect x="3.5" y="3.5" width="21" height="5.6" rx="1.5" fill={color} fillOpacity="0.7" />
            <rect x="3.5" y="10.9" width="21" height="5.6" rx="1.5" fill={color} fillOpacity="0.3" />
          </>
        )}
        {name === 'layout-focus' && (
          <rect x="4" y="4" width="20" height="12" rx="2" fill={color} fillOpacity="0.65" />
        )}
      </svg>
    );
  }

  const p = { size, color, strokeWidth, 'aria-hidden': true as const };

  switch (name) {
    case 'cpu': return <Cpu {...p} />;
    case 'gpu': return <Gauge {...p} />;
    case 'memory': return <MemoryStick {...p} />;
    case 'hard-drive': return <HardDrive {...p} />;
    case 'wifi': return <Wifi {...p} />;
    case 'shield': return <Shield {...p} />;
    case 'globe': return <Globe {...p} />;
    case 'gamepad': return <Gamepad2 {...p} />;
    case 'message': return <MessageSquare {...p} />;
    case 'music': return <Music2 {...p} />;
    case 'volume': return <Volume2 {...p} />;
    case 'volume-x': return <VolumeX {...p} />;
    case 'headphones': return <Headphones {...p} />;
    case 'mic': return <Mic {...p} />;
    case 'mic-off': return <MicOff {...p} />;
    case 'bell': return <Bell {...p} />;
    case 'alert': return <AlertTriangle {...p} />;
    case 'terminal': return <Terminal {...p} />;
    case 'code': return <Code2 {...p} />;
    case 'braces': return <Braces {...p} />;
    case 'folder': return <Folder {...p} />;
    case 'file': return <FileText {...p} />;
    case 'sun': return <Sun {...p} />;
    case 'moon': return <Moon {...p} />;
    case 'timer': return <Timer {...p} />;
    case 'hourglass': return <Hourglass {...p} />;
    case 'clock': return <Clock {...p} />;
    case 'calendar': return <Calendar {...p} />;
    case 'thermometer': return <Thermometer {...p} />;
    case 'fan': return <Fan {...p} />;
    case 'zap': return <Zap {...p} />;
    case 'check': return <Check {...p} />;
    case 'search': return <Search {...p} />;
    case 'settings': return <Settings {...p} />;
    case 'lock': return <Lock {...p} />;
    case 'eye': return <Eye {...p} />;
    case 'camera': return <Camera {...p} />;
    case 'battery': return <BatteryCharging {...p} />;
    case 'download': return <Download {...p} />;
    case 'upload': return <Upload {...p} />;
    case 'activity': return <Activity {...p} />;
    case 'gauge': return <Gauge {...p} />;
    case 'bluetooth': return <Bluetooth {...p} />;
    case 'power': return <Power {...p} />;
    case 'keyboard': return <Keyboard {...p} />;
    case 'mouse': return <Mouse {...p} />;
    case 'clipboard': return <ClipboardList {...p} />;
    case 'monitor': return <Monitor {...p} />;
    case 'sparkles': return <Sparkles {...p} />;
    case 'refresh': return <RefreshCw {...p} />;
    case 'home': return <Home {...p} />;
    case 'link': return <Link2 {...p} />;
    case 'hash': return <Hash {...p} />;
    case 'plus': return <Plus {...p} />;
    case 'bookmark': return <Bookmark {...p} />;
    default: return <Cpu {...p} />;
  }
};

export const ICON_PICKER_OPTIONS: Array<{ key: TileIconKey; label: string }> = [
  { key: 'spotify', label: 'Spotify' },
  { key: 'discord', label: 'Discord' },
  { key: 'steam', label: 'Steam / Игра' },
  { key: 'wireguard', label: 'VPN / WireGuard' },
  { key: 'browser', label: 'Browser' },
  { key: 'telegram', label: 'Telegram' },
  { key: 'vscode', label: 'VS Code' },
  { key: 'docker', label: 'Docker' },
  { key: 'obs', label: 'OBS Studio' },
  { key: 'obsidian', label: 'Obsidian' },
  { key: 'linux', label: 'Linux' },
  { key: 'windows', label: 'Windows' },
  { key: 'cpu', label: 'CPU' },
  { key: 'gpu', label: 'GPU' },
  { key: 'memory', label: 'RAM' },
  { key: 'hard-drive', label: 'SSD' },
  { key: 'wifi', label: 'Wi-Fi' },
  { key: 'thermometer', label: 'Темп' },
  { key: 'fan', label: 'Кулер' },
  { key: 'volume', label: 'Звук' },
  { key: 'headphones', label: 'Аудио' },
  { key: 'mic', label: 'Мик' },
  { key: 'terminal', label: 'Терминал' },
  { key: 'code', label: 'Код' },
  { key: 'folder', label: 'Папка' },
  { key: 'bell', label: 'Звонок' },
  { key: 'timer', label: 'Таймер' },
  { key: 'sun', label: 'Яркость' },
  { key: 'battery', label: 'Батарея' },
  { key: 'search', label: 'Поиск' },
  { key: 'settings', label: 'Настройки' },
  { key: 'lock', label: 'Замок' },
  { key: 'layout-2col', label: '2 колонки' },
  { key: 'layout-quad', label: 'Сетка 4' },
];
