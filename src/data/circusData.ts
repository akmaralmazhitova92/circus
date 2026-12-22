export type Language = 'ky' | 'ru';

export type ZoneId = 'vip' | 'central' | 'side' | 'balcony';

export type ArenaLayoutId = 'grand-oval-arena' | 'round-chapiteau';

export interface ZoneConfig {
  id: ZoneId;
  color: string;
  hoverColor: string;
  surfaceTint: string;
  borderTint: string;
  name: Record<Language, string>;
  description: Record<Language, string>;
  price: number;
}

export interface ArenaRowConfig {
  row: 'A' | 'B' | 'C' | 'D';
  rx: number;
  ry: number;
  count: number;
  seatRadius: number;
  mode: 'single' | 'split-central-side';
  centralThreshold?: number;
  gapAngleDeg?: number;
  gapSpanDeg?: number;
  defaultZone: ZoneId;
}

export interface ArenaConfig {
  id: ArenaLayoutId;
  name: Record<Language, string>;
  shortName: Record<Language, string>;
  subtitle: Record<Language, string>;
  address: Record<Language, string>;
  viewBoxWidth: number;
  viewBoxHeight: number;
  ringRx: number;
  ringRy: number;
  entranceLabel: Record<Language, string>;
  rows: ArenaRowConfig[];
  bookedSeed: number;
  bookedMod: number;
}

export type SeatStatus = 'available' | 'selected' | 'held' | 'booked';

export interface SeatItem {
  id: string;
  label: string;
  row: ArenaRowConfig['row'];
  number: number;
  zoneId: ZoneId;
  x: number;
  y: number;
  radius: number;
  isBooked: boolean;
}

export interface ShowSession {
  id: string;
  dateISO: string;
  dayKey: 'sat' | 'sun';
  dayShort: Record<Language, string>;
  dateLabel: Record<Language, string>;
  monthYear: Record<Language, string>;
  time: string;
  hallNote: Record<Language, string>;
  seatsLeft: number;
}

export interface TourCity {
  id: string;
  name: Record<Language, string>;
  heroHeadline: Record<Language, string>;
  venueName: Record<Language, string>;
  address: Record<Language, string>;
  dateRangeLabel: Record<Language, string>;
  premiereDateISO: string;
  arenaLayoutId: ArenaLayoutId;
  salesOpen: boolean;
  comingSoonNote?: Record<Language, string>;
  sessions: ShowSession[];
}

export interface ShowAct {
  id: string;
  index: string;
  title: Record<Language, string>;
  category: Record<Language, string>;
  description: Record<Language, string>;
  duration: Record<Language, string>;
  image: string;
  alt: Record<Language, string>;
  featured?: boolean;
}

export interface GalleryItem {
  id: string;
  title: Record<Language, string>;
  subtitle: Record<Language, string>;
  kind: 'photo' | 'video';
  duration?: string;
  image: string;
  alt: Record<Language, string>;
  objectPosition?: string;
}

export interface FaqItem {
  id: string;
  question: Record<Language, string>;
  answer: Record<Language, string>;
}

/**
 * Single source of truth for seating zone colors and ticket prices (in KGS / сом).
 */
export const ZONE_ORDER: ZoneId[] = ['vip', 'central', 'side', 'balcony'];

export const ZONE_CONFIG: Record<ZoneId, ZoneConfig> = {
  vip: {
    id: 'vip',
    color: '#F59E0B',
    hoverColor: '#FBBF24',
    surfaceTint: 'rgba(245, 158, 11, 0.16)',
    borderTint: 'rgba(245, 158, 11, 0.55)',
    name: { ky: 'VIP', ru: 'VIP' },
    description: {
      ky: 'Манеждин алдындагы 1-катар',
      ru: 'Первый ряд прямо у манежа',
    },
    price: 1500,
  },
  central: {
    id: 'central',
    color: '#3B82F6',
    hoverColor: '#60A5FA',
    surfaceTint: 'rgba(59, 130, 246, 0.16)',
    borderTint: 'rgba(59, 130, 246, 0.55)',
    name: { ky: 'Борбордук сектор', ru: 'Центральный сектор' },
    description: {
      ky: 'Борбордук түз көрүнүштүү орундар',
      ru: 'Прямой центральный обзор арены',
    },
    price: 1000,
  },
  side: {
    id: 'side',
    color: '#10B981',
    hoverColor: '#34D399',
    surfaceTint: 'rgba(16, 185, 129, 0.16)',
    borderTint: 'rgba(16, 185, 129, 0.55)',
    name: { ky: 'Каптал сектору', ru: 'Боковой сектор' },
    description: {
      ky: 'Аренаны капталынан жакшы көрүү',
      ru: 'Удобный обзор с боковых сторон',
    },
    price: 700,
  },
  balcony: {
    id: 'balcony',
    color: '#A855F7',
    hoverColor: '#C084FC',
    surfaceTint: 'rgba(168, 85, 247, 0.16)',
    borderTint: 'rgba(168, 85, 247, 0.55)',
    name: { ky: 'Балкон', ru: 'Балкон' },
    description: {
      ky: 'Жогорку панорамалык катар',
      ru: 'Верхний панорамный ряд',
    },
    price: 500,
  },
};

export function getMinTicketPrice(): number {
  return Math.min(...ZONE_ORDER.map((id) => ZONE_CONFIG[id].price));
}

export function formatKgs(amount: number): string {
  return `${amount.toLocaleString('ru-RU')} сом`;
}

