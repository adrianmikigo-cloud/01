/**
 * KOCIEWIE LIVE — karty wydarzeń, wiersze agendy, kafle kategorii i miejscowości.
 * Wszystkie układy korzystają z tych samych danych, ale z innym wariantem karty.
 */

import { icon } from '../core/icons.js';
import { esc, href, assetRoot, truncate } from '../core/dom.js';
import {
  dayNumber,
  monthShort,
  weekdayShort,
  formatDate,
  formatDateRange,
  formatTime,
  eventPhase,
  priceLabel,
  phaseLabel,
  formatDistance,
} from '../core/format.js';
import { isFavorite, getWeekendPlan } from '../core/store.js';
import { freshnessInfo } from '../core/freshness.js';

const root = () => assetRoot();

const VARIANT_ROOTS = { thumbs: 'assets/thumbs', large: 'assets/large' };
const VARIANT_WIDTHS = { thumbs: 512, large: 1024 };
const SOURCE_WIDTH = 1280;
const PANORAMA_WIDTH = 1280;

/**
 * Ścieżka wariantu responsywnego dla danego źródła.
 * Przykład: assets/images/jpg/rynek.jpg -> assets/thumbs/images/jpg/rynek.jpg
 */
function variantPath(src, tier) {
  const match = String(src || '').match(/^(assets\/(?:images|posters))\/(jpg|webp|avif)\/(.+)\.(jpg|webp|avif)$/);
  if (!match || match[2] !== match[4]) return '';
  const [, base, format, name] = match;
  return `${VARIANT_ROOTS[tier]}/${base.replace(/^assets\//, '')}/${format}/${name}.${format}`;
}

/**
 * Ścieżka kadru panoramicznego 16:9 dla fotografii.
 * Plakaty (assets/posters) celowo go nie mają — przycięcie plakatu usuwałoby
 * tytuł i dane wydarzenia, dlatego dla nich pozostaje pełny obraz.
 */
function panoramaPath(src) {
  const match = String(src || '').match(/^assets\/images\/(jpg|webp|avif)\/(.+)\.(jpg|webp|avif)$/);
  if (!match || match[1] !== match[3]) return '';
  return `assets/panorama/images/${match[1]}/${match[2]}.${match[1]}`;
}

/**
 * Zestawia kandydatów srcset: miniatura, wersja większa i oryginał.
 * Oryginał ma deskryptor 1280w, bo takie jest maksymalne szerokość
 * większości plików w portalu; dzięki temu duży hero nie traci jakości.
 *
 * Z opcją `panorama` dla fotografii kandydatem staje się kadr 16:9 z
 * assets/panorama. Plakaty go nie mają — dla nich zostaje pełny obraz.
 */
function srcsetFor(src, format, panorama = false) {
  const full = src[format];
  if (!full) return '';
  const prefix = /^https?:\/\//i.test(String(src[format] || '')) ? '' : root();
  if (panorama) {
    const crop = panoramaPath(full);
    if (crop) return `${prefix}${crop} ${PANORAMA_WIDTH}w`;
  }
  const candidates = [];
  const thumb = variantPath(full, 'thumbs');
  const large = variantPath(full, 'large');
  if (thumb) candidates.push(`${prefix}${thumb} ${VARIANT_WIDTHS.thumbs}w`);
  if (large) candidates.push(`${prefix}${large} ${VARIANT_WIDTHS.large}w`);
  candidates.push(`${prefix}${full} ${SOURCE_WIDTH}w`);
  return candidates.join(', ');
}

function normaliseImage(image) {
  if (!image) return null;
  if (typeof image !== 'string') return image;
  const match = image.match(/^(assets\/(?:images|posters))\/jpg\/(.+)\.jpg$/);
  if (!match) return { jpg: image };
  return {
    jpg: image,
    webp: `${match[1]}/webp/${match[2]}.webp`,
    avif: `${match[1]}/avif/${match[2]}.avif`,
  };
}

/**
 * @param {object|string} image
 * @param {string} alt
 * @param {{eager?: boolean, className?: string, sizes?: string, panorama?: boolean}} [options]
 *   `panorama` — dla fotografii użyj kadru 16:9 z assets/panorama jako
 *   kandydata formatu; plakaty i zdjęcia bez kadru pozostają pełne.
 */
