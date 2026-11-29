/**
 * EVENTO — Moduł czystych komponentów UI oraz spójnego systemu ikon wektorowych SVG
 * Zero przypadkowych emoji w interfejsie — wyłącznie precyzyjne ikony wektorowe SVG.
 */

const SVG_PATHS = {
  music:
    '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  theater:
    '<path d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v6a8 8 0 0 1-16 0V5Z"/><path d="M9 9h.01M15 9h.01"/><path d="M9.5 13.5a3.5 3.5 0 0 0 5 0"/>',
  film:
    '<rect x="2" y="4" width="20" height="16" rx="2.5"/><path d="M7 4v16M17 4v16M2 9h5M17 9h5M2 15h5M17 15h5"/>',
  trophy:
    '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  sparkles:
    '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z"/><path d="M5 3v4M3 5h4M19 17v4M17 19h4"/>',
  mic:
    '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="8" y1="22" x2="16" y2="22"/>',
  family:
    '<circle cx="9" cy="7" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20v-1.5A4.5 4.5 0 0 1 7.5 14h3A4.5 4.5 0 0 1 15 18.5V20"/><path d="M15 20v-1a3.5 3.5 0 0 1 3.5-3.5h.5A3 3 0 0 1 22 18.5V20"/>',
  palette:
    '<circle cx="13.5" cy="6.5" r=".8" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".8" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".8" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".8" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.65-.75 1.65-1.69 0-.43-.18-.83-.44-1.12-.29-.29-.44-.65-.44-1.12a1.64 1.64 0 0 1 1.67-1.67h2c3.05 0 5.56-2.5 5.56-5.55C22 6.01 17.46 2 12 2Z"/>',
  heart:
    '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  heartSolid:
    '<path fill="currentColor" d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  calendar:
    '<rect x="3" y="4" width="18" height="18" rx="2.5"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
  clock:
    '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>',
  pin:
    '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  ticket:
    '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2M13 17v2M13 11v2"/>',
  search:
    '<circle cx="11" cy="11" r="7.5"/><path d="m20 20-3.8-3.8"/>',
  sliders:
    '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="2" y1="14" x2="6" y2="14"/><line x1="10" y1="8" x2="14" y2="8"/><line x1="18" y1="16" x2="22" y2="16"/>',
  arrowRight:
    '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
  arrowLeft:
    '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>',
  external:
    '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>',
  check:
    '<polyline points="20 6 9 17 4 12"/>',
  close:
    '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  menu:
    '<line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/>',
  moon:
    '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  sun:
    '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  prism:
    '<polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"/><line x1="12" y1="22" x2="12" y2="15.5"/><polyline points="22 8.5 12 15.5 2 8.5"/>',
  grid:
    '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>',
  list:
    '<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>',
  chevronLeft:
    '<polyline points="15 18 9 12 15 6"/>',
  chevronRight:
    '<polyline points="9 18 15 12 9 6"/>',
  chevronDown:
    '<polyline points="6 9 12 15 18 9"/>',
  share:
    '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>',
  info:
    '<circle cx="12" cy="12" r="9"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
  compass:
    '<circle cx="12" cy="12" r="9"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
  gift:
    '<polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5" rx="1"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7Z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7Z"/>'
};

