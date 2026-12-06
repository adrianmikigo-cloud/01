/* ==========================================================================
   www34 — Narzędzia: formatowanie PL, daty lokalne, eksport, a11y
   ========================================================================== */

const plnFmt = new Intl.NumberFormat('pl-PL', {
  style: 'currency',
  currency: 'PLN',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const plnExactFmt = new Intl.NumberFormat('pl-PL', {
  style: 'currency',
  currency: 'PLN',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const numFmt = new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 0 });
const decFmt = new Intl.NumberFormat('pl-PL', { minimumFractionDigits: 0, maximumFractionDigits: 1 });

export const WEEKDAYS_SHORT = ['nd', 'pon', 'wt', 'śr', 'czw', 'pt', 'sob'];
export const WEEKDAYS_LONG = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'];
export const MONTHS_SHORT = ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'];
export const MONTHS_LONG = [
  'styczeń', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec',
  'lipiec', 'sierpień', 'wrzesień', 'październik', 'listopad', 'grudzień',
];
export const MONTHS_GENITIVE = [
  'stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca',
  'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia',
];

export function formatPLN(value, exact = false) {
  const n = Number(value) || 0;
  return (exact ? plnExactFmt : plnFmt).format(Math.round(n * 100) / 100);
}

export function formatCompactPLN(value) {
  const n = Number(value) || 0;
  const abs = Math.abs(n);
  if (abs >= 1_000_000) return `${decFmt.format(n / 1_000_000)} mln zł`;
  if (abs >= 10_000) return `${numFmt.format(Math.round(n / 1000))} tys. zł`;
  if (abs >= 1000) return `${decFmt.format(n / 1000)} tys. zł`;
  return `${numFmt.format(n)} zł`;
}

export function formatNum(value) {
  return numFmt.format(Number(value) || 0);
}

export function formatPct(value, digits = 0) {
  const n = Number(value) || 0;
  return `${n.toFixed(digits).replace('.', ',')}%`;
}

/** Lokalna data YYYY-MM-DD (bez przesunięcia strefy czasowej UTC). */
export function toISODate(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Bezpieczne parsowanie YYYY-MM-DD w południe czasu lokalnego (unika problemów z DST). */
export function fromISODate(iso) {
  if (iso instanceof Date) return new Date(iso.getTime());
  const [y, m, d] = String(iso || '').slice(0, 10).split('-').map(Number);
  if (!y || !m || !d) return new Date();
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

export function todayISO() {
  return toISODate(new Date());
}

export function nowHM() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function addDays(isoOrDate, days) {
  const d = fromISODate(isoOrDate);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

export function addMonths(isoOrDate, months) {
  const d = fromISODate(isoOrDate);
  d.setDate(1);
  d.setMonth(d.getMonth() + months);
  return d;
}

export function monthKey(isoOrDate) {
  return toISODate(isoOrDate).slice(0, 7);
}

export function startOfMonth(isoOrDate) {
  const d = fromISODate(isoOrDate);
  d.setDate(1);
  return toISODate(d);
}

export function daysInMonth(isoOrDate) {
  const d = fromISODate(isoOrDate);
  return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
}

export function diffDays(aISO, bISO) {
  const a = fromISODate(aISO).getTime();
  const b = fromISODate(bISO).getTime();
  return Math.round((a - b) / 86_400_000);
}

export function formatDateShort(iso) {
  if (!iso) return '—';
  const d = fromISODate(iso);
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear() !== new Date().getFullYear() ? d.getFullYear() : ''}`.trim();
}

export function formatDateFull(iso) {
  const d = fromISODate(iso);
  const dayName = WEEKDAYS_LONG[d.getDay()];
  return `${dayName.charAt(0).toUpperCase()}${dayName.slice(1)}, ${d.getDate()} ${MONTHS_GENITIVE[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatMonthYear(keyOrDate) {
  const d = fromISODate(typeof keyOrDate === 'string' && keyOrDate.length === 7 ? `${keyOrDate}-01` : keyOrDate);
  const m = MONTHS_LONG[d.getMonth()];
  return `${m.charAt(0).toUpperCase()}${m.slice(1)} ${d.getFullYear()}`;
}

export function dayLabel(iso) {
  const diff = diffDays(iso, todayISO());
  if (diff === 0) return 'Dziś';
  if (diff === 1) return 'Jutro';
  if (diff === -1) return 'Wczoraj';
  if (diff > 1 && diff <= 7) return `Za ${diff} dni`;
  if (diff < -1) return `${Math.abs(diff)} dni temu`;
  return formatDateShort(iso);
}

export function formatDateTime(isoString) {
  if (!isoString) return '—';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return '—';
  return `${formatDateShort(toISODate(d))}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function addMinutesToHM(hm, minutes) {
  const [h = 0, m = 0] = String(hm || '09:00').split(':').map(Number);
  const total = h * 60 + m + (Number(minutes) || 0);
  const hh = Math.floor((total % 1440) / 60);
  const mm = total % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function icon(name, cls = 'icon') {
  return `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="#i-${escapeHtml(name)}"/></svg>`;
}

export function uid(prefix = 'id') {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

export function initials(name) {
  const parts = String(name || '')
    .replace(/["„”]/g, '')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !['sp.', 'z', 'o.o.', 'sp', 's.a.', 's.c.'].includes(w.toLowerCase()));
  if (!parts.length) return 'KL';
  return parts.slice(0, 2).map((w) => w[0].toUpperCase()).join('');
}

export function debounce(fn, wait = 180) {
  let t;
  return function debounced(...args) {
    clearTimeout(t);
    t = setTimeout(() => fn.apply(this, args), wait);
  };
}

export function normalizeSearch(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ł/g, 'l')
    .trim();
}

export function mapsUrl(address, waypoints = [], origin = '') {
  const dest = encodeURIComponent(address || '');
  const originParam = origin ? `&origin=${encodeURIComponent(origin)}` : '';
  if (waypoints.length) {
    const wp = waypoints.map(encodeURIComponent).join('|');
    return `https://www.google.com/maps/dir/?api=1&destination=${dest}&waypoints=${wp}&travelmode=driving${originParam}`;
  }
  return `https://www.google.com/maps/dir/?api=1&destination=${dest}&travelmode=driving${originParam}`;
}

export function telHref(phone) {
  return `tel:${String(phone || '').replace(/[^+\d]/g, '')}`;
}

/** Pobranie pliku w przeglądarce. */
export function downloadFile(filename, content, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function csvCell(v) {
  const s = String(v ?? '');
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCSV(headers, rows) {
  const lines = [headers.map(csvCell).join(';')];
  rows.forEach((r) => lines.push(r.map(csvCell).join(';')));
  // BOM dla poprawnych polskich znaków w Excelu
  return '\uFEFF' + lines.join('\r\n');
}

function icsEscape(s) {
  return String(s ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function icsLocalStamp(dateISO, hm) {
  return `${dateISO.replace(/-/g, '')}T${String(hm || '09:00').replace(':', '')}00`;
}

/** Eksport wizyt do kalendarza telefonu (.ics z alarmem 30 min przed wizytą). */
export function visitsToICS(visits, clientsById, repName = 'Przedstawiciel') {
  const dtstamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const events = visits.map((v) => {
    const c = clientsById[v.clientId];
    const summary = `Wizyta: ${c ? c.name : 'Klient'} — ${v.purpose || 'spotkanie handlowe'}`;
    const location = v.address || (c ? `${c.street}, ${c.postal} ${c.city}` : '');
    const descParts = [
      `Cel: ${v.purpose || '—'}`,
      c?.contactPerson ? `Kontakt: ${c.contactPerson}${c.phone ? ` (${c.phone})` : ''}` : '',
      `Pulpit: ${repName}`,
    ].filter(Boolean);
    return [
      'BEGIN:VEVENT',
      `UID:${icsEscape(v.id)}@handlowiec-www34`,
      `DTSTAMP:${dtstamp}`,
      `DTSTART:${icsLocalStamp(v.date, v.time)}`,
      `DTEND:${icsLocalStamp(v.date, addMinutesToHM(v.time, v.durationMin || 45))}`,
      `SUMMARY:${icsEscape(summary)}`,
      `LOCATION:${icsEscape(location)}`,
      `DESCRIPTION:${icsEscape(descParts.join('\n'))}`,
      'BEGIN:VALARM',
      'TRIGGER:-PT30M',
      'ACTION:DISPLAY',
      'DESCRIPTION:Wizyta u klienta za 30 minut',
      'END:VALARM',
      'END:VEVENT',
    ].join('\r\n');
  });
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//www34//Handlowiec w Terenie//PL',
    'CALSCALE:GREGORIAN',
    'X-WR-CALNAME:Trasa wizyt — Handlowiec',
    ...events,
    'END:VCALENDAR',
  ].join('\r\n');
}

/** Pułapka fokusu w modalach. */
export function trapFocus(container, e) {
  if (e.key !== 'Tab') return;
  const focusables = Array.from(
    container.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  ).filter((el) => el.offsetParent !== null);
  if (!focusables.length) {
    e.preventDefault();
    return;
  }
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}

export function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}