export const ARENA_LAYOUTS: Record<ArenaLayoutId, ArenaConfig> = {
  'grand-oval-arena': {
    id: 'grand-oval-arena',
    name: {
      ky: 'Чоң сүйрү арена',
      ru: 'Большой овальный зал',
    },
    shortName: {
      ky: 'Сүйрү арена',
      ru: 'Овальный зал',
    },
    subtitle: {
      ky: 'Сүйрү чоң зал · 4 катар',
      ru: 'Большой овальный зал · 4 ряда',
    },
    address: {
      ky: 'Борбордук арена',
      ru: 'Центральная арена',
    },
    viewBoxWidth: 640,
    viewBoxHeight: 440,
    ringRx: 78,
    ringRy: 50,
    entranceLabel: {
      ky: 'Артисттердин чыгуусу',
      ru: 'Выход артистов',
    },
    bookedSeed: 7,
    bookedMod: 5,
    rows: [
      {
        row: 'A',
        rx: 114,
        ry: 78,
        count: 14,
        seatRadius: 11,
        mode: 'single',
        defaultZone: 'vip',
      },
      {
        row: 'B',
        rx: 156,
        ry: 108,
        count: 20,
        seatRadius: 10.5,
        mode: 'split-central-side',
        centralThreshold: 0.48,
        defaultZone: 'central',
      },
      {
        row: 'C',
        rx: 198,
        ry: 138,
        count: 26,
        seatRadius: 10.5,
        mode: 'split-central-side',
        centralThreshold: 0.52,
        defaultZone: 'side',
      },
      {
        row: 'D',
        rx: 242,
        ry: 168,
        count: 32,
        seatRadius: 10,
        mode: 'single',
        defaultZone: 'balcony',
      },
    ],
  },
  'round-chapiteau': {
    id: 'round-chapiteau',
    name: {
      ky: 'Тегерек шапито чатыры',
      ru: 'Круглый шатёр-шапито',
    },
    shortName: {
      ky: 'Шапито чатыры',
      ru: 'Шатёр-шапито',
    },
    subtitle: {
      ky: 'Классикалык тегерек чатыр · 4 катар',
      ru: 'Классический круглый шатёр · 4 ряда',
    },
    address: {
      ky: 'Шапито чатыры',
      ru: 'Шатёр-шапито',
    },
    viewBoxWidth: 640,
    viewBoxHeight: 456,
    ringRx: 66,
    ringRy: 58,
    entranceLabel: {
      ky: 'Башкы арка',
      ru: 'Главная арка',
    },
    bookedSeed: 13,
    bookedMod: 4,
    rows: [
      {
        row: 'A',
        rx: 102,
        ry: 88,
        count: 12,
        seatRadius: 11,
        mode: 'single',
        gapAngleDeg: 270,
        gapSpanDeg: 34,
        defaultZone: 'vip',
      },
      {
        row: 'B',
        rx: 142,
        ry: 124,
        count: 18,
        seatRadius: 10.5,
        mode: 'split-central-side',
        centralThreshold: 0.5,
        gapAngleDeg: 270,
        gapSpanDeg: 26,
        defaultZone: 'central',
      },
      {
        row: 'C',
        rx: 182,
        ry: 158,
        count: 24,
        seatRadius: 10.5,
        mode: 'split-central-side',
        centralThreshold: 0.5,
        gapAngleDeg: 270,
        gapSpanDeg: 20,
        defaultZone: 'side',
      },
      {
        row: 'D',
        rx: 224,
        ry: 192,
        count: 28,
        seatRadius: 10,
        mode: 'single',
        gapAngleDeg: 270,
        gapSpanDeg: 18,
        defaultZone: 'balcony',
      },
    ],
  },
};

/**
 * Single source of truth for Kyrgyzstan touring circus cities, venues, dates, and sessions.
 */
