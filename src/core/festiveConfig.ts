import { ColorDomain, DOMAIN_PALETTES, DomainPalette } from './theme';

export type FestiveThemeId = 'classic' | 'frost' | 'pine' | 'crimson' | 'champagne';

export interface FestivePaletteOverride {
  container: string;
  onContainer: string;
  track: string;
  muted: string;
}

export interface FestiveTheme {
  id: FestiveThemeId;
  labelRu: string;
  shortRu: string;
  swatch: string;
  canvasBg: string;
  headerBg: string;
  islandBg: string;
  islandBorder: string;
  islandCardBg: string;
  islandCardBorder: string;
  accent: string;
  accentInk: string;
  secondaryAccent: string;
  secondaryInk: string;
  domains: Record<ColorDomain, FestivePaletteOverride>;
}

export const FESTIVE_THEMES: Record<FestiveThemeId, FestiveTheme> = {
  classic: {
    id: 'classic',
    labelRu: 'Классическая (PixelPUG)',
    shortRu: 'Обычная',
    swatch: '#B8D8BA',
    canvasBg: '#141416',
    headerBg: '#141416',
    islandBg: '#0A0A0C',
    islandBorder: '#2F2F38',
    islandCardBg: '#18181C',
    islandCardBorder: '#26262D',
    accent: '#F5DFB0',
    accentInk: '#3D2D04',
    secondaryAccent: '#D5C8F2',
    secondaryInk: '#261847',
    domains: {
      sage: DOMAIN_PALETTES.sage,
      lavender: DOMAIN_PALETTES.lavender,
      peach: DOMAIN_PALETTES.peach,
      amber: DOMAIN_PALETTES.amber,
      sky: DOMAIN_PALETTES.sky,
      cream: DOMAIN_PALETTES.cream,
      graphite: DOMAIN_PALETTES.graphite,
    },
  },
  frost: {
    id: 'frost',
    labelRu: 'Зимний иней',
    shortRu: 'Иней',
    swatch: '#BFE4FA',
    canvasBg: '#0F151D',
    headerBg: '#101720',
    islandBg: '#090E14',
    islandBorder: '#2B3E52',
    islandCardBg: '#141D28',
    islandCardBorder: '#253548',
    accent: '#BFE4FA',
    accentInk: '#0A2538',
    secondaryAccent: '#DCEAF7',
    secondaryInk: '#132436',
    domains: {
      sage: { container: '#B6DFD7', onContainer: '#0F302C', track: '#83B4AA', muted: 'rgba(15,48,44,0.22)' },
      lavender: { container: '#CDD5F8', onContainer: '#1C234A', track: '#9CA7D8', muted: 'rgba(28,35,74,0.22)' },
      peach: { container: '#E6D4EA', onContainer: '#331E38', track: '#BA9EC0', muted: 'rgba(51,30,56,0.22)' },
      amber: { container: '#EFE7C8', onContainer: '#322B0F', track: '#C2B892', muted: 'rgba(50,43,15,0.22)' },
      sky: { container: '#BFE4FA', onContainer: '#0A2538', track: '#87B7D4', muted: 'rgba(10,37,56,0.22)' },
      cream: { container: '#ECF3F9', onContainer: '#17222D', track: '#BCCAD6', muted: 'rgba(23,34,45,0.20)' },
      graphite: { container: '#1D2733', onContainer: '#D8E5F2', track: '#324254', muted: 'rgba(216,229,242,0.22)' },
    },
  },
  pine: {
    id: 'pine',
    labelRu: 'Ёлка и золото',
    shortRu: 'Ёлка',
    swatch: '#9AD1A8',
    canvasBg: '#0E1713',
    headerBg: '#101A15',
    islandBg: '#09100C',
    islandBorder: '#284033',
    islandCardBg: '#132019',
    islandCardBorder: '#23382D',
    accent: '#F5D68E',
    accentInk: '#3A2804',
    secondaryAccent: '#F0B7AE',
    secondaryInk: '#4A1812',
    domains: {
      sage: { container: '#9AD1A8', onContainer: '#10301B', track: '#6CA67B', muted: 'rgba(16,48,27,0.22)' },
      lavender: { container: '#D7E5C8', onContainer: '#213114', track: '#A7BA93', muted: 'rgba(33,49,20,0.22)' },
      peach: { container: '#F0B7AE', onContainer: '#4A1812', track: '#C5867C', muted: 'rgba(74,24,18,0.22)' },
      amber: { container: '#F5D68E', onContainer: '#3A2804', track: '#CAA85F', muted: 'rgba(58,40,4,0.22)' },
      sky: { container: '#BCE0D4', onContainer: '#0E3328', track: '#88B4A6', muted: 'rgba(14,51,40,0.22)' },
      cream: { container: '#F3EEE1', onContainer: '#1E241C', track: '#CAC1AC', muted: 'rgba(30,36,28,0.20)' },
      graphite: { container: '#1A2921', onContainer: '#D6E5DB', track: '#2F4639', muted: 'rgba(214,229,219,0.22)' },
    },
  },
  crimson: {
    id: 'crimson',
    labelRu: 'Рождественский бархат',
    shortRu: 'Бархат',
    swatch: '#F2B6B0',
    canvasBg: '#191012',
    headerBg: '#1B1113',
    islandBg: '#110A0C',
    islandBorder: '#472830',
    islandCardBg: '#22161A',
    islandCardBorder: '#3B232B',
    accent: '#F5D49B',
    accentInk: '#3B2404',
    secondaryAccent: '#F2B6B0',
    secondaryInk: '#4A1412',
    domains: {
      sage: { container: '#C5DEC0', onContainer: '#1A3017', track: '#93B08D', muted: 'rgba(26,48,23,0.22)' },
      lavender: { container: '#E6C2D1', onContainer: '#3F1427', track: '#B992A2', muted: 'rgba(63,20,39,0.22)' },
      peach: { container: '#F2B6B0', onContainer: '#4A1412', track: '#C8847D', muted: 'rgba(74,20,18,0.22)' },
      amber: { container: '#F5D49B', onContainer: '#3B2404', track: '#C9A46B', muted: 'rgba(59,36,4,0.22)' },
      sky: { container: '#E8D5C8', onContainer: '#362116', track: '#BFA797', muted: 'rgba(54,33,22,0.22)' },
      cream: { container: '#F7ECE6', onContainer: '#261816', track: '#CFC0B8', muted: 'rgba(38,24,22,0.20)' },
      graphite: { container: '#2B1D21', onContainer: '#EDD8DB', track: '#462F36', muted: 'rgba(237,216,219,0.22)' },
    },
  },
  champagne: {
    id: 'champagne',
    labelRu: 'Шампанское и ночь',
    shortRu: 'Золото',
    swatch: '#F3DFAA',
    canvasBg: '#16140F',
    headerBg: '#181510',
    islandBg: '#0E0C08',
    islandBorder: '#433A26',
    islandCardBg: '#1F1B14',
    islandCardBorder: '#383020',
    accent: '#F3DFAA',
    accentInk: '#362A06',
    secondaryAccent: '#E7D5C4',
    secondaryInk: '#302216',
    domains: {
      sage: { container: '#D7D9B4', onContainer: '#2C2E11', track: '#A9AB84', muted: 'rgba(44,46,17,0.22)' },
      lavender: { container: '#E2D4DC', onContainer: '#33202B', track: '#B4A1AC', muted: 'rgba(51,32,43,0.22)' },
      peach: { container: '#F0CEB3', onContainer: '#3F230E', track: '#C49F81', muted: 'rgba(63,35,14,0.22)' },
      amber: { container: '#F3DFAA', onContainer: '#362A06', track: '#C7B078', muted: 'rgba(54,42,6,0.22)' },
      sky: { container: '#D5E1E4', onContainer: '#1A2D32', track: '#A5B6BA', muted: 'rgba(26,45,50,0.22)' },
      cream: { container: '#F7F1E2', onContainer: '#241F14', track: '#CFC7B4', muted: 'rgba(36,31,20,0.20)' },
      graphite: { container: '#27231B', onContainer: '#EBE3D1', track: '#40392B', muted: 'rgba(235,227,209,0.22)' },
    },
  },
};

