/* ==========================================================================
   WYDARZENIA KOCIEWIE – Silnik Filtrów Czasowych, Kategorii, Miejscowości i Dat
   Szybkie filtry: DZIŚ | JUTRO | TEN WEEKEND | TEN TYDZIEŃ | TEN MIESIĄC | NADCHODZĄCE
   ========================================================================== */
(function () {
  'use strict';

  const QUICK_FILTERS = [
    { id: 'upcoming', label: 'NADCHODZĄCE' },
    { id: 'today', label: 'DZIŚ' },
    { id: 'tomorrow', label: 'JUTRO' },
    { id: 'weekend', label: 'TEN WEEKEND' },
    { id: 'week', label: 'TEN TYDZIEŃ' },
    { id: 'month', label: 'TEN MIESIĄC' },
    { id: 'all', label: 'WSZYSTKIE (Z ARCHIWUM)' }
  ];

  function computeRangeForQuickFilter(quickId, todayIso) {
    const { parseIsoDateLocal, toIsoDate } = window.WKEvents;
    const base = parseIsoDateLocal(todayIso);

    if (quickId === 'today') {
      return { from: todayIso, to: todayIso };
    }

    if (quickId === 'tomorrow') {
      const t = new Date(base);
      t.setDate(t.getDate() + 1);
      const iso = toIsoDate(t);
      return { from: iso, to: iso };
    }

    if (quickId === 'weekend') {
      // Najbliższy pełny weekend (piątek–niedziela); jeśli dziś niedziela wieczorem, obejmuje dziś + najbliższy weekend,
      // a jeśli piątek/sobota — bieżący weekend.
      const day = base.getDay(); // 0 = niedziela, 5 = piątek, 6 = sobota
      if (day === 5) {
        const sun = new Date(base);
        sun.setDate(sun.getDate() + 2);
        return { from: todayIso, to: toIsoDate(sun) };
      }
      if (day === 6) {
        const sun = new Date(base);
        sun.setDate(sun.getDate() + 1);
        return { from: todayIso, to: toIsoDate(sun) };
      }
      if (day === 0) {
        // W niedzielę pokazujemy dzisiejsze wydarzenia niedzielne ORAZ nadchodzący weekend piątek–niedziela
        const nextSun = new Date(base);
        nextSun.setDate(nextSun.getDate() + 7);
        return { from: todayIso, to: toIsoDate(nextSun), weekendOnly: true };
      }
      const fri = new Date(base);
      fri.setDate(fri.getDate() + (5 - day));
      const sun = new Date(fri);
      sun.setDate(sun.getDate() + 2);
      return { from: toIsoDate(fri), to: toIsoDate(sun) };
    }

    if (quickId === 'week') {
      const end = new Date(base);
      end.setDate(end.getDate() + 7);
      return { from: todayIso, to: toIsoDate(end) };
    }

    if (quickId === 'month') {
      const end = new Date(base);
      end.setDate(end.getDate() + 31);
      return { from: todayIso, to: toIsoDate(end) };
    }

    if (quickId === 'upcoming') {
      return { from: todayIso, to: '2028-12-31' };
    }

    return { from: '2025-01-01', to: '2028-12-31' };
  }

  function eventTouchesWeekendDay(ev, fromIso, toIso) {
    const { parseIsoDateLocal, toIsoDate } = window.WKEvents;
    const start = ev.startDate > fromIso ? ev.startDate : fromIso;
    const end = (ev.endDate || ev.startDate) < toIso ? (ev.endDate || ev.startDate) : toIso;
    if (start > end) return false;
    const cursor = parseIsoDateLocal(start);
    const endObj = parseIsoDateLocal(end);
    let guard = 0;
    while (cursor <= endObj && guard < 40) {
      const dow = cursor.getDay();
      if (dow === 5 || dow === 6 || dow === 0) return true;
      cursor.setDate(cursor.getDate() + 1);
      guard++;
    }
    return false;
  }

  function filterEvents(events, criteria = {}) {
    const todayIso = window.WKEvents.getReferenceTodayIso();
    const {
      query = '',
      category = 'all',
      locationId = 'all',
      organizer = 'all',
      quick = 'all',
      dateFrom = '',
      dateTo = '',
      onlyFree = false
    } = criteria;

    const normalizedQuery = window.WKUtils.normalizeSearchText(query);
    const queryTokens = normalizedQuery ? normalizedQuery.split(' ').filter(Boolean) : [];
    const range = computeRangeForQuickFilter(quick, todayIso);

    return events.filter((ev) => {
      // Kategoria główna lub poboczna
      if (category && category !== 'all') {
        const inPrimary = ev.category === category;
        const inSecondary = Array.isArray(ev.secondaryCategories) && ev.secondaryCategories.includes(category);
        if (!inPrimary && !inSecondary) return false;
      }

      // Miejscowość
      if (locationId && locationId !== 'all' && ev.locationId !== locationId) {
        return false;
      }

      // Organizator
      if (organizer && organizer !== 'all') {
        if (!ev.organizer || !ev.organizer.toLowerCase().includes(organizer.toLowerCase())) {
          return false;
        }
      }

      // Tylko bezpłatne
      if (onlyFree && ev.isFree !== true) {
        return false;
      }

      // Własny przedział dat lub szybki filtr
      const effectiveFrom = dateFrom || range.from;
      const effectiveTo = dateTo || range.to;
      if (!window.WKEvents.eventOverlapsRange(ev, effectiveFrom, effectiveTo)) {
        return false;
      }
      if (!dateFrom && !dateTo && range.weekendOnly && !eventTouchesWeekendDay(ev, effectiveFrom, effectiveTo)) {
        return false;
      }

      // Wyszukiwanie tekstowe live (nazwa, miejscowość, kategoria, data, organizator)
      if (queryTokens.length > 0) {
        for (const token of queryTokens) {
          if (!ev._searchBlob.includes(token)) return false;
        }
      }

      return true;
    });
  }

  function readCriteriaFromUrl() {
    const p = new URLSearchParams(window.location.search);
    return {
      query: p.get('q') || '',
      category: p.get('cat') || 'all',
      locationId: p.get('loc') || 'all',
      quick: p.get('when') || 'upcoming',
      dateFrom: p.get('from') || '',
      dateTo: p.get('to') || '',
      onlyFree: p.get('free') === '1'
    };
  }

  window.WKFilters = {
    QUICK_FILTERS,
    computeRangeForQuickFilter,
    filterEvents,
    readCriteriaFromUrl
  };
})();