export const TOUR_CITIES: TourCity[] = [
  {
    id: 'bishkek',
    name: { ky: 'Бишкек', ru: 'Бишкек' },
    heroHeadline: {
      ky: 'Жакында Бишкек шаарында',
      ru: 'Скоро в городе Бишкек',
    },
    venueName: {
      ky: 'Бишкек — Мамлекеттик цирк',
      ru: 'Бишкек — Госцирк',
    },
    address: {
      ky: 'Бишкек шаары, Жумабек көч., 119 · Мамлекеттик цирк (демо)',
      ru: 'г. Бишкек, ул. Жумабека, 119 · Госцирк им. А. Изибаева (демо)',
    },
    dateRangeLabel: {
      ky: '26 декабрь — 3 январь',
      ru: '26 декабря — 3 января',
    },
    premiereDateISO: '2026-12-26T14:00:00+06:00',
    arenaLayoutId: 'grand-oval-arena',
    salesOpen: true,
    sessions: [
      {
        id: 'bik-dec-26-14',
        dateISO: '2026-12-26',
        dayKey: 'sat',
        dayShort: { ky: 'Ишемби', ru: 'Суббота' },
        dateLabel: { ky: '26 дек', ru: '26 дек' },
        monthYear: { ky: 'Декабрь, 2026', ru: 'Декабрь 2026' },
        time: '14:00',
        hallNote: { ky: 'Премьералык ачылыш', ru: 'Премьерное открытие' },
        seatsLeft: 48,
      },
      {
        id: 'bik-dec-26-17',
        dateISO: '2026-12-26',
        dayKey: 'sat',
        dayShort: { ky: 'Ишемби', ru: 'Суббота' },
        dateLabel: { ky: '26 дек', ru: '26 дек' },
        monthYear: { ky: 'Декабрь, 2026', ru: 'Декабрь 2026' },
        time: '17:00',
        hallNote: { ky: 'Кечки гранд-шоу', ru: 'Вечернее гранд-шоу' },
        seatsLeft: 21,
      },
      {
        id: 'bik-dec-27-13',
        dateISO: '2026-12-27',
        dayKey: 'sun',
        dayShort: { ky: 'Жекшемби', ru: 'Воскресенье' },
        dateLabel: { ky: '27 дек', ru: '27 дек' },
        monthYear: { ky: 'Декабрь, 2026', ru: 'Декабрь 2026' },
        time: '13:00',
        hallNote: { ky: 'Үй-бүлөлүк сеанс', ru: 'Семейный сеанс' },
        seatsLeft: 62,
      },
      {
        id: 'bik-dec-27-16',
        dateISO: '2026-12-27',
        dayKey: 'sun',
        dayShort: { ky: 'Жекшемби', ru: 'Воскресенье' },
        dateLabel: { ky: '27 дек', ru: '27 дек' },
        monthYear: { ky: 'Декабрь, 2026', ru: 'Декабрь 2026' },
        time: '16:00',
        hallNote: { ky: 'Аншлагдуу шоу', ru: 'Популярный сеанс' },
        seatsLeft: 29,
      },
      {
        id: 'bik-jan-02-14',
        dateISO: '2027-01-02',
        dayKey: 'sat',
        dayShort: { ky: 'Ишемби', ru: 'Суббота' },
        dateLabel: { ky: '2 янв', ru: '2 янв' },
        monthYear: { ky: 'Январь, 2027', ru: 'Январь 2027' },
        time: '14:00',
        hallNote: { ky: 'Майрамдык көрсөтүү', ru: 'Праздничный показ' },
        seatsLeft: 76,
      },
      {
        id: 'bik-jan-03-13',
        dateISO: '2027-01-03',
        dayKey: 'sun',
        dayShort: { ky: 'Жекшемби', ru: 'Воскресенье' },
        dateLabel: { ky: '3 янв', ru: '3 янв' },
        monthYear: { ky: 'Январь, 2027', ru: 'Январь 2027' },
        time: '13:00',
        hallNote: { ky: 'Жыйынтыктоочу сеанс', ru: 'Финальный сеанс' },
        seatsLeft: 54,
      },
    ],
  },
  {
    id: 'osh',
    name: { ky: 'Ош', ru: 'Ош' },
    heroHeadline: {
      ky: 'Жакында Ош шаарында',
      ru: 'Скоро в городе Ош',
    },
    venueName: {
      ky: 'Ош — Шаардык арена',
      ru: 'Ош — Городская арена',
    },
    address: {
      ky: 'Ош шаары, Борбордук аянт, Шапито чатыры (багыт: Ленин көч.)',
      ru: 'г. Ош, Центральная площадь, шатёр-шапито (ориентир: ул. Ленина)',
    },
    dateRangeLabel: {
      ky: '9 январь — 17 январь',
      ru: '9 января — 17 января',
    },
    premiereDateISO: '2027-01-09T14:00:00+06:00',
    arenaLayoutId: 'grand-oval-arena',
    salesOpen: true,
    sessions: [
      {
        id: 'osh-jan-09-14',
        dateISO: '2027-01-09',
        dayKey: 'sat',
        dayShort: { ky: 'Ишемби', ru: 'Суббота' },
        dateLabel: { ky: '9 янв', ru: '9 янв' },
        monthYear: { ky: 'Январь, 2027', ru: 'Январь 2027' },
        time: '14:00',
        hallNote: { ky: 'Күндүзгү премьера', ru: 'Дневная премьера' },
        seatsLeft: 42,
      },
      {
        id: 'osh-jan-09-17',
        dateISO: '2027-01-09',
        dayKey: 'sat',
        dayShort: { ky: 'Ишемби', ru: 'Суббота' },
        dateLabel: { ky: '9 янв', ru: '9 янв' },
        monthYear: { ky: 'Январь, 2027', ru: 'Январь 2027' },
        time: '17:00',
        hallNote: { ky: 'Кечки чоң шоу', ru: 'Вечернее гранд-шоу' },
        seatsLeft: 18,
      },
      {
        id: 'osh-jan-10-13',
        dateISO: '2027-01-10',
        dayKey: 'sun',
        dayShort: { ky: 'Жекшемби', ru: 'Воскресенье' },
        dateLabel: { ky: '10 янв', ru: '10 янв' },
        monthYear: { ky: 'Январь, 2027', ru: 'Январь 2027' },
        time: '13:00',
        hallNote: { ky: 'Үй-бүлөлүк сеанс', ru: 'Семейный сеанс' },
        seatsLeft: 56,
      },
      {
        id: 'osh-jan-10-16',
        dateISO: '2027-01-10',
        dayKey: 'sun',
        dayShort: { ky: 'Жекшемби', ru: 'Воскресенье' },
        dateLabel: { ky: '10 янв', ru: '10 янв' },
        monthYear: { ky: 'Январь, 2027', ru: 'Январь 2027' },
        time: '16:00',
        hallNote: { ky: 'Кечки шоу', ru: 'Вечерний сеанс' },
        seatsLeft: 24,
      },
      {
        id: 'osh-jan-16-14',
        dateISO: '2027-01-16',
        dayKey: 'sat',
        dayShort: { ky: 'Ишемби', ru: 'Суббота' },
        dateLabel: { ky: '16 янв', ru: '16 янв' },
        monthYear: { ky: 'Январь, 2027', ru: 'Январь 2027' },
        time: '14:00',
        hallNote: { ky: 'Кошумча көрсөтүү', ru: 'Дополнительный показ' },
        seatsLeft: 67,
      },
      {
        id: 'osh-jan-17-13',
        dateISO: '2027-01-17',
        dayKey: 'sun',
        dayShort: { ky: 'Жекшемби', ru: 'Воскресенье' },
        dateLabel: { ky: '17 янв', ru: '17 янв' },
        monthYear: { ky: 'Январь, 2027', ru: 'Январь 2027' },
        time: '13:00',
        hallNote: { ky: 'Финалдык сеанс', ru: 'Финальный сеанс' },
        seatsLeft: 45,
      },
    ],
  },
  {
    id: 'jalal-abad',
    name: { ky: 'Жалал-Абад', ru: 'Джалал-Абад' },
    heroHeadline: {
      ky: 'Жакында Жалал-Абад шаарында',
      ru: 'Скоро в городе Джалал-Абад',
    },
    venueName: {
      ky: 'Жалал-Абад — Борбордук шапито',
      ru: 'Джалал-Абад — Центральное шапито',
    },
    address: {
      ky: 'Жалал-Абад шаары, Эркиндик аянты, Шапито чатыры (демо)',
      ru: 'г. Джалал-Абад, площадь Эркиндик, шатёр-шапито (демо)',
    },
    dateRangeLabel: {
      ky: '23 январь — 31 январь',
      ru: '23 января — 31 января',
    },
    premiereDateISO: '2027-01-23T14:00:00+06:00',
    arenaLayoutId: 'round-chapiteau',
    salesOpen: true,
    sessions: [
      {
        id: 'jla-jan-23-14',
        dateISO: '2027-01-23',
        dayKey: 'sat',
        dayShort: { ky: 'Ишемби', ru: 'Суббота' },
        dateLabel: { ky: '23 янв', ru: '23 янв' },
        monthYear: { ky: 'Январь, 2027', ru: 'Январь 2027' },
        time: '14:00',
        hallNote: { ky: 'Премьера', ru: 'Премьера' },
        seatsLeft: 51,
      },
      {
        id: 'jla-jan-23-17',
        dateISO: '2027-01-23',
        dayKey: 'sat',
        dayShort: { ky: 'Ишемби', ru: 'Суббота' },
        dateLabel: { ky: '23 янв', ru: '23 янв' },
        monthYear: { ky: 'Январь, 2027', ru: 'Январь 2027' },
        time: '17:00',
        hallNote: { ky: 'Кечки шоу', ru: 'Вечернее шоу' },
        seatsLeft: 33,
      },
      {
        id: 'jla-jan-24-13',
        dateISO: '2027-01-24',
        dayKey: 'sun',
        dayShort: { ky: 'Жекшемби', ru: 'Воскресенье' },
        dateLabel: { ky: '24 янв', ru: '24 янв' },
        monthYear: { ky: 'Январь, 2027', ru: 'Январь 2027' },
        time: '13:00',
        hallNote: { ky: 'Үй-бүлөлүк сеанс', ru: 'Семейный сеанс' },
        seatsLeft: 64,
      },
      {
        id: 'jla-jan-30-14',
        dateISO: '2027-01-30',
        dayKey: 'sat',
        dayShort: { ky: 'Ишемби', ru: 'Суббота' },
        dateLabel: { ky: '30 янв', ru: '30 янв' },
        monthYear: { ky: 'Январь, 2027', ru: 'Январь 2027' },
        time: '14:00',
        hallNote: { ky: 'Дем алыш шоусу', ru: 'Шоу выходного дня' },
        seatsLeft: 49,
      },
    ],
  },
  {
    id: 'karakol',
    name: { ky: 'Каракол', ru: 'Каракол' },
    heroHeadline: {
      ky: 'Жакында Каракол шаарында',
      ru: 'Скоро в городе Каракол',
    },
    venueName: {
      ky: 'Каракол — Шаардык арена',
      ru: 'Каракол — Городская арена',
    },
    address: {
      ky: 'Каракол шаары, Гагарин көч., Борбордук стадион алды (демо)',
      ru: 'г. Каракол, ул. Гагарина, у Центрального стадиона (демо)',
    },
    dateRangeLabel: {
      ky: '6 февраль — 14 февраль',
      ru: '6 февраля — 14 февраля',
    },
    premiereDateISO: '2027-02-06T14:00:00+06:00',
    arenaLayoutId: 'grand-oval-arena',
    salesOpen: true,
    sessions: [
      {
        id: 'krk-feb-06-14',
        dateISO: '2027-02-06',
        dayKey: 'sat',
        dayShort: { ky: 'Ишемби', ru: 'Суббота' },
        dateLabel: { ky: '6 фев', ru: '6 фев' },
        monthYear: { ky: 'Февраль, 2027', ru: 'Февраль 2027' },
        time: '14:00',
        hallNote: { ky: 'Премьера', ru: 'Премьера' },
        seatsLeft: 68,
      },
      {
        id: 'krk-feb-07-13',
        dateISO: '2027-02-07',
        dayKey: 'sun',
        dayShort: { ky: 'Жекшемби', ru: 'Воскресенье' },
        dateLabel: { ky: '7 фев', ru: '7 фев' },
        monthYear: { ky: 'Февраль, 2027', ru: 'Февраль 2027' },
        time: '13:00',
        hallNote: { ky: 'Үй-бүлөлүк сеанс', ru: 'Семейный сеанс' },
        seatsLeft: 72,
      },
      {
        id: 'krk-feb-13-16',
        dateISO: '2027-02-13',
        dayKey: 'sat',
        dayShort: { ky: 'Ишемби', ru: 'Суббота' },
        dateLabel: { ky: '13 фев', ru: '13 фев' },
        monthYear: { ky: 'Февраль, 2027', ru: 'Февраль 2027' },
        time: '16:00',
        hallNote: { ky: 'Кечки гранд-шоу', ru: 'Вечернее гранд-шоу' },
        seatsLeft: 59,
      },
    ],
  },
  {
    id: 'naryn',
    name: { ky: 'Нарын', ru: 'Нарын' },
    heroHeadline: {
      ky: 'Жакында Нарын шаарында',
      ru: 'Скоро в городе Нарын',
    },
    venueName: {
      ky: 'Нарын — Борбордук шапито',
      ru: 'Нарын — Центральное шапито',
    },
    address: {
      ky: 'Нарын шаары, Ленин көч., Борбордук аянт (демо)',
      ru: 'г. Нарын, ул. Ленина, Центральная площадь (демо)',
    },
    dateRangeLabel: {
      ky: 'Февраль, 2027 · Жакында',
      ru: 'Февраль 2027 · Скоро',
    },
    premiereDateISO: '2027-02-20T14:00:00+06:00',
    arenaLayoutId: 'round-chapiteau',
    salesOpen: false,
    comingSoonNote: {
      ky: 'Нарын шаарындагы так даталар жакында жарыяланат. Азырынча арена схемасын алдын ала көрүп чыга аласыз.',
      ru: 'Точные даты гастролей в Нарыне скоро появятся. Вы можете заранее посмотреть схему шапито.',
    },
    sessions: [],
  },
  {
    id: 'talas',
    name: { ky: 'Талас', ru: 'Талас' },
    heroHeadline: {
      ky: 'Жакында Талас шаарында',
      ru: 'Скоро в городе Талас',
    },
    venueName: {
      ky: 'Талас — Шаардык арена',
      ru: 'Талас — Городская арена',
    },
    address: {
      ky: 'Талас шаары, Бердике Баатыр көч., Стадион жанында (демо)',
      ru: 'г. Талас, ул. Бердике Баатыра, у стадиона (демо)',
    },
    dateRangeLabel: {
      ky: 'Март, 2027 · Жакында',
      ru: 'Март 2027 · Скоро',
    },
    premiereDateISO: '2027-03-06T14:00:00+06:00',
    arenaLayoutId: 'round-chapiteau',
    salesOpen: false,
    comingSoonNote: {
      ky: 'Талас шаарында билет сатуу жакында ачылат. Жаңылыктарды WhatsApp же Instagram аркылуу көз салыңыз.',
      ru: 'Продажа билетов в Таласе откроется скоро. Следите за анонсами в WhatsApp и Instagram.',
    },
    sessions: [],
  },
  {
    id: 'batken',
    name: { ky: 'Баткен', ru: 'Баткен' },
    heroHeadline: {
      ky: 'Жакында Баткен шаарында',
      ru: 'Скоро в городе Баткен',
    },
    venueName: {
      ky: 'Баткен — Спорт арена',
      ru: 'Баткен — Спорт-арена',
    },
    address: {
      ky: 'Баткен шаары, С. Мусаев көч., Арена жаны (демо)',
      ru: 'г. Баткен, ул. С. Мусаева, рядом с ареной (демо)',
    },
    dateRangeLabel: {
      ky: 'Март, 2027 · Жакында',
      ru: 'Март 2027 · Скоро',
    },
    premiereDateISO: '2027-03-20T14:00:00+06:00',
    arenaLayoutId: 'grand-oval-arena',
    salesOpen: false,
    comingSoonNote: {
      ky: 'Баткен шаарындагы гастролдук сатуулар жакында башталат. Каалаган арена схемасын азыртан көрсөңүз болот.',
      ru: 'Старт продаж в Баткене уже скоро. Вы можете заранее ознакомиться со схемой зала.',
    },
    sessions: [],
  },
  {
    id: 'cholpon-ata',
    name: { ky: 'Чолпон-Ата', ru: 'Чолпон-Ата' },
    heroHeadline: {
      ky: 'Жакында Чолпон-Ата шаарында',
      ru: 'Скоро в городе Чолпон-Ата',
    },
    venueName: {
      ky: 'Чолпон-Ата — Жээк шапитосу',
      ru: 'Чолпон-Ата — Прибрежное шапито',
    },
    address: {
      ky: 'Чолпон-Ата шаары, Совет көч., Жээк сейил багы (демо)',
      ru: 'г. Чолпон-Ата, ул. Советская, прибрежная зона (демо)',
    },
    dateRangeLabel: {
      ky: 'Жайкы тур, 2027 · Жакында',
      ru: 'Летний тур 2027 · Скоро',
    },
    premiereDateISO: '2027-06-12T18:00:00+06:00',
    arenaLayoutId: 'round-chapiteau',
    salesOpen: false,
    comingSoonNote: {
      ky: 'Ысык-Көл жээгиндеги жайкы тур жакында ачылат. Азырынча башка ачык шаарды тандап брондоп көрүңүз.',
      ru: 'Летний сезон на берегу Иссык-Куля откроется скоро. Пока можно протестировать покупку в открытых городах.',
    },
    sessions: [],
  },
];