export function picture(image, alt, { eager = false, className = '', sizes = '(max-width: 640px) 80vw, (max-width: 1200px) 40vw, 30vw', panorama = false } = {}) {
  const src = normaliseImage(image);
  if (!src) return '';
  const sources = [];
  for (const format of ['avif', 'webp']) {
    if (!src[format]) continue;
    const set = srcsetFor(src, format, panorama);
    if (set) sources.push(`<source type="image/${format}" srcset="${esc(set)}">`);
  }
  const jpgSet = srcsetFor(src, 'jpg');
  const prefix = /^https?:\/\//i.test(String(src.jpg || '')) ? '' : root();
  const cropX = Number.isFinite(Number(src.crop?.x)) ? Math.max(0, Math.min(100, Number(src.crop.x))) : null;
  const cropY = Number.isFinite(Number(src.crop?.y)) ? Math.max(0, Math.min(100, Number(src.crop.y))) : null;
  const cropStyle = cropX !== null && cropY !== null ? `object-position:${cropX}% ${cropY}%` : '';
  const attributes = [
    `src="${prefix}${esc(src.jpg)}"`,
    jpgSet ? `srcset="${esc(jpgSet)}"` : '',
    `alt="${esc(alt)}"`,
    `loading="${eager ? 'eager' : 'lazy'}"`,
    'decoding="async"',
    eager ? 'fetchpriority="high"' : '',
    `sizes="${esc(sizes)}"`,
    cropStyle ? `style="${cropStyle}"` : '',
    className ? `class="${esc(className)}"` : '',
  ].filter(Boolean);
  return `<picture>${sources.join('')}<img ${attributes.join(' ')}></picture>`;
}

function eventHref(event) {
  return href(`/wydarzenie/${event.slug}`);
}

/** Miniatury wydarzeń wyświetlają wyłącznie ręcznie zatwierdzone zdjęcia źródłowe.
 * Bez zatwierdzonego zdjęcia karta pozostaje bez fotografii zamiast pokazywać
 * przypadkowy obraz miasta, budynku lub wygenerowaną grafikę zastępczą.
 */
export function approvedEventThumbnail(event) {
  const thumbnail = event?.sourceArticleThumbnail;
  if (thumbnail?.url) {
    const x = Number.isFinite(Number(thumbnail.x)) ? Math.max(0, Math.min(100, Number(thumbnail.x))) : 50;
    const y = Number.isFinite(Number(thumbnail.y)) ? Math.max(0, Math.min(100, Number(thumbnail.y))) : 50;
    return { jpg: thumbnail.url, crop: { x, y } };
  }
  const url = event?.sourceArticleImages?.find((value) => {
    try {
      const image = new URL(value);
      const allowedOrigins = event.sourceArticleImageOrigins || [new URL(event.sourceUrl).origin];
      return image.protocol === 'https:' && allowedOrigins.includes(image.origin);
    } catch { return false; }
  });
  return url ? { jpg: url } : null;
}

function dateBadge(event) {
  return `<span class="event-card__date-badge"><b>${dayNumber(event.startDate)}</b><span>${monthShort(event.startDate)}</span></span>`;
}

function cardActions(event, extraClass = '') {
  const active = isFavorite(event.slug);
  const planned = getWeekendPlan().includes(event.slug);
  return `<div class="event-card__actions ${extraClass}">
    <button type="button" class="event-card__plan" data-plan="${esc(event.slug)}" aria-pressed="${planned}" aria-label="${planned ? 'Usuń z planu weekendowego' : 'Dodaj do planu weekendowego'}: ${esc(event.title)}" title="${planned ? 'W planie weekendowym' : 'Dodaj do planu weekendowego'}">${icon(planned ? 'calendar-x' : 'calendar-plus')}</button>
    <button type="button" class="event-card__fav" data-fav="${esc(event.slug)}" aria-pressed="${active}" aria-label="${active ? 'Usuń z ulubionych' : 'Dodaj do ulubionych'}: ${esc(event.title)}">${icon('heart')}</button>
  </div>`;
}

function freshnessLine(event) {
  const freshness = freshnessInfo(event);
  return `<span class="event-card__freshness event-card__freshness--${freshness.state}" title="${esc(freshness.title)}">${icon(freshness.state === 'stale' ? 'alert' : 'check')} ${esc(freshness.label)}</span>`;
}

function categoryTag(event) {
  const cat = event.categoryMeta;
  return `<span class="event-card__cat" style="--cat-color:${esc(cat.color)}">${icon(cat.icon)}${esc(cat.label || cat.name)}</span>`;
}

function eventFlags(event) {
  const flags = [];
  if (event.isDraft) flags.push('<span class="badge badge--draft">Szkic lokalny</span>');
  if (event.phase === 'cancelled') flags.push('<span class="badge badge--cancelled">Odwołane</span>');
  else if (event.phase === 'ongoing') flags.push('<span class="badge badge--accent">Trwa</span>');
  if (event.familyFriendly) flags.push('<span class="badge badge--family">Rodzinne</span>');
  return flags.join('');
}

