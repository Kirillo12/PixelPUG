import { buildAll150Shapes } from './shapes';
import { ColorDomain, SystemCategory } from './theme';
import { UNIQUE_CATEGORY_POOLS } from './uniqueWidgetPools';

export type WidgetKind =
  | 'gauge_arc'
  | 'gauge_dial'
  | 'gauge_ring'
  | 'stat_pill'
  | 'sparkline'
  | 'segmented'
  | 'slider_h'
  | 'slider_v'
  | 'toggle'
  | 'waveform'
  | 'squiggly_media'
  | 'media_controls'
  | 'launcher'
  | 'tiling'
  | 'skeleton_card'
  | 'terminal'
  | 'icon_tile'
  | 'badge_status'
  | 'search_pill'
  | 'checklist'
  | 'calendar_card';

export type TileIconKey =
  | 'cpu'
  | 'gpu'
  | 'memory'
  | 'hard-drive'
  | 'wifi'
  | 'shield'
  | 'globe'
  | 'gamepad'
  | 'message'
  | 'music'
  | 'volume'
  | 'volume-x'
  | 'headphones'
  | 'mic'
  | 'mic-off'
  | 'bell'
  | 'alert'
  | 'terminal'
  | 'code'
  | 'braces'
  | 'folder'
  | 'file'
  | 'sun'
  | 'moon'
  | 'timer'
  | 'hourglass'
  | 'clock'
  | 'calendar'
  | 'thermometer'
  | 'fan'
  | 'zap'
  | 'check'
  | 'search'
  | 'settings'
  | 'lock'
  | 'eye'
  | 'camera'
  | 'battery'
  | 'download'
  | 'upload'
  | 'activity'
  | 'gauge'
  | 'bluetooth'
  | 'power'
  | 'keyboard'
  | 'mouse'
  | 'clipboard'
  | 'monitor'
  | 'sparkles'
  | 'refresh'
  | 'home'
  | 'link'
  | 'hash'
  | 'plus'
  | 'bookmark'
  | 'spotify'
  | 'discord'
  | 'steam'
  | 'wireguard'
  | 'browser'
  | 'telegram'
  | 'vscode'
  | 'docker'
  | 'obs'
  | 'obsidian'
  | 'linux'
  | 'windows'
  | 'layout-2col'
  | 'layout-3col'
  | 'layout-grid'
  | 'layout-main-side'
  | 'layout-top-bottom'
  | 'layout-quad'
  | 'layout-left-stack'
  | 'layout-right-stack'
  | 'layout-focus';

export interface WidgetSpec {
  id: string;
  index: number;
  title: string;
  subtitle: string;
  domain: ColorDomain;
  category: SystemCategory;
  kind: WidgetKind;
  colSpan: 1 | 2 | 3 | 4;
  rowSpan: 1 | 2;
  /** Optional reference to one of the 150 unique procedural shapes */
  shapeId?: string;
  /** Dark surface #1C1C20 with 1.5px domain-colored border */
  outlined?: boolean;
  /** Pill capsule border-radius */
  pill?: boolean;
  icon: TileIconKey;
  /** Protected app launcher slot (widgets cannot be dragged on top of it) */
  isAppSlot?: boolean;
  /** Optional shell command or URI for launcher items */
  command?: string;
  /** Optional search aliases (Russian + English) */
  aliases?: string[];
  value?: number;
  unit?: string;
  percent?: number;
  active?: boolean;
  alert?: boolean;
  series?: number[];
  segments?: number;
  osSource: string;
  featured?: boolean;
}

export interface WidgetFilter {
  domain?: ColorDomain | 'all';
  category?: SystemCategory | 'all';
  query?: string;
  onlyUniqueShapes?: boolean;
  onlyOutlined?: boolean;
  onlyApps?: boolean;
}

function deterministicSeries(seed: number, count: number, min = 0.14, max = 0.96): number[] {
  const out: number[] = [];
  let x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  for (let i = 0; i < count; i++) {
    x = Math.sin((seed + i * 1.73) * 12.9898 + 78.233) * 43758.5453;
    const frac = x - Math.floor(x);
    out.push(Math.round((min + frac * (max - min)) * 100) / 100);
  }
  return out;
}