export const DEFAULT_CITY_ID = 'osh';

export function getCityById(id: string | null | undefined): TourCity {
  return TOUR_CITIES.find((c) => c.id === id) ?? TOUR_CITIES[0];
}

export function getCityArena(city: TourCity): ArenaConfig {
  const layout = ARENA_LAYOUTS[city.arenaLayoutId];
  return {
    ...layout,
    name: city.venueName,
    address: city.address,
  };
}

function sampleEllipseArcPoints(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  count: number,
  gapAngleDeg?: number,
  gapSpanDeg?: number
): Array<{ x: number; y: number; sinA: number }> {
  const steps = 720;
  const points: Array<{ x: number; y: number; sinA: number; cum: number; deg: number }> = [];
  let totalLen = 0;

  const startOffsetDeg = gapAngleDeg !== undefined && gapSpanDeg !== undefined
    ? gapAngleDeg + gapSpanDeg / 2
    : 270;
  const usableSpanDeg = gapAngleDeg !== undefined && gapSpanDeg !== undefined
    ? 360 - gapSpanDeg
    : 360;

  let prevX = 0;
  let prevY = 0;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const deg = startOffsetDeg + t * usableSpanDeg;
    const rad = (deg * Math.PI) / 180;
    const x = cx + rx * Math.cos(rad);
    const y = cy + ry * Math.sin(rad);
    if (i > 0) {
      totalLen += Math.hypot(x - prevX, y - prevY);
    }
    prevX = x;
    prevY = y;
    points.push({ x, y, sinA: Math.sin(rad), cum: totalLen, deg });
  }

  const result: Array<{ x: number; y: number; sinA: number }> = [];
  const isOpenArc = gapSpanDeg !== undefined && gapSpanDeg > 0;

  for (let k = 0; k < count; k++) {
    const targetLen = isOpenArc
      ? (count === 1 ? totalLen / 2 : (k / (count - 1)) * totalLen)
      : (k / count) * totalLen;

    let lo = 0;
    let hi = points.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (points[mid].cum < targetLen) {
        lo = mid + 1;
      } else {
        hi = mid;
      }
    }
    const p = points[lo];
    result.push({ x: p.x, y: p.y, sinA: p.sinA });
  }

  return result;
}

