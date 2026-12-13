/**
 * KOCIEWIE LIVE — nagłówek i nawigacja mobilna.
 * Dziewięć układów korzysta z różnych kompozycji nagłówka (transparentny,
 * kompaktowy, masthead, ticker, wyszukiwarka w pasku).
 */

import { icon } from '../core/icons.js';
import { esc, href, assetRoot } from '../core/dom.js';
import { link } from '../core/router.js';
import { getFavorites, getLayout } from '../core/store.js';
import { formatDate, dayNumber, monthShort, todayISO } from '../core/format.js';
import { upcomingEvents, categories, categoryById, locations, sources, baseEvents, getConfig } from '../core/data.js';

const MAIN_LIMIT = 6;

function brandMarkup() {
  return `<a class="brand" href="${href('/')}" aria-label="KOCIEWIE LIVE — strona główna">
    <span class="brand__mark">${icon('signpost')}</span>
    <span class="brand__text">
      <span class="brand__name">KOCIEWIE<b>·</b>LIVE</span>
      <span class="brand__tag">Wydarzenia, które są obok Ciebie</span>
    </span>
  </a>`;
}

function navMarkup(nav, currentPath, { limit = MAIN_LIMIT } = {}) {
  const items = nav.slice(0, limit).map((item, index) => {
    const active = currentPath === item.path || currentPath.startsWith(`${item.path}/`);
    return `<li${index >= 4 ? ' data-priority="low"' : ''}><a href="${link(`/${item.path}`)}" ${active ? 'aria-current="page"' : ''}>${esc(item.label)}</a></li>`;
  });
  return `<nav class="main-nav" aria-label="Nawigacja główna"><ul>${items.join('')}</ul></nav>`;
}

function actionsMarkup({ cta = null, searchLink = true } = {}) {
  const favorites = getFavorites().length;
  return `<div class="site-header__actions">
    <a class="btn btn--ghost btn--sm simple-view-link" href="${assetRoot()}prosty.html">Prosty widok</a>
    ${searchLink ? `<a class="icon-btn" href="${link('/wydarzenia', { fokus: '1' })}" aria-label="Szukaj wydarzeń">${icon('search')}</a>` : ''}
    <a class="icon-btn" href="${link('/wydarzenia', { ulubione: '1' })}" aria-label="Moje ulubione (${favorites})">
      ${icon('heart')}
      <span class="icon-btn__badge" data-fav-count ${favorites ? '' : 'hidden'}>${favorites}</span>
    </a>
    ${cta ? `<a class="btn btn--primary btn--sm btn--header-cta" href="${cta.href}">${esc(cta.label)}</a>` : ''}
    <button type="button" class="icon-btn nav-toggle" id="navToggle" aria-label="Otwórz menu" aria-expanded="false" aria-controls="mobileDrawer">${icon('menu')}</button>
  </div>`;
}

function subnavMarkup() {
  const top = categories().slice(0, 8);
  return `<div class="header-subnav">
    <div class="container header-subnav__inner">
      <span class="eyebrow eyebrow--plain" style="margin-right:.4rem">Kategorie</span>
      ${top
        .map(
          (category) =>
            `<a href="${link('/wydarzenia', { kategoria: category.id })}">${icon(category.icon)}${esc(category.label)}</a>`,
        )
        .join('')}
    </div>
  </div>`;
}

function tickerMarkup() {
  const next = upcomingEvents(5);
  const items = next
    .map(
      (event) =>
        `<span>${icon('calendar')}${dayNumber(event.startDate)} ${monthShort(event.startDate)} · ${esc(event.title)}</span>`,
    )
    .join('');
  const doubled = `${items}${items}`;
  return `<div class="header-ticker" aria-hidden="true"><div class="header-ticker__track">${doubled}</div></div>`;
}