export function icon(name, className = 'ev-icon') {
  const body = SVG_PATHS[name] || SVG_PATHS.sparkles;
  return `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const MONTHS_SHORT = [
  'sty', 'lut', 'mar', 'kwi', 'maj', 'cze',
  'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'
];

const MONTHS_FULL_GEN = [
  'stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca',
  'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'
];

const WEEKDAYS_SHORT = ['ndz.', 'pon.', 'wt.', 'śr.', 'czw.', 'pt.', 'sob.'];
const WEEKDAYS_FULL = [
  'Niedziela', 'Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota'
];

function parseIsoParts(iso) {
  if (!iso) return null;
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return null;
  const dt = new Date(y, m - 1, d, 12, 0, 0);
  return { y, m, d, dt };
}

export function formatPolishDate(isoDate, endDate = '') {
  const start = parseIsoParts(isoDate);
  if (!start) return isoDate || '';
  const wd = WEEKDAYS_SHORT[start.dt.getDay()];
  if (endDate && endDate !== isoDate) {
    const end = parseIsoParts(endDate);
    if (end) {
      if (start.m === end.m && start.y === end.y) {
        return `${start.d}–${end.d} ${MONTHS_SHORT[start.m - 1]} ${start.y}`;
      }
      return `${start.d} ${MONTHS_SHORT[start.m - 1]} – ${end.d} ${MONTHS_SHORT[end.m - 1]} ${end.y}`;
    }
  }
  return `${start.d} ${MONTHS_SHORT[start.m - 1]} ${start.y} (${wd})`;
}

export function formatPolishDateLong(isoDate, endDate = '') {
  const start = parseIsoParts(isoDate);
  if (!start) return isoDate || '';
  const wd = WEEKDAYS_FULL[start.dt.getDay()];
  if (endDate && endDate !== isoDate) {
    const end = parseIsoParts(endDate);
    if (end) {
      return `${start.d} ${MONTHS_FULL_GEN[start.m - 1]} – ${end.d} ${MONTHS_FULL_GEN[end.m - 1]} ${end.y}`;
    }
  }
  return `${wd}, ${start.d} ${MONTHS_FULL_GEN[start.m - 1]} ${start.y}`;
}

export function formatPriceLabel(event) {
  if (event.isFree && (!event.priceMax || event.priceMax === 0)) {
    return 'Wstęp wolny';
  }
  if (event.isFree && event.priceMax > 0) {
    return `0 zł / pakiet ${event.priceMax} zł`;
  }
  if (event.priceMax && event.priceMax > event.price) {
    return `od ${event.price} zł`;
  }
  return `${event.price} zł`;
}

export function renderCategoryTile(cat, count, isActive = false) {
  return `
    <button
      type="button"
      class="category-tile ${isActive ? 'is-active' : ''}"
      data-category-select="${escapeHtml(cat.id)}"
      aria-pressed="${isActive ? 'true' : 'false'}"
    >
      <img
        src="${escapeHtml(cat.image)}"
        alt="${escapeHtml(cat.name)}"
        class="category-tile__img"
        loading="lazy"
        width="600"
        height="420"
      />
      <span class="category-tile__scrim" aria-hidden="true"></span>
      <span class="category-tile__top">
        <span class="category-tile__icon" style="--cat-accent:${escapeHtml(cat.accent)}">
          ${icon(cat.icon)}
        </span>
        <span class="category-tile__count">${count} wyd.</span>
      </span>
      <span class="category-tile__body">
        <span class="category-tile__title">${escapeHtml(cat.name)}</span>
        <span class="category-tile__desc">${escapeHtml(cat.shortDesc)}</span>
      </span>
    </button>
  `;
}

export function renderFeaturedCard(ev, isFav = false) {
  const priceText = formatPriceLabel(ev);
  return `
    <article class="featured-card" data-event-card="${escapeHtml(ev.id)}">
      <div class="featured-card__media">
        <a href="${escapeHtml(ev.ticketUrl)}" class="featured-card__img-link" data-open-event="${escapeHtml(ev.id)}" aria-label="Zobacz szczegóły: ${escapeHtml(ev.title)}">
          <img
            src="${escapeHtml(ev.image)}"
            alt="${escapeHtml(ev.title)}"
            class="featured-card__img"
            loading="lazy"
            width="800"
            height="520"
          />
          <span class="featured-card__overlay" aria-hidden="true"></span>
        </a>
        <div class="featured-card__badges">
          <span class="ev-badge ev-badge--category" style="--cat-accent:${escapeHtml(ev.categoryAccent)}">
            ${escapeHtml(ev.categoryLabel)}
          </span>
          ${ev.isFree ? `<span class="ev-badge ev-badge--free">Darmowe</span>` : ''}
          ${
            ev.isScraped
              ? `<span class="ev-badge ev-badge--scraped" title="Pobrane ze źródła: ${escapeHtml(ev.sourceName || '')}">${escapeHtml(ev.sourceLabel || 'starogard.pl')}</span>`
              : `<span class="ev-badge ev-badge--demo" title="Przykładowe wydarzenie demonstracyjne">DEMO</span>`
          }
        </div>
        <button
          type="button"
          class="fav-btn ${isFav ? 'is-fav' : ''}"
          data-fav-toggle="${escapeHtml(ev.id)}"
          aria-pressed="${isFav ? 'true' : 'false'}"
          aria-label="${isFav ? 'Usuń z ulubionych' : 'Dodaj do ulubionych'}: ${escapeHtml(ev.title)}"
        >
          ${isFav ? icon('heartSolid') : icon('heart')}
        </button>
      </div>

      <div class="featured-card__content">
        <div class="featured-card__meta-row">
          <span class="meta-item">
            ${icon('calendar')}
            <span>${escapeHtml(formatPolishDate(ev.date, ev.endDate))} · ${escapeHtml(ev.time)}</span>
          </span>
          <span class="meta-item">
            ${icon('pin')}
            <span>${escapeHtml(ev.city)}</span>
          </span>
        </div>

        <h3 class="featured-card__title">
          <a href="${escapeHtml(ev.ticketUrl)}" data-open-event="${escapeHtml(ev.id)}">${escapeHtml(ev.title)}</a>
        </h3>
        <p class="featured-card__venue">${escapeHtml(ev.venue)}</p>

        <div class="featured-card__footer">
          <div class="featured-card__price-wrap">
            <span class="price-caption">Bilety</span>
            <strong class="price-value ${ev.isFree ? 'is-free' : ''}">${escapeHtml(priceText)}</strong>
          </div>
          <a
            href="${escapeHtml(ev.ticketUrl)}"
            class="btn btn--primary btn--sm"
            data-open-event="${escapeHtml(ev.id)}"
          >
            <span>Zobacz wydarzenie</span>
            ${icon('arrowRight')}
          </a>
        </div>
      </div>
    </article>
  `;
}

export function renderEventCard(ev, isFav = false) {
  const priceText = formatPriceLabel(ev);
  return `
    <article class="event-card" data-event-card="${escapeHtml(ev.id)}">
      <div class="event-card__media">
        <a href="${escapeHtml(ev.ticketUrl)}" class="event-card__img-link" data-open-event="${escapeHtml(ev.id)}" aria-label="${escapeHtml(ev.title)}">
          <img
            src="${escapeHtml(ev.image)}"
            alt="${escapeHtml(ev.title)}"
            class="event-card__img"
            loading="lazy"
            width="640"
            height="420"
          />
        </a>
        <div class="event-card__badges">
          <span class="ev-badge ev-badge--category" style="--cat-accent:${escapeHtml(ev.categoryAccent)}">
            ${escapeHtml(ev.categoryLabel)}
          </span>
          ${ev.forKids ? `<span class="ev-badge ev-badge--kids">Rodzinne</span>` : ''}
          ${
            ev.isScraped
              ? `<span class="ev-badge ev-badge--scraped" title="Pobrane z: ${escapeHtml(ev.sourceName || '')}">${escapeHtml(ev.sourceLabel || 'starogard.pl')}</span>`
              : ''
          }
        </div>
        <button
          type="button"
          class="fav-btn ${isFav ? 'is-fav' : ''}"
          data-fav-toggle="${escapeHtml(ev.id)}"
          aria-pressed="${isFav ? 'true' : 'false'}"
          aria-label="${isFav ? 'Usuń z ulubionych' : 'Dodaj do ulubionych'}: ${escapeHtml(ev.title)}"
        >
          ${isFav ? icon('heartSolid') : icon('heart')}
        </button>
      </div>

      <div class="event-card__body">
        <div class="event-card__meta">
          <span class="meta-item">
            ${icon('calendar')}
            <span>${escapeHtml(formatPolishDate(ev.date, ev.endDate))}</span>
          </span>
          <span class="meta-dot" aria-hidden="true">·</span>
          <span class="meta-item">
            ${icon('clock')}
            <span>${escapeHtml(ev.time)}</span>
          </span>
        </div>

        <h3 class="event-card__title">
          <a href="${escapeHtml(ev.ticketUrl)}" data-open-event="${escapeHtml(ev.id)}">${escapeHtml(ev.title)}</a>
        </h3>

        <p class="event-card__location">
          ${icon('pin')}
          <span><strong>${escapeHtml(ev.city)}</strong> (${escapeHtml(ev.district)}) · ${escapeHtml(ev.venue)}</span>
        </p>

        <div class="event-card__footer">
          <span class="event-card__price ${ev.isFree ? 'is-free' : ''}">
            ${icon('ticket')}
            <span>${escapeHtml(priceText)}</span>
          </span>
          <div class="event-card__actions">
            <a
              href="${escapeHtml(ev.ticketUrl)}"
              class="btn btn--ghost btn--sm"
              data-open-event="${escapeHtml(ev.id)}"
            >
              <span>Zobacz wydarzenie</span>
              ${icon('arrowRight')}
            </a>
          </div>
        </div>
      </div>
    </article>
  `;
}

export function renderCalendarEventRow(ev, isFav = false) {
  return `
    <article class="cal-event-row" data-event-card="${escapeHtml(ev.id)}">
      <a href="${escapeHtml(ev.ticketUrl)}" class="cal-event-row__thumb-wrap" data-open-event="${escapeHtml(ev.id)}">
        <img src="${escapeHtml(ev.image)}" alt="${escapeHtml(ev.title)}" class="cal-event-row__thumb" loading="lazy" width="160" height="120"/>
      </a>
      <div class="cal-event-row__main">
        <div class="cal-event-row__top">
          <span class="ev-badge ev-badge--category" style="--cat-accent:${escapeHtml(ev.categoryAccent)}">${escapeHtml(ev.categoryLabel)}</span>
          ${ev.isScraped ? `<span class="ev-badge ev-badge--scraped">${escapeHtml(ev.sourceLabel || 'starogard.pl')}</span>` : ''}
          <span class="cal-event-row__date">${escapeHtml(formatPolishDate(ev.date, ev.endDate))} · ${escapeHtml(ev.time)}</span>
        </div>
        <h4 class="cal-event-row__title">
          <a href="${escapeHtml(ev.ticketUrl)}" data-open-event="${escapeHtml(ev.id)}">${escapeHtml(ev.title)}</a>
        </h4>
        <p class="cal-event-row__place">${icon('pin')} <span>${escapeHtml(ev.city)} · ${escapeHtml(ev.venue)}</span></p>
      </div>
      <div class="cal-event-row__aside">
        <strong class="cal-event-row__price ${ev.isFree ? 'is-free' : ''}">${escapeHtml(formatPriceLabel(ev))}</strong>
        <div class="cal-event-row__btns">
          <button
            type="button"
            class="fav-btn fav-btn--inline ${isFav ? 'is-fav' : ''}"
            data-fav-toggle="${escapeHtml(ev.id)}"
            aria-pressed="${isFav ? 'true' : 'false'}"
            aria-label="${isFav ? 'Usuń z ulubionych' : 'Dodaj do ulubionych'}"
          >
            ${isFav ? icon('heartSolid') : icon('heart')}
          </button>
          <a href="${escapeHtml(ev.ticketUrl)}" class="btn btn--ghost btn--xs" data-open-event="${escapeHtml(ev.id)}">
            Szczegóły
          </a>
        </div>
      </div>
    </article>
  `;
}

export function renderEventDetailMarkup(ev, similarEvents = [], isFav = false, options = { standalone: false }) {
  const priceDisplay = ev.isFree && (!ev.priceMax || ev.priceMax === 0)
    ? 'Wstęp wolny (0 zł)'
    : ev.priceMax && ev.priceMax > ev.price
      ? `${ev.price} zł – ${ev.priceMax} zł`
      : `${ev.price} zł`;

  const highlightsHtml = (ev.highlights || [])
    .map((h) => `<li class="detail-highlight-item">${icon('check')}<span>${escapeHtml(h)}</span></li>`)
    .join('');

  const tagsHtml = (ev.tags || [])
    .map((t) => `<span class="detail-tag">${escapeHtml(t)}</span>`)
    .join('');

  const similarHtml = similarEvents
    .map((sim) => renderEventCard(sim, false))
    .join('');

  return `
    <div class="event-detail">
      <div class="event-detail__hero">
        <img src="${escapeHtml(ev.image)}" alt="${escapeHtml(ev.title)}" class="event-detail__hero-img" width="1400" height="720"/>
        <div class="event-detail__hero-scrim" aria-hidden="true"></div>
        <div class="event-detail__hero-content">
          <div class="event-detail__chips">
            <span class="ev-badge ev-badge--category" style="--cat-accent:${escapeHtml(ev.categoryAccent)}">${escapeHtml(ev.categoryLabel)}</span>
            ${ev.isFree ? `<span class="ev-badge ev-badge--free">Wstęp wolny</span>` : ''}
            ${ev.forKids ? `<span class="ev-badge ev-badge--kids">Wydarzenie rodzinne</span>` : ''}
            ${
              ev.isScraped
                ? `<span class="ev-badge ev-badge--scraped">Źródło: ${escapeHtml(ev.sourceLabel || 'starogard.pl')}</span>`
                : `<span class="ev-badge ev-badge--demo">Dane demonstracyjne (DEMO)</span>`
            }
          </div>
          <h1 class="event-detail__title">${escapeHtml(ev.title)}</h1>
          <p class="event-detail__subtitle">${escapeHtml(ev.subtitle)}</p>
        </div>
      </div>

      <div class="event-detail__grid">
        <div class="event-detail__main">
          ${
            ev.isScraped
              ? `<div class="demo-notice-box demo-notice-box--scraped" role="note">
                  ${icon('compass')}
                  <div>
                    <strong>Wydarzenie pobrane z kalendarza lokalnego: ${escapeHtml(ev.sourceName || 'Starogard Gdański')}</strong>
                    <p>Dane zescrapowane z oficjalnych serwisów Starogardu Gdańskiego (<code>starogard.pl</code> / <code>starogardgdanski.naszemiasto.pl</code>). Aktualną dostępność miejsc sprawdzisz bezpośrednio na stronie źródłowej poniżej.</p>
                  </div>
                </div>`
              : `<div class="demo-notice-box" role="note">
                  ${icon('info')}
                  <div>
                    <strong>Karta demonstracyjna portalu EVENTO</strong>
                    <p>To przykładowe wydarzenie pokazowe prezentujące architekturę portalu, system biletowy i kalendarz. Nie stanowi potwierdzonego ogłoszenia organizatora.</p>
                  </div>
                </div>`
          }

          <section class="event-detail__section">
            <h2>Opis wydarzenia</h2>
            <p class="event-detail__lead">${escapeHtml(ev.description)}</p>
          </section>

          <section class="event-detail__section">
            <h2>Najważniejsze punkty programu</h2>
            <ul class="detail-highlights-list">
              ${highlightsHtml}
            </ul>
          </section>

          <section class="event-detail__section">
            <h2>Informacje organizacyjne i lokalizacja</h2>
            <div class="detail-info-cards">
              <div class="detail-info-card">
                <span class="detail-info-card__label">Obiekt / miejsce</span>
                <strong>${escapeHtml(ev.venue)}</strong>
                <span>${escapeHtml(ev.address)}</span>
                <span class="detail-info-card__sub">Woj. ${escapeHtml(ev.voivodeship)} · ${escapeHtml(ev.city)} (${escapeHtml(ev.district)})</span>
              </div>
              <div class="detail-info-card">
                <span class="detail-info-card__label">Organizator i czas trwania</span>
                <strong>${escapeHtml(ev.organizer)}</strong>
                <span>Czas trwania: ${escapeHtml(ev.duration)}</span>
                <span class="detail-info-card__sub">Wiek uczestników: ${escapeHtml(ev.ageRating)}</span>
              </div>
            </div>
            <div class="detail-tags-row">${tagsHtml}</div>
          </section>
        </div>

        <aside class="event-detail__sidebar">
          <div class="ticket-box">
            <div class="ticket-box__price-row">
              <span class="ticket-box__label">Cena biletu</span>
              <strong class="ticket-box__price ${ev.isFree ? 'is-free' : ''}">${escapeHtml(priceDisplay)}</strong>
            </div>

            <ul class="ticket-box__facts">
              <li>
                ${icon('calendar')}
                <div>
                  <span>Data</span>
                  <strong>${escapeHtml(formatPolishDateLong(ev.date, ev.endDate))}</strong>
                </div>
              </li>
              <li>
                ${icon('clock')}
                <div>
                  <span>Godzina rozpoczęcia</span>
                  <strong>${escapeHtml(ev.time)}</strong>
                </div>
              </li>
              <li>
                ${icon('pin')}
                <div>
                  <span>Miasto i adres</span>
                  <strong>${escapeHtml(ev.city)}, ${escapeHtml(ev.address)}</strong>
                </div>
              </li>
            </ul>

            <div class="ticket-box__actions">
              ${
                ev.isScraped && ev.sourceUrl
                  ? `<a
                      href="${escapeHtml(ev.sourceUrl)}"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="btn btn--primary btn--block"
                    >
                      ${icon('external')}
                      <span>Źródło: ${escapeHtml(ev.sourceLabel || 'starogard.pl')}</span>
                    </a>
                    <button
                      type="button"
                      class="btn btn--outline btn--block"
                      data-demo-ticket="${escapeHtml(ev.id)}"
                    >
                      ${icon('ticket')}
                      <span>Symulator biletu (podgląd)</span>
                    </button>`
                  : `<button
                      type="button"
                      class="btn btn--primary btn--block"
                      data-demo-ticket="${escapeHtml(ev.id)}"
                    >
                      ${icon('ticket')}
                      <span>${ev.isFree ? 'Pobierz bezpłatną wejściówkę (DEMO)' : 'Wybierz bilety (symulacja DEMO)'}</span>
                    </button>`
              }

              <button
                type="button"
                class="btn btn--outline btn--block ${isFav ? 'is-fav' : ''}"
                data-fav-toggle="${escapeHtml(ev.id)}"
                aria-pressed="${isFav ? 'true' : 'false'}"
              >
                ${isFav ? icon('heartSolid') : icon('heart')}
                <span data-fav-label>${isFav ? 'Zapisano w ulubionych' : 'Dodaj do ulubionych'}</span>
              </button>

              ${
                !options.standalone
                  ? `<a href="${escapeHtml(ev.ticketUrl)}" class="btn btn--ghost btn--block">
                      <span>Otwórz jako osobną podstronę</span>
                      ${icon('external')}
                    </a>`
                  : `<a href="index.html#wydarzenia" class="btn btn--ghost btn--block">
                      ${icon('arrowLeft')}
                      <span>Wróć do pełnego katalogu wydarzeń</span>
                    </a>`
              }
            </div>
          </div>
        </aside>
      </div>

      ${
        similarEvents.length
          ? `<section class="event-detail__similar">
              <div class="section-head section-head--compact">
                <div>
                  <span class="section-eyebrow">Rekomendacje</span>
                  <h2>Podobne wydarzenia</h2>
                </div>
              </div>
              <div class="events-grid events-grid--similar" data-similar-grid>
                ${similarHtml}
              </div>
            </section>`
          : ''
      }
    </div>
  `;
}

let toastTimeout = null;
export function showToast(message) {
  let container = document.getElementById('evento-toast');
  if (!container) {
    container = document.createElement('div');
    container.id = 'evento-toast';
    container.className = 'ev-toast';
    container.setAttribute('role', 'status');
    container.setAttribute('aria-live', 'polite');
    document.body.appendChild(container);
  }
  container.innerHTML = `${icon('check')}<span>${escapeHtml(message)}</span>`;
  container.classList.add('is-visible');
  if (toastTimeout) clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    container.classList.remove('is-visible');
  }, 2600);
}
