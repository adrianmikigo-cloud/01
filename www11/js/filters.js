/**
 * EVENTO — Moduł wyszukiwania tekstowego, filtrowania wielokryterialnego i sortowania
 */

const PL_MAP = {
  ą: 'a', ć: 'c', ę: 'e', ł: 'l', ń: 'n', ó: 'o', ś: 's', ź: 'z', ż: 'z',
  Ą: 'a', Ć: 'c', Ę: 'e', Ł: 'l', Ń: 'n', Ó: 'o', Ś: 's', Ź: 'z', Ż: 'z'
};

export function normalizePl(str = '') {
  return String(str)
    .replace(/[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/g, (ch) => PL_MAP[ch] || ch)
    .toLowerCase()
    .trim();
}

export const DEFAULT_FILTERS = {
  query: '',
  voivodeship: '',
  city: '',
  district: '',
  category: '',
  dateFrom: '',
  dateTo: '',
  maxPrice: 250,
  onlyFree: false,
  forKids: false,
  sortBy: 'nearest' // 'nearest' | 'popular' | 'cheapest' | 'newest'
};

/**
 * Sprawdza, czy wydarzenie (jednodniowe lub wielodniowe) wypada w zadanym przedziale dat [from, to].
 */
export function matchesDateRange(event, dateFrom, dateTo) {
  const evStart = event.date;
  const evEnd = event.endDate || event.date;
  if (dateFrom && evEnd < dateFrom) return false;
  if (dateTo && evStart > dateTo) return false;
  return true;
}

/**
 * Sprawdza, czy wydarzenie odbywa się w konkretnym dniu YYYY-MM-DD
 */
export function occursOnDate(event, isoDate) {
  if (!isoDate) return true;
  const evStart = event.date;
  const evEnd = event.endDate || event.date;
  return isoDate >= evStart && isoDate <= evEnd;
}

export function filterAndSortEvents(events, criteria = {}) {
  const f = { ...DEFAULT_FILTERS, ...criteria };
  const qNorm = normalizePl(f.query);
  const qTokens = qNorm ? qNorm.split(/\s+/).filter(Boolean) : [];

  const filtered = events.filter((ev) => {
    if (f.voivodeship && ev.voivodeship !== f.voivodeship) return false;
    if (f.city && ev.city !== f.city) return false;
    if (f.district && ev.district !== f.district) return false;
    if (f.category && ev.category !== f.category) return false;
    if (f.onlyFree && !ev.isFree) return false;
    if (f.forKids && !ev.forKids) return false;
    if (typeof f.maxPrice === 'number' && f.maxPrice < 250 && ev.price > f.maxPrice) return false;
    if (!matchesDateRange(ev, f.dateFrom, f.dateTo)) return false;

    if (qTokens.length > 0) {
      const haystack = normalizePl(
        [
          ev.title,
          ev.subtitle,
          ev.city,
          ev.voivodeship,
          ev.district,
          ev.venue,
          ev.categoryLabel,
          ev.organizer,
          ...(ev.tags || [])
        ].join(' ')
      );
      for (const token of qTokens) {
        if (!haystack.includes(token)) return false;
      }
    }

    return true;
  });

  return sortEvents(filtered, f.sortBy);
}

export function sortEvents(events, sortBy = 'nearest') {
  const copy = [...events];
  switch (sortBy) {
    case 'popular':
      return copy.sort((a, b) => b.popularity - a.popularity || a.date.localeCompare(b.date));
    case 'cheapest':
      return copy.sort((a, b) => a.price - b.price || a.date.localeCompare(b.date));
    case 'newest':
      return copy.sort((a, b) => a.createdDaysAgo - b.createdDaysAgo || b.popularity - a.popularity);
    case 'nearest':
    default:
      return copy.sort((a, b) => {
        const cmpDate = a.date.localeCompare(b.date);
        if (cmpDate !== 0) return cmpDate;
        return (a.time || '').localeCompare(b.time || '');
      });
  }
}

/**
 * Oblicza gotowe zakresy dat dla szybkich widoków Kalendarza:
 * - 'today': Dzisiaj
 * - 'week': Ten tydzień (najbliższe 7 dni od dzisiaj)
 * - 'weekend': Najbliższy weekend (sobota + niedziela; jeśli dziś niedziela, obejmuje dzisiejszą niedzielę)
 * - 'month': Ten miesiąc (najbliższe 30 dni / bieżący miesiąc)
 */
export function getPresetDateRange(preset) {
  const toIso = (dt) => {
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const today = new Date();
  today.setHours(12, 0, 0, 0);

  if (preset === 'today') {
    const iso = toIso(today);
    return { from: iso, to: iso, label: 'Dzisiaj' };
  }

  if (preset === 'weekend') {
    const dow = today.getDay(); // 0 = nd, 6 = sb
    if (dow === 0) {
      const iso = toIso(today);
      return { from: iso, to: iso, label: 'Ten weekend (dzisiejsza niedziela)' };
    }
    const sat = new Date(today);
    sat.setDate(today.getDate() + (6 - dow));
    const sun = new Date(sat);
    sun.setDate(sat.getDate() + 1);
    return { from: toIso(sat), to: toIso(sun), label: 'Najbliższy weekend' };
  }

  if (preset === 'week') {
    const end = new Date(today);
    end.setDate(today.getDate() + 6);
    return { from: toIso(today), to: toIso(end), label: 'Najbliższe 7 dni' };
  }

  if (preset === 'month') {
    const end = new Date(today);
    end.setDate(today.getDate() + 30);
    return { from: toIso(today), to: toIso(end), label: 'Najbliższe 30 dni' };
  }

  return { from: '', to: '', label: 'Dowolny termin' };
}
