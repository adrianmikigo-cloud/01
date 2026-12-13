/**
 * KOCIEWIE LIVE — strona główna.
 * Ten sam zestaw danych buduje osiem różnych kompozycji. Układ zmienia hero,
 * wariant kart, rytm sekcji i kolejność modułów — nie zmienia treści.
 */

import { icon } from '../core/icons.js';
import { setupCategoryStrip } from '../core/category-strip.js';
import { esc, href } from '../core/dom.js';
import { link, setDocumentMeta } from '../core/router.js';
import {
  formatDate,
  formatTime,
  todayISO,
  dayNumber,
  monthShort,
  relativeDayLabel,
  priceLabel,
  countEvents,
  addDays,
} from '../core/format.js';
import {
  getStats,
  sources,
  getConfig,
  getSiteUrl,
  featuredEvents,
  todayEvents,
  upcomingEvents,
  weekendEvents,
  nearbyEvents,
  categoryCounts,
  locationCounts,
  categories,
  locations,
  news,
  allEvents,
  eventsOn,
} from '../core/data.js';
import { getNearbyLocation, setNearbyLocation, getFavorites, getWeekendPlan } from '../core/store.js';
import { eventCard, eventRow, categoryTile, categorySlide, locationTile, newsCard, picture, approvedEventThumbnail } from '../components/cards.js';
import { searchBar } from '../components/searchbar.js';
import { createEventMap, mapTeaserMarkup } from '../components/map.js';
import { toast } from '../components/toast.js';
import { initShare } from '../components/share.js';
import { freshnessInfo } from '../core/freshness.js';
import { refreshReveals } from '../core/motion.js';

const HERO_IMAGES = [
  'starogard-rynek-ratusz',
  'tczew-most-kociewie',
  'grodzisko-owidz-panorama',
  'zamek-gniew-widok',
  'pelplin-jarmark-cysterski',
  'skarszewy-panorama',
  'starogard-jarmark-rynek',
  'bory-tucholskie-kociewie-las',
];

const image = (name) => ({
  jpg: `assets/images/jpg/${name}.jpg`,
  webp: `assets/images/webp/${name}.webp`,
  avif: `assets/images/avif/${name}.avif`,
});

const CARD_VARIANT = {
  'event-premium': 'premium',
  'modern-city': 'city',
  'dark-nightlife': 'neon',
  'editorial-magazine': 'editorial',
  'immersive-cinematic': 'cinematic',
  'local-community': 'community',
  'minimal-pro': 'minimal',
  'dynamic-discovery': 'discovery',
  'slider-showcase': 'discovery',
  'slider-center-stage': 'discovery',
};

const SECTION_ORDER = {
  'event-premium': ['featured', 'today', 'upcoming', 'categories', 'weekend', 'nearby', 'locations', 'map', 'news', 'newsletter'],
  'modern-city': ['today', 'categories', 'featured', 'upcoming', 'nearby', 'locations', 'weekend', 'map', 'news', 'newsletter'],
  'dark-nightlife': ['featured', 'weekend', 'today', 'upcoming', 'categories', 'nearby', 'map', 'news', 'locations', 'newsletter'],
  'editorial-magazine': ['featured', 'today', 'news', 'upcoming', 'categories', 'locations', 'weekend', 'nearby', 'map', 'newsletter'],
  'immersive-cinematic': ['featured', 'today', 'weekend', 'upcoming', 'categories', 'map', 'nearby', 'locations', 'news', 'newsletter'],
  'local-community': ['today', 'upcoming', 'categories', 'featured', 'nearby', 'weekend', 'locations', 'news', 'map', 'newsletter'],
  'minimal-pro': ['upcoming', 'today', 'featured', 'categories', 'locations', 'nearby', 'weekend', 'news', 'map', 'newsletter'],
  'dynamic-discovery': ['carousel', 'today', 'categories', 'featured', 'upcoming', 'nearby', 'weekend', 'map', 'locations', 'news', 'newsletter'],
  'slider-showcase': ['featured', 'today', 'weekend', 'categories', 'upcoming', 'nearby', 'map', 'locations', 'news', 'newsletter'],
  'slider-center-stage': ['featured', 'today', 'weekend', 'categories', 'upcoming', 'nearby', 'map', 'locations', 'news', 'newsletter'],
};

function quickChips() {
  return `<div class="hero__quick" aria-label="Szybkie filtry">
    <a class="chip" href="${link('/wydarzenia', { data: 'today' })}">${icon('sun')} Dziś</a>
    <a class="chip" href="${link('/wydarzenia', { data: 'weekend' })}">${icon('calendar-days')} Weekend</a>
    <a class="chip" href="${link('/wydarzenia', { cena: 'free' })}">${icon('ticket')} Bezpłatne</a>
    <a class="chip" href="${link('/wydarzenia', { rodzinne: '1' })}">${icon('users')} Dla rodzin</a>
    <a class="chip" href="${link('/wydarzenia', { kategoria: 'koncerty' })}">${icon('mic')} Koncerty</a>
  </div>`;
}

function statsMarkup(stats) {
  return `<div class="hero__stats">
    <div class="hero__stat"><b>${stats.upcoming}</b><span>nadchodzących wydarzeń</span></div>
    <div class="hero__stat"><b>${stats.free}</b><span>bezpłatnych</span></div>
    <div class="hero__stat"><b>${stats.locations}</b><span>miejscowości</span></div>
    <div class="hero__stat"><b>${stats.sources}</b><span>źródeł danych</span></div>
  </div>`;
}

function spotlightMarkup(event) {
  if (!event) return '';
  return `<a class="hero-spotlight" href="${href(`/wydarzenie/${event.slug}`)}" aria-label="Wyróżnione wydarzenie: ${esc(event.title)}">
    <span class="hero-spotlight__label"><span>Wyróżnione</span><span>${esc(relativeDayLabel(event.startDate))}</span></span>
    <span class="hero-spotlight__media">
      ${picture(approvedEventThumbnail(event), `${event.title} — ${event.city}`, { eager: true, sizes: '(max-width: 900px) 90vw, 22rem' })}
      <span class="hero-spotlight__date">${dayNumber(event.startDate)} ${monthShort(event.startDate)}${event.startTime ? ` · ${formatTime(event.startTime)}` : ''}</span>
    </span>
    <h3>${esc(event.title)}</h3>
    <p>${esc(event.city)} · ${esc(event.venue)}</p>
    <span class="hero-spotlight__foot"><span>${esc(priceLabel(event))}</span><span>${icon('arrow-right')}</span></span>
  </a>`;
}

function mosaicMarkup() {
  const tiles = [
    { name: 'starogard-rynek-ratusz', label: 'Starogard Gdański' },
    { name: 'tczew-most-kociewie', label: 'Tczew' },
    { name: 'grodzisko-owidz-panorama', label: 'Owidz' },
    { name: 'zamek-gniew-widok', label: 'Gniew' },
  ];
  return `<div class="hero__side hero-mosaic">
    ${tiles
      .map(
        (tile, index) =>
          `<span class="hero-mosaic__tile">${picture(image(tile.name), `${tile.label} — Kociewie`, { eager: index === 0, sizes: '(max-width: 900px) 46vw, 20vw' })}<span>${tile.label}</span></span>`,
      )
      .join('')}
  </div>`;
}

function postersMarkup() {
  const posters = allEvents()
    .filter((event) => approvedEventThumbnail(event) && (event.phase === 'upcoming' || event.phase === 'ongoing'))
    .slice(0, 3);
  return `<div class="hero__side hero-posters">
    ${posters
      .map(
        (event) =>
          `<a href="${href(`/wydarzenie/${event.slug}`)}" aria-label="${esc(event.title)}">${picture(approvedEventThumbnail(event), event.title, { sizes: '20vw' })}</a>`,
      )
      .join('')}
  </div>`;
}