export const FESTIVE_THEME_ORDER: FestiveThemeId[] = [
  'classic',
  'frost',
  'pine',
  'crimson',
  'champagne',
];

export function getThemedPalette(domain: ColorDomain, themeId: FestiveThemeId): DomainPalette {
  const base = DOMAIN_PALETTES[domain];
  const ov = FESTIVE_THEMES[themeId]?.domains[domain];
  if (!ov) return base;
  return { ...base, ...ov };
}

export type DecorCategory = 'tinsel' | 'lights' | 'beads' | 'garland';

export interface DecorVariant {
  id: string;
  category: DecorCategory;
  index: number;
  name: string;
  colors: [string, string, string];
  shapeStyle: number; // 0..14 procedural variation key
}

function makeVariants(
  category: DecorCategory,
  defs: Array<[string, [string, string, string]]>,
): DecorVariant[] {
  return defs.map(([name, colors], index) => ({
    id: `${category}-${String(index + 1).padStart(2, '0')}`,
    category,
    index,
    name,
    colors,
    shapeStyle: index,
  }));
}

export const TINSEL_VARIANTS: DecorVariant[] = makeVariants('tinsel', [
  ['Серебряный иней', ['#E6EEF5', '#B9C8D8', '#FFFFFF']],
  ['Золотая фольга', ['#F7DF9C', '#CFA54E', '#FFF1C7']],
  ['Рубиновый вихрь', ['#E87D7B', '#B94545', '#F7C2BF']],
  ['Изумрудная хвоя', ['#7BC291', '#3E7B54', '#C6EED2']],
  ['Ледяной голубой', ['#9FD8F5', '#5C9FC2', '#DCF2FF']],
  ['Лавандовая пудра', ['#D5C8F2', '#9A86C8', '#EFE9FD']],
  ['Шампанское', ['#F4E4BE', '#C9B17E', '#FFF8E6']],
  ['Розовая медь', ['#F2C0AF', '#C2816D', '#FCE3DA']],
  ['Полярный белый', ['#F5F7FA', '#CBD5E1', '#FFFFFF']],
  ['Звёздный дождик', ['#F5DFB0', '#BFE4FA', '#FFFFFF']],
  ['Двойная косичка', ['#E58F8A', '#F5DFB0', '#9AD1A8']],
  ['Снежный пух', ['#EBF3FA', '#C5D6E6', '#FFFFFF']],
  ['Карамельная спираль', ['#F2948E', '#F7F1E8', '#E06C67']],
  ['Полуночный сапфир', ['#8FB6EC', '#4A6FA5', '#D4E6FF']],
  ['Пастельный спектр', ['#F4C5B4', '#F5DFB0', '#BFE4FA']],
]);

