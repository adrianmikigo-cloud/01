/**
 * KOCIEWIE LIVE — daty, ceny i teksty w języku polskim.
 * Strefa czasowa wydarzeń: Europe/Warsaw. Daty przechowywane jako ISO 8601
 * (YYYY-MM-DD), godziny jako HH:MM. Wszystko formatowane przez Intl pl-PL.
 */

const TZ = 'Europe/Warsaw';

const dateFmt = (options) => new Intl.DateTimeFormat('pl-PL', { timeZone: 'UTC', ...options });

const MONTHS_SHORT = ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'];
const MONTHS_LONG = [
  'stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca',
  'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia',
];
const WEEKDAYS_LONG = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'];
const WEEKDAYS_SHORT = ['niedz.', 'pon.', 'wt.', 'śr.', 'czw.', 'pt.', 'sob.'];

/** Dzisiejsza data w strefie Europe/Warsaw jako YYYY-MM-DD. */
export function todayISO() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
  return parts;
}

export function parseISO(iso) {
  if (!iso) return null;
  const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(Date.UTC(y, m - 1, d));
}

export function toISODate(date) {
  return date.toISOString().slice(0, 10);
}

export function addDays(iso, days) {
  const date = parseISO(iso);
  if (!date) return iso;
  date.setUTCDate(date.getUTCDate() + days);
  return toISODate(date);
}

/** Poniedziałek tygodnia, w którym leży data. */
export function startOfWeek(iso) {
  const date = parseISO(iso);
  if (!date) return iso;
  const day = (date.getUTCDay() + 6) % 7;
  date.setUTCDate(date.getUTCDate() - day);
  return toISODate(date);
}

export function endOfWeek(iso) {
  return addDays(startOfWeek(iso), 6);
}

export function startOfMonth(iso) {
  return `${String(iso).slice(0, 7)}-01`;
}

export function endOfMonth(iso) {
  const [y, m] = String(iso).slice(0, 7).split('-').map(Number);
  return toISODate(new Date(Date.UTC(y, m, 0)));
}

export function daysBetween(a, b) {
  const da = parseISO(a);
  const db = parseISO(b);
  if (!da || !db) return 0;
  return Math.round((db - da) / 86400000);
}

export function dayNumber(iso) {
  return String(iso).slice(8, 10);
}

export function monthShort(iso) {
  const date = parseISO(iso);
  return date ? MONTHS_SHORT[date.getUTCMonth()] : '';
}

export function weekdayLong(iso) {
  const date = parseISO(iso);
  return date ? WEEKDAYS_LONG[date.getUTCDay()] : '';
}

export function weekdayShort(iso) {
  const date = parseISO(iso);
  return date ? WEEKDAYS_SHORT[date.getUTCDay()] : '';
}

