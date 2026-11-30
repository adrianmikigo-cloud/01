/* ==========================================================================
   WYDARZENIA KOCIEWIE – Natychmiastowa Wyszukiwarka Live + Mobilny Panel Szukania
   Szuka po: nazwie wydarzenia, miejscowości, kategorii, dacie, organizatorze.
   ========================================================================== */
(function () {
  'use strict';

  function quickSearch(events, rawQuery, limit = 12) {
    const q = window.WKUtils.normalizeSearchText(rawQuery);
    if (!q) {
      const today = window.WKEvents.getReferenceTodayIso();
      return events
        .filter((e) => (e.endDate || e.startDate) >= today)
        .slice(0, limit);
    }
    const tokens = q.split(' ').filter(Boolean);
    const matches = events.filter((ev) => tokens.every((t) => ev._searchBlob.includes(t)));
    return matches.slice(0, limit);
  }

  function renderQuickResultsHtml(results) {
    const { esc } = window.WKUtils;
    const { formatDateHuman, getEventHref } = window.WKEvents;

    if (!results.length) {
      return `<div style="padding:1.5rem;text-align:center;color:var(--text-muted);">
        <p style="font-weight:700;color:var(--text-primary);margin-bottom:0.35rem;">Brak wyników dla wpisanego zapytania</p>
        <p style="font-size:0.86rem;">Spróbuj wpisać nazwę miejscowości (np. Starogard, Tczew, Owidz, Pelplin, Gniew), kategorię lub wykonawcę.</p>
      </div>`;
    }

    return `<div style="display:flex;flex-direction:column;gap:0.55rem;">
      ${results
        .map(
          (ev) => `<a href="${esc(getEventHref(ev))}" class="calendar-row-item" style="text-decoration:none;">
            <div class="calendar-row-item__date">${esc(window.WKEvents.formatDateBadge(ev.startDate, ev.endDate))}</div>
            <div style="min-width:0;">
              <div style="display:flex;align-items:center;gap:0.4rem;flex-wrap:wrap;margin-bottom:0.2rem;">
                <span class="cat-badge" style="--cat-color:${esc(ev.categoryMeta.color)}">${window.WKIcons.svg(ev.categoryMeta.icon, 12)} ${esc(ev.categoryMeta.name)}</span>
                <span style="font-size:0.76rem;color:var(--text-muted);font-weight:600;">${esc(ev.city)}</span>
              </div>
              <div style="font-weight:800;font-size:0.92rem;text-transform:uppercase;color:var(--text-primary);">${esc(ev.title)}</div>
              <div style="font-size:0.78rem;color:var(--text-secondary);">${esc(formatDateHuman(ev.startDate, ev.endDate))}${ev.startTime ? ` · godz. ${esc(ev.startTime)}` : ''}${ev.organizer ? ` · ${esc(ev.organizer)}` : ''}</div>
            </div>
            <span style="color:var(--accent);font-weight:800;">${window.WKIcons.svg('arrow-right', 18)}</span>
          </a>`
        )
        .join('')}
    </div>`;
  }

  window.WKSearch = {
    quickSearch,
    renderQuickResultsHtml
  };
})();
