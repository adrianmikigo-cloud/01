import { loadData, baseEvents, categories } from './core/data.js';
import { formatDate, formatTime, todayISO } from './core/format.js';
import { esc } from './core/dom.js';
import { picture, approvedEventThumbnail } from './components/cards.js';

const searchInput = document.querySelector('#eventSearch');
const rangeSelect = document.querySelector('#eventRange');
const categoryStrip = document.querySelector('#categoryStrip');
const results = document.querySelector('#eventResults');
const resultsCount = document.querySelector('#resultsCount');
const resultsTitle = document.querySelector('#resultsTitle');
const upcomingCount = document.querySelector('#upcomingCount');
const modeButtons = [...document.querySelectorAll('[data-view-choice]')];
const mobileQuery = window.matchMedia('(max-width: 720px)');

let events = [];
let activeCategory = 'all';

function syncView() {
  let view = 'cards';
  if (mobileQuery.matches) view = 'mobile';
  else {
    try {
      const saved = localStorage.getItem('kl_simple_view');
      if (saved === 'list' || saved === 'cards') view = saved;
    } catch { /* pamięć przeglądarki może być wyłączona */ }
  }
  document.documentElement.dataset.view = view;
  modeButtons.forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.viewChoice === view || (view === 'mobile' && button.dataset.viewChoice === 'list')));
  });
}

function renderCategories() {
  const items = [{ id: 'all', label: 'Wszystkie' }, ...categories().map((category) => ({ id: category.id, label: category.label }))];
  categoryStrip.innerHTML = items.map((category) => `
    <button class="category-chip" type="button" data-category="${esc(category.id)}" aria-pressed="${category.id === activeCategory}">${esc(category.label)}</button>
  `).join('');
  categoryStrip.querySelectorAll('[data-category]').forEach((button) => {
    button.addEventListener('click', () => {
      activeCategory = button.dataset.category;
      renderCategories();
      renderEvents();
    });
  });
}

function cardMarkup(event) {
  const approvedImage = approvedEventThumbnail(event);
  const image = approvedImage
    ? picture(approvedImage, `${event.title} — ${event.city}`, { sizes: '(max-width: 720px) 96px, 30vw' })
    : '<div class="event-card__placeholder" aria-label="Brak zatwierdzonego zdjęcia"><b aria-hidden="true">✦</b><span>Zdjęcie po weryfikacji</span></div>';
  const date = event.startDate ? formatDate(event.startDate, 'long') : 'Termin niepodany';
  const time = event.startTime ? ` · ${formatTime(event.startTime)}` : '';
  const price = event.isFree === true ? 'Wstęp wolny' : event.price || 'Sprawdź szczegóły';
  const detailUrl = `prosty.html?event=${encodeURIComponent(event.slug)}`;
  return `<article class="event-card">
    <a class="event-card__image-link" href="${detailUrl}" aria-label="Szczegóły: ${esc(event.title)}"><div class="event-card__image">${image}</div></a>
    <div class="event-card__body">
      <div class="event-card__date">${esc(date + time)}</div>
      <h3><a href="${detailUrl}">${esc(event.title)}</a></h3>
      <p class="event-card__description">${esc(event.shortDescription || event.description || '')}</p>
      <div class="event-card__meta"><span>${esc(event.city || '')}</span>${event.venue ? `<span>${esc(event.venue)}</span>` : ''}</div>
      <div class="event-card__footer">
        <span class="event-card__category">${esc(event.categoryMeta?.label || event.category || 'Wydarzenie')} · ${esc(price)}</span>
        ${event.sourceUrl ? `<a class="event-card__source" href="${esc(event.sourceUrl)}" target="_blank" rel="noopener noreferrer">Źródło ↗</a>` : ''}
      </div>
    </div>
  </article>`;
}