function mastheadMarkup(nav, currentPath) {
  const favorites = getFavorites().length;
  const today = new Date();
  const dateLabel = new Intl.DateTimeFormat('pl-PL', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(today);
  return `<div class="masthead">
    <div class="container">
      <div class="masthead__meta">
        <span>${esc(dateLabel)}</span>
        <span>Kociewie · Pomorze · Polska</span>
        <span>Niezależny portal wydarzeń</span>
      </div>
      <div class="masthead__row">
        <div class="masthead__side masthead__side--left">
          <a href="${link('/wydarzenia', { data: 'today' })}">Dziś w regionie</a>
        </div>
        <div class="masthead__brand">${brandMarkup()}</div>
        <div class="masthead__side masthead__side--right">
          <a class="icon-btn" href="${link('/wydarzenia', { fokus: '1' })}" aria-label="Szukaj wydarzeń">${icon('search')}</a>
          <a class="icon-btn" href="${link('/wydarzenia', { ulubione: '1' })}" aria-label="Ulubione (${favorites})">
            ${icon('heart')}<span class="icon-btn__badge" data-fav-count ${favorites ? '' : 'hidden'}>${favorites}</span>
          </a>
          <button type="button" class="icon-btn nav-toggle" id="navToggle" aria-label="Otwórz menu" aria-expanded="false" aria-controls="mobileDrawer">${icon('menu')}</button>
        </div>
      </div>
      <div class="masthead__nav">${navMarkup(nav, currentPath, { limit: 6 })}</div>
    </div>
  </div>`;
}

function discoveryHeader(nav, currentPath) {
  return `<div class="container site-header__inner">
    ${brandMarkup()}
    <div class="site-header__search">
      <form class="header-search-form" role="search" data-header-search>
        <span class="visually-hidden">Szukaj wydarzeń</span>
        ${icon('search')}
        <input type="search" name="q" placeholder="Szukaj koncertów, warsztatów, miejsc…" aria-label="Szukaj wydarzeń">
        <button type="submit" aria-label="Szukaj">${icon('arrow-right')}</button>
      </form>
    </div>
    ${actionsMarkup({ cta: null })}
  </div>
  ${subnavMarkup()}`;
}

function standardHeader(nav, currentPath, { cta = null, subnav = false } = {}) {
  return `<div class="container site-header__inner">
    ${brandMarkup()}
    ${navMarkup(nav, currentPath)}
    ${actionsMarkup({ cta })}
  </div>
  ${subnav ? subnavMarkup() : ''}`;
}

function drawerMarkup(nav, currentPath) {
  const extras = [
    { path: 'planer', label: 'Planer weekendowy' },
    { path: 'powiadomienia', label: 'Przypomnienia' },
    { path: 'zglos-wydarzenie', label: 'Zgłoś wydarzenie' },
    { path: 'zrodla', label: 'Źródła danych' },
    { path: 'admin', label: 'Panel redakcyjny' },
  ];
  const linkItem = (item) => {
    const active = currentPath === item.path;
    return `<li><a href="${link(`/${item.path}`)}" ${active ? 'aria-current="page"' : ''}>${esc(item.label)}${icon('arrow-right')}</a></li>`;
  };
  return `<div class="mobile-drawer" id="mobileDrawer" aria-label="Menu mobilne" aria-hidden="true">
    <div class="mobile-drawer__head">
      ${brandMarkup()}
      <button type="button" class="icon-btn" data-close-drawer aria-label="Zamknij menu">${icon('close')}</button>
    </div>
    <span class="mobile-drawer__label">Nawigacja</span>
    <ul class="mobile-drawer__nav">
      ${nav.map(linkItem).join('')}
      ${extras.map(linkItem).join('')}
    </ul>
    <div class="mobile-drawer__foot">
      <button type="button" class="btn btn--outline btn--block" data-open-design>${icon('sliders')} Wygląd portalu (9×7)</button>
      <a class="btn btn--ghost btn--block" href="${link('/wydarzenia', { ulubione: '1' })}">${icon('heart')} Moje ulubione</a>
      <a class="btn btn--outline btn--block" href="${link('/planer')}">${icon('calendar-plus')} Ułóż weekend</a>
      <a class="btn btn--ghost btn--block" href="${link('/powiadomienia')}">${icon('clock')} Przypomnienia</a>
      <button class="btn btn--ghost btn--block" type="button" data-install-app>${icon('download')} Instalacja / tryb offline</button>
      <div class="mobile-drawer__actions">
        <a class="btn btn--primary" href="${link('/wydarzenia')}">Przeglądaj</a>
        <a class="btn btn--outline" href="${link('/kontakt')}">Kontakt</a>
      </div>
      <p class="muted util-xs">Dane: ${baseEvents().length} zweryfikowanych wydarzeń · ${sources().length} źródeł regionalnych · migawka ${esc(getConfig().dataUpdatedAt || '')}</p>
    </div>
  </div>`;
}

export function renderHeader(state, route) {
  const layout = getLayout();
  const nav = state.config?.navigation || [];
  const currentPath = route.path;

  let inner = '';
  if (layout === 'editorial-magazine') {
    inner = mastheadMarkup(nav, currentPath);
  } else if (layout === 'dynamic-discovery') {
    inner = discoveryHeader(nav, currentPath);
  } else {
    const ctaByLayout = {
      'modern-city': { label: 'Zgłoś wydarzenie', href: link('/zglos-wydarzenie') },
      'local-community': { label: 'Zgłoś wydarzenie', href: link('/zglos-wydarzenie') },
      'event-premium': { label: 'Kalendarz', href: link('/kalendarz') },
      'dark-nightlife': { label: 'Weekend', href: link('/wydarzenia', { data: 'weekend' }) },
    };
    const subnav = layout === 'modern-city';
    inner = standardHeader(nav, currentPath, { cta: ctaByLayout[layout] || null, subnav });
    if (layout === 'dark-nightlife') inner += tickerMarkup();
    if (layout === 'modern-city') inner += `<div class="container"><div class="city-meta-strip">
      <span>${icon('calendar')} Migawka bazy: ${esc(getConfig().dataUpdatedAt || '')}</span>
      <span>${icon('map-pin')} ${locations().length} miejscowości Kociewia</span>
      <span>${icon('check')} Każde wydarzenie z linkiem źródłowym</span>
    </div></div>`;
  }

  return `${inner}${drawerMarkup(nav, currentPath)}`;
}

export function updateFavoritesBadge() {
  const count = getFavorites().length;
  document.querySelectorAll('[data-fav-count]').forEach((badge) => {
    badge.textContent = String(count);
    badge.hidden = count === 0;
  });
  document.querySelectorAll('[data-fav]').forEach((button) => {
    const active = getFavorites().includes(button.dataset.fav);
    button.setAttribute('aria-pressed', String(active));
  });
}

export function openDrawer() {
  const drawer = document.getElementById('mobileDrawer');
  const scrim = document.getElementById('siteScrim');
  const toggle = document.getElementById('navToggle');
  if (!drawer) return;
  drawer.classList.add('is-open');
  drawer.setAttribute('aria-hidden', 'false');
  scrim?.classList.add('is-visible');
  toggle?.setAttribute('aria-expanded', 'true');
  document.body.classList.add('no-scroll');
  const first = drawer.querySelector('a, button');
  first?.focus({ preventScroll: true });
}

export function closeDrawer() {
  const drawer = document.getElementById('mobileDrawer');
  const scrim = document.getElementById('siteScrim');
  const toggle = document.getElementById('navToggle');
  if (!drawer) return;
  drawer.classList.remove('is-open');
  drawer.setAttribute('aria-hidden', 'true');
  scrim?.classList.remove('is-visible');
  toggle?.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('no-scroll');
}

/** Pomocnicza etykieta kategorii dla paska w nagłówku. */
export function categoryLabel(id) {
  return categoryById(id)?.label || id;
}

export function headerTodayLabel() {
  return formatDate(todayISO(), 'short');
}