export const LIGHT_VARIANTS: DecorVariant[] = makeVariants('lights', [
  ['Тёплый Эдисон', ['#F7D98B', '#F2B86B', '#FFF0C2']],
  ['Ледяной циан', ['#BFE4FA', '#7EC2EB', '#E8F7FF']],
  ['Конфетный микс', ['#F28B82', '#FFF1E6', '#9AD1A8']],
  ['Пастельная радуга', ['#F4C5B4', '#D5C8F2', '#B8D8BA']],
  ['Янтарные звёзды', ['#F5DFB0', '#E5B454', '#FFF5D6']],
  ['Изумрудные мини', ['#9AD1A8', '#5EA974', '#DCF6E2']],
  ['Розовый кварц', ['#F4B8C4', '#D88296', '#FDE2E8']],
  ['Лавандовые капли', ['#D5C8F2', '#9D89D0', '#EFEAFF']],
  ['Золотые росы', ['#F5D68E', '#DDA84B', '#FFF2CC']],
  ['Арктический синий', ['#99C7F5', '#5C8FD1', '#DCEBFF']],
  ['Фонарики', ['#F4C5B4', '#F5DFB0', '#FFFFFF']],
  ['Снежинки LED', ['#DCEEFB', '#A5CEF0', '#FFFFFF']],
  ['Ягодные грозди', ['#E87D7B', '#F5D49B', '#B8D8BA']],
  ['Призма ромб', ['#C5E3F6', '#D5C8F2', '#F5DFB0']],
  ['Двойной огонь', ['#F5C689', '#BFE4FA', '#F4C5B4']],
]);

