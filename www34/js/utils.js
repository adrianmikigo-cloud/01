/* ==========================================================================
   www34 — Narzędzia: formatowanie PL, daty lokalne, eksport, GPS/trasa, a11y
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
const dec2Fmt = new Intl.NumberFormat('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Stawki kilometrówki obowiązujące w Polsce w 2026 r. (rozp. MI) */
export const MILEAGE_RATES_2026 = [
  { id: 'car_over_900', label: 'Samochód > 900 cm³', rate: 1.15, note: 'Stawka ustawowa 2026' },
  { id: 'car_to_900', label: 'Samochód ≤ 900 cm³', rate: 0.89, note: 'Stawka ustawowa 2026' },
  { id: 'motorcycle', label: 'Motocykl', rate: 0.69, note: 'Stawka ustawowa 2026' },
  { id: 'moped', label: 'Motorower', rate: 0.42, note: 'Stawka ustawowa 2026' },
];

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
  return `${numFmt.format(Math.round(n))} zł`;
}

export function formatNum(value) {
  return numFmt.format(Number(value) || 0);
}

export function formatDec(value, digits = 1) {
  const n = Number(value) || 0;
  return digits === 2 ? dec2Fmt.format(n) : decFmt.format(n);
}

export function formatPct(value, digits = 0) {
  const n = Number(value) || 0;
  return `${n.toFixed(digits).replace('.', ',')}%`;
}