const HERO_WIDGETS: Array<Omit<WidgetSpec, 'id' | 'index'>> = [
  // Row 1-2: Sage iconic flowers + Hardware Gauges + Sparklines
  {
    title: 'Settings Hub',
    subtitle: 'System',
    domain: 'sage',
    category: 'system',
    kind: 'icon_tile',
    colSpan: 2,
    rowSpan: 2,
    shapeId: 'sc-12-22',
    icon: 'settings',
    aliases: ['настройки', 'параметры'],
    osSource: 'systemd · DConf',
    featured: true,
  },
  {
    title: 'Core Hub',
    subtitle: 'CPU',
    domain: 'sage',
    category: 'cpu_gpu',
    kind: 'icon_tile',
    colSpan: 2,
    rowSpan: 2,
    shapeId: 'sc-12-21',
    icon: 'cpu',
    aliases: ['процессор', 'ядра'],
    osSource: '/proc/cpuinfo',
    featured: true,
  },
  {
    title: 'CPU',
    subtitle: 'Processor',
    domain: 'sage',
    category: 'cpu_gpu',
    kind: 'gauge_arc',
    colSpan: 2,
    rowSpan: 2,
    icon: 'cpu',
    aliases: ['цпу', 'процессор'],
    value: 9,
    unit: '%',
    percent: 24,
    osSource: '/proc/stat',
    featured: true,
  },
  {
    title: 'GPU',
    subtitle: 'Graphics',
    domain: 'sage',
    category: 'cpu_gpu',
    kind: 'gauge_arc',
    colSpan: 2,
    rowSpan: 2,
    icon: 'gpu',
    aliases: ['видеокарта', 'гпу'],
    value: 9,
    unit: '%',
    percent: 28,
    osSource: 'NVML · DRM',
    featured: true,
  },
  {
    title: 'CPU Threads',
    subtitle: '32T',
    domain: 'sage',
    category: 'cpu_gpu',
    kind: 'sparkline',
    colSpan: 2,
    rowSpan: 1,
    icon: 'activity',
    series: deterministicSeries(11, 14),
    osSource: '/proc/stat',
    featured: true,
  },
  // Lavender Quick Launch & Wi-Fi / VPN (with REAL BRAND ICONS!)
  {
    title: 'Wi-Fi',
    subtitle: '5 GHz',
    domain: 'lavender',
    category: 'network',
    kind: 'launcher',
    colSpan: 2,
    rowSpan: 1,
    pill: true,
    icon: 'wifi',
    active: true,
    aliases: ['вайфай', 'сеть', 'интернет'],
    osSource: 'NetworkManager · WlanApi',
    featured: true,
  },
  {
    title: 'Browser',
    subtitle: 'Launch',
    domain: 'lavender',
    category: 'launcher',
    kind: 'launcher',
    colSpan: 2,
    rowSpan: 1,
    pill: true,
    isAppSlot: true,
    icon: 'browser',
    command: 'chromium --enable-gpu-rasterization',
    aliases: ['браузер', 'хром', 'chrome', 'web'],
    osSource: 'XDG · ShellExecute',
    featured: true,
  },
  {
    title: 'Master Vol',
    subtitle: '64%',
    domain: 'lavender',
    category: 'media',
    kind: 'slider_h',
    colSpan: 2,
    rowSpan: 1,
    pill: true,
    icon: 'volume',
    aliases: ['громкость', 'звук'],
    percent: 64,
    value: 64,
    unit: '%',
    osSource: 'PipeWire · WASAPI',
    featured: true,
  },
  {
    title: 'Mute Out',
    subtitle: 'System Out',
    domain: 'lavender',
    category: 'media',
    kind: 'icon_tile',
    colSpan: 1,
    rowSpan: 1,
    icon: 'volume',
    active: true,
    aliases: ['звук', 'мут'],
    osSource: 'PipeWire',
    featured: true,
  },
  {
    title: 'Speaker',
    subtitle: 'Headset',
    domain: 'lavender',
    category: 'media',
    kind: 'icon_tile',
    colSpan: 1,
    rowSpan: 1,
    icon: 'headphones',
    aliases: ['наушники', 'колонки'],
    osSource: 'PipeWire',
    featured: true,
  },
  // Peach Terminal + Temps
  {
    title: 'Terminal',
    subtitle: 'zsh',
    domain: 'peach',
    category: 'terminal',
    kind: 'terminal',
    colSpan: 2,
    rowSpan: 2,
    isAppSlot: true,
    icon: 'terminal',
    command: 'ghostty',
    aliases: ['терминал', 'консоль', 'shell', 'bash'],
    osSource: 'PTY / zsh',
    featured: true,
  },
  {
    title: 'CPU Die Temp',
    subtitle: 'hwmon',
    domain: 'peach',
    category: 'thermals',
    kind: 'stat_pill',
    colSpan: 2,
    rowSpan: 1,
    pill: true,
    icon: 'thermometer',
    aliases: ['температура', 'нагрев'],
    value: 41.2,
    unit: '°C',
    osSource: 'hwmon · k10temp',
    featured: true,
  },
  {
    title: 'Case Airflow',
    subtitle: 'Avg',
    domain: 'peach',
    category: 'thermals',
    kind: 'skeleton_card',
    colSpan: 2,
    rowSpan: 1,
    icon: 'cpu',
    osSource: 'hwmon',
    featured: true,
  },
  {
    title: 'GPU Core Temp',
    subtitle: 'NVML',
    domain: 'peach',
    category: 'thermals',
    kind: 'stat_pill',
    colSpan: 2,
    rowSpan: 1,
    pill: true,
    icon: 'thermometer',
    value: 38.0,
    unit: '°C',
    osSource: 'NVML',
    featured: true,
  },
  {
    title: 'Thermal Log',
    subtitle: 'Peak',
    domain: 'peach',
    category: 'thermals',
    kind: 'sparkline',
    colSpan: 2,
    rowSpan: 1,
    icon: 'thermometer',
    series: deterministicSeries(27, 14),
    osSource: 'hwmon',
    featured: true,
  },
  {
    title: 'Clover Check',
    subtitle: 'OK',
    domain: 'sage',
    category: 'system',
    kind: 'icon_tile',
    colSpan: 2,
    rowSpan: 2,
    shapeId: 'cl-4-6',
    icon: 'check',
    osSource: 'systemd',
    featured: true,
  },
  {
    title: 'VRAM',
    subtitle: '16 GB',
    domain: 'sage',
    category: 'memory',
    kind: 'gauge_arc',
    colSpan: 2,
    rowSpan: 2,
    icon: 'gpu',
    aliases: ['видеопамять', 'память'],
    value: 12,
    unit: 'GB',
    percent: 75,
    osSource: 'NVML',
    featured: true,
  },
  {
    title: 'RAM',
    subtitle: 'DDR5',
    domain: 'sage',
    category: 'memory',
    kind: 'gauge_arc',
    colSpan: 2,
    rowSpan: 2,
    icon: 'memory',
    aliases: ['озу', 'оперативка', 'память'],
    value: 62,
    unit: '%',
    percent: 62,
    osSource: '/proc/meminfo',
    featured: true,
  },
  {
    title: 'SSD Health',
    subtitle: 'NVMe',
    domain: 'sage',
    category: 'storage',
    kind: 'gauge_arc',
    colSpan: 2,
    rowSpan: 2,
    icon: 'hard-drive',
    aliases: ['диск', 'накопитель', 'здоровье'],
    value: 98,
    unit: '%',
    percent: 94,
    osSource: 'SMART / nvme-cli',
    featured: true,
  },
  {
    title: 'Net Burst',
    subtitle: '2.5GbE LAN',
    domain: 'sage',
    category: 'network',
    kind: 'sparkline',
    colSpan: 2,
    rowSpan: 1,
    icon: 'activity',
    series: deterministicSeries(41, 14),
    osSource: '/proc/net/dev',
    featured: true,
  },
  {
    title: 'VPN',
    subtitle: 'WireGuard',
    domain: 'lavender',
    category: 'network',
    kind: 'launcher',
    colSpan: 2,
    rowSpan: 1,
    pill: true,
    isAppSlot: true,
    icon: 'wireguard',
    command: 'wg-quick up wg0',
    active: true,
    aliases: ['впн', 'wireguard', 'туннель', 'прокси'],
    osSource: 'wg0',
    featured: true,
  },
  {
    title: 'Steam',
    subtitle: 'Game',
    domain: 'lavender',
    category: 'launcher',
    kind: 'launcher',
    colSpan: 2,
    rowSpan: 1,
    pill: true,
    isAppSlot: true,
    icon: 'steam',
    command: 'steam -silent',
    aliases: ['игра', 'игры', 'стим', 'game'],
    osSource: 'Steam · Proton',
    featured: true,
  },
  {
    title: 'Discord',
    subtitle: 'Voice',
    domain: 'lavender',
    category: 'launcher',
    kind: 'launcher',
    colSpan: 2,
    rowSpan: 1,
    pill: true,
    isAppSlot: true,
    icon: 'discord',
    command: 'discord --use-tray-icon',
    aliases: ['дискорд', 'дс', 'чат', 'voice'],
    osSource: 'XDG · Electron',
    featured: true,
  },
  {
    title: 'Spotify',
    subtitle: 'Music',
    domain: 'lavender',
    category: 'media',
    kind: 'launcher',
    colSpan: 2,
    rowSpan: 1,
    pill: true,
    isAppSlot: true,
    icon: 'spotify',
    command: 'spotify --enable-features=UseOzonePlatform',
    aliases: ['спотифай', 'музыка', 'music'],
    osSource: 'MPRIS',
    featured: true,
  },
  {
    title: 'Mic Gain',
    subtitle: '78%',
    domain: 'lavender',
    category: 'media',
    kind: 'slider_h',
    colSpan: 2,
    rowSpan: 1,
    pill: true,
    icon: 'mic',
    aliases: ['микрофон'],
    percent: 78,
    value: 78,
    unit: '%',
    osSource: 'PipeWire',
    featured: true,
  },
  {
    title: 'App Gain',
    subtitle: '52%',
    domain: 'lavender',
    category: 'media',
    kind: 'slider_h',
    colSpan: 2,
    rowSpan: 1,
    pill: true,
    icon: 'volume',
    percent: 52,
    value: 52,
    unit: '%',
    osSource: 'PipeWire',
    featured: true,
  },
  {
    title: 'Alerts Center',
    subtitle: 'Warning',
    domain: 'peach',
    category: 'notifications',
    kind: 'icon_tile',
    colSpan: 2,
    rowSpan: 2,
    icon: 'bell',
    alert: true,
    aliases: ['уведомления', 'звонок'],
    osSource: 'D-Bus Notify',
    featured: true,
  },
  {
    title: 'Coolant In',
    subtitle: 'AIO Intake',
    domain: 'peach',
    category: 'thermals',
    kind: 'stat_pill',
    colSpan: 2,
    rowSpan: 1,
    pill: true,
    icon: 'fan',
    value: 8.0,
    unit: '°C',
    osSource: 'hwmon',
    featured: true,
  },
  {
    title: 'Coolant Out',
    subtitle: 'AIO Return',
    domain: 'peach',
    category: 'thermals',
    kind: 'stat_pill',
    colSpan: 2,
    rowSpan: 1,
    pill: true,
    icon: 'fan',
    value: 5.0,
    unit: '°C',
    osSource: 'hwmon',
    featured: true,
  },
  {
    title: 'Diamond 45',
    subtitle: 'Shape',
    domain: 'sage',
    category: 'system',
    kind: 'icon_tile',
    colSpan: 2,
    rowSpan: 2,
    shapeId: 'rot-3',
    icon: 'sparkles',
    osSource: 'shapes.rs',
    featured: true,
  },
  {
    title: 'RPM',
    subtitle: 'Fan 1',
    domain: 'sage',
    category: 'thermals',
    kind: 'gauge_dial',
    colSpan: 2,
    rowSpan: 2,
    icon: 'fan',
    aliases: ['кулер', 'вентилятор', 'обороты'],
    value: 1140,
    unit: 'RPM',
    percent: 48,
    osSource: 'hwmon · PWM',
    featured: true,
  },
  {
    title: 'Core',
    subtitle: '8/16',
    domain: 'sage',
    category: 'cpu_gpu',
    kind: 'segmented',
    colSpan: 2,
    rowSpan: 1,
    icon: 'cpu',
    percent: 58,
    segments: 4,
    osSource: '/proc/stat',
    featured: true,
  },
  {
    title: 'Mem',
    subtitle: '20/32 GB',
    domain: 'sage',
    category: 'memory',
    kind: 'segmented',
    colSpan: 2,
    rowSpan: 1,
    icon: 'memory',
    percent: 72,
    segments: 4,
    osSource: '/proc/meminfo',
    featured: true,
  },
  {
    title: 'Cluster Load',
    subtitle: 'Bars',
    domain: 'sage',
    category: 'cpu_gpu',
    kind: 'sparkline',
    colSpan: 2,
    rowSpan: 2,
    icon: 'cpu',
    series: deterministicSeries(53, 9, 0.35, 0.96),
    osSource: '/proc/stat',
    featured: true,
  },
  {
    title: 'Now Playing',
    subtitle: 'Squiggly Progress',
    domain: 'lavender',
    category: 'media',
    kind: 'squiggly_media',
    colSpan: 4,
    rowSpan: 1,
    pill: true,
    icon: 'headphones',
    percent: 62,
    active: true,
    aliases: ['плеер', 'трек', 'музыка'],
    osSource: 'MPRIS2 · SMTC',
    featured: true,
  },
  {
    title: 'Player Bar',
    subtitle: 'Controls',
    domain: 'lavender',
    category: 'media',
    kind: 'media_controls',
    colSpan: 4,
    rowSpan: 1,
    pill: true,
    icon: 'spotify',
    active: true,
    aliases: ['плеер', 'пауза', 'спотифай'],
    osSource: 'MPRIS2',
    featured: true,
  },
  {
    title: 'Download RX',
    subtitle: 'Ingress',
    domain: 'sage',
    category: 'network',
    kind: 'stat_pill',
    colSpan: 2,
    rowSpan: 1,
    pill: true,
    icon: 'download',
    value: 0.0,
    unit: 'MB/s',
    osSource: '/proc/net/dev',
    featured: true,
  },
  {
    title: 'Upload TX',
    subtitle: 'Egress',
    domain: 'sage',
    category: 'network',
    kind: 'stat_pill',
    colSpan: 2,
    rowSpan: 1,
    pill: true,
    icon: 'upload',
    value: 0.6,
    unit: 'MB/s',
    osSource: '/proc/net/dev',
    featured: true,
  },
  {
    title: 'Jitter LAN',
    subtitle: 'Router RTT',
    domain: 'sage',
    category: 'network',
    kind: 'stat_pill',
    colSpan: 2,
    rowSpan: 1,
    pill: true,
    icon: 'gauge',
    value: 0.909,
    unit: 'ms',
    osSource: 'ICMP',
    featured: true,
  },
  {
    title: 'Ping WAN',
    subtitle: 'Cloudflare',
    domain: 'sage',
    category: 'network',
    kind: 'stat_pill',
    colSpan: 2,
    rowSpan: 1,
    pill: true,
    icon: 'gauge',
    aliases: ['пинг', 'задержка'],
    value: 94,
    unit: 'ms',
    osSource: 'ICMP',
    featured: true,
  },
  {
    title: 'Eco',
    subtitle: 'Power',
    domain: 'sage',
    category: 'system',
    kind: 'toggle',
    colSpan: 2,
    rowSpan: 1,
    pill: true,
    icon: 'refresh',
    active: true,
    aliases: ['эко', 'питание'],
    osSource: 'power-profiles-daemon',
    featured: true,
  },
  {
    title: 'Voice Wave',
    subtitle: 'Mic',
    domain: 'lavender',
    category: 'media',
    kind: 'waveform',
    colSpan: 2,
    rowSpan: 1,
    pill: true,
    icon: 'mic',
    series: deterministicSeries(67, 16, 0.16, 0.95),
    osSource: 'PipeWire',
    featured: true,
  },
  {
    title: 'Equalizer',
    subtitle: 'Studio',
    domain: 'lavender',
    category: 'media',
    kind: 'waveform',
    colSpan: 2,
    rowSpan: 2,
    icon: 'music',
    series: deterministicSeries(73, 14, 0.18, 0.96),
    osSource: 'EasyEffects',
    featured: true,
  },
  {
    title: 'Vol L',
    subtitle: 'Left',
    domain: 'lavender',
    category: 'media',
    kind: 'slider_v',
    colSpan: 1,
    rowSpan: 2,
    pill: true,
    icon: 'volume',
    percent: 72,
    value: 72,
    unit: '%',
    osSource: 'PipeWire',
    featured: true,
  },
  {
    title: 'Vol R',
    subtitle: 'Right',
    domain: 'lavender',
    category: 'media',
    kind: 'slider_v',
    colSpan: 1,
    rowSpan: 2,
    pill: true,
    icon: 'volume',
    percent: 58,
    value: 58,
    unit: '%',
    osSource: 'PipeWire',
    featured: true,
  },
  {
    title: 'Pomodoro',
    subtitle: '25:00',
    domain: 'peach',
    category: 'productivity',
    kind: 'icon_tile',
    colSpan: 2,
    rowSpan: 2,
    shapeId: 'sc-10-17',
    icon: 'timer',
    aliases: ['таймер', 'помодоро'],
    osSource: 'Local Clock',
    featured: true,
  },
  {
    title: 'Timer Card',
    subtitle: 'Active',
    domain: 'peach',
    category: 'productivity',
    kind: 'icon_tile',
    colSpan: 2,
    rowSpan: 2,
    icon: 'timer',
    osSource: 'Local Clock',
    featured: true,
  },
  {
    title: 'Notice Card',
    subtitle: 'Unread',
    domain: 'peach',
    category: 'notifications',
    kind: 'skeleton_card',
    colSpan: 2,
    rowSpan: 2,
    icon: 'bell',
    alert: true,
    osSource: 'D-Bus Notify',
    featured: true,
  },
  {
    title: 'Split Q1',
    subtitle: 'NW',
    domain: 'peach',
    category: 'tiling',
    kind: 'icon_tile',
    colSpan: 1,
    rowSpan: 1,
    shapeId: 'cp-quarter-tl',
    icon: 'layout-quad',
    osSource: 'Hyprland',
    featured: true,
  },
  {
    title: 'Split Q2',
    subtitle: 'NE',
    domain: 'peach',
    category: 'tiling',
    kind: 'icon_tile',
    colSpan: 1,
    rowSpan: 1,
    shapeId: 'cp-quarter-tr',
    icon: 'layout-quad',
    osSource: 'Hyprland',
    featured: true,
  },
  {
    title: 'Shell Root',
    subtitle: 'Sudo PTY',
    domain: 'amber',
    category: 'terminal',
    kind: 'terminal',
    colSpan: 2,
    rowSpan: 1,
    outlined: true,
    icon: 'terminal',
    command: 'sudo -s',
    osSource: 'PTY / bash',
    featured: true,
  },
  {
    title: 'Brightness',
    subtitle: 'Display',
    domain: 'amber',
    category: 'system',
    kind: 'slider_h',
    colSpan: 2,
    rowSpan: 1,
    pill: true,
    icon: 'sun',
    aliases: ['яркость', 'экран'],
    percent: 76,
    value: 76,
    unit: '%',
    osSource: 'ddcutil · WMI',
    featured: true,
  },
  {
    title: 'Sticky Note',
    subtitle: 'Draft',
    domain: 'amber',
    category: 'productivity',
    kind: 'skeleton_card',
    colSpan: 2,
    rowSpan: 2,
    icon: 'clipboard',
    aliases: ['заметка'],
    osSource: 'Notes',
    featured: true,
  },
  {
    title: 'Git Status',
    subtitle: 'Branch Diff',
    domain: 'amber',
    category: 'terminal',
    kind: 'terminal',
    colSpan: 2,
    rowSpan: 1,
    outlined: true,
    icon: 'code',
    osSource: 'git',
    featured: true,
  },
  {
    title: 'Battery A',
    subtitle: '84%',
    domain: 'amber',
    category: 'system',
    kind: 'gauge_ring',
    colSpan: 1,
    rowSpan: 1,
    icon: 'battery',
    percent: 84,
    value: 84,
    unit: '%',
    osSource: 'UPower',
    featured: true,
  },
  {
    title: 'Battery B',
    subtitle: '62%',
    domain: 'amber',
    category: 'system',
    kind: 'gauge_ring',
    colSpan: 1,
    rowSpan: 1,
    icon: 'battery',
    percent: 62,
    value: 62,
    unit: '%',
    osSource: 'UPower',
    featured: true,
  },
  {
    title: 'Focus Ring',
    subtitle: '45%',
    domain: 'amber',
    category: 'productivity',
    kind: 'gauge_ring',
    colSpan: 1,
    rowSpan: 1,
    icon: 'hourglass',
    percent: 45,
    value: 45,
    unit: '%',
    osSource: 'Clock',
    featured: true,
  },
  {
    title: 'Fast Charge',
    subtitle: '91%',
    domain: 'amber',
    category: 'system',
    kind: 'gauge_ring',
    colSpan: 1,
    rowSpan: 1,
    icon: 'zap',
    percent: 91,
    value: 91,
    unit: '%',
    osSource: 'UPower',
    featured: true,
  },
  // Added branded quick-launch app tiles
  {
    title: 'VS Code',
    subtitle: 'Code IDE',
    domain: 'sky',
    category: 'launcher',
    kind: 'launcher',
    colSpan: 2,
    rowSpan: 1,
    pill: true,
    isAppSlot: true,
    icon: 'vscode',
    command: 'code .',
    aliases: ['вскод', 'код', 'ide', 'редактор'],
    osSource: 'Electron',
    featured: true,
  },
  {
    title: 'Telegram',
    subtitle: 'Chat',
    domain: 'sky',
    category: 'launcher',
    kind: 'launcher',
    colSpan: 2,
    rowSpan: 1,
    pill: true,
    isAppSlot: true,
    icon: 'telegram',
    command: 'telegram-desktop',
    aliases: ['телеграм', 'тг', 'tg'],
    osSource: 'Qt',
    featured: true,
  },
  {
    title: 'Docker',
    subtitle: '4 Up',
    domain: 'sky',
    category: 'system',
    kind: 'launcher',
    colSpan: 2,
    rowSpan: 1,
    pill: true,
    isAppSlot: true,
    icon: 'docker',
    command: 'docker ps',
    aliases: ['докер', 'контейнеры'],
    osSource: 'dockerd',
    featured: true,
  },
  {
    title: 'OBS',
    subtitle: 'OBS Studio · 60fps',
    domain: 'graphite',
    category: 'media',
    kind: 'launcher',
    colSpan: 2,
    rowSpan: 1,
    pill: true,
    isAppSlot: true,
    icon: 'obs',
    command: 'obs',
    aliases: ['obs studio', 'обс', 'стрим', 'запись'],
    osSource: 'NVENC',
    featured: true,
  },
  {
    title: 'Obsidian',
    subtitle: 'Vault',
    domain: 'lavender',
    category: 'productivity',
    kind: 'launcher',
    colSpan: 2,
    rowSpan: 1,
    pill: true,
    isAppSlot: true,
    icon: 'obsidian',
    command: 'obsidian',
    aliases: ['обсидиан', 'заметки'],
    osSource: 'Electron',
    featured: true,
  },
  // Sky Window Tiling, Calendar, Search & Traffic
  {
    title: 'Downloads',
    subtitle: 'Queue',
    domain: 'sky',
    category: 'network',
    kind: 'calendar_card',
    colSpan: 2,
    rowSpan: 2,
    icon: 'download',
    osSource: 'aria2 · curl',
    featured: true,
  },
  {
    title: 'Calendar',
    subtitle: 'Today',
    domain: 'sky',
    category: 'productivity',
    kind: 'calendar_card',
    colSpan: 2,
    rowSpan: 2,
    icon: 'calendar',
    aliases: ['календарь'],
    osSource: 'ICS',
    featured: true,
  },
  {
    title: 'RX Live',
    subtitle: '0.4 MB/s',
    domain: 'sky',
    category: 'network',
    kind: 'stat_pill',
    colSpan: 2,
    rowSpan: 1,
    pill: true,
    icon: 'download',
    value: 0.4,
    unit: 'MB/s',
    osSource: '/proc/net/dev',
    featured: true,
  },
  {
    title: 'Latency',
    subtitle: '4 ms',
    domain: 'sky',
    category: 'network',
    kind: 'stat_pill',
    colSpan: 2,
    rowSpan: 1,
    pill: true,
    icon: 'gauge',
    value: 4,
    unit: 'ms',
    osSource: 'ICMP',
    featured: true,
  },
  {
    title: 'Search',
    subtitle: 'Apps & Files',
    domain: 'sky',
    category: 'system',
    kind: 'search_pill',
    colSpan: 2,
    rowSpan: 1,
    pill: true,
    icon: 'search',
    aliases: ['quick search', 'поиск'],
    osSource: 'ripgrep · Everything',
    featured: true,
  },
  {
    title: '2 Col',
    subtitle: '50 / 50',
    domain: 'sky',
    category: 'tiling',
    kind: 'tiling',
    colSpan: 2,
    rowSpan: 1,
    icon: 'layout-2col',
    osSource: 'Hyprland · DWM',
    featured: true,
  },
  {
    title: '3 Col',
    subtitle: 'Columns',
    domain: 'sky',
    category: 'tiling',
    kind: 'tiling',
    colSpan: 2,
    rowSpan: 1,
    icon: 'layout-3col',
    osSource: 'Hyprland · DWM',
    featured: true,
  },
  {
    title: 'Main',
    subtitle: 'Master + Side',
    domain: 'sky',
    category: 'tiling',
    kind: 'tiling',
    colSpan: 2,
    rowSpan: 1,
    icon: 'layout-main-side',
    osSource: 'Hyprland · DWM',
    featured: true,
  },
  {
    title: 'Quad',
    subtitle: '2×2 Grid',
    domain: 'sky',
    category: 'tiling',
    kind: 'tiling',
    colSpan: 2,
    rowSpan: 1,
    icon: 'layout-quad',
    osSource: 'Hyprland · DWM',
    featured: true,
  },
  {
    title: 'Checklist',
    subtitle: 'Tasks',
    domain: 'sky',
    category: 'productivity',
    kind: 'checklist',
    colSpan: 2,
    rowSpan: 1,
    pill: true,
    icon: 'check',
    osSource: 'Tasks',
    featured: true,
  },
  {
    title: 'Audio Gain',
    subtitle: 'Master',
    domain: 'sage',
    category: 'media',
    kind: 'slider_h',
    colSpan: 3,
    rowSpan: 1,
    pill: true,
    icon: 'volume',
    percent: 44,
    value: 44,
    unit: '%',
    osSource: 'PipeWire',
    featured: true,
  },
  {
    title: 'Idle OK',
    subtitle: 'ACPI',
    domain: 'sage',
    category: 'system',
    kind: 'badge_status',
    colSpan: 2,
    rowSpan: 1,
    icon: 'zap',
    active: false,
    osSource: 'ACPI',
    featured: true,
  },
  // Cream neutral files/code + OS marks + Graphite privacy micro-tiles
  {
    title: 'Code Files',
    subtitle: 'Project Files',
    domain: 'cream',
    category: 'system',
    kind: 'skeleton_card',
    colSpan: 2,
    rowSpan: 1,
    icon: 'code',
    osSource: 'Explorer',
    featured: true,
  },
  {
    title: 'JSON Config',
    subtitle: 'File',
    domain: 'cream',
    category: 'system',
    kind: 'icon_tile',
    colSpan: 1,
    rowSpan: 1,
    icon: 'braces',
    osSource: 'fs',
    featured: true,
  },
  {
    title: 'Home Files',
    subtitle: 'Dir',
    domain: 'cream',
    category: 'storage',
    kind: 'icon_tile',
    colSpan: 1,
    rowSpan: 1,
    isAppSlot: true,
    icon: 'folder',
    command: 'nautilus ~',
    osSource: 'fs',
    featured: true,
  },
  {
    title: 'Linux OS',
    subtitle: 'Kernel 6.12',
    domain: 'cream',
    category: 'system',
    kind: 'icon_tile',
    colSpan: 1,
    rowSpan: 1,
    icon: 'linux',
    osSource: 'uname -a',
    featured: true,
  },
  {
    title: 'Windows OS',
    subtitle: 'Win 11 24H2',
    domain: 'cream',
    category: 'system',
    kind: 'icon_tile',
    colSpan: 1,
    rowSpan: 1,
    icon: 'windows',
    osSource: 'WMI',
    featured: true,
  },
  {
    title: 'Night DND',
    subtitle: 'Mute',
    domain: 'graphite',
    category: 'notifications',
    kind: 'icon_tile',
    colSpan: 1,
    rowSpan: 1,
    icon: 'moon',
    osSource: 'D-Bus',
    featured: true,
  },
  {
    title: 'Cam Privacy',
    subtitle: 'Blocked',
    domain: 'graphite',
    category: 'notifications',
    kind: 'icon_tile',
    colSpan: 1,
    rowSpan: 1,
    icon: 'camera',
    osSource: 'v4l2',
    featured: true,
  },
  {
    title: 'Mic Privacy',
    subtitle: 'Muted',
    domain: 'graphite',
    category: 'notifications',
    kind: 'icon_tile',
    colSpan: 1,
    rowSpan: 1,
    icon: 'mic-off',
    osSource: 'PipeWire',
    featured: true,
  },
  {
    title: 'Session Lock',
    subtitle: 'Auth',
    domain: 'graphite',
    category: 'system',
    kind: 'icon_tile',
    colSpan: 1,
    rowSpan: 1,
    icon: 'lock',
    osSource: 'logind',
    featured: true,
  },
  {
    title: 'Eye Filter',
    subtitle: 'Blue',
    domain: 'graphite',
    category: 'system',
    kind: 'icon_tile',
    colSpan: 1,
    rowSpan: 1,
    icon: 'eye',
    osSource: 'gammastep',
    featured: true,
  },
  {
    title: 'Bluetooth Radio',
    subtitle: 'Standby',
    domain: 'graphite',
    category: 'network',
    kind: 'icon_tile',
    colSpan: 1,
    rowSpan: 1,
    icon: 'bluetooth',
    osSource: 'BlueZ',
    featured: true,
  },
];