function hashSeatBooked(
  arenaSeed: number,
  arenaMod: number,
  sessionKey: string,
  rowIndex: number,
  seatIndex: number
): boolean {
  let sessionHash = 0;
  for (let i = 0; i < sessionKey.length; i++) {
    sessionHash = (sessionHash * 31 + sessionKey.charCodeAt(i)) % 997;
  }
  const value = (arenaSeed * 17 + sessionHash + rowIndex * 29 + seatIndex * 11) % 23;
  return value % arenaMod === 0 || (value === 19 && rowIndex === 0);
}

export function generateArenaSeats(arena: ArenaConfig, sessionKey: string): SeatItem[] {
  const cx = arena.viewBoxWidth / 2;
  const cy = arena.viewBoxHeight / 2;
  const seats: SeatItem[] = [];

  arena.rows.forEach((rowCfg, rowIndex) => {
    const coords = sampleEllipseArcPoints(
      cx,
      cy,
      rowCfg.rx,
      rowCfg.ry,
      rowCfg.count,
      rowCfg.gapAngleDeg,
      rowCfg.gapSpanDeg
    );

    coords.forEach((coord, idx) => {
      const number = idx + 1;
      let zoneId: ZoneId = rowCfg.defaultZone;
      if (rowCfg.mode === 'split-central-side') {
        const threshold = rowCfg.centralThreshold ?? 0.5;
        zoneId = Math.abs(coord.sinA) >= threshold ? 'central' : 'side';
      }

      seats.push({
        id: `${sessionKey}-${rowCfg.row}-${number}`,
        label: `${rowCfg.row}-${number}`,
        row: rowCfg.row,
        number,
        zoneId,
        x: coord.x,
        y: coord.y,
        radius: rowCfg.seatRadius,
        isBooked: hashSeatBooked(arena.bookedSeed, arena.bookedMod, sessionKey, rowIndex, idx),
      });
    });
  });

  return seats;
}

export const HERO_IMAGE = '/src/assets/images/hero_circus_arena_1797921607501.jpg';

export const VENUE_INFO = {
  phonePrimary: '+996 555 00 11 22',
  phoneSecondary: '+996 700 00 11 22',
  whatsappNumber: '996555001122',
  instagramHandle: '@altyn.azhydaar.demo',
};