export function formatElapsed(isoStart) {
  if (!isoStart) return '00:00';
  const start = new Date(isoStart).getTime();
  if (Number.isNaN(start)) return '00:00';
  const sec = Math.max(0, Math.floor((Date.now() - start) / 1000));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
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

/** Układa kolejne adresy w automatyczne sloty wizyt, bez zawijania po północy. */
export function buildAutoVisitSchedule(addresses, {
  startTime = '09:00', durationMin = 45, travelBufferMin = 20,
} = {}) {
  const stops = (Array.isArray(addresses) ? addresses : [])
    .map((address) => String(address || '').trim())
    .filter(Boolean);
  if (!stops.length) throw new RangeError('Dodaj co najmniej jeden adres.');

  const match = /^(\d{2}):(\d{2})$/.exec(String(startTime));
  if (!match || Number(match[1]) > 23 || Number(match[2]) > 59) {
    throw new RangeError('Podaj prawidłową godzinę rozpoczęcia.');
  }
  const duration = Number(durationMin);
  const buffer = Number(travelBufferMin);
  if (!Number.isInteger(duration) || duration < 15 || duration > 240) {
    throw new RangeError('Czas wizyty musi wynosić 15–240 minut.');
  }
  if (!Number.isInteger(buffer) || buffer < 0 || buffer > 180) {
    throw new RangeError('Przerwa na dojazd musi wynosić 0–180 minut.');
  }

  let cursor = Number(match[1]) * 60 + Number(match[2]);
  return stops.map((address, index) => {
    const end = cursor + duration;
    if (end >= 24 * 60) throw new RangeError('Plan wykracza poza koniec dnia. Wybierz wcześniejszą godzinę lub krótsze wizyty.');
    const time = `${String(Math.floor(cursor / 60)).padStart(2, '0')}:${String(cursor % 60).padStart(2, '0')}`;
    const endTime = `${String(Math.floor(end / 60) % 24).padStart(2, '0')}:${String(end % 60).padStart(2, '0')}`;
    const slot = { address, index, time, endTime, durationMin: duration };
    cursor = end + buffer;
    if (index < stops.length - 1 && cursor >= 24 * 60) {
      throw new RangeError('Brakuje czasu na zaplanowanie wszystkich adresów w tym dniu.');
    }
    return slot;
  });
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
    .replace(/["„”'«»]/g, '')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !['sp.', 'z', 'o.o.', 'sp', 's.a.', 's.c.', 'p.h.u.', 'f.h.u.', 'u'].includes(w.toLowerCase()));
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

/* --------------------------------------------------------------------------
   Geolokalizacja, dystans drogowy i optymalizacja kolejności trasy (TSP NN)
   -------------------------------------------------------------------------- */

export function haversineKm(lat1, lng1, lat2, lng2) {
  if ([lat1, lng1, lat2, lng2].some((v) => typeof v !== 'number' || Number.isNaN(v))) return 0;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2
    + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function roadKm(a, b) {
  if (!a || !b) return 0;
  const straight = haversineKm(a.lat, a.lng, b.lat, b.lng);
  return Math.max(1, Math.round(straight * 1.26));
}

function getClientCoords(clientsById, clientId) {
  const c = clientsById instanceof Map ? clientsById.get(clientId) : clientsById?.[clientId];
  if (c && typeof c.lat === 'number' && typeof c.lng === 'number') {
    return { lat: c.lat, lng: c.lng };
  }
  return null;
}

/**
 * Optymalizuje kolejność przystanków heurystyką Najbliższego Sąsiada.
 * Zwraca nową kolejność wizyt wraz z wyliczonymi odcinkami km.
 */
export function optimizeRouteOrder(visits, clientsById, startCoords = { lat: 54.352, lng: 18.6466 }) {
  const withCoords = visits.filter((v) => getClientCoords(clientsById, v.clientId));
  const withoutCoords = visits.filter((v) => !getClientCoords(clientsById, v.clientId));

  const calcTotal = (seq) => {
    let cur = startCoords;
    let sum = 0;
    seq.forEach((v) => {
      const pt = getClientCoords(clientsById, v.clientId);
      if (pt) {
        sum += roadKm(cur, pt);
        cur = pt;
      }
    });
    return sum;
  };

  const beforeKm = calcTotal(withCoords);
  if (withCoords.length <= 1) {
    return {
      ordered: [...withCoords, ...withoutCoords],
      legsKm: withCoords.map((v) => roadKm(startCoords, getClientCoords(clientsById, v.clientId))),
      beforeKm,
      afterKm: beforeKm,
      savedKm: 0,
    };
  }

  const remaining = [...withCoords];
  const ordered = [];
  const legsKm = [];
  let cur = startCoords;

  while (remaining.length) {
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < remaining.length; i += 1) {
      const pt = getClientCoords(clientsById, remaining[i].clientId);
      const d = roadKm(cur, pt);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    const [picked] = remaining.splice(bestIdx, 1);
    ordered.push(picked);
    legsKm.push(bestDist);
    cur = getClientCoords(clientsById, picked.clientId);
  }

  const afterKm = legsKm.reduce((s, k) => s + k, 0);
  return {
    ordered: [...ordered, ...withoutCoords],
    legsKm: [...legsKm, ...withoutCoords.map((v) => Number(v.km) || 10)],
    beforeKm,
    afterKm,
    savedKm: Math.max(0, beforeKm - afterKm),
  };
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

export function osmEmbedUrl(lat, lng, delta = 0.015) {
  const bbox = `${(lng - delta).toFixed(5)},${(lat - delta).toFixed(5)},${(lng + delta).toFixed(5)},${(lat + delta).toFixed(5)}`;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${lat.toFixed(5)},${lng.toFixed(5)}`;
}

export function telHref(phone) {
  return `tel:${String(phone || '').replace(/[^+\d]/g, '')}`;
}

/** Kompresja zdjęcia z telefonu do lekkiego JPEG (pod localStorage offline). */
export function compressImageFile(file, maxWidth = 720, quality = 0.62) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Nie udało się odczytać zdjęcia.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Nieobsługiwany format obrazu.'));
      img.onload = () => {
        const ratio = img.width > maxWidth ? maxWidth / img.width : 1;
        const w = Math.max(1, Math.round(img.width * ratio));
        const h = Math.max(1, Math.round(img.height * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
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
  const lookup = (id) => (clientsById instanceof Map ? clientsById.get(id) : clientsById?.[id]);
  const events = visits.map((v) => {
    const c = lookup(v.clientId);
    const summary = `Wizyta: ${c ? c.name : (v.stopName || 'Przystanek')} — ${v.purpose || 'spotkanie handlowe'}`;
    const location = v.address || (c ? [c.street, [c.postal, c.city].filter(Boolean).join(' ')].filter(Boolean).join(', ') : '');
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
    'PRODID:-//www34//Handlowiec PRO//PL',
    'CALSCALE:GREGORIAN',
    'X-WR-CALNAME:Trasa wizyt — Handlowiec PRO',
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

export function scoreTone(score) {
  if (score == null) return 'muted';
  if (score >= 85) return 'success';
  if (score >= 65) return 'warning';
  return 'danger';
}

export function addMonthsKey(mk, delta) {
  const iso = mk.length === 7 ? `${mk}-01` : mk;
  return monthKey(addMonths(iso, delta));
}

export function formatMonthShort(keyOrDate) {
  const k = typeof keyOrDate === 'string' && keyOrDate.length === 7 ? keyOrDate : monthKey(keyOrDate);
  const m = parseInt(k.slice(5, 7), 10) - 1;
  return MONTHS_SHORT[m] || k;
}

export function formatDateLong(iso) {
  return formatDateFull(iso);
}

export function weekdayShort(iso) {
  const d = fromISODate(iso);
  return d ? WEEKDAYS_SHORT[d.getDay()] : '';
}

export function greetingPL(firstName = '') {
  const h = new Date().getHours();
  const base = h < 12 ? 'Dzień dobry' : h < 18 ? 'Dobrego popołudnia' : 'Dobry wieczór';
  return firstName ? `${base}, ${firstName}!` : `${base}!`;
}
