import { VECTOR_WALLPAPER_URIS } from './proceduralWallpapers';

export type WallpaperCategory = 'all' | 'abstract' | 'nature' | 'pugs' | 'holiday';

export interface BuiltinWallpaper {
  id: string;
  name: string;
  category: Exclude<WallpaperCategory, 'all'>;
  src: string;
  isVector?: boolean;
}

export const BUILTIN_WALLPAPERS: BuiltinWallpaper[] = [
  // Material You Crisp Vector Art (1..14) — infinite resolution SVG
  { id: 'wp-01', name: 'Цветные розетки', category: 'abstract', src: VECTOR_WALLPAPER_URIS.rosettes, isVector: true },
  { id: 'wp-02', name: 'Клевер и петли', category: 'abstract', src: VECTOR_WALLPAPER_URIS.cloverLoops, isVector: true },
  { id: 'wp-03', name: 'Янтарные линии', category: 'abstract', src: VECTOR_WALLPAPER_URIS.amberLines, isVector: true },
  { id: 'wp-04', name: 'Бенто-плитки', category: 'abstract', src: VECTOR_WALLPAPER_URIS.bentoTiles, isVector: true },
  { id: 'wp-05', name: 'Тёмные волны', category: 'abstract', src: VECTOR_WALLPAPER_URIS.darkWaves, isVector: true },
  { id: 'wp-06', name: 'Пастельные диски', category: 'abstract', src: VECTOR_WALLPAPER_URIS.pastelDiscs, isVector: true },
  { id: 'wp-07', name: 'Орбиты и кольца', category: 'abstract', src: VECTOR_WALLPAPER_URIS.orbits, isVector: true },
  { id: 'wp-08', name: 'Пиксель-формы', category: 'abstract', src: VECTOR_WALLPAPER_URIS.pixelShapes, isVector: true },
  { id: 'wp-09', name: 'Конфетти сквирклы', category: 'abstract', src: VECTOR_WALLPAPER_URIS.confettiSquirkles, isVector: true },
  { id: 'wp-10', name: 'Мягкие дюны', category: 'abstract', src: VECTOR_WALLPAPER_URIS.softDunes, isVector: true },
  { id: 'wp-11', name: 'Кремовые дуги', category: 'abstract', src: VECTOR_WALLPAPER_URIS.creamArches, isVector: true },
  { id: 'wp-12', name: 'Мозаика Material', category: 'abstract', src: VECTOR_WALLPAPER_URIS.materialMosaic, isVector: true },
  { id: 'wp-13', name: 'Радиальный цветок', category: 'abstract', src: VECTOR_WALLPAPER_URIS.radialBloom, isVector: true },
  { id: 'wp-14', name: 'Капсульная сетка', category: 'abstract', src: VECTOR_WALLPAPER_URIS.capsuleGrid, isVector: true },

  // HD Nature Photography (15..26) — 1600×900 sharp photography
  { id: 'wp-15', name: 'Туманные горы', category: 'nature', src: '/assets/wallpapers/wp_misty_mountains.jpg' },
  { id: 'wp-16', name: 'Ночной дождь', category: 'nature', src: '/assets/wallpapers/wp_rainy_city.jpg' },
  { id: 'wp-17', name: 'Скалы и океан', category: 'nature', src: '/assets/wallpapers/wp_ocean_cliffs.jpg' },
  { id: 'wp-18', name: 'Снежные вершины', category: 'nature', src: '/assets/wallpapers/wp_snow_peaks.jpg' },
  { id: 'wp-19', name: 'Солнечный лес', category: 'nature', src: '/assets/wallpapers/wp_sunlit_forest.jpg' },
  { id: 'wp-20', name: 'Золотая пустыня', category: 'nature', src: '/assets/wallpapers/wp_golden_dunes.jpg' },
  { id: 'wp-21', name: 'Гроза над морем', category: 'nature', src: '/assets/wallpapers/wp_storm_sea.jpg' },
  { id: 'wp-22', name: 'Сакура в тумане', category: 'nature', src: '/assets/wallpapers/wp_sakura_mist.jpg' },
  { id: 'wp-23', name: 'Северное сияние', category: 'nature', src: '/assets/wallpapers/wp_aurora_lake.jpg' },
  { id: 'wp-24', name: 'Млечный путь', category: 'nature', src: '/assets/wallpapers/wp_milky_way.jpg' },
  { id: 'wp-25', name: 'Красный каньон', category: 'nature', src: '/assets/wallpapers/wp_red_canyon.jpg' },
  { id: 'wp-26', name: 'Зимний иней', category: 'holiday', src: '/assets/wallpapers/wp_winter_frost.jpg' },

  // HD Pugs (27..31)
  { id: 'wp-27', name: 'Спящий мопс', category: 'pugs', src: '/assets/wallpapers/wp_sleepy_pug.jpg' },
  { id: 'wp-28', name: 'Мопс в свитере', category: 'pugs', src: '/assets/wallpapers/wp_pug_sweater.jpg' },
  { id: 'wp-29', name: 'Осень и мопс', category: 'pugs', src: '/assets/wallpapers/wp_autumn_pug.jpg' },
  { id: 'wp-30', name: 'Чёрный мопс', category: 'pugs', src: '/assets/wallpapers/wp_black_pug.jpg' },
  { id: 'wp-31', name: 'Уют у камина', category: 'pugs', src: '/assets/wallpapers/wp_pug_fireplace.jpg' },

  // HD Holiday (32..36)
  { id: 'wp-32', name: 'Золотые шары', category: 'holiday', src: '/assets/wallpapers/wp_holiday_tree.jpg' },
  { id: 'wp-33', name: 'Тёплая гирлянда', category: 'holiday', src: '/assets/wallpapers/wp_holiday_lights.jpg' },
  { id: 'wp-34', name: 'Серебро на ели', category: 'holiday', src: '/assets/wallpapers/wp_silver_baubles.jpg' },
  { id: 'wp-35', name: 'Салют над водой', category: 'holiday', src: '/assets/wallpapers/wp_holiday_fireworks.jpg' },
  { id: 'wp-36', name: 'Какао у окна', category: 'holiday', src: '/assets/wallpapers/wp_hot_cocoa.jpg' },
];