function metaLine(event) {
  const time = event.startTime ? formatTime(event.startTime) : 'godz. –';
  const dateText = event.endDate && event.endDate !== event.startDate
    ? formatDateRange(event.startDate, event.endDate)
    : `${dayNumber(event.startDate)} ${monthShort(event.startDate)}`;
  return `<div class="event-card__meta">
    <span>${icon('calendar')}${esc(dateText)}</span>
    <span>${icon('clock')}${esc(time)}</span>
    <span>${icon('map-pin')}${esc(event.city)}</span>
  </div>`;
}

/**
 * Karta wydarzenia.
 * @param {object} event
 * @param {{variant?: string, eager?: boolean, showExcerpt?: boolean, distance?: number|null, extraClass?: string}} [options]
 */
export function eventCard(event, options = {}) {
  const { variant = 'premium', eager = false, showExcerpt = true, distance = null, extraClass = '' } = options;
  const alt = `${event.title} — ${event.venue || event.city}`;
  const price = priceLabel(event);
  const isFree = event.isFree === true;
  const url = eventHref(event);

  const media = `<a class="event-card__media-link" href="${url}" tabindex="-1" aria-hidden="true">
      <div class="event-card__media">${picture(approvedEventThumbnail(event), alt, { eager })}</div>
      ${dateBadge(event)}
      ${event.featured ? '<span class="event-card__flag">Wyróżnione</span>' : ''}
    </a>`;

  const commonBody = `
    <div class="event-card__top">
      ${categoryTag(event)}
      ${eventFlags(event)}
    </div>
    <h3 class="event-card__title"><a href="${url}">${esc(event.title)}</a></h3>
    ${showExcerpt ? `<p class="event-card__excerpt">${esc(truncate(event.shortDescription, 150))}</p>` : ''}
    ${metaLine(event)}
    ${freshnessLine(event)}
    <div class="event-card__footer">
      <span class="event-card__price ${isFree ? 'event-card__price--free' : ''}">${esc(price)}</span>
      <span class="event-card__place">${esc(distance !== null ? `${event.city} · ${formatDistance(distance)}` : event.venue || event.city)}</span>
    </div>`;

  if (variant === 'editorial') {
    return `<article class="event-card event-card--editorial ${extraClass}" data-event-card="${esc(event.slug)}">
      <div class="event-card__date-col">
        <b>${dayNumber(event.startDate)}</b>
        <span>${monthShort(event.startDate)} · ${weekdayShort(event.startDate)}</span>
      </div>
      <div class="event-card__body">
        ${commonBody}
        ${cardActions(event)}
      </div>
    </article>`;
  }

  return `<article class="event-card event-card--${esc(variant)} ${extraClass}" data-event-card="${esc(event.slug)}">
    ${media}
    <div class="event-card__body">
      ${commonBody}
    </div>
    ${cardActions(event)}
  </article>`;
}

/** Wiersz listy/agendy (kompaktowy, z godziną i miastem). */
export function eventRow(event, { distance = null, showCategory = true } = {}) {
  const url = eventHref(event);
  const time = event.startTime ? formatTime(event.startTime) : 'cały dzień';
  return `<a class="event-row" href="${url}" data-event-row="${esc(event.slug)}">
    <span class="event-row__date"><b>${dayNumber(event.startDate)}</b><span>${monthShort(event.startDate)}</span></span>
    <span class="event-row__body">
      <span class="event-row__title">${esc(event.title)}</span>
      <span class="event-row__meta">
        <span>${icon('clock')}${esc(time)}</span>
        <span>${icon('map-pin')}${esc(event.city)}</span>
        ${showCategory ? `<span style="--cat-color:${esc(event.categoryMeta.color)}">${icon(event.categoryMeta.icon)}${esc(event.categoryMeta.label)}</span>` : ''}
        ${event.isFree === true ? '<span class="badge badge--free">Bezpłatne</span>' : ''}
        ${distance !== null ? `<span>${icon('navigation')}${esc(formatDistance(distance))}</span>` : ''}
      </span>
    </span>
  </a>`;
}

/** Mały link do wydarzenia (popupy, panele, kalendarz). */
export function miniEvent(event, { withTime = true, dot = true } = {}) {
  const url = eventHref(event);
  return `<a class="cal-week-item" href="${url}" style="--dot:${esc(event.categoryMeta.color)}" title="${esc(event.title)}">
    ${withTime ? `<b>${esc(event.startTime ? formatTime(event.startTime) : 'cały dzień')}</b>` : ''}
    <span>${esc(event.title)}</span>
    ${dot ? `<span class="visually-hidden">${esc(event.city)}, ${esc(phaseLabel(eventPhase(event)))}</span>` : ''}
  </a>`;
}