export const SHOW_ACTS: ShowAct[] = [
  {
    id: 'persian-leopards',
    index: '01',
    featured: true,
    title: {
      ky: 'Персиялык илбирстер',
      ru: 'Персидские леопарды',
    },
    category: {
      ky: 'Башкы номер · Үйрөтүлгөн жаныбарлар',
      ru: 'Главный номер · Дрессированные хищники',
    },
    description: {
      ky: 'Сейрек кездешүүчү персиялык илбирстер жана үйрөтүлгөн жаныбарлар катышкан унутулгус аттракцион. Жандуу жарык, коопсуз манеж жана жогорку чеберчилик.',
      ru: 'Главный аттракцион программы с участием редких персидских леопардов и дрессированных животных. Мастерская работа дрессировщиков и живой контакт с залом.',
    },
    duration: { ky: '25 мүнөт', ru: '25 минут' },
    image: '/src/assets/images/act_persian_leopard_1797921607529.jpg',
    alt: {
      ky: 'Сахнадагы алтын жарык астында персиялык илбирс',
      ru: 'Персидский леопард на пьедестале под золотым прожектором',
    },
  },
  {
    id: 'extreme-acrobats',
    index: '02',
    title: {
      ky: 'Экстремалдуу акробаттар',
      ru: 'Экстремальные акробаты',
    },
    category: {
      ky: 'Экстрим · Бийиктик трюктары',
      ru: 'Экстрим · Трюки на высоте',
    },
    description: {
      ky: 'Купол астында коркуусуз аткарылган татаал секирүүлөр, айлануучу темир дөңгөлөктөгү чуркоо жана синхрондуу акробатикалык пирамидалар.',
      ru: 'Захватывающие прыжки без страха, динамичные вращения на высоте и синхронные трюки лауреатов международных фестивалей.',
    },
    duration: { ky: '18 мүнөт', ru: '18 минут' },
    image: '/src/assets/images/act_extreme_acrobats_1797921607401.jpg',
    alt: {
      ky: 'Цирк манежинин үстүндө трюк аткарган акробаттар',
      ru: 'Акробаты выполняют синхронный трюк под куполом цирка',
    },
  },
  {
    id: 'fire-laser-show',
    index: '03',
    title: {
      ky: 'От жана лазердик шоу',
      ru: 'Лазерное и огненное шоу',
    },
    category: {
      ky: 'Спецэффект · Жарык театры',
      ru: 'Спецэффекты · Театр света',
    },
    description: {
      ky: 'Миндеген алтын жана кызгылт көк лазер нурлары, тирүү оттун бийи жана күчтүү музыкалык коштоо менен түзүлгөн заманбап визуалдык шоу.',
      ru: 'Масштабная постановка с объёмными лазерными лучами, живым огнём, сценическим дымом и авторским саундтреком.',
    },
    duration: { ky: '15 мүнөт', ru: '15 минут' },
    image: '/src/assets/images/act_fire_laser_show_1797921608105.jpg',
    alt: {
      ky: 'Лазер нурларынын арасындагы от шоусу',
      ru: 'Огненное шоу в лучах золотых и фиолетовых лазеров',
    },
  },
  {
    id: 'aerial-gymnasts',
    index: '04',
    title: {
      ky: 'Аба гимнасттары',
      ru: 'Воздушные гимнасты',
    },
    category: {
      ky: 'Абадагы искусство · Жибек полотно',
      ru: 'Воздушная пластика · Полотна',
    },
    description: {
      ky: 'Жылдыздуу чатырдын астында алтын жибек тасмаларда каалгыган назик жана эр жүрөк гимнасттардын поэтикалык учушу.',
      ru: 'Парящая хореография под звёздным куполом на золотых шёлковых полотнах, соединяющая грацию балета и силу цирка.',
    },
    duration: { ky: '14 мүнөт', ru: '14 минут' },
    image: '/src/assets/images/act_aerial_gymnasts_1797921608055.jpg',
    alt: {
      ky: 'Алтын жибек полотнодогу аба гимнасты',
      ru: 'Воздушная гимнастка на золотых шёлковых полотнах',
    },
  },
  {
    id: 'comedy-clowns',
    index: '05',
    title: {
      ky: 'Күлкүлүү клоундар',
      ru: 'Весёлые клоуны',
    },
    category: {
      ky: 'Юмор · Бүт үй-бүлө үчүн',
      ru: 'Юмор · Интерактив с залом',
    },
    description: {
      ky: 'Балдарды гана эмес, чоңдорду да боору эзилгенче күлдүргөн интерактивдүү репризалар, музыкалык тамашалар жана көрүүчүлөр менен оюндар.',
      ru: 'Добрые семейные репризы, музыкальные розыгрыши и живое общение со зрителями — смех гарантирован детям и взрослым.',
    },
    duration: { ky: '20 мүнөт', ru: '20 минут' },
    image: '/src/assets/images/act_clown_comedy_1797921608363.jpg',
    alt: {
      ky: 'Көрүүчүлөрдү кубанткан цирк клоуну',
      ru: 'Цирковой клоун в сине-золотом костюме приветствует зрителей',
    },
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-arena',
    kind: 'video',
    duration: '01:15',
    title: { ky: 'Чоң ачылыш салтанаты', ru: 'Торжественное открытие' },
    subtitle: { ky: 'Манеж · Алтын жарык', ru: 'Манеж · Золотое шоу' },
    image: '/src/assets/images/hero_circus_arena_1797921607501.jpg',
    alt: { ky: 'Цирк аренынын жалпы көрүнүшү', ru: 'Общий вид цирковой арены во время шоу' },
  },
  {
    id: 'gal-leopard',
    kind: 'photo',
    title: { ky: 'Персиялык илбирстин чыгышы', ru: 'Выход персидского леопарда' },
    subtitle: { ky: 'Башкы аттракцион', ru: 'Главный аттракцион' },
    image: '/src/assets/images/act_persian_leopard_1797921607529.jpg',
    alt: { ky: 'Персиялык илбирс сахнада', ru: 'Персидский леопард на сцене' },
  },
  {
    id: 'gal-laser',
    kind: 'video',
    duration: '00:48',
    title: { ky: 'От жана лазердик бий', ru: 'Огненно-лазерная феерия' },
    subtitle: { ky: 'Спецэффект шоусу', ru: 'Световое представление' },
    image: '/src/assets/images/act_fire_laser_show_1797921608105.jpg',
    alt: { ky: 'Лазердик жана от шоусунун кадры', ru: 'Кадр из лазерного и огненного шоу' },
  },
  {
    id: 'gal-aerial',
    kind: 'photo',
    title: { ky: 'Купол астындагы учуу', ru: 'Полёт под куполом' },
    subtitle: { ky: 'Жибек полотнолор', ru: 'Воздушные полотна' },
    image: '/src/assets/images/act_aerial_gymnasts_1797921608055.jpg',
    alt: { ky: 'Аба гимнасты бийиктикте', ru: 'Воздушная гимнастка под куполом' },
  },
  {
    id: 'gal-acrobats',
    kind: 'photo',
    title: { ky: 'Чек арасыз экстрим', ru: 'Экстрим без страха' },
    subtitle: { ky: 'Акробатикалык трюк', ru: 'Акробатический номер' },
    image: '/src/assets/images/act_extreme_acrobats_1797921607401.jpg',
    alt: { ky: 'Акробаттардын абадагы трюгу', ru: 'Экстремальный трюк акробатов' },
  },
  {
    id: 'gal-clown',
    kind: 'photo',
    title: { ky: 'Көрүүчүлөрдүн кубанычы', ru: 'Смех и аплодисменты' },
    subtitle: { ky: 'Интерактивдүү оюндар', ru: 'Интерактив со зрителями' },
    image: '/src/assets/images/act_clown_comedy_1797921608363.jpg',
    alt: { ky: 'Цирк клоуну көрүүчүлөр менен', ru: 'Клоун развлекает зрителей в зале' },
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'age',
    question: {
      ky: 'Шоу кайсы жаштагы көрүүчүлөргө арналган?',
      ru: 'Для какого возраста подходит шоу?',
    },
    answer: {
      ky: 'Көрсөтүү 0+ чектөөсүз, бүт үй-бүлө үчүн ылайыкталган. Балдар, өспүрүмдөр жана чоңдор үчүн бирдей кызыктуу номерлер камтылган.',
      ru: 'Программа имеет категорию 0+ и рассчитана на всю семью. Шоу будет одинаково интересным малышам, школьникам и взрослым зрителям.',
    },
  },
  {
    id: 'kids-free',
    question: {
      ky: '3 жашка чейинки балдарга кирүү акысызбы?',
      ru: 'Правда ли, что детям до 3 лет вход бесплатный?',
    },
    answer: {
      ky: 'Ооба, 3 жашка чейинки балдарга (ата-энесинин колунда, өзүнчө орунсуз) кирүү акысыз. Кире бериште баланын туулгандыгы тууралуу күбөлүгүнүн сүрөтүн көрсөтүү жетиштүү.',
      ru: 'Да, дети до 3 лет проходят бесплатно при условии, что сидят на коленях у взрослого без отдельного места. При входе достаточно показать фото свидетельства о рождении.',
    },
  },
  {
    id: 'duration',
    question: {
      ky: 'Көрсөтүү канча убакытка созулат?',
      ru: 'Сколько длится представление?',
    },
    answer: {
      ky: 'Шоунун жалпы узактыгы — 2 саат 10 мүнөт. Анын ичинде 20 мүнөттүк антракт бар: бул убакта буфетке кирип, сувенир алып же сүрөткө түшсөңүз болот.',
      ru: 'Общая продолжительность шоу — 2 часа 10 минут, включая 20-минутный антракт. Во время перерыва работают буфет и фотозоны.',
    },
  },
  {
    id: 'exchange',
    question: {
      ky: 'Билетти башка күнгө алмаштырса же кайтарса болобу?',
      ru: 'Как обменять или вернуть билет?',
    },
    answer: {
      ky: 'Билетти сеанс башталганга 24 саат калганга чейин башка бош күнгө же убакытка касса аркылуу же WhatsApp колдоо кызматынан алмаштырууга болот. (Бул демонстрациялык шарт.)',
      ru: 'Обменять билет на другую дату или время можно не позднее чем за 24 часа до начала сеанса через кассу шатра или службу поддержки в WhatsApp. (Демонстрационное условие.)',
    },
  },
  {
    id: 'arrival',
    question: {
      ky: 'Залга канча убакыт мурун келген жакшы?',
      ru: 'За сколько минут до начала лучше прийти?',
    },
    answer: {
      ky: 'Чатырдын эшиги көрсөтүү башталганга 40 мүнөт калганда ачылат. Ыңгайлуу жайгашып, тыгынсыз кирүү үчүн 25–30 мүнөт эрте келүүнү сунуштайбыз.',
      ru: 'Вход в шатёр открывается за 40 минут до начала. Рекомендуем приходить за 25–30 минут, чтобы спокойно занять места и сделать фотографии.',
    },
  },
];