const ALL_CATEGORIES: SystemCategory[] = [
  'cpu_gpu',
  'memory',
  'storage',
  'network',
  'thermals',
  'media',
  'launcher',
  'productivity',
  'tiling',
  'terminal',
  'notifications',
  'system',
];

let cached500: WidgetSpec[] | null = null;

export function build500Widgets(): WidgetSpec[] {
  if (cached500) return cached500;

  const shapes = buildAll150Shapes();
  const usedShapeIds = new Set<string>();
  const usedTitles = new Set<string>();
  const widgets: WidgetSpec[] = [];

  // 1. Curated Hero Bento Cluster (each title strictly unique)
  for (const hw of HERO_WIDGETS) {
    const key = hw.title.trim().toLowerCase();
    if (usedTitles.has(key)) continue;
    usedTitles.add(key);
    if (hw.shapeId) usedShapeIds.add(hw.shapeId);
    widgets.push({
      ...hw,
      id: `w-${String(widgets.length + 1).padStart(3, '0')}`,
      index: widgets.length,
    });
  }

  // 2. Remaining unused unique shapes (guarantee ALL 150 unique shapes appear!)
  const remainingShapes = shapes.filter((s) => !usedShapeIds.has(s.id));

  // Build per-category queues containing ONLY unused unique titles (zero wrapping, zero suffix hacks)
  const queues = new Map<SystemCategory, typeof UNIQUE_CATEGORY_POOLS[SystemCategory]['entries']>();
  for (const cat of ALL_CATEGORIES) {
    const fresh = UNIQUE_CATEGORY_POOLS[cat].entries.filter((entry) => {
      const k = entry.title.trim().toLowerCase();
      return !usedTitles.has(k);
    });
    queues.set(cat, [...fresh]);
  }

  // Track which categories still have fresh entries
  let seq = 0;
  let safety = 0;
  while (widgets.length < 500 && safety < 2000) {
    safety++;
    const category = ALL_CATEGORIES[seq % ALL_CATEGORIES.length];
    seq++;

    const queue = queues.get(category);
    if (!queue || queue.length === 0) continue;

    const entry = queue.shift()!;
    const titleKey = entry.title.trim().toLowerCase();
    if (usedTitles.has(titleKey)) continue;
    usedTitles.add(titleKey);

    const pool = UNIQUE_CATEGORY_POOLS[category];
    const assignedShape = remainingShapes.length > 0 ? remainingShapes.shift() : undefined;

    const domain = assignedShape
      ? (['sage', 'lavender', 'peach', 'amber', 'sky', 'cream', 'graphite'] as ColorDomain[])[
          assignedShape.index % 7
        ]
      : pool.domains[(widgets.length + assignedShapeIdxOffset(category)) % pool.domains.length];

    let kind: WidgetKind = assignedShape
      ? widgets.length % 3 === 0
        ? 'gauge_ring'
        : 'icon_tile'
      : pool.kinds[(widgets.length + seq) % pool.kinds.length];

    let colSpan: 1 | 2 | 3 | 4 = 1;
    let rowSpan: 1 | 2 = 1;

    if (assignedShape) {
      if (assignedShape.aspectHint === 'wide') {
        colSpan = 2;
        rowSpan = 1;
      } else if (assignedShape.aspectHint === 'tall') {
        colSpan = 1;
        rowSpan = 2;
      } else {
        const big = assignedShape.index % 5 === 0;
        colSpan = big ? 2 : 1;
        rowSpan = big ? 2 : 1;
      }
    } else if (kind === 'gauge_arc' || kind === 'gauge_dial' || kind === 'calendar_card') {
      colSpan = 2;
      rowSpan = 2;
    } else if (
      kind === 'sparkline' ||
      kind === 'segmented' ||
      kind === 'stat_pill' ||
      kind === 'slider_h' ||
      kind === 'toggle' ||
      kind === 'waveform' ||
      kind === 'launcher' ||
      kind === 'tiling' ||
      kind === 'checklist' ||
      kind === 'search_pill' ||
      kind === 'badge_status'
    ) {
      colSpan = seq % 11 === 0 ? 3 : 2;
      rowSpan = 1;
    } else if (kind === 'slider_v') {
      colSpan = 1;
      rowSpan = 2;
    } else if (kind === 'skeleton_card' || kind === 'terminal') {
      colSpan = 2;
      rowSpan = seq % 4 === 0 ? 2 : 1;
    }

    const seed = widgets.length * 13 + 7;
    const t = (Math.sin(seed) + 1) / 2;
    const rawVal = entry.min + t * (entry.max - entry.min);
    const value =
      entry.unit === 'GHz' || entry.unit === 'MB/s' || entry.unit === 'V' || entry.unit === 'L/m' || entry.unit === 'ms' && entry.max < 10
        ? Math.round(rawVal * 10) / 10
        : Math.round(rawVal);
    const percent = Math.max(8, Math.min(98, Math.round(14 + t * 82)));
    const outlined =
      !assignedShape &&
      (category === 'terminal' || category === 'thermals' || domain === 'graphite') &&
      seq % 6 === 0;
    const pill =
      !assignedShape &&
      !outlined &&
      (kind === 'stat_pill' ||
        kind === 'slider_h' ||
        kind === 'slider_v' ||
        kind === 'launcher' ||
        kind === 'search_pill' ||
        kind === 'toggle' ||
        kind === 'waveform' ||
        kind === 'badge_status');

    widgets.push({
      id: `w-${String(widgets.length + 1).padStart(3, '0')}`,
      index: widgets.length,
      title: entry.title,
      subtitle: entry.subtitle,
      domain,
      category,
      kind,
      colSpan,
      rowSpan,
      shapeId: assignedShape?.id,
      outlined,
      pill,
      icon: entry.icon,
      isAppSlot: Boolean(entry.isAppSlot || kind === 'launcher'),
      command: entry.command,
      aliases: entry.aliases,
      value: entry.unit !== undefined ? value : undefined,
      unit: entry.unit,
      percent,
      active: seq % 4 !== 0,
      alert: category === 'notifications' && seq % 5 === 0,
      series: deterministicSeries(seed, colSpan >= 3 ? 18 : 12),
      segments: 3 + (seq % 2),
      osSource: pool.osSource,
      featured: false,
    });
  }

  // Strict invariant: fail loudly in dev/tests if we ever fail to hit 500 unique titles or 150 shapes
  if (widgets.length !== 500) {
    throw new Error(`Expected 500 unique widgets without duplicates, generated ${widgets.length}`);
  }
  if (remainingShapes.length > 0) {
    throw new Error(`${remainingShapes.length} procedural shapes were not assigned`);
  }

  cached500 = widgets;
  return widgets;
}