/**
 * Okładka kategorii (keyframe panorama) jako <picture> z WebP i AVIF.
 * Ścieżka pochodzi z pola `cover` w data/categories.json; na stronach
 * podstron używany jest prefiks ../ przez assetRoot().
 */
function categoryCover(category) {
  const cover = category.cover || `assets/covers/${category.id}/${category.id}-cover.webp`;
  const base = String(cover).replace(/\.webp$/, '');
  const prefix = root();
  return `<picture>
    <source type="image/avif" srcset="${esc(prefix + base + '.avif')}">
    <img src="${esc(prefix + base + '.webp')}" alt="" loading="lazy" decoding="async" sizes="(max-width: 640px) 46vw, 20vw">
  </picture>`;
}

export function categoryTile(category, count = 0) {
  return `<a class="cat-tile" href="${href(`/wydarzenia?kategoria=${encodeURIComponent(category.id)}`)}" style="--cat-color:${esc(category.color)}">
    <span class="cat-tile__media" aria-hidden="true">${categoryCover(category)}</span>
    <span class="cat-tile__icon">${icon(category.icon)}</span>
    <span class="cat-tile__name">${esc(category.label || category.name)}</span>
    <span class="cat-tile__count">${count} ${count === 1 ? 'wydarzenie' : 'wydarzeń'}</span>
  </a>`;
}

/*
 * Wariant „slajdowy” okładki: kadr z napisem spalonym w obrazie.
 * Powstaje z pola `cover` przez zamianę wariantu `-cover` → `-cover-label`.
 */
function labelCoverPath(category) {
  const cover = String(category.cover || '');
  const base = cover.replace(/\.webp$/, '');
  if (base) return `${base}-label.webp`;
  return `assets/covers/${category.id}/${category.id}-cover-label.webp`;
}

export function categorySlide(category, count = 0) {
  const cover = labelCoverPath(category);
  const base = cover.replace(/\.webp$/, '');
  const prefix = root();
  const total = Number(count) || 0;
  const name = category.label || category.name;
  const meta = `${total} ${total === 1 ? 'wydarzenie' : 'wydarzeń'}`;
  return `<a class="cat-slide" href="${href(`/wydarzenia?kategoria=${encodeURIComponent(category.id)}`)}" style="--cat-color:${esc(category.color)}" aria-label="${esc(`${name}, ${meta}`)}">
    <span class="cat-slide__media" aria-hidden="true"><picture>
      <source type="image/avif" srcset="${esc(prefix + base + '.avif')}">
      <img src="${esc(prefix + cover)}" alt="" loading="lazy" decoding="async" sizes="(max-width: 640px) 88vw, 40vw">
    </picture></span>
    <span class="cat-slide__count">${esc(meta)}</span>
  </a>`;
}

export function locationTile(location, count = 0) {
  return `<a class="location-tile" href="${href(`/wydarzenia?miejscowosc=${encodeURIComponent(location.id)}`)}">
    ${picture(location.image, `${location.name} — Kociewie`, { sizes: '(max-width: 640px) 46vw, 20vw' })}
    <span class="location-tile__body">
      <span class="location-tile__name">${esc(location.name)}</span>
      <span class="location-tile__meta"><span>${count} ${count === 1 ? 'wydarzenie' : 'wydarzeń'}</span><span>${esc(location.county.replace('Powiat ', ''))}</span></span>
    </span>
  </a>`;
}

export function newsCard(item, { hrefOverride = null } = {}) {
  const url = hrefOverride || href(`/aktualnosci/${item.id}`);
  return `<article class="news-card">
    <a class="news-card__media" href="${url}" tabindex="-1" aria-hidden="true">
      ${picture(item.image, item.title, { sizes: '(max-width: 640px) 92vw, 30vw' })}
      <span class="news-card__type">${esc(item.typeLabel || 'Aktualność')}</span>
    </a>
    <div class="news-card__body">
      <span class="news-card__date">${formatDate(item.addedAt)} · ${esc(item.tags?.[0] || 'Kociewie')}</span>
      <h3 class="news-card__title"><a href="${url}">${esc(item.title)}</a></h3>
      <p class="news-card__lead">${esc(truncate(item.lead, 150))}</p>
      <span class="news-card__source">
        <span>Źródło: ${esc(item.sourceName)}</span>
        ${item.sourceUrl ? `<a href="${esc(item.sourceUrl)}" target="_blank" rel="noopener noreferrer">Otwórz ${icon('external')}</a>` : ''}
      </span>
    </div>
  </article>`;
}
