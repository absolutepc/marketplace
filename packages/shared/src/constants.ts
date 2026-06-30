export const ROOT_CATEGORIES = [
  { slug: 'clothing', name: 'Одежда', isAdult: false },
  { slug: 'electronics', name: 'Электроника', isAdult: false },
  { slug: 'auto-parts', name: 'Автозапчасти', isAdult: false },
  { slug: 'furniture', name: 'Мебель', isAdult: false },
  { slug: 'accessories', name: 'Аксессуары', isAdult: false },
  { slug: 'home-appliances', name: 'Бытовая техника', isAdult: false },
  { slug: 'household-chemicals', name: 'Бытовая химия', isAdult: false },
  { slug: 'building-materials', name: 'Стройматериалы', isAdult: false },
  { slug: 'tools', name: 'Инструменты для строительства и ремонта', isAdult: false },
  { slug: 'sports', name: 'Спорттовары', isAdult: false },
] as const;

export const FORBIDDEN_KEYWORDS = [
  'алкоголь',
  'алcohol',
  'вино',
  'водка',
  'пиво',
  'сигарет',
  'табак',
  'кальян',
  '18+',
  'пorn',
  'эротик',
  'интим',
  'sex',
  'xxx',
  'adult',
];

export const DEFAULT_COMMISSION_PERCENT = 10;
export const DEFAULT_REGISTRATION_FEE = 5000;
export const AUTO_COMPLETE_DAYS = 14;

export const API_VERSION = 'v1';