function assignedShapeIdxOffset(cat: SystemCategory): number {
  return ALL_CATEGORIES.indexOf(cat);
}

export function filterWidgets(widgets: WidgetSpec[], filter: WidgetFilter): WidgetSpec[] {
  const q = (filter.query ?? '').trim().toLowerCase();
  return widgets.filter((w) => {
    if (filter.domain && filter.domain !== 'all' && w.domain !== filter.domain) return false;
    if (filter.category && filter.category !== 'all' && w.category !== filter.category) return false;
    if (filter.onlyUniqueShapes && !w.shapeId) return false;
    if (filter.onlyOutlined && !w.outlined) return false;
    if (filter.onlyApps && !w.isAppSlot) return false;
    if (q) {
      const aliasStr = w.aliases ? w.aliases.join(' ') : '';
      const hay = `${w.title} ${w.subtitle} ${aliasStr} ${w.domain} ${w.category} ${w.kind} ${w.unit ?? ''} ${w.osSource} ${w.shapeId ?? ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function getCatalogStats(widgets: WidgetSpec[]) {
  const uniqueShapes = new Set(widgets.filter((w) => w.shapeId).map((w) => w.shapeId));
  const domainCounts: Record<ColorDomain, number> = {
    sage: 0,
    lavender: 0,
    peach: 0,
    amber: 0,
    sky: 0,
    cream: 0,
    graphite: 0,
  };
  const categoryCounts = new Map<SystemCategory, number>();
  for (const w of widgets) {
    domainCounts[w.domain]++;
    categoryCounts.set(w.category, (categoryCounts.get(w.category) ?? 0) + 1);
  }
  return {
    total: widgets.length,
    uniqueShapesCount: uniqueShapes.size,
    outlinedCount: widgets.filter((w) => w.outlined).length,
    appSlotCount: widgets.filter((w) => w.isAppSlot).length,
    domainCounts,
    categoryCount: categoryCounts.size,
  };
}