export function formatDate(iso, style = 'long') {
  const date = parseISO(iso);
  if (!date) return '';
  if (style === 'short') {
    return `${date.getUTCDate()} ${MONTHS_SHORT[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
  }
  if (style === 'numeric') {
    return new Intl.DateTimeFormat('pl-PL', { timeZone: 'UTC' }).format(date);
  }
  if (style === 'month-year') {
    return `${MONTHS_LONG[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
  }
  if (style === 'day-month') {
    return `${date.getUTCDate()} ${MONTHS_LONG[date.getUTCMonth()]}`;
  }
  return `${date.getUTCDate()} ${MONTHS_LONG[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

export function formatWeekdayDate(iso) {
  return `${weekdayLong(iso)}, ${formatDate(iso, 'day-month')}`;
}

export function formatDateRange(start, end) {
  if (!start) return '';
  if (!end || end === start) return formatDate(start);
  const a = parseISO(start);
  const b = parseISO(end);
  if (!a || !b) return formatDate(start);
  if (a.getUTCMonth() === b.getUTCMonth() && a.getUTCFullYear() === b.getUTCFullYear()) {
    return `${a.getUTCDate()}–${b.getUTCDate()} ${MONTHS_LONG[b.getUTCMonth()]} ${b.getUTCFullYear()}`;
  }
  return `${formatDate(start, 'short')} – ${formatDate(end, 'short')}`;
}

export function formatTime(time) {
  if (!time) return 'godzina niepodana';
  return String(time).slice(0, 5);
}

export function pluralPl(count, one, few, many) {
  const n = Math.abs(count);
  if (n === 1) return one;
  const last = n % 10;
  const tens = n % 100;
  if (last >= 2 && last <= 4 && !(tens >= 12 && tens <= 14)) return few;
  return many;
}

export function countEvents(count) {
  return `${count} ${pluralPl(count, 'wydarzenie', 'wydarzenia', 'wydarzeń')}`;
}

export function countDays(count) {
  return `${count} ${pluralPl(count, 'dzień', 'dni', 'dni')}`;
}

/** Etykieta względna: Dziś / Jutro / Weekend / data. */
export function relativeDayLabel(iso, today = todayISO()) {
  const diff = daysBetween(today, iso);
  if (diff === 0) return 'Dziś';
  if (diff === 1) return 'Jutro';
  if (diff === 2) return 'Pojutrze';
  if (diff > 2 && diff < 7) return `W ${weekdayLong(iso)}`;
  if (diff < 0) return 'Archiwum';
  return formatDate(iso, 'short');
}

/**
 * Faza wydarzenia: upcoming | ongoing | past | cancelled.
 * @param {object} event
 * @param {string} [today]
 */
export function eventPhase(event, today = todayISO()) {
  if (event.status === 'cancelled') return 'cancelled';
  const start = event.startDate;
  const end = event.endDate || event.startDate;
  if (end < today) return 'past';
  if (start <= today && today <= end) return 'ongoing';
  return 'upcoming';
}

export function phaseLabel(phase) {
  switch (phase) {
    case 'ongoing':
      return 'Trwa';
    case 'past':
      return 'Archiwum';
    case 'cancelled':
      return 'Odwołane';
    default:
      return 'Nadchodzące';
  }
}

export function priceLabel(event) {
  if (event.status === 'cancelled') return 'Wydarzenie odwołane';
  if (event.isFree === true) return 'Wstęp wolny';
  if (event.price) return event.price;
  return 'Cena u organizatora';
}

export function isFreeEvent(event) {
  return event.isFree === true;
}

export function isPaidEvent(event) {
  if (event.isFree === false) return true;
  if (event.isFree === null || event.isFree === undefined) {
    return Boolean(event.price && !/wolny|bezpłatn|darmow/i.test(event.price));
  }
  return false;
}

export function eventDateSummary(event) {
  const start = event.startDate;
  const end = event.endDate && event.endDate !== start ? event.endDate : null;
  const time = event.startTime ? `, ${formatTime(event.startTime)}` : '';
  if (end) return formatDateRange(start, end);
  return `${formatDate(start)}${time}`;
}

export function haversineKm(lat1, lng1, lat2, lng2) {
  if ([lat1, lng1, lat2, lng2].some((v) => typeof v !== 'number')) return null;
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export function formatDistance(km) {
  if (km === null || Number.isNaN(km)) return '';
  if (km < 1) return `${Math.round(km * 1000)} m`;
  if (km < 10) return `${km.toFixed(1).replace('.', ',')} km`;
  return `${Math.round(km)} km`;
}

const icsEscape = (value = '') =>
  String(value)
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');

/** Zdarzenie .ics dla jednego wydarzenia (bez fikcyjnych danych). */
export function buildICS(event, siteName = 'KOCIEWIE LIVE') {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const isAllDay = !event.startTime;
  const startDate = (event.startDate || '').replaceAll('-', '');
  const endIso = event.endDate || event.startDate;
  let dtStart;
  let dtEnd;
  if (isAllDay) {
    const endDate = parseISO(endIso);
    endDate.setUTCDate(endDate.getUTCDate() + 1);
    dtStart = `DTSTART;VALUE=DATE:${startDate}`;
    dtEnd = `DTEND;VALUE=DATE:${toISODate(endDate).replaceAll('-', '')}`;
  } else {
    const startTime = event.startTime.slice(0, 5).replace(':', '') + '00';
    const endTime = (event.endTime || '').slice(0, 5).replace(':', '') + '00';
    dtStart = `DTSTART;TZID=${TZ}:${startDate}T${startTime}`;
    dtEnd = event.endTime
      ? `DTEND;TZID=${TZ}:${(endIso || event.startDate).replaceAll('-', '')}T${endTime}`
      : `DTEND;TZID=${TZ}:${startDate}T${startTime}`;
  }
  const location = [event.venue, event.address].filter(Boolean).join(', ');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//KOCIEWIE LIVE//PL',
    'CALSCALE:GREGORIAN',
    `X-WR-TIMEZONE:${TZ}`,
    'BEGIN:VEVENT',
    `UID:${event.slug}@kociewie.live`,
    `DTSTAMP:${stamp}`,
    dtStart,
    dtEnd,
    `SUMMARY:${icsEscape(event.title)}`,
    `DESCRIPTION:${icsEscape(`${event.shortDescription}\n\n${siteName}\n${event.sourceUrl || ''}`)}`,
    `LOCATION:${icsEscape(location)}`,
    `URL:${event.sourceUrl || ''}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.join('\r\n');
}

export function downloadFile(filename, content, type = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/** Sluga z tytułu i daty (bez polskich znaków). */
export function slugify(text) {
  return String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ł/g, 'l')
    .replace(/Ł/g, 'L')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
}