export const BEAD_VARIANTS: DecorVariant[] = makeVariants('beads', [
  ['Алый жемчуг', ['#E87B78', '#B94745', '#F7C1BF']],
  ['Золотые сферы', ['#F5D68E', '#C49A45', '#FFF0C2']],
  ['Серебряный мороз', ['#DCE5EE', '#9EB0C2', '#FFFFFF']],
  ['Слоновая кость', ['#F4ECE4', '#CEC2B5', '#FFFFFF']],
  ['Изумрудное стекло', ['#8BC89B', '#4B885C', '#CBEFD4']],
  ['Сапфировые капли', ['#8DB9EB', '#4B78B0', '#D4E7FA']],
  ['Розовое золото', ['#F2BFA8', '#C6856C', '#FCE2D7']],
  ['Матовая лаванда', ['#D5C8F2', '#9E8CC9', '#EFEAFF']],
  ['Янтарный хрусталь', ['#F5DFB0', '#CCA556', '#FFF3D4']],
  ['Алый и золото', ['#E87B78', '#F5D68E', '#FFFFFF']],
  ['Тройной перехлёст', ['#F5D68E', '#E87B78', '#B8D8BA']],
  ['Жемчужные волны', ['#F2ECE4', '#C5E3F6', '#FFFFFF']],
  ['Гранёный ромб', ['#C5E3F6', '#8DB9EB', '#F5F9FD']],
  ['Карамельные бусы', ['#F2948E', '#FFFFFF', '#E57A75']],
  ['Ночной жемчуг', ['#94A3B8', '#DCE5EE', '#BFE4FA']],
]);

export const GARLAND_VARIANTS: DecorVariant[] = makeVariants('garland', [
  ['Еловые ветки', ['#5C8A64', '#3B5E42', '#E87B78']],
  ['Заснеженная сосна', ['#6D9A7A', '#EBF3F9', '#F5D68E']],
  ['Остролист и ягоды', ['#5F9167', '#E26F6A', '#F4ECE4']],
  ['Бумажные звёзды', ['#F5DFB0', '#F4C5B4', '#FFFFFF']],
  ['Фетровые флажки', ['#F28F89', '#B8D8BA', '#F5DFB0']],
  ['Золотые колокольчики', ['#F5D68E', '#CCA047', '#E87B78']],
  ['Шишки и ягоды', ['#7D5E46', '#5C8A64', '#E87B78']],
  ['Цепочка снежинок', ['#DCEEFB', '#BFE4FA', '#FFFFFF']],
  ['Имбирные пряники', ['#D9A679', '#F4ECE4', '#E87B78']],
  ['Атласные банты', ['#E8827E', '#F5D68E', '#FCE5E4']],
  ['Эвкалипт и иней', ['#9EC5B1', '#DCEAE4', '#F5DFB0']],
  ['Леденцы трости', ['#E87B78', '#FFFFFF', '#9AD1A8']],
  ['Оригами ромбы', ['#C5E3F6', '#D5C8F2', '#F5DFB0']],
  ['Бумажные фонарики', ['#F4C5B4', '#F5DFB0', '#E87B78']],
  ['Новогодние шары', ['#E87B78', '#F5D68E', '#BFE4FA']],
]);