export const HOME_SLIDER_STYLES = [
  { id: 'panorama', label: 'Panorama', note: 'Pełnoekranowe zdjęcie' },
  { id: 'poster', label: 'Plakat', note: 'Wydarzenie na pierwszym planie' },
  { id: 'cards', label: 'Karty', note: 'Lżejszy, magazynowy układ' },
  { id: 'spotlight', label: 'Centralny', note: 'Tekst i akcje na środku kadru' },
  { id: 'split', label: 'Split', note: 'Zdjęcie i opis w równych panelach' },
  { id: 'band', label: 'Pasek', note: 'Zdjęcie u góry, typografia poniżej' },
  { id: 'sheet', label: 'Karta', note: 'Panel treści pod zdjęciem' },
  { id: 'frame', label: 'Rama', note: 'Kadr w cienkiej ramce z podpisem' },
  { id: 'corner', label: 'Narożnik', note: 'Zwarty panel w prawym dolnym rogu' },
  { id: 'columns', label: 'Kolumna', note: 'Zdjęcie po lewej, opis po prawej' },
];
const HOME_SLIDER_KEY = 'kl_home_slider_style_v1';
// Liczba slajdów w karuzeli: wszystkie wydarzenia wyróżnione przez redakcję
// plus najbliższe terminy. Zmiana tej wartości zmienia tylko szerokość karuzeli.
export const HOME_SLIDER_LIMIT = 13;
const HOME_SLIDER_FEEDS = [
  { id: 'featured', label: 'Polecane' },
  { id: 'weekend', label: 'Weekend' },
  { id: 'free', label: 'Bezpłatne' },
  { id: 'family', label: 'Rodzinne' },
];
const HOME_SLIDER_FEED_KEY = 'kl_home_slider_feed_v1';
const HOME_SLIDER_LOCATION_KEY = 'kl_home_slider_location_v1';
const HOME_SLIDER_AUTOPLAY_KEY = 'kl_home_slider_autoplay_v1';
const HOME_SLIDER_SPEED_KEY = 'kl_home_slider_speed_v1';
const HOME_SLIDER_SPEEDS = [5, 7, 10];

function getHomeSliderLocation() {
  try {
    const saved = localStorage.getItem(HOME_SLIDER_LOCATION_KEY);
    return saved === 'all' || locations().some((location) => location.id === saved) ? saved : 'all';
  } catch {
    return 'all';
  }
}

function getHomeSliderSpeed() {
  try {
    const saved = Number(localStorage.getItem(HOME_SLIDER_SPEED_KEY));
    return HOME_SLIDER_SPEEDS.includes(saved) ? saved : 7;
  } catch {
    return 7;
  }
}