function renderDetail(event) {
  const main = document.querySelector('#main');
  const thumbnail = approvedEventThumbnail(event);
  const hero = thumbnail
    ? `<a class="simple-detail__hero-image" href="${esc(thumbnail.jpg)}" target="_blank" rel="noopener noreferrer" aria-label="Otwórz oryginalne zdjęcie wydarzenia">${picture(thumbnail, `${event.title} — ${event.city}`, { eager: true, sizes: '(max-width: 720px) 100vw, 48vw' })}<span>Otwórz oryginalne zdjęcie ↗</span></a>`
    : '<div class="simple-detail__no-image">Brak zatwierdzonego zdjęcia źródłowego</div>';
  const gallery = (event.sourceArticleImages || []).slice(0, 12).map((url, index) => `
    <a href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="Otwórz zdjęcie ${index + 1}">${picture({ jpg: url }, `${event.title} — zdjęcie ${index + 1}`, { sizes: '25vw' })}</a>
  `).join('');
  const description = event.description ? `<p>${esc(event.description)}</p>` : '';
  const sourceText = event.sourceArticleText ? `<details class="simple-detail__source-text"><summary>Pełny tekst zatwierdzony ze źródła</summary><div>${event.sourceArticleText.split(/\n{2,}/).map((paragraph) => `<p>${esc(paragraph).replace(/\n/g, '<br>')}</p>`).join('')}</div></details>` : '';
  const price = event.isFree === true ? 'Wstęp wolny' : event.price || 'Sprawdź u organizatora';

  main.innerHTML = `<a class="simple-back" href="prosty.html"><span aria-hidden="true">←</span> Wróć do wydarzeń</a>
    <article class="simple-detail">
      <div class="simple-detail__media">${hero}${gallery ? `<div class="simple-detail__gallery">${gallery}</div>` : ''}</div>
      <div class="simple-detail__content">
        <p class="simple-eyebrow">${esc(event.categoryMeta?.label || 'Wydarzenie')} · ${esc(event.city || '')}</p>
        <h1>${esc(event.title)}</h1>
        <p class="simple-detail__when">${esc(event.startDate ? formatDate(event.startDate, 'long') : 'Termin niepodany')}${event.startTime ? ` · ${esc(formatTime(event.startTime))}` : ''}</p>
        <dl class="simple-detail__facts">
          <div><dt>Miejsce</dt><dd>${esc(event.venue || event.city || 'Nie podano')}${event.address && event.address !== event.venue ? `<br>${esc(event.address)}` : ''}</dd></div>
          <div><dt>Wstęp</dt><dd>${esc(price)}</dd></div>
          ${event.organizer ? `<div><dt>Organizator</dt><dd>${esc(event.organizer)}</dd></div>` : ''}
        </dl>
        <div class="simple-detail__description">${description}${sourceText}</div>
        <div class="simple-detail__actions">
          ${event.ticketUrl ? `<a class="simple-action simple-action--primary" href="${esc(event.ticketUrl)}" target="_blank" rel="noopener noreferrer">Bilety ↗</a>` : ''}
          ${event.sourceUrl ? `<a class="simple-action" href="${esc(event.sourceUrl)}" target="_blank" rel="noopener noreferrer">Oficjalne źródło ↗</a>` : ''}
        </div>
      </div>
    </article>`;
  document.title = `${event.title} — ${event.city} | KOCIEWIE LIVE`;
  const dock = document.querySelector('.mobile-dock');
  if (dock) dock.innerHTML = `<a class="mobile-dock__active" href="prosty.html"><span aria-hidden="true">←</span>Lista</a>${event.sourceUrl ? `<a href="${esc(event.sourceUrl)}" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">↗</span>Źródło</a>` : '<span></span>'}<a href="index.html?classic=1#/"><span aria-hidden="true">⋯</span>Pełny portal</a>`;
}

function renderEvents() {
  const query = searchInput.value.trim().toLocaleLowerCase('pl');
  const upcomingOnly = rangeSelect.value === 'upcoming';
  const today = todayISO();
  const matching = events
    .filter((event) => !upcomingOnly || event.startDate >= today)
    .filter((event) => activeCategory === 'all' || event.category === activeCategory || (event.categories || []).includes(activeCategory))
    .filter((event) => !query || [event.title, event.city, event.venue, event.shortDescription, event.description, event.categoryMeta?.label].join(' ').toLocaleLowerCase('pl').includes(query))
    .sort((a, b) => (a.startDate || '').localeCompare(b.startDate || '') || a.title.localeCompare(b.title, 'pl'));

  resultsCount.textContent = `${matching.length} ${matching.length === 1 ? 'wydarzenie' : 'wydarzeń'}`;
  resultsTitle.textContent = upcomingOnly ? 'Najbliższe wydarzenia' : 'Wszystkie wydarzenia';
  results.innerHTML = matching.length
    ? `<div class="event-grid">${matching.map(cardMarkup).join('')}</div>`
    : '<div class="simple-empty">Nie znaleziono wydarzeń. Zmień wyszukiwanie lub wybierz inną kategorię.</div>';
}

modeButtons.forEach((button) => {
  button.addEventListener('click', () => {
    if (mobileQuery.matches) return;
    const view = button.dataset.viewChoice;
    if (view !== 'cards' && view !== 'list') return;
    try { localStorage.setItem('kl_simple_view', view); } catch { /* opcja nie wymaga zapisu */ }
    syncView();
  });
});
mobileQuery.addEventListener?.('change', syncView);
window.addEventListener('resize', syncView, { passive: true });
searchInput.addEventListener('input', renderEvents);
rangeSelect.addEventListener('change', renderEvents);
document.querySelector('[data-focus-search]')?.addEventListener('click', () => searchInput.focus());
document.addEventListener('keydown', (event) => {
  if (event.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
    event.preventDefault();
    searchInput.focus();
  }
});

syncView();
try {
  await loadData();
  events = baseEvents();
  const detailId = new URLSearchParams(location.search).get('event');
  if (detailId) {
    const event = events.find((item) => item.slug === detailId || item.id === detailId);
    if (event) renderDetail(event);
    else {
      document.querySelector('#main').innerHTML = '<div class="simple-empty">Nie znaleziono wydarzenia. <a href="prosty.html">Wróć do listy</a>.</div>';
    }
  } else {
    upcomingCount.textContent = events.filter((event) => event.startDate >= todayISO()).length;
    renderCategories();
    renderEvents();
  }
} catch (error) {
  console.error('Nie udało się wczytać wydarzeń:', error);
  resultsCount.textContent = '';
  results.innerHTML = '<div class="simple-empty">Nie udało się wczytać wydarzeń. Sprawdź połączenie i odśwież stronę.</div>';
}