export const ALL_DECOR_MAP: Record<DecorCategory, DecorVariant[]> = {
  tinsel: TINSEL_VARIANTS,
  lights: LIGHT_VARIANTS,
  beads: BEAD_VARIANTS,
  garland: GARLAND_VARIANTS,
};

export interface FestiveSettings {
  themeId: FestiveThemeId;
  snowEnabled: boolean;
  tinselEnabled: boolean;
  tinselId: string;
  lightsEnabled: boolean;
  lightsId: string;
  beadsEnabled: boolean;
  beadsId: string;
  garlandEnabled: boolean;
  garlandId: string;
  soundEnabled: boolean;
  decorOnTopBar: boolean;
}

export const DEFAULT_FESTIVE_SETTINGS: FestiveSettings = {
  themeId: 'frost',
  snowEnabled: true,
  tinselEnabled: false,
  tinselId: 'tinsel-01',
  lightsEnabled: true,
  lightsId: 'lights-01',
  beadsEnabled: false,
  beadsId: 'beads-02',
  garlandEnabled: true,
  garlandId: 'garland-02',
  soundEnabled: true,
  decorOnTopBar: true,
};

export const NEW_YEAR_GREETINGS: Array<{ title: string; text: string; tag: string }> = [
  {
    title: 'С наступающим Новым годом!',
    text: 'Пусть каждый новый день приносит чистый код без багов, тишину в кулерах, тёплый уют дома и много светлых побед.',
    tag: 'Тепло и уют',
  },
  {
    title: 'Время чудес и новых идей',
    text: 'Пусть все смелые проекты собираются с первого раза, мечты сбываются легко, а рядом всегда будут самые близкие люди.',
    tag: 'Вдохновение',
  },
  {
    title: 'Волшебной зимней сказки!',
    text: 'Пусть за окном мягко кружится снег, на душе царит спокойствие, а впереди ждёт год ярких путешествий и радости.',
    tag: 'Волшебство',
  },
  {
    title: 'Успеха на всех частотах',
    text: 'Пусть в новом году хватает энергии на главное, пинг остаётся минимальным, а каждый старт открывает лучшие горизонты.',
    tag: 'Для гиков',
  },
  {
    title: 'Света, здоровья и добра!',
    text: 'Желаем крепкого здоровья, ясного неба над головой, искреннего смеха и сотни поводов гордиться собой.',
    tag: 'Счастье',
  },
  {
    title: 'Новогодний перезапуск',
    text: 'Оставьте всю усталость в уходящем году. Возьмите с собой только тепло, дружбу, любовь и уверенность в завтрашнем дне.',
    tag: 'Обновление',
  },
  {
    title: 'Пусть исполнится заветное',
    text: 'Под бой курантов загадайте самое смелое желание — пусть этот год щедро отблагодарит вас за труд и доброту.',
    tag: 'Мечты',
  },
  {
    title: 'Гармонии в каждом часе',
    text: 'Пусть работа вдохновляет, отдых по-настоящему восстанавливает, а в доме всегда пахнет мандаринами и хвоей.',
    tag: 'Баланс',
  },
];

export interface NewYearCountdown {
  targetYear: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isHolidayWeek: boolean;
}

export function getNewYearCountdown(now: Date = new Date()): NewYearCountdown {
  const month = now.getMonth();
  const day = now.getDate();
  const isHolidayWeek = month === 0 && day <= 7;
  const targetYear = isHolidayWeek ? now.getFullYear() : now.getFullYear() + 1;
  const target = new Date(targetYear, 0, 1, 0, 0, 0, 0).getTime();
  const diffMs = Math.max(0, target - now.getTime());
  const totalSec = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { targetYear, days, hours, minutes, seconds, isHolidayWeek };
}

export function getDecorVariant(category: DecorCategory, id: string): DecorVariant {
  const list = ALL_DECOR_MAP[category];
  return list.find((v) => v.id === id) ?? list[0];
}