function getHomeSliderAutoplay() {
  try {
    const saved = localStorage.getItem(HOME_SLIDER_AUTOPLAY_KEY);
    if (saved === '1') return true;
    if (saved === '0') return false;
  } catch { /* respect browser default below */ }
  return !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

function getHomeSliderFeed() {
  try {
    const saved = localStorage.getItem(HOME_SLIDER_FEED_KEY);
    return HOME_SLIDER_FEEDS.some((feed) => feed.id === saved) ? saved : 'featured';
  } catch {
    return 'featured';
  }
}

function getHomeSliderStyle() {
  try {
    const saved = localStorage.getItem(HOME_SLIDER_KEY);
    return HOME_SLIDER_STYLES.some((style) => style.id === saved) ? saved : 'panorama';
  } catch {
    return 'panorama';
  }
}

export function homeSliderSlides(ctx, feed = 'featured', locationId = 'all', limit = HOME_SLIDER_LIMIT) {
  const upcoming = upcomingEvents(24).filter((event) => !event.isDraft && event.status !== 'cancelled');
  const candidates = {
    featured: [...ctx.featured, ...ctx.upcoming, ...upcoming],
    weekend: weekendEvents(todayISO(), 24),
    free: upcoming.filter((event) => event.isFree === true),
    family: upcoming.filter((event) => event.familyFriendly),
  }[feed] || upcoming;
  const seen = new Set();
  const matching = candidates
    .filter((event) => event && !event.isDraft && event.status !== 'cancelled' && ['upcoming', 'ongoing'].includes(event.phase))
    .filter((event) => locationId === 'all' || event.locationId === locationId)
    .filter((event) => {
      if (seen.has(event.slug)) return false;
      seen.add(event.slug);
      return true;
    });
  return limit ? matching.slice(0, limit) : matching;
}

function eventCountLabel(count) {
  const lastTwo = count % 100;
  const last = count % 10;
  if (count === 1) return 'wydarzenie';
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return 'wydarzenia';
  return 'wydarzeń';
}

function homeSliderSlide(event, style, index) {
  const location = [event.city, event.venue].filter(Boolean).join(' · ');
  const label = `${event.categoryMeta?.label || 'Wydarzenie'} · ${relativeDayLabel(event.startDate)}`;
  const favorite = getFavorites().includes(event.slug);
  const planned = getWeekendPlan().includes(event.slug);
  const freshness = freshnessInfo(event);
  // Fotografie dostają kadr panoramiczny 16:9; plakaty nigdy nie są kadrowane,
  // bo przycięcie usuwałoby tytuł i dane wydarzenia.
  const poster = String(event.image?.jpg || '').includes('/posters/');
  const featured = event.featured === true;
  const photo = picture(approvedEventThumbnail(event), `${event.title} — ${event.city}`, {
    eager: index === 0,
    panorama: style !== 'poster' && !poster,
    sizes: style === 'cards' ? '(max-width: 760px) 90vw, 72vw' : style === 'columns' ? '(max-width: 760px) 100vw, 55vw' : '100vw',
  });
  return `<article class="home-slider__slide home-slider__slide--${style}"${poster ? ' data-slide-poster="true"' : ''}${featured ? ' data-featured="true"' : ''} aria-roledescription="slajd" aria-label="${index + 1}. ${esc(event.title)}">
    <div class="home-slider__photo">${photo}</div>
    <div class="home-slider__copy">
      <span class="home-slider__eyebrow">${featured ? '<span class="home-slider__badge">Polecane</span>' : ''}${esc(label)}</span>
      <h2><a href="${href(`/wydarzenie/${event.slug}`)}">${esc(event.title)}</a></h2>
      <p>${esc(event.shortDescription || location)}</p>
      <div class="home-slider__meta"><span>${icon('map-pin')} ${esc(location || event.city)}</span><span>${icon('calendar')} ${esc(formatDate(event.startDate, 'long'))}${event.startTime ? ` · ${esc(formatTime(event.startTime))}` : ''}</span></div>
      <p class="home-slider__freshness" data-state="${freshness.state}">${icon('clock')} ${esc(freshness.label)}</p>
      <div class="home-slider__actions"><a class="btn btn--primary" href="${href(`/wydarzenie/${event.slug}`)}">Szczegóły wydarzenia ${icon('arrow-right')}</a><span class="home-slider__price">${esc(priceLabel(event))}</span></div>
      <div class="home-slider__quick-actions">
        <button class="home-slider__quick-action" type="button" data-fav="${esc(event.slug)}" aria-pressed="${favorite}" aria-label="${favorite ? 'Usuń z ulubionych' : 'Dodaj do ulubionych'}: ${esc(event.title)}">${icon('heart')}<span>${favorite ? 'Zapisano' : 'Ulubione'}</span></button>
        <button class="home-slider__quick-action" type="button" data-plan="${esc(event.slug)}" aria-pressed="${planned}" aria-label="${planned ? 'Usuń z planu weekendowego' : 'Dodaj do planu weekendowego'}: ${esc(event.title)}">${icon('calendar-plus')}<span>${planned ? 'W planie' : 'Do planu'}</span></button>
        <button class="home-slider__quick-action" type="button" data-share="native" data-share-slug="${esc(event.slug)}" aria-label="Udostępnij: ${esc(event.title)}">${icon('share')}<span>Udostępnij</span></button>
        <button class="home-slider__quick-action" type="button" data-share="ics" data-share-slug="${esc(event.slug)}" aria-label="Pobierz do kalendarza: ${esc(event.title)}">${icon('calendar')}<span>.ics</span></button>
      </div>
    </div>
  </article>`;
}

function sliderHeroMarkup(ctx, centered = false) {
  const feed = getHomeSliderFeed();
  const locationId = getHomeSliderLocation();
  const speed = getHomeSliderSpeed();
  const autoplay = getHomeSliderAutoplay();
  const slides = homeSliderSlides(ctx, feed, locationId);
  const total = homeSliderSlides(ctx, feed, locationId, 0).length;
  const feeds = HOME_SLIDER_FEEDS.map((item) => {
    const count = homeSliderSlides(ctx, item.id, locationId, 0).length;
    return `<button class="home-slider__feed" type="button" data-slider-feed="${item.id}" aria-pressed="${item.id === feed}" aria-label="${esc(item.label)}: ${count} wydarzeń"><span>${esc(item.label)}</span><b>${count}</b></button>`;
  }).join('');
  const places = `<option value="all" ${locationId === 'all' ? 'selected' : ''}>Całe Kociewie</option>${locations().map((location) => `<option value="${esc(location.id)}" ${location.id === locationId ? 'selected' : ''}>${esc(location.name)}</option>`).join('')}`;
  const styles = HOME_SLIDER_STYLES.map((style) => `<button class="home-slider__style" type="button" data-slider-style-choice="${style.id}" aria-pressed="${style.id === getHomeSliderStyle()}" aria-label="Wybierz slider ${esc(style.label)}"><strong>${esc(style.label)}</strong><span>${esc(style.note)}</span></button>`).join('');
  return `<section class="home-slider-hero${centered ? ' home-slider-hero--center-stage' : ''}" aria-labelledby="heroTitle">
    <div class="container home-slider-hero__inner">
      <div class="home-slider-hero__intro">
        <span class="eyebrow">Kociewie · ${ctx.stats.upcoming} wydarzeń · ${esc(formatDate(todayISO(), 'long'))}</span>
        <h1 id="heroTitle">Wybierz swój następny<br><span>dzień na Kociewiu</span></h1>
        <p>Koncerty, spotkania i rodzinne wyjścia. Przeglądaj wydarzenia w swoim tempie — przełącz układ slidera jednym kliknięciem.</p>
        ${searchBar({ variant: 'hero', id: 'heroSearch' })}
        ${quickChips()}
      </div>
      <div class="home-slider" data-home-slider data-slider-style="${getHomeSliderStyle()}" data-slider-feed="${feed}" data-slider-location-id="${esc(locationId)}" aria-label="Wyróżnione wydarzenia">
        <div class="home-slider__filterbar"><div class="home-slider__feed-list" role="group" aria-label="Wybierz wydarzenia do przeglądania">${feeds}</div>
          <div class="home-slider__place-tools"><label class="home-slider__location"><span>Miejscowość</span><select class="select" data-slider-location>${places}</select></label><button class="home-slider__reset" type="button" data-slider-reset ${feed === 'featured' && locationId === 'all' ? 'disabled' : ''}>${icon('refresh')} Wyczyść filtry</button></div>
        </div>
        <p class="home-slider__result-count" data-slider-result-count aria-live="polite">${slides.length < total ? `Pokazuję ${slides.length} z ${total} ${eventCountLabel(total)}` : `${total} ${eventCountLabel(total)}`} · ${esc(locations().find((item) => item.id === locationId)?.name || 'Całe Kociewie')}</p>
        <div class="home-slider__toolbar"><div class="home-slider__style-list" role="group" aria-label="Wybierz wygląd slidera">${styles}</div>
          <div class="home-slider__controls"><button class="home-slider__control" type="button" data-slider-prev aria-label="Poprzednie wydarzenie">${icon('arrow-left')}</button><span class="home-slider__counter" data-slider-counter aria-live="polite">${slides.length ? `01 / ${String(slides.length).padStart(2, '0')}` : '00 / 00'}</span><button class="home-slider__control" type="button" data-slider-next aria-label="Następne wydarzenie">${icon('arrow-right')}</button><label class="home-slider__speed"><span class="visually-hidden">Tempo slidera</span><select data-slider-speed aria-label="Czas między slajdami">${HOME_SLIDER_SPEEDS.map((seconds) => `<option value="${seconds}" ${seconds === speed ? 'selected' : ''}>${seconds} s</option>`).join('')}</select></label><button class="home-slider__autoplay" type="button" data-slider-autoplay aria-pressed="${autoplay}">${autoplay ? 'Ⅱ <span>Wstrzymaj</span>' : '▶ <span>Odtwarzaj</span>'}</button></div>
        </div>
        <div class="home-slider__stage" data-slider-stage aria-live="off"></div>
        <div class="home-slider__footer"><div class="home-slider__dots" data-slider-dots role="group" aria-label="Wybierz wydarzenie"></div><span class="home-slider__hint">Slider zmienia się automatycznie · możesz też użyć strzałek</span></div>
      </div>
      <div class="home-slider-hero__stats">${statsMarkup(ctx.stats)}</div>
    </div>
  </section>`;
}

function mountHomeSlider(root, ctx) {
  const slider = root.querySelector('[data-home-slider]');
  if (!slider) return () => {};
  let feed = getHomeSliderFeed();
  let locationId = getHomeSliderLocation();
  let slides = homeSliderSlides(ctx, feed, locationId);
  let total = homeSliderSlides(ctx, feed, locationId, 0).length;
  const stage = slider.querySelector('[data-slider-stage]');
  const counter = slider.querySelector('[data-slider-counter]');
  const dots = slider.querySelector('[data-slider-dots]');
  const autoButton = slider.querySelector('[data-slider-autoplay]');
  const locationSelect = slider.querySelector('[data-slider-location]');
  const speedSelect = slider.querySelector('[data-slider-speed]');
  const resultCount = slider.querySelector('[data-slider-result-count]');
  const resetButton = slider.querySelector('[data-slider-reset]');
  let style = getHomeSliderStyle();
  let current = 0;
  let playing = getHomeSliderAutoplay();
  let speed = getHomeSliderSpeed();
  let hovered = false;
  let focused = false;
  let timer = null;

  const stopTimer = () => { if (timer) window.clearInterval(timer); timer = null; };
  const startTimer = () => {
    stopTimer();
    if (playing && !hovered && !focused && !document.hidden && slides.length > 1) timer = window.setInterval(() => { if (!document.hidden) show(current + 1); }, speed * 1000);
  };
  const paint = () => {
    slider.dataset.sliderStyle = style;
    slider.dataset.sliderFeed = feed;
    slider.dataset.sliderLocationId = locationId;
    slider.setAttribute('aria-label', `Wydarzenia: ${HOME_SLIDER_FEEDS.find((item) => item.id === feed)?.label || 'Polecane'} · ${locations().find((item) => item.id === locationId)?.name || 'Całe Kociewie'}`);
    locationSelect.value = locationId;
    speedSelect.value = String(speed);
    slider.querySelectorAll('[data-slider-style-choice]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.sliderStyleChoice === style)));
    slider.querySelectorAll('[data-slider-feed]').forEach((button) => {
      const count = homeSliderSlides(ctx, button.dataset.sliderFeed, locationId, 0).length;
      button.setAttribute('aria-pressed', String(button.dataset.sliderFeed === feed));
      button.setAttribute('aria-label', `${HOME_SLIDER_FEEDS.find((item) => item.id === button.dataset.sliderFeed)?.label}: ${count} wydarzeń`);
      button.querySelector('b').textContent = count;
    });
    resetButton.disabled = feed === 'featured' && locationId === 'all';
    resultCount.textContent = `${slides.length < total ? `Pokazuję ${slides.length} z ${total} ${eventCountLabel(total)}` : `${total} ${eventCountLabel(total)}`} · ${locations().find((item) => item.id === locationId)?.name || 'Całe Kociewie'}`;
    if (slides.length) {
      stage.innerHTML = homeSliderSlide(slides[current], style, current);
      dots.innerHTML = slides.map((event, index) => `<button type="button" class="home-slider__dot" data-slider-dot="${index}" aria-label="Pokaż wydarzenie ${index + 1}: ${esc(event.title)}" aria-current="${index === current ? 'true' : 'false'}"></button>`).join('');
      counter.textContent = `${String(current + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
      counter.setAttribute('aria-label', `Slajd ${current + 1} z ${slides.length}: ${slides[current].title}`);
    } else {
      stage.innerHTML = `<div class="home-slider__empty"><strong>W tym zestawie nie ma nadchodzących wydarzeń.</strong><span>Wybierz inną kategorię albo sprawdź wszystkie propozycje.</span></div>`;
      dots.replaceChildren();
      counter.textContent = '00 / 00';
    }
    slider.querySelectorAll('[data-slider-prev], [data-slider-next], [data-slider-dot], [data-slider-autoplay]').forEach((button) => { button.disabled = !slides.length; });
    autoButton.setAttribute('aria-pressed', String(playing));
    autoButton.innerHTML = playing ? 'Ⅱ <span>Wstrzymaj</span>' : '▶ <span>Odtwarzaj</span>';
    refreshReveals(stage);
  };
  const show = (index) => {
    if (!slides.length) return;
    const restoreDotFocus = document.activeElement?.matches?.('[data-slider-dot]');
    current = (index + slides.length) % slides.length;
    paint();
    if (restoreDotFocus) slider.querySelector(`[data-slider-dot="${current}"]`)?.focus({ preventScroll: true });
  };

  slider.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target.closest('button') : null;
    if (!target) return;
    if (target.matches('[data-slider-feed]')) {
      feed = target.dataset.sliderFeed;
      slides = homeSliderSlides(ctx, feed, locationId);
      total = homeSliderSlides(ctx, feed, locationId, 0).length;
      current = 0;
      try { localStorage.setItem(HOME_SLIDER_FEED_KEY, feed); } catch { /* preferencja opcjonalna */ }
      paint();
      startTimer();
    } else if (target.matches('[data-slider-reset]')) {
      feed = 'featured';
      locationId = 'all';
      slides = homeSliderSlides(ctx, feed, locationId);
      total = homeSliderSlides(ctx, feed, locationId, 0).length;
      current = 0;
      try { localStorage.setItem(HOME_SLIDER_FEED_KEY, feed); localStorage.setItem(HOME_SLIDER_LOCATION_KEY, locationId); } catch { /* preferencje opcjonalne */ }
      paint();
      startTimer();
    } else if (target.matches('[data-slider-style-choice]')) {
      style = target.dataset.sliderStyleChoice;
      try { localStorage.setItem(HOME_SLIDER_KEY, style); } catch { /* preferencja opcjonalna */ }
      paint();
    } else if (target.matches('[data-slider-prev]')) show(current - 1);
    else if (target.matches('[data-slider-next]')) show(current + 1);
    else if (target.matches('[data-slider-dot]')) show(Number(target.dataset.sliderDot));
    else if (target.matches('[data-slider-autoplay]')) {
      playing = !playing;
      try { localStorage.setItem(HOME_SLIDER_AUTOPLAY_KEY, playing ? '1' : '0'); } catch { /* preferencja opcjonalna */ }
      paint();
      startTimer();
    }
  });
  slider.addEventListener('change', (event) => {
    if (event.target.matches('[data-slider-location]')) {
      locationId = event.target.value;
      slides = homeSliderSlides(ctx, feed, locationId);
      total = homeSliderSlides(ctx, feed, locationId, 0).length;
      current = 0;
      try { localStorage.setItem(HOME_SLIDER_LOCATION_KEY, locationId); } catch { /* preferencja opcjonalna */ }
    } else if (event.target.matches('[data-slider-speed]')) {
      const requested = Number(event.target.value);
      if (!HOME_SLIDER_SPEEDS.includes(requested)) return;
      speed = requested;
      try { localStorage.setItem(HOME_SLIDER_SPEED_KEY, String(speed)); } catch { /* preferencja opcjonalna */ }
    } else return;
    paint();
    startTimer();
  });
  slider.addEventListener('mouseenter', () => { hovered = true; stopTimer(); });
  slider.addEventListener('mouseleave', () => { hovered = false; startTimer(); });
  slider.addEventListener('focusin', () => { focused = true; stopTimer(); });
  slider.addEventListener('focusout', (event) => {
    if (!slider.contains(event.relatedTarget)) { focused = false; startTimer(); }
  });
  slider.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); show(current - 1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); show(current + 1); }
  });
  let pointerStart = null;
  stage.addEventListener('pointerdown', (event) => { pointerStart = [event.clientX, event.clientY]; });
  stage.addEventListener('pointerup', (event) => {
    if (!pointerStart) return;
    const [startX, startY] = pointerStart;
    pointerStart = null;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) show(current + (dx < 0 ? 1 : -1));
  });
  stage.addEventListener('pointercancel', () => { pointerStart = null; });
  const refreshSavedState = () => {
    const active = document.activeElement;
    const kind = active?.matches?.('[data-fav]') ? 'data-fav' : active?.matches?.('[data-plan]') ? 'data-plan' : '';
    const slug = kind ? active.getAttribute(kind) : '';
    paint();
    if (kind && slug) {
      [...slider.querySelectorAll(`[${kind}]`)].find((button) => button.getAttribute(kind) === slug)?.focus({ preventScroll: true });
    }
  };
  document.addEventListener('visibilitychange', startTimer);
  window.addEventListener('kl:favorites', refreshSavedState);
  window.addEventListener('kl:weekend-plan', refreshSavedState);
  paint();
  startTimer();
  return () => {
    stopTimer();
    document.removeEventListener('visibilitychange', startTimer);
    window.removeEventListener('kl:favorites', refreshSavedState);
    window.removeEventListener('kl:weekend-plan', refreshSavedState);
  };
}

function heroMarkup(layout, ctx) {
  const { stats, featured, today } = ctx;
  const heroEvent = featured[0];
  const heroImage = image(HERO_IMAGES[0]);
  const dateLabel = formatDate(todayISO(), 'long');

  switch (layout) {
    case 'slider-showcase':
      return sliderHeroMarkup(ctx);

    case 'slider-center-stage':
      return sliderHeroMarkup(ctx, true);

    case 'modern-city':
      return `<section class="hero hero--city" aria-labelledby="heroTitle">
        <div class="container hero__inner hero__inner--city">
          <div class="hero__content">
            <span class="eyebrow">Kociewie · przewodnik miejski · ${esc(dateLabel)}</span>
            <h1 class="hero__title" id="heroTitle">Co się dzieje <span class="hero__accent">w Kociewiu?</span></h1>
            <p class="hero__lead">${stats.upcoming} sprawdzonych wydarzeń w Starogardzie Gdańskim, Tczewie, Pelplinie, Gniewie i całym regionie. Kalendarz, mapa i filtry w jednym miejscu.</p>
            ${searchBar({ variant: 'hero', id: 'heroSearch' })}
            ${quickChips()}
            ${statsMarkup(stats)}
          </div>
          ${mosaicMarkup()}
        </div>
      </section>`;

    case 'dark-nightlife':
      return `<section class="hero hero--night" aria-labelledby="heroTitle">
        <div class="hero__mesh"></div>
        <div class="container hero__inner hero__inner--night">
          <div class="hero__content">
            <span class="eyebrow">Kociewie po zmroku</span>
            <h1 class="hero__title" id="heroTitle"><span class="line">Noc jest</span><span class="line">nasza</span></h1>
            <p class="hero__lead">Koncerty, stand-up, spektakle i jarmarki po zachodzie słońca. Wybierz noc i sprawdź, co gra w regionie.</p>
            ${searchBar({ variant: 'hero', id: 'heroSearch' })}
            <div class="hero__quick">
              <a class="chip" href="${link('/wydarzenia', { kategoria: 'koncerty' })}">${icon('mic')} Koncerty</a>
              <a class="chip" href="${link('/wydarzenia', { kategoria: 'teatr' })}">${icon('drama')} Teatr</a>
              <a class="chip" href="${link('/wydarzenia', { data: 'weekend' })}">${icon('calendar-days')} Weekend</a>
            </div>
          </div>
          ${postersMarkup()}
        </div>
      </section>`;

    case 'editorial-magazine':
      return `<section class="hero hero--magazine" aria-labelledby="heroTitle">
        <div class="container hero__inner hero__inner--magazine">
          <div class="hero-edition">
            <span>Grudzień 2026 · wydanie regionalne</span>
            <span>Kociewie · kultura · ludzie · miejsca</span>
            <span>${stats.upcoming} wydarzeń w numerze</span>
          </div>
          <div class="magazine-lead">
            <div class="hero__content">
              <span class="eyebrow">Temat numeru</span>
              <h1 class="hero__title" id="heroTitle">Grudzień pełen światła</h1>
              <p class="hero__lead">Jarmarki w Pelplinie i Owidzu, koncerty noworoczne w Starogardzie, teatr w Tczewie. Redakcyjny wybór wydarzeń, które warto wpisać w kalendarz.</p>
              ${searchBar({ variant: 'hero', id: 'heroSearch' })}
            </div>
            <figure class="magazine-lead__figure">
              ${picture(heroImage, 'Rynek w Starogardzie Gdańskim — fotografia regionalna', { eager: true, sizes: '(max-width: 1024px) 92vw, 46vw' })}
              <figcaption>Rynek w Starogardzie Gdańskim · fotografia z bazy regionalnej portalu · źródło: archiwum redakcyjne</figcaption>
            </figure>
          </div>
          <div class="magazine-teasers">
            ${featured
              .slice(0, 3)
              .map(
                (event) => `<a class="magazine-teaser" href="${href(`/wydarzenie/${event.slug}`)}">
                  <span class="magazine-teaser__cat">${esc(event.categoryMeta.label)} · ${esc(relativeDayLabel(event.startDate))}</span>
                  <h3>${esc(event.title)}</h3>
                  <span class="muted util-sm">${esc(event.city)} · ${esc(priceLabel(event))}</span>
                </a>`,
              )
              .join('')}
          </div>
        </div>
      </section>`;

    case 'immersive-cinematic':
      return `<section class="hero hero--cinematic hero--on-image" aria-labelledby="heroTitle">
        <div class="hero__media" data-parallax="0.08">${picture(image('starogard-jarmark-rynek'), 'Rynek w Starogardzie Gdańskim podczas jarmarku', { eager: true, sizes: '100vw' })}</div>
        <div class="hero__mesh"></div>
        <div class="container hero__inner hero__inner--cinematic">
          <span class="eyebrow">Kociewie · ${stats.upcoming} wydarzeń</span>
          <h1 class="hero__title" id="heroTitle">Poczuj rytm regionu</h1>
          <p class="hero__lead">Jeden region, wiele scen. Znajdź wydarzenie, które zabierze Cię dalej niż na jedną noc.</p>
          ${searchBar({ variant: 'hero', id: 'heroSearch' })}
          ${quickChips()}
        </div>
        <a class="hero__scroll" href="#home-featured">Przewiń ${icon('chevron-down')}</a>
      </section>`;

    case 'local-community':
      return `<section class="hero hero--community" aria-labelledby="heroTitle">
        <div class="container hero__inner hero__inner--community">
          <div class="hero__content">
            <span class="eyebrow">Portal sąsiedzki</span>
            <h1 class="hero__title" id="heroTitle">Co robimy w ten weekend?</h1>
            <p class="hero__lead">Mikołajki, jarmarki, warsztaty i wspólne świętowanie. Wydarzenia dla dzieci, rodziców, dziadków — i dla każdego, kto chce wyjść z domu.</p>
            ${searchBar({ variant: 'hero', id: 'heroSearch' })}
            <div class="hero__quick">
              <a class="chip" href="${link('/wydarzenia', { rodzinne: '1' })}">${icon('users')} Dla rodzin</a>
              <a class="chip" href="${link('/wydarzenia', { cena: 'free' })}">${icon('ticket')} Bezpłatne</a>
              <a class="chip" href="${link('/wydarzenia', { kategoria: 'dla-dzieci' })}">${icon('baby')} Dla dzieci</a>
            </div>
            ${statsMarkup(stats)}
          </div>
          <div class="community-collage">
            <span class="community-collage__img">${picture(image('starogard-jarmark-rynek'), 'Jarmark świąteczny na rynku', { eager: true, sizes: '30vw' })}</span>
            <span class="community-collage__img">${picture(image('grodzisko-owidz-osada'), 'Grodzisko Owidz — warsztaty rodzinne', { sizes: '30vw' })}</span>
            <span class="community-collage__badge">${icon('heart')} Blisko domu · ${stats.family} propozycji rodzinnych</span>
          </div>
        </div>
      </section>`;

    case 'minimal-pro':
      return `<section class="hero hero--minimal" aria-labelledby="heroTitle">
        <div class="container hero__inner hero__inner--minimal">
          <div class="hero__content">
            <span class="eyebrow">Kociewie · ${esc(dateLabel)}</span>
            <h1 class="hero__title" id="heroTitle">Wydarzenia blisko Ciebie.</h1>
            <p class="hero__lead">Spokojny przegląd tego, co dzieje się w regionie. Bez szumu, bez reklam — z linkiem do źródła przy każdym wydarzeniu.</p>
            ${searchBar({ variant: 'hero', id: 'heroSearch', showLocation: false })}
            ${statsMarkup(stats)}
          </div>
          <figure class="minimal-figure">
            ${picture(image('tczew-wisla-panorama'), 'Panorama Wisły w Tczewie', { eager: true, sizes: '30vw' })}
            <figcaption>Kociewie · archiwum regionalne</figcaption>
          </figure>
        </div>
      </section>`;

    case 'dynamic-discovery': {
      const topCategories = [...categories()]
        .sort((a, b) => (categoryCounts()[b.id] || 0) - (categoryCounts()[a.id] || 0))
        .slice(0, 6);
      return `<section class="hero hero--discovery" aria-labelledby="heroTitle">
        <div class="hero__media">${picture(heroImage, 'Kociewie — panorama regionu', { sizes: '100vw' })}</div>
        <div class="container hero__inner hero__inner--discovery">
          <span class="eyebrow">Odkrywaj Kociewie</span>
          <h1 class="hero__title" id="heroTitle">Co robimy dziś?</h1>
          <p class="hero__lead">${stats.upcoming} wydarzeń z 11 zweryfikowanych źródeł. Filtruj po kategorii, miejscowości i cenie — wszystko działa bez przeładowania.</p>
          ${searchBar({ variant: 'hero', id: 'heroSearch' })}
          <div class="discovery-cats" role="group" aria-label="Popularne kategorie">
            ${topCategories
              .map(
                (category) =>
                  `<a class="chip" href="${link('/wydarzenia', { kategoria: category.id })}">${icon(category.icon)} ${esc(category.label)} <span class="chip__count">${categoryCounts()[category.id] || 0}</span></a>`,
              )
              .join('')}
          </div>
          ${statsMarkup(stats)}
        </div>
      </section>`;
    }

    case 'event-premium':
    default:
      return `<section class="hero hero--premium hero--on-image" aria-labelledby="heroTitle">
        <div class="hero__media">${picture(heroImage, 'Rynek i ratusz w Starogardzie Gdańskim', { eager: true, sizes: '100vw' })}</div>
        <div class="hero__mesh"></div>
        <div class="container hero__inner hero__inner--premium">
          <div class="hero__content">
            <span class="hero__kicker eyebrow">Kociewie · ${stats.upcoming} wydarzeń · ${esc(relativeDayLabel(todayISO()))}</span>
            <h1 class="hero__title" id="heroTitle"><span class="line">Znajdź swoje</span><span class="line line--accent">następne wydarzenie</span></h1>
            <p class="hero__lead">Koncerty, festiwale, teatr, sport i jarmarki — wybór z oficjalnych kalendarzy Starogardu Gdańskiego, Tczewa, Pelplina, Gniewu i całego Kociewia.</p>
            ${searchBar({ variant: 'hero', id: 'heroSearch' })}
            ${quickChips()}
          </div>
          ${spotlightMarkup(heroEvent)}
        </div>
        <a class="hero__scroll" href="#home-featured">Zobacz wydarzenia ${icon('chevron-down')}</a>
      </section>`;
  }
}

function regionStrip() {
  const counts = locationCounts();
  const top = [...locations()]
    .sort((a, b) => (counts[b.id] || 0) - (counts[a.id] || 0))
    .slice(0, 8)
    .map((location) => `<span>${esc(location.name)} <b>${counts[location.id] || 0}</b></span>`)
    .join('');
  const items = `<span>KOCIEWIE LIVE</span><span>${allEvents().length} wydarzeń w bazie</span>${top}<span>${sources().length} źródeł regionalnych</span>`;
  return `<div class="region-strip" aria-hidden="true"><div class="region-strip__track">${items}${items}</div></div>`;
}

function sectionHead({ eyebrow, title, text, actions = '', id }) {
  return `<div class="section-head" data-reveal="fade">
    <div class="section-head__text">
      <span class="eyebrow">${esc(eyebrow)}</span>
      <h2 ${id ? `id="${id}"` : ''}>${esc(title)}</h2>
      ${text ? `<p>${esc(text)}</p>` : ''}
    </div>
    ${actions ? `<div class="section-head__actions">${actions}</div>` : ''}
  </div>`;
}

const moreLink = (params = {}, label = 'Wszystkie wydarzenia') =>
  `<a class="btn btn--outline btn--sm" href="${link('/wydarzenia', params)}">${esc(label)} ${icon('arrow-right')}</a>`;

export function sectionFeatured(ctx) {
  const layout = ctx.layout;
  const variant = CARD_VARIANT[layout] || 'premium';
  const events = featuredEvents(6);
  if (!events.length) return '';
  let inner = '';

  if (layout === 'event-premium') {
    inner = `<div class="featured-layout">
      ${eventCard(events[0], { variant: 'premium', eager: true })}
      <div class="featured-layout__stack">
        ${events.slice(1, 3).map((event) => eventCard(event, { variant: 'premium' })).join('')}
      </div>
    </div>`;
  } else if (layout === 'editorial-magazine') {
    inner = `<div class="featured-layout">
      ${eventCard(events[0], { variant: 'premium', eager: true })}
      <div class="featured-layout__stack">
        ${events.slice(1, 4).map((event) => eventCard(event, { variant: 'editorial' })).join('')}
      </div>
    </div>`;
  } else if (layout === 'dark-nightlife') {
    inner = `<div class="featured-layout"><div class="hscroll">
      ${events.map((event) => eventCard(event, { variant: 'neon' })).join('')}
    </div></div>`;
  } else if (layout === 'immersive-cinematic') {
    inner = `<div class="featured-layout">
      ${events.slice(0, 3).map((event, index) => eventCard(event, { variant: 'cinematic', eager: index === 0 })).join('')}
    </div>`;
  } else if (layout === 'local-community') {
    inner = `<div class="featured-layout">
      ${events.slice(0, 4).map((event) => eventCard(event, { variant: 'community' })).join('')}
    </div>`;
  } else if (layout === 'minimal-pro') {
    inner = `<div class="card-list">
      ${events.slice(0, 5).map((event) => eventCard(event, { variant: 'minimal' })).join('')}
    </div>`;
  } else if (layout === 'dynamic-discovery') {
    inner = `<div class="featured-layout">
      ${events.map((event) => eventCard(event, { variant: 'discovery' })).join('')}
    </div>`;
  } else {
    inner = `<div class="featured-layout">
      ${events.slice(0, 3).map((event) => eventCard(event, { variant })).join('')}
    </div>`;
  }

  return `<section class="section home-featured" id="home-featured" aria-labelledby="featuredTitle">
    <div class="container">
      ${sectionHead({
        eyebrow: 'Wybór redakcji',
        title: 'Wyróżnione wydarzenia',
        text: 'Wydarzenia oznaczone przez redakcję: duże jarmarki, koncerty i święta regionu — zawsze z linkiem do oficjalnego źródła.',
        actions: moreLink({ sort: 'polecane' }, 'Polecane'),
        id: 'featuredTitle',
      })}
      ${inner}
    </div>
  </section>`;
}

function todayContent(ctx) {
  const { layout } = ctx;
  const today = todayISO();
  let events = todayEvents(today);
  let headingDate = formatDate(today, 'long');
  let isFallback = false;

  if (!events.length) {
    for (let offset = 1; offset <= 21; offset += 1) {
      const iso = addDays(today, offset);
      const found = eventsOn(iso);
      if (found.length) {
        events = found;
        headingDate = formatDate(iso, 'long');
        isFallback = true;
        break;
      }
    }
  }

  if (!events.length) {
    return `<div class="empty-state"><h3>Dziś brak wydarzeń w bazie</h3><p>Sprawdź pełny kalendarz — najbliższe wydarzenia pojawią się tutaj automatycznie.</p><a class="btn btn--primary" href="${link('/kalendarz')}">Kalendarz wydarzeń</a></div>`;
  }

  const variant = CARD_VARIANT[layout] || 'premium';
  const useCards = ['immersive-cinematic', 'local-community', 'dynamic-discovery', 'modern-city'].includes(layout);

  const list = useCards
    ? `<div class="today-list">${events
        .slice(0, 4)
        .map((event) => eventCard(event, { variant: variant === 'editorial' ? 'community' : variant }))
        .join('')}</div>`
    : `<div class="today-list">${events.slice(0, 5).map((event) => eventRow(event)).join('')}</div>`;

  return `<div class="today-layout">
    <div class="today-intro">
      <span class="eyebrow">${isFallback ? 'Najbliższy dzień z wydarzeniami' : 'Dzieje się dziś'}</span>
      <h2>${esc(headingDate)}</h2>
      <p class="muted">${isFallback ? 'Dziś w bazie nie ma zaplanowanych wydarzeń. Poniżej najbliższy dzień, w którym coś się dzieje — bez sztucznego uzupełniania kalendarza.' : `${countEvents(events.length)} w regionie. Sprawdź godziny i linki do organizatorów.`}</p>
      <a class="btn btn--primary btn--sm" href="${link('/wydarzenia', { data: 'today' })}">Filtruj na dziś ${icon('arrow-right')}</a>
    </div>
    ${list}
  </div>`;
}

export function sectionToday(ctx) {
  return `<section class="section home-today" id="home-today" aria-labelledby="todayTitle">
    <div class="container">
      ${sectionHead({
        eyebrow: 'Agenda dnia',
        title: 'Dziś w Kociewiu',
        text: 'Wydarzenia, które trwają lub zaczynają się dokładnie dziś.',
        actions: `<a class="btn btn--outline btn--sm" href="${link('/kalendarz')}">${icon('calendar')} Kalendarz</a>`,
        id: 'todayTitle',
      })}
      ${todayContent(ctx)}
    </div>
  </section>`;
}

export function sectionUpcoming(ctx) {
  const variant = CARD_VARIANT[ctx.layout] || 'premium';
  const events = upcomingEvents(9).filter((event) => event.startDate > todayISO()).slice(0, 6);
  if (!events.length) return '';
  const isMinimal = ctx.layout === 'minimal-pro' || ctx.layout === 'editorial-magazine';
  return `<section class="section home-upcoming" id="home-upcoming" aria-labelledby="upcomingTitle">
    <div class="container">
      ${sectionHead({
        eyebrow: 'Kalendarz',
        title: 'Nadchodzące wydarzenia',
        text: 'Chronologiczny przegląd najbliższych tygodni w regionie.',
        actions: moreLink({}, 'Pełna lista'),
        id: 'upcomingTitle',
      })}
      ${
        isMinimal
          ? `<div class="card-list">${events.map((event) => eventCard(event, { variant: 'minimal' })).join('')}</div>`
          : `<div class="card-grid card-grid--3">${events.map((event) => eventCard(event, { variant })).join('')}</div>`
      }
    </div>
  </section>`;
}

export function sectionCategories(ctx) {
  const counts = categoryCounts();
  const list = [...categories()].sort((a, b) => (counts[b.id] || 0) - (counts[a.id] || 0));
  return `<section class="section home-categories" id="home-categories" aria-labelledby="categoriesTitle">
    <div class="container">
      ${sectionHead({
        eyebrow: 'Szukaj po nastroju',
        title: 'Popularne kategorie',
        text: 'Od koncertów i teatru po warsztaty, sport i jarmarki. Każda kategoria prowadzi do filtrowanej listy wydarzeń.',
        actions: `<a class="btn btn--outline btn--sm" href="${link('/kategorie')}">Wszystkie kategorie ${icon('arrow-right')}</a>`,
        id: 'categoriesTitle',
      })}
      <div class="cat-slides-wrap">
        <button type="button" class="cat-slides__btn" data-cat-scroll="-1" aria-label="Poprzednie kategorie">‹</button>
        <div class="cat-slides" role="group" aria-label="Kategorie wydarzeń">${list.map((category) => categorySlide(category, counts[category.id] || 0)).join('')}</div>
        <p class="visually-hidden" id="cat-slides-status" aria-live="polite"></p>
        <button type="button" class="cat-slides__btn" data-cat-scroll="1" aria-label="Następne kategorie">›</button>
      </div>
    </div>
  </section>`;
}

export function sectionWeekend(ctx) {
  const events = weekendEvents(todayISO(), 6);
  if (!events.length) return '';
  const variant = CARD_VARIANT[ctx.layout] || 'premium';
  const horizontal = ['dark-nightlife', 'dynamic-discovery', 'immersive-cinematic'].includes(ctx.layout);
  return `<section class="section home-weekend" id="home-weekend" aria-labelledby="weekendTitle">
    <div class="container">
      ${sectionHead({
        eyebrow: 'Rekomendacje',
        title: 'Weekend w Kociewiu',
        text: 'Sobota i niedziela: jarmarki, koncerty, biegi i rodzinne wyjścia.',
        actions: moreLink({ data: 'weekend' }, 'Cały weekend'),
        id: 'weekendTitle',
      })}
      ${
        horizontal
          ? `<div class="hscroll">${events.map((event) => eventCard(event, { variant })).join('')}</div>`
          : `<div class="card-grid card-grid--3">${events.slice(0, 3).map((event) => eventCard(event, { variant })).join('')}</div>`
      }
    </div>
  </section>`;
}

function nearbyListMarkup({ locationId, coords = null }) {
  const items = nearbyEvents({ locationId, coords, limit: 4 });
  if (!items.length) {
    return `<p class="muted">Brak nadchodzących wydarzeń z potwierdzonymi współrzędnymi dla tego punktu.</p>`;
  }
  return items
    .map(({ event, distance }) => eventRow(event, { distance }))
    .join('');
}

export function sectionNearby(ctx) {
  const stored = getNearbyLocation();
  const locationId = locations().some((l) => l.id === stored) ? stored : 'starogard-gdanski';
  const base = locations().find((l) => l.id === locationId);
  return `<section class="section home-nearby" id="home-nearby" aria-labelledby="nearbyTitle">
    <div class="container">
      ${sectionHead({
        eyebrow: 'Blisko Ciebie',
        title: 'Wydarzenia w pobliżu',
        text: 'Odległości liczone w linii prostej od wybranej miejscowości. Możesz też użyć własnej lokalizacji — zapytanie obsługuje przeglądarka, nic nie jest wysyłane na serwer.',
        id: 'nearbyTitle',
      })}
      <div class="nearby-box">
        <div class="nearby-box__controls">
          <label class="field">
            <span class="field__label">Start</span>
            <select class="select" data-nearby-location aria-label="Wybierz miejscowość startową">
              ${locations()
                .map(
                  (location) =>
                    `<option value="${esc(location.id)}" ${location.id === locationId ? 'selected' : ''}>${esc(location.name)}</option>`,
                )
                .join('')}
            </select>
          </label>
          <button type="button" class="btn btn--outline" data-geolocate>${icon('navigation')} Użyj mojej lokalizacji</button>
          <p class="nearby-box__status" data-nearby-status>Odległości od: <strong>${esc(base?.name || 'Starogard Gdański')}</strong>.</p>
        </div>
        <div class="nearby-box__list" data-nearby-list data-location="${esc(locationId)}">${nearbyListMarkup({ locationId })}</div>
      </div>
    </div>
  </section>`;
}

export function sectionLocations(ctx) {
  const counts = locationCounts();
  const list = [...locations()].sort((a, b) => (counts[b.id] || 0) - (counts[a.id] || 0)).slice(0, 6);
  const strip = ['modern-city', 'minimal-pro'].includes(ctx.layout);
  return `<section class="section home-locations" id="home-locations" aria-labelledby="locationsTitle">
    <div class="container">
      ${sectionHead({
        eyebrow: 'Region',
        title: 'Popularne miejscowości',
        text: 'Starogard Gdański, Tczew, Pelplin, Gniew, Skarszewy, Owidz i mniejsze miejscowości Kociewia.',
        actions: `<a class="btn btn--outline btn--sm" href="${link('/miejscowosci')}">Wszystkie miejscowości ${icon('arrow-right')}</a>`,
        id: 'locationsTitle',
      })}
      <div class="${strip ? 'locations-strip' : 'location-tiles'}">
        ${list.map((location) => locationTile(location, counts[location.id] || 0)).join('')}
      </div>
    </div>
  </section>`;
}

export function sectionMap(ctx) {
  const events = featuredEvents(12);
  return `<section class="section home-map" id="home-map" aria-labelledby="mapTitle">
    <div class="container">
      ${sectionHead({
        eyebrow: 'Mapa',
        title: 'Wydarzenia na mapie Kociewia',
        text: 'Kolor znacznika odpowiada kategorii. Kliknij znacznik, aby zobaczyć podgląd i przejść do wydarzenia.',
        actions: `<a class="btn btn--outline btn--sm" href="${link('/mapa')}">${icon('map')} Pełna mapa</a>`,
        id: 'mapTitle',
      })}
      ${mapTeaserMarkup(events, { id: 'homeMap', title: 'Kociewie na mapie' })}
      <p class="muted util-2xs util-mt-sm">Mapa: Leaflet + OpenStreetMap. Pokazujemy wyłącznie współrzędne zapisane w bazie — bez znaczników „na wyczucie”.</p>
    </div>
  </section>`;
}

export function sectionNews(ctx) {
  const items = news().slice(0, 3);
  if (!items.length) return '';
  const feature = ctx.layout === 'editorial-magazine';
  return `<section class="section home-news" id="home-news" aria-labelledby="newsTitle">
    <div class="container">
      ${sectionHead({
        eyebrow: 'Aktualności',
        title: 'Lokalne wieści i zapowiedzi',
        text: 'Krótkie zapowiedzi i informacje redakcyjne. Każda prowadzi do źródła organizatora.',
        actions: `<a class="btn btn--outline btn--sm" href="${link('/aktualnosci')}">Wszystkie aktualności ${icon('arrow-right')}</a>`,
        id: 'newsTitle',
      })}
      ${
        feature
          ? `<div class="news-feature">
            <a class="news-feature__media" href="${href(`/aktualnosci/${items[0].id}`)}" aria-hidden="true" tabindex="-1">${picture(items[0].image, items[0].title, { sizes: '(max-width: 900px) 92vw, 50vw' })}</a>
            <div class="news-feature__body">
              <span class="eyebrow">${esc(items[0].typeLabel)} · ${formatDate(items[0].addedAt)}</span>
              <h2><a href="${href(`/aktualnosci/${items[0].id}`)}">${esc(items[0].title)}</a></h2>
              <p class="lead">${esc(items[0].lead)}</p>
              <div>${items[0].sourceUrl ? `<a class="btn btn--outline btn--sm" href="${esc(items[0].sourceUrl)}" target="_blank" rel="noopener noreferrer">Źródło: ${esc(items[0].sourceName)} ${icon('external')}</a>` : ''}</div>
            </div>
          </div>
          <div class="news-grid">${items.slice(1).map((item) => newsCard(item)).join('')}</div>`
          : `<div class="news-grid">${items.map((item) => newsCard(item)).join('')}</div>`
      }
    </div>
  </section>`;
}

export function sectionNewsletter() {
  return `<section class="section home-newsletter" id="home-newsletter" aria-labelledby="newsletterTitle">
    <div class="container">
      <div class="newsletter">
        <div>
          <span class="eyebrow">Newsletter</span>
          <h2 id="newsletterTitle">Najciekawsze wydarzenia raz w tygodniu</h2>
          <p>Krótki przegląd: jarmarki, koncerty, teatr, sport i wydarzenia rodzinne. Bez spamu — jedna wiadomość w czwartek.</p>
        </div>
        <form data-newsletter novalidate>
          <label class="field">
            <span class="field__label">Adres e-mail</span>
            <input class="input" type="email" name="email" placeholder="np. jan@przyklad.pl" autocomplete="email" required aria-describedby="newsletterNote">
          </label>
          <div class="newsletter__row">
            <button class="btn btn--primary" type="submit">Zapisz mnie ${icon('arrow-right')}</button>
            <a class="btn btn--ghost" href="${link('/zrodla')}">Skąd dane? ${icon('info')}</a>
          </div>
          <p class="newsletter__note" id="newsletterNote"><strong>Wersja statyczna:</strong> zapis trafia wyłącznie do pamięci tej przeglądarki (localStorage). Nie wysyłamy adresu na żaden serwer, dopóki portal nie otrzyma backendu.</p>
        </form>
      </div>
    </div>
  </section>`;
}

export function carouselSection(ctx) {
  const events = featuredEvents(8);
  if (!events.length) return '';
  return `<section class="section home-carousel" aria-labelledby="carouselTitle">
    <div class="container">
      ${sectionHead({
        eyebrow: 'Odkrywaj',
        title: 'Wybrane na najbliższe dni',
        text: 'Przesuń w bok, aby zobaczyć więcej propozycji.',
        actions: `<a class="btn btn--outline btn--sm" href="${link('/wydarzenia', { sort: 'polecane' })}">Polecane ${icon('arrow-right')}</a>`,
        id: 'carouselTitle',
      })}
      <div class="discovery-carousel">${events.map((event) => eventCard(event, { variant: 'discovery' })).join('')}</div>
    </div>
  </section>`;
}

const SECTION_BUILDERS = {
  featured: sectionFeatured,
  carousel: carouselSection,
  today: sectionToday,
  upcoming: sectionUpcoming,
  categories: sectionCategories,
  weekend: sectionWeekend,
  nearby: sectionNearby,
  locations: sectionLocations,
  map: sectionMap,
  news: sectionNews,
  newsletter: () => sectionNewsletter(),
};

function mountNearby(root) {
  const list = root.querySelector('[data-nearby-list]');
  const select = root.querySelector('[data-nearby-location]');
  const status = root.querySelector('[data-nearby-status]');
  const geoButton = root.querySelector('[data-geolocate]');
  if (!list || !select) return;

  const renderFor = (locationId, coords = null, label = null) => {
    list.innerHTML = nearbyListMarkup({ locationId, coords });
    list.dataset.location = locationId;
    if (status) {
      const place = locations().find((l) => l.id === locationId)?.name || locationId;
      status.innerHTML = coords
        ? 'Odległości od: <strong>Twoja bieżąca lokalizacja</strong> (nie zapisujemy współrzędnych).'
        : `Odległości od: <strong>${esc(label || place)}</strong>.`;
    }
    setupCategoryStrip();
  refreshReveals(root);
  };

  select.addEventListener('change', () => {
    setNearbyLocation(select.value);
    renderFor(select.value);
  });

  geoButton?.addEventListener('click', () => {
    if (!navigator.geolocation) {
      toast('Ta przeglądarka nie udostępnia geolokalizacji. Wybierz miejscowość z listy.', { type: 'error' });
      return;
    }
    geoButton.disabled = true;
    geoButton.textContent = 'Ustalam lokalizację…';
    navigator.geolocation.getCurrentPosition(
      (position) => {
        renderFor(select.value, { lat: position.coords.latitude, lng: position.coords.longitude });
        toast('Posortowano wydarzenia według odległości od Twojej lokalizacji.');
        geoButton.disabled = false;
        geoButton.innerHTML = `${icon('navigation')} Użyj mojej lokalizacji`;
      },
      () => {
        toast('Nie udało się ustalić lokalizacji. Wybierz miejscowość z listy.', { type: 'error' });
        geoButton.disabled = false;
        geoButton.innerHTML = `${icon('navigation')} Użyj mojej lokalizacji`;
      },
      { timeout: 8000, maximumAge: 60000 },
    );
  });
}

function mountNewsletter(root) {
  const form = root.querySelector('[data-newsletter]');
  if (!form) return;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const input = form.querySelector('input[type="email"]');
    const email = input?.value.trim() || '';
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) {
      toast('Podaj poprawny adres e-mail.', { type: 'error' });
      input?.focus();
      return;
    }
    const { saveNewsletterEmail } = await import('../core/store.js');
    saveNewsletterEmail(email);
    toast('Zapisano adres w tej przeglądarce. Wersja statyczna nie wysyła danych na serwer.');
    form.reset();
  });
}

export function render(root, ctx) {
  const layout = document.documentElement.getAttribute('data-layout') || 'event-premium';
  const stats = getStats();
  const data = {
    stats,
    featured: featuredEvents(8),
    today: todayEvents(),
    upcoming: upcomingEvents(6),
    weekend: weekendEvents(todayISO(), 6),
    news: news(),
    layout,
  };

  const order = SECTION_ORDER[layout] || SECTION_ORDER['event-premium'];
  const sections = order
    .map((key) => {
      const builder = SECTION_BUILDERS[key];
      return builder ? builder(data) : '';
    })
    .join('');

  root.innerHTML = `<div class="view view--home home home--${esc(layout)}">
    ${heroMarkup(layout, data)}
    ${regionStrip()}
    <div class="home-feed" id="home-feed">${sections}</div>
  </div>`;

  const hasHomeSlider = layout === 'slider-showcase' || layout === 'slider-center-stage';
  const sliderCleanup = hasHomeSlider ? mountHomeSlider(root, data) : () => {};
  const shareCleanup = hasHomeSlider ? initShare(root) : () => {};
  const site = getConfig();
  setDocumentMeta({
    title: `${site.name} — wydarzenia w Kociewiu: koncerty, festiwale, teatr, sport`,
    description: `${site.description} ${stats.upcoming} nadchodzących wydarzeń, ${stats.locations} miejscowości, ${stats.sources} zweryfikowanych źródeł.`,
    canonical: getSiteUrl(),
    image: `${getSiteUrl()}assets/images/jpg/starogard-rynek-ratusz.jpg`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: site.name,
      url: getSiteUrl(),
      inLanguage: 'pl-PL',
      description: site.description,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${getSiteUrl()}index.html#/wydarzenia?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  });

  mountNearby(root);
  mountNewsletter(root);

  const mapEl = root.querySelector('#homeMap');
  let mapApi = null;
  if (mapEl) {
    mapApi = createEventMap(mapEl, {
      events: featuredEvents(12),
      center: getConfig().mapCenter || [53.94, 18.6],
      zoom: 9,
    });
  }

  refreshReveals(root);

  return () => {
    if (mapApi) mapApi.destroy();
    sliderCleanup();
    shareCleanup();
  };
}