export type WallpaperSource =
  | 'none'
  | 'builtin'
  | 'custom_image'
  | 'custom_video'
  | 'url_live'
  | 'wallpaper_engine';

export type LiveUrlKind = 'auto' | 'video' | 'image' | 'iframe';

export interface SavedUrlWallpaper {
  id: string;
  label: string;
  url: string;
  kind: LiveUrlKind;
}

export interface WallpaperEngineConfig {
  connected: boolean;
  exePath: string;
  projectId: string;
  projectName: string;
  bridgePort: number;
  webMode: 'local_preview' | 'steam_launch' | 'websocket_bridge';
  previewSrc: string;
}

export interface WallpaperSettings {
  source: WallpaperSource;
  builtinId: string;
  url: string;
  urlKind: LiveUrlKind;
  savedUrls: SavedUrlWallpaper[];
  customImageName: string;
  customVideoName: string;
  dimPct: number; // 0..85
  blurPx: number; // 0..24
  fit: 'cover' | 'contain';
  playbackRate: number; // 0.25..2
  muted: boolean;
  pauseWhenHidden: boolean;
  widgetOpacityPct: number; // 55..100
  wallpaperEngine: WallpaperEngineConfig;
}

export const DEFAULT_WALLPAPER_SETTINGS: WallpaperSettings = {
  source: 'none',
  builtinId: 'wp-27',
  url: '',
  urlKind: 'auto',
  savedUrls: [],
  customImageName: '',
  customVideoName: '',
  dimPct: 38,
  blurPx: 0,
  fit: 'cover',
  playbackRate: 1,
  muted: true,
  pauseWhenHidden: true,
  widgetOpacityPct: 92,
  wallpaperEngine: {
    connected: false,
    exePath: 'C:\\Program Files (x86)\\Steam\\steamapps\\common\\wallpaper_engine\\wallpaper64.exe',
    projectId: '',
    projectName: '',
    bridgePort: 7878,
    webMode: 'steam_launch',
    previewSrc: '',
  },
};

export function detectLiveUrlKind(url: string, explicit: LiveUrlKind = 'auto'): Exclude<LiveUrlKind, 'auto'> {
  if (explicit !== 'auto') return explicit;
  const clean = url.trim().toLowerCase().split('?')[0].split('#')[0];
  if (/\.(mp4|webm|ogv|mov|m4v)$/.test(clean)) return 'video';
  if (/\.(png|jpe?g|webp|gif|avif|svg)$/.test(clean)) return 'image';
  return 'iframe';
}

export function isSafeHttpOrRelativeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') || trimmed.startsWith('./')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getBuiltinWallpaperById(id: string): BuiltinWallpaper {
  return BUILTIN_WALLPAPERS.find((w) => w.id === id) ?? BUILTIN_WALLPAPERS[0];
}