export const UI_TEXT = {
  brand: {
    ky: 'Алтын Ажыдаар',
    ru: 'Золотой Дракон',
  },
  city: {
    selectLabel: { ky: 'Шаарды тандоо', ru: 'Выбор города' },
    comingSoonBadge: { ky: 'Жакында', ru: 'Скоро' },
    salesOpenBadge: { ky: 'Сатуу ачык', ru: 'В продаже' },
    switchOpenCity: {
      ky: 'Ош шаарына өтүү (сатуу ачык)',
      ru: 'Перейти в Ош (в продаже)',
    },
    modalSalesSoonNotice: {
      ky: 'Бул шаарда сатуу жакында ачылат. Төмөндө арена схемасын алдын ала көрө аласыз.',
      ru: 'Продажа билетов в этом городе скоро откроется. Ниже можно заранее посмотреть схему арены.',
    },
    heroBadgeHint: {
      ky: 'Башка шаар',
      ru: 'Другой город',
    },
    tourLabel: {
      ky: 'Кыргызстан боюнча гастролдор',
      ru: 'Гастроли по Кыргызстану',
    },
  },
  nav: {
    program: { ky: 'Программа', ru: 'Программа' },
    schedule: { ky: 'Афиша', ru: 'Афиша' },
    gallery: { ky: 'Галерея', ru: 'Галерея' },
    faq: { ky: 'Суроолор', ru: 'FAQ' },
  },
  headerCta: {
    ky: 'Билет алуу',
    ru: 'Купить билет',
  },
  hero: {
    subtitle: {
      ky: 'Персиялык илбирстердин шоусу',
      ru: 'Шоу персидских леопардов',
    },
    description: {
      ky: 'Заманбап шапито чатырында бүт үй-бүлө үчүн 2 сааттан ашык унутулгус цирк сыйкыры: илбирстер, экстрим акробаттар, от жана лазердик шоу.',
      ru: 'Более двух часов живого циркового искусства для всей семьи под куполом современного шапито: персидские леопарды, акробаты, лазеры и огонь.',
    },
    cta: {
      ky: 'Билет сатып алуу',
      ru: 'Купить билеты',
    },
    secondaryCta: {
      ky: 'Афишаны көрүү',
      ru: 'Смотреть афишу',
    },
    countdownLabel: {
      ky: 'Премьерага калган убакыт',
      ru: 'До премьеры осталось',
    },
    units: {
      days: { ky: 'күн', ru: 'дней' },
      hours: { ky: 'саат', ru: 'часов' },
      minutes: { ky: 'мүн', ru: 'мин' },
      seconds: { ky: 'сек', ru: 'сек' },
    },
    liveNow: {
      ky: 'Шоу өтүп жатат',
      ru: 'Шоу уже идёт',
    },
  },
  program: {
    eyebrow: { ky: 'Шоу программа', ru: 'Программа шоу' },
    title: { ky: 'Беш чоң цирк багыты бир манежде', ru: 'Пять грандиозных жанров на одном манеже' },
    subtitle: {
      ky: 'Жандуу музыка, заманбап жарык жана эл аралык артисттердин катышуусундагы толук кандуу спектакль.',
      ru: 'Живой звук, постановочный свет и артисты с международным опытом в одном динамичном спектакле.',
    },
    swipeHint: { ky: 'Капталга жылдырыңыз', ru: 'Листайте вбок' },
    cta: { ky: 'Билет тандоо', ru: 'Выбрать билеты' },
  },
  schedule: {
    eyebrow: { ky: 'Гастролдук афиша', ru: 'Афиша гастролей' },
    titlePrefix: { ky: 'Жакынкы сеанстар — ', ru: 'Ближайшие сеансы — ' },
    filterAll: { ky: 'Бардык күндөр', ru: 'Все дни' },
    filterSat: { ky: 'Ишемби', ru: 'Суббота' },
    filterSun: { ky: 'Жекшемби', ru: 'Воскресенье' },
    fromPriceSuffix: { ky: 'сомдон', ru: 'сом' },
    fromPricePrefix: { ky: '', ru: 'от ' },
    seatsLabel: { ky: 'орун калды', ru: 'мест' },
    selectBtn: { ky: 'Тандоо', ru: 'Выбрать' },
    venueLabel: { ky: 'Дарек (демо)', ru: 'Площадка (демо)' },
    kidsNote: { ky: '3 жашка чейинки балдарга — акысыз', ru: 'Детям до 3 лет — бесплатно' },
    comingSoonTitle: {
      ky: 'Бул шаарда сатуу жакында ачылат',
      ru: 'Продажа билетов скоро откроется',
    },
    previewArenaBtn: {
      ky: 'Арена схемасын көрүү',
      ru: 'Посмотреть схему зала',
    },
  },
  gallery: {
    eyebrow: { ky: 'Фото жана видео', ru: 'Фото и видео' },
    title: { ky: 'Аренадагы эң жаркын көз ирмемдер', ru: 'Яркие моменты с арены' },
    videoLabel: { ky: 'Видео үзүндү', ru: 'Видео-анонс' },
    closeLabel: { ky: 'Жабуу', ru: 'Закрыть' },
    demoVideoNote: {
      ky: 'Демо версияда видео ордуна кадрдын чоңойтулган сүрөтү көрсөтүлөт.',
      ru: 'В демо-версии вместо видеопотока отображается увеличенный кадр шоу.',
    },
  },
  faq: {
    eyebrow: { ky: 'Көп берилүүчү суроолор', ru: 'Частые вопросы' },
    title: { ky: 'Келээрден мурун билип алыңыз', ru: 'Всё, что важно знать перед визитом' },
  },
  seating: {
    ringLabel: { ky: 'МАНЕЖ', ru: 'МАНЕЖ' },
    ringSubLabel: { ky: 'Арена', ru: 'Арена' },
    bookedLabel: { ky: 'Сатылды', ru: 'Занято' },
    heldLabel: { ky: 'Брондо', ru: 'Бронь' },
    selectedLabel: { ky: 'Тандалды', ru: 'Выбрано' },
    quickPickBtn: { ky: 'Бул зонадан +1 бош орун', ru: '+1 свободное место в зоне' },
    clearAllBtn: { ky: 'Тазалоо', ru: 'Очистить' },
    showAllZones: { ky: 'Бардык зоналар', ru: 'Все зоны' },
    noneSelected: {
      ky: 'Схемадан орундарды тандаңыз же жогорудагы зонаны басыңыз',
      ru: 'Нажмите на места на схеме или выберите зону из легенды',
    },
    maxReached: {
      ky: 'Бир буюртмада эң көбү 12 орун тандоого болот',
      ru: 'В одной заявке можно выбрать не более 12 мест',
    },
    seatWord: { ky: 'орун', ru: 'мест' },
    seatSingular: { ky: 'орун', ru: 'место' },
    hintTap: {
      ky: 'Орунду басып тандаңыз же алып салыңыз',
      ru: 'Нажмите на место, чтобы выбрать или снять выбор',
    },
    availableCountLabel: { ky: 'бош', ru: 'свободно' },
  },
  modal: {
    title: { ky: 'Билет брондоо', ru: 'Бронирование билетов' },
    demoBadge: { ky: 'Демо форма — төлөм алынбайт', ru: 'Демо-форма — оплата не списывается' },
    demoPaymentBadge: {
      ky: 'ДЕМО РЕЖИМ — чыныгы акча алынбайт',
      ru: 'ДЕМО РЕЖИМ — реальные деньги не списываются',
    },
    stepCity: { ky: '1. Шаар жана арена', ru: '1. Город и арена' },
    stepSession: { ky: '2. Күнү жана убактысы', ru: '2. Дата и время сеанса' },
    stepSeats: { ky: '3. Аренадан орун тандаңыз', ru: '3. Выберите места на схеме' },
    stepModeTitle: { ky: '4. Ыкманы тандаңыз', ru: '4. Выберите способ оформления' },
    modePay: { ky: 'Онлайн төлөө', ru: 'Оплатить онлайн' },
    modePayHint: { ky: 'Дароо QR электрондук билет', ru: 'Мгновенный QR-билет' },
    modeReserve: { ky: 'Бронь калтыруу', ru: 'Забронировать' },
    modeReserveHint: { ky: '2 саатка орун кармоо', ru: 'Удержание мест на 2 часа' },
    continueBtn: { ky: 'Улантуу', ru: 'Продолжить' },
    backToSeats: { ky: 'Орундарды өзгөртүү', ru: 'Изменить места' },
    holdTimerLabel: {
      ky: 'Орундар сиз үчүн кармалууда',
      ru: 'Места временно удерживаются для вас',
    },
    holdExpiredTitle: {
      ky: 'Орундарды кармап туруу убактысы бүттү',
      ru: 'Время удержания мест истекло',
    },
    holdExpiredText: {
      ky: 'Тандалган орундар кайра бош болуп калды. Сураныч, аренадан кайра тандаңыз.',
      ru: 'Выбранные места снова освободились. Пожалуйста, выберите их на схеме заново.',
    },
    holdExpiredBtn: {
      ky: 'Орун тандоого кайтуу',
      ru: 'Вернуться к выбору мест',
    },
    stepContact: { ky: 'Байланыш маалыматтары', ru: 'Контактные данные' },
    namePlaceholder: { ky: 'Атыңыз (мис., Айбек)', ru: 'Ваше имя (напр., Айбек)' },
    nameLabel: { ky: 'Аты-жөнү', ru: 'Имя' },
    phoneLabel: { ky: 'Телефон номери', ru: 'Номер телефона' },
    phonePlaceholder: '+996 555 12 34 56',
    emailLabel: { ky: 'Email (милдеттүү эмес)', ru: 'Email (необязательно)' },
    emailPlaceholder: 'name@example.com',
    paymentMethodLabel: { ky: 'Төлөм ыкмасы', ru: 'Способ оплаты' },
    payCardTitle: { ky: 'Банктык карта', ru: 'Банковская карта' },
    payCardSub: 'Visa / Элкарт',
    payQrTitle: { ky: 'QR-төлөм', ru: 'Оплата по QR' },
    payQrSub: 'MBank / O!Деньги / Бакай',
    payInstantNote: {
      ky: 'Төлөмдөн кийин электрондук билет дароо чыгат.',
      ru: 'После оплаты электронный билет появится сразу.',
    },
    refundPolicyNote: {
      ky: 'Кайтаруу эрежеси: сеанска 24 саат калганга чейин алмаштыруу же кайтаруу мүмкүн (демо).',
      ru: 'Условия возврата: обмен или возврат возможен за 24 часа до начала сеанса (демо).',
    },
    reservePolicyNote: {
      ky: 'Орундар 2 саатка брондолот. Администратор байланышып тастыктайт.',
      ru: 'Места бронируются на 2 часа. Администратор свяжется для подтверждения.',
    },
    paySubmitPrefix: { ky: 'Төлөө', ru: 'Оплатить' },
    reserveSubmit: { ky: 'Бронь тастыктоо', ru: 'Подтвердить бронь' },
    processingPay: {
      ky: 'Төлөм текшерилүүдө...',
      ru: 'Обработка демо-платежа...',
    },
    totalLabel: { ky: 'Жалпы сумма', ru: 'Итого к оплате' },
    selectedSeatsLabel: { ky: 'Тандалган орундар', ru: 'Выбранные места' },
    currency: 'сом',
    submit: { ky: 'Буюртма берүү', ru: 'Забронировать' },
    errorSeats: {
      ky: 'Сураныч, кеминде 1 орун тандаңыз',
      ru: 'Пожалуйста, выберите хотя бы 1 место на схеме',
    },
    errorName: { ky: 'Атыңызды жазыңыз (кеминде 2 тамга)', ru: 'Введите имя (минимум 2 символа)' },
    errorPhone: { ky: 'Туура телефон номерин киргизиңиз', ru: 'Введите корректный номер телефона' },
    errorEmail: { ky: 'Туура email дарегин киргизиңиз', ru: 'Введите корректный email' },
    eTicketTitle: { ky: 'Электрондук билетиңиз даяр!', ru: 'Электронный билет готов!' },
    eTicketSubtitle: {
      ky: 'Бул демо төлөм. Кире бериште ушул QR кодду көрсөтүү жетиштүү (демо). Орундар схемада сатылды (боз) деп белгиленди.',
      ru: 'Демо-оплата успешно завершена. Билет сохранён с QR-кодом (демо). Места отмечены на схеме как занятые.',
    },
    downloadTicketBtn: { ky: 'Көчүрүп алуу (демо)', ru: 'Скачать (демо)' },
    downloadedNotice: {
      ky: 'Демо билет файлы жүктөлдү',
      ru: 'Демо-билет сохранён на устройство',
    },
    successTitle: { ky: 'Бронь кабыл алынды!', ru: 'Бронь успешно оформлена!' },
    successSubtitle: {
      ky: 'Орундар схемада 2 саатка брондо (сары) деп белгиленди. Заказды WhatsApp аркылуу дароо жөнөтүңүз.',
      ru: 'Места отмечены на схеме как удержанные (бронь). Отправьте готовую заявку в WhatsApp для подтверждения.',
    },
    orderCode: { ky: 'Буюртма номери', ru: 'Номер заявки' },
    summaryCity: { ky: 'Шаар', ru: 'Город' },
    summaryArena: { ky: 'Арена', ru: 'Арена' },
    summarySession: { ky: 'Сеанс', ru: 'Сеанс' },
    summaryZones: { ky: 'Зона / баасы', ru: 'Зона / цена' },
    summarySeats: { ky: 'Орундар', ru: 'Места' },
    summaryPayment: { ky: 'Төлөм', ru: 'Оплата' },
    summaryQty: { ky: 'Саны', ru: 'Количество' },
    summaryTotal: { ky: 'Сумма', ru: 'Сумма' },
    sendWhatsapp: { ky: 'WhatsAppка жөнөтүү', ru: 'Отправить в WhatsApp' },
    newBooking: { ky: 'Дагы билет тандоо', ru: 'Выбрать ещё билеты' },
    pcs: { ky: 'даана', ru: 'шт.' },
  },
  footer: {
    contactsTitle: { ky: 'Байланыш', ru: 'Контакты' },
    navTitle: { ky: 'Бөлүмдөр', ru: 'Разделы' },
    socialTitle: { ky: 'Социалдык тармактар', ru: 'Социальные сети' },
    demoNote: {
      ky: 'Бул баракча демонстрациялык максатта түзүлгөн. Көрсөтүлгөн даталар, баалар, дарек жана телефон номерлери шарттуу.',
      ru: 'Это демонстрационная версия сайта. Даты, цены, адрес площадки и контактные телефоны указаны как пример.',
    },
    copyright: {
      ky: '© 2026 Алтын Ажыдаар Цирк Шоусу · Демо версия',
      ru: '© 2026 Цирковое шоу Золотой Дракон · Демо-версия',
    },
  },
};
