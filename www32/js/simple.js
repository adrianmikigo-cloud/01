import { loadData, baseEvents, categories, locations, news, getState } from './core/data.js';
import { formatDate, formatTime, todayISO } from './core/format.js';
import { esc } from './core/dom.js';
import { picture, approvedEventThumbnail } from './components/cards.js';

let searchInput = document.querySelector('#eventSearch');
let rangeSelect = document.querySelector('#eventRange');
let categoryStrip = document.querySelector('#categoryStrip');
let results = document.querySelector('#eventResults');
let resultsCount = document.querySelector('#resultsCount');
let resultsTitle = document.querySelector('#resultsTitle');
let upcomingCount = document.querySelector('#upcomingCount');
const modeButtons = [...document.querySelectorAll('[data-view-choice]')];
const menu = document.querySelector('#simpleMenu');
const topNav = document.querySelector('#simpleTopNav');
const menuItems = document.querySelector('#simpleMenuItems');
const menuBackdrop = document.querySelector('#simpleMenuBackdrop');
const menuToggle = document.querySelector('#simpleMenuToggle');
const mobileQuery = window.matchMedia('(max-width: 720px)');

let events = [];
let activeCategory = 'all';
let activeLocation = '';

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

function sectionUrl(section) {
  return `prosty.html?section=${encodeURIComponent(section)}`;
}

function renderMenu(navigation) {
  const section = new URLSearchParams(location.search).get('section') || 'wydarzenia';
  const currentLocation = new URLSearchParams(location.search).get('location') || '';
  const locationOptions = locations().map((item) => `<option value="${esc(item.id)}"${item.id === currentLocation ? ' selected' : ''}>${esc(item.name)}</option>`).join('');
  topNav.innerHTML = navigation.map((item) => item.path === 'miejscowosci'
    ? `<label class="simple-top-nav__location"><span class="visually-hidden">Wybierz miejscowość</span><select id="topLocationSelect" aria-label="Miejscowości"><option value="">Miejscowości</option>${locationOptions}</select></label>`
    : `<a class="simple-top-nav__link" href="${sectionUrl(item.path)}"${item.path === section ? ' aria-current="page"' : ''}>${esc(item.label)}</a>`).join('');
  const locationSelect = topNav.querySelector('#topLocationSelect');
  locationSelect?.addEventListener('change', () => {
    if (locationSelect.value) location.href = sectionUrl('wydarzenia') + `&location=${encodeURIComponent(locationSelect.value)}`;
    else location.href = sectionUrl('wydarzenia');
  });
  const extras = [
    { path: 'planer', label: 'Planer weekendowy' },
    { path: 'powiadomienia', label: 'Przypomnienia' },
    { path: 'zglos-wydarzenie', label: 'Zgłoś wydarzenie' },
    { path: 'zrodla', label: 'Źródła danych' },
  ];
  const linkMarkup = (item) => `<a class="simple-menu__link" href="${sectionUrl(item.path)}"><span>${esc(item.label)}</span><span aria-hidden="true">›</span></a>`;
  menuItems.innerHTML = `<p class="simple-menu__group">Nawigacja</p>${navigation.map(linkMarkup).join('')}<p class="simple-menu__group">Więcej</p>${extras.map(linkMarkup).join('')}`;
  menuItems.querySelectorAll('.simple-menu__link').forEach((link) => {
    const target = new URL(link.href, location.href).searchParams.get('section');
    if (target === section) link.setAttribute('aria-current', 'page');
  });
}

function setMenuOpen(open) {
  if (!menu || !menuBackdrop) return;
  menu.classList.toggle('is-open', open);
  menu.setAttribute('aria-hidden', String(!open));
  menu.inert = !open;
  menuBackdrop.hidden = !open;
  menuToggle?.setAttribute('aria-expanded', String(open));
  document.querySelectorAll('[data-open-menu]').forEach((button) => button.setAttribute('aria-expanded', String(open)));
  document.body.classList.toggle('simple-menu-open', open);
  if (open) menu.querySelector('a')?.focus({ preventScroll: true });
  else if (document.activeElement === menuToggle || document.activeElement === document.querySelector('#simpleMenuClose')) menuToggle?.focus({ preventScroll: true });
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

function approvedTextMatchesEvent(event, text) {
  if (!text) return false;
  const fold = (value) => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').toLocaleLowerCase('pl');
  const words = new Set(fold(text).split(/[^a-z0-9]+/).filter(Boolean));
  const matchingCity = (city) => fold(city).split(/[^a-z0-9]+/).filter((word) => word.length >= 5).some((word) => {
    const stem = word.slice(0, Math.min(6, word.length));
    return [...words].some((candidate) => candidate.startsWith(stem));
  });
  const mentionsCurrentCity = matchingCity(event.city);
  const mentionsOtherCity = locations().some((place) => place.id !== event.locationId && matchingCity(place.name));
  return !(mentionsOtherCity && !mentionsCurrentCity);
}

function editorialParagraphs(text) {
  const iconStart = /(?=📅|🕘|🕒|📍|🎄|🎅|🎁|🎨|🥟|🎶|📸|🏆|❤️|✨|🧡|🎟️)/u;
  return String(text || '').replace(/\r/g, '').split(/\n\s*\n/).map((block) => block.trim()).filter(Boolean).map((block) => {
    const parts = block.split(iconStart).map((part) => part.trim()).filter(Boolean);
    if (parts.length > 1 && parts.every((part) => /^[📅🕘🕒📍🎄🎅🎁🎨🥟🎶📸🏆❤️✨🧡🎟️]/u.test(part))) {
      return `<ul class="simple-detail__bullet-list">${parts.map((part) => `<li>${esc(part)}</li>`).join('')}</ul>`;
    }
    return `<p>${esc(block).replace(/\n/g, '<br>')}</p>`;
  }).join('');
}

function renderDetail(event) {
  const main = document.querySelector('#main');
  const detailImage = event.sourceArticleImages?.[0] || '';
  const hero = detailImage
    ? `<a class="simple-detail__hero-image" href="${esc(detailImage)}" target="_blank" rel="noopener noreferrer" aria-label="Otwórz oryginalną grafikę wydarzenia">${picture({ jpg: detailImage }, `${event.title} — ${event.city}`, { eager: true, sizes: '100vw' })}<span>Otwórz oryginalną grafikę ↗</span></a>`
    : '<div class="simple-detail__no-image">Brak zatwierdzonej grafiki wydarzenia</div>';
  const gallery = (event.sourceArticleImages || []).filter((url) => url !== detailImage).slice(0, 12).map((url, index) => `
    <a href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="Otwórz zdjęcie ${index + 1}">${picture({ jpg: url }, `${event.title} — zdjęcie ${index + 1}`, { sizes: '25vw' })}</a>
  `).join('');
  const price = event.isFree === true ? 'Wstęp wolny' : event.price || 'Sprawdź u organizatora';
  const approvedText = approvedTextMatchesEvent(event, event.sourceArticleText) ? event.sourceArticleText : '';
  const relatedNews = news().find((item) => item.eventId === event.id && item.sourceUrl === event.sourceUrl);
  const detailsText = approvedText || (relatedNews?.body || []).join('\n\n');
  const intro = event.shortDescription || event.description || '';
  const description = event.description && event.description !== intro ? `<p class="simple-detail__lead">${esc(event.description)}</p>` : '';
  const startDate = event.startDate ? formatDate(event.startDate, 'long') : 'Termin niepodany';
  const timeRange = event.startTime ? `${formatTime(event.startTime)}${event.endTime ? `–${formatTime(event.endTime)}` : ''}` : '';
  const facts = [
    { icon: '📅', label: 'Termin', value: startDate },
    timeRange ? { icon: '🕒', label: 'Godzina', value: timeRange } : null,
    { icon: '📍', label: 'Miejsce', value: event.venue || event.city || 'Nie podano' },
    { icon: '🎟️', label: 'Wstęp', value: price },
    event.organizer ? { icon: '🏛️', label: 'Organizator', value: event.organizer } : null,
  ].filter(Boolean);
  const sourceNotice = event.sourceUrl ? `<p class="simple-detail__source-note">Szczegóły i ewentualne zmiany sprawdź u organizatora: <a href="${esc(event.sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(event.sourceName || 'oficjalne źródło')} ↗</a>.</p>` : '';

  main.innerHTML = `<article class="simple-detail">
      <div class="simple-detail__media">${hero}</div>
      <div class="simple-detail__content">
        <a class="simple-back" href="prosty.html?section=wydarzenia"><span aria-hidden="true">←</span> Wróć do wydarzeń</a>
        <p class="simple-eyebrow"><span aria-hidden="true">✦</span> ${esc(event.categoryMeta?.label || 'Wydarzenie')} · ${esc(event.city || '')}</p>
        <h1>${esc(event.title)}</h1>
        ${intro ? `<p class="simple-detail__intro">${esc(intro)}</p>` : ''}
        ${description ? `<section class="simple-detail__story"><h2><span aria-hidden="true">✧</span> O wydarzeniu</h2>${description}</section>` : ''}
        <dl class="simple-detail__facts">${facts.map((fact) => `<div><dt><span aria-hidden="true">${fact.icon}</span>${esc(fact.label)}</dt><dd>${esc(fact.value)}</dd></div>`).join('')}</dl>
        ${detailsText ? `<section class="simple-detail__story simple-detail__story--source"><h2><span aria-hidden="true">✎</span> Pełne informacje</h2>${editorialParagraphs(detailsText)}</section>` : ''}
        ${sourceNotice}
        <div class="simple-detail__actions">
          ${event.ticketUrl ? `<a class="simple-action simple-action--primary" href="${esc(event.ticketUrl)}" target="_blank" rel="noopener noreferrer">Bilety ↗</a>` : ''}
          ${event.sourceUrl ? `<a class="simple-action" href="${esc(event.sourceUrl)}" target="_blank" rel="noopener noreferrer">Oryginalna strona wydarzenia ↗</a>` : ''}
        </div>
      </div>
      ${gallery ? `<section class="simple-detail__gallery-block" aria-label="Galeria zdjęć"><h2><span aria-hidden="true">▧</span> Zdjęcia z wydarzenia</h2><div class="simple-detail__gallery">${gallery}</div></section>` : ''}
    </article>`;
  document.title = `${event.title} — ${event.city} | KOCIEWIE LIVE`;
  const dock = document.querySelector('.mobile-dock');
  if (dock) dock.innerHTML = `<a class="mobile-dock__active" href="prosty.html?section=wydarzenia"><span aria-hidden="true">←</span>Lista</a>${event.sourceUrl ? `<a href="${esc(event.sourceUrl)}" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">↗</span>Źródło</a>` : '<span></span>'}<button type="button" data-open-menu aria-controls="simpleMenu" aria-expanded="false"><span aria-hidden="true">☰</span>Menu</button>`;
}

function subpageHeader(eyebrow, title, lead = '') {
  return `<a class="simple-back" href="${sectionUrl('wydarzenia')}"><span aria-hidden="true">←</span> Wróć do wydarzeń</a>
    <header class="simple-subpage-head"><p class="simple-eyebrow">${esc(eyebrow)}</p><h1>${esc(title)}</h1>${lead ? `<p>${esc(lead)}</p>` : ''}</header>`;
}

function renderCategoriesPage() {
  const items = categories().map((category) => {
    const count = events.filter((event) => event.category === category.id || (event.categories || []).includes(category.id)).length;
    return `<a class="directory-card" href="prosty.html?section=wydarzenia&category=${encodeURIComponent(category.id)}"><span class="directory-card__icon" style="--directory-color:${esc(category.color || '#176b4b')}">${esc(category.label.slice(0, 1))}</span><span><strong>${esc(category.label)}</strong><small>${count} wydarzeń</small></span><span aria-hidden="true">›</span></a>`;
  }).join('');
  document.querySelector('#main').innerHTML = `<div class="simple-subpage">${subpageHeader('Odkrywaj', 'Kategorie', 'Wybierz temat, aby zawęzić listę wydarzeń.') }<div class="directory-grid">${items}</div></div>`;
}

function renderLocationsPage(showMap = false) {
  const items = locations().map((location) => {
    const count = events.filter((event) => event.locationId === location.id).length;
    const mapUrl = Number.isFinite(location.lat) && Number.isFinite(location.lng)
      ? `https://www.openstreetmap.org/?mlat=${location.lat}&mlon=${location.lng}#map=13/${location.lat}/${location.lng}`
      : '';
    return `<article class="directory-card directory-card--location"><a href="prosty.html?section=wydarzenia&location=${encodeURIComponent(location.id)}"><span class="directory-card__icon" aria-hidden="true">⌖</span><span><strong>${esc(location.name)}</strong><small>${count} wydarzeń</small></span><span aria-hidden="true">›</span></a>${showMap && mapUrl ? `<a class="directory-card__map" href="${mapUrl}" target="_blank" rel="noopener noreferrer">Otwórz mapę ↗</a>` : ''}</article>`;
  }).join('');
  const title = showMap ? 'Mapa regionu' : 'Miejscowości';
  const lead = showMap ? 'Wybierz miejscowość, aby zobaczyć wydarzenia i otworzyć jej położenie na mapie.' : 'Wydarzenia w miastach i miejscowościach Kociewia.';
  document.querySelector('#main').innerHTML = `<div class="simple-subpage">${subpageHeader(showMap ? 'Odkrywaj' : 'Region', title, lead)}<div class="directory-grid">${items}</div></div>`;
}

function renderCalendarPage(month = todayISO().slice(0, 7)) {
  const monthEvents = events.filter((event) => event.startDate?.slice(0, 7) === month).sort((a, b) => a.startDate.localeCompare(b.startDate) || a.title.localeCompare(b.title, 'pl'));
  const dayGroups = new Map();
  monthEvents.forEach((event) => dayGroups.set(event.startDate, [...(dayGroups.get(event.startDate) || []), event]));
  const days = [...dayGroups.entries()].map(([date, dayEvents]) => `<section class="agenda-day"><h2>${esc(formatDate(date, 'long'))}<span>${dayEvents.length} ${dayEvents.length === 1 ? 'wydarzenie' : 'wydarzeń'}</span></h2><div class="event-grid">${dayEvents.map(cardMarkup).join('')}</div></section>`).join('');
  document.querySelector('#main').innerHTML = `<div class="simple-subpage">${subpageHeader('Planer', 'Kalendarz wydarzeń', 'Przeglądaj wydarzenia miesiąc po miesiącu. Wybierz dowolny wpis, aby przejść do prostych szczegółów.')}
    <div class="simple-calendar-controls"><button type="button" data-month-step="-1" aria-label="Poprzedni miesiąc">←</button><label for="simpleMonth">Miesiąc</label><input id="simpleMonth" type="month" value="${esc(month)}"><button type="button" data-month-step="1" aria-label="Następny miesiąc">→</button></div>
    ${days ? `<div class="agenda-list">${days}</div>` : '<div class="simple-empty">W tym miesiącu nie ma wydarzeń w katalogu. Wybierz inny miesiąc.</div>'}</div>`;
  document.querySelector('#simpleMonth')?.addEventListener('change', (event) => renderCalendarPage(event.target.value));
  document.querySelectorAll('[data-month-step]').forEach((button) => button.addEventListener('click', () => {
    const [year, number] = month.split('-').map(Number);
    const date = new Date(Date.UTC(year, number - 1 + Number(button.dataset.monthStep), 1));
    renderCalendarPage(`${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`);
  }));
}

function renderNewsPage(newsId = '') {
  const items = news();
  const article = newsId ? items.find((item) => item.id === newsId) : null;
  if (newsId && article) {
    const relatedEvent = events.find((event) => event.id === article.eventId);
    document.querySelector('#main').innerHTML = `<div class="simple-subpage">${subpageHeader(article.typeLabel || 'Aktualności', article.title, article.lead)}
      <article class="simple-article">${(article.body || []).map((paragraph) => `<p>${esc(paragraph)}</p>`).join('')}<div class="simple-detail__actions"><a class="simple-action" href="${esc(article.sourceUrl)}" target="_blank" rel="noopener noreferrer">Oryginalne źródło ↗</a>${relatedEvent ? `<a class="simple-action simple-action--primary" href="prosty.html?event=${encodeURIComponent(relatedEvent.slug)}">Zobacz wydarzenie</a>` : ''}</div></article></div>`;
    document.title = `${article.title} | KOCIEWIE LIVE`;
    return;
  }
  const cards = items.map((item) => `<article class="simple-news-card"><p class="simple-eyebrow">${esc(item.typeLabel || 'Aktualności')} · ${esc(item.addedAt || '')}</p><h2><a href="prosty.html?section=aktualnosci&news=${encodeURIComponent(item.id)}">${esc(item.title)}</a></h2><p>${esc(item.lead || '')}</p><div class="simple-detail__actions"><a class="simple-action simple-action--primary" href="prosty.html?section=aktualnosci&news=${encodeURIComponent(item.id)}">Czytaj</a><a class="simple-action" href="${esc(item.sourceUrl)}" target="_blank" rel="noopener noreferrer">Źródło ↗</a></div></article>`).join('');
  document.querySelector('#main').innerHTML = `<div class="simple-subpage">${subpageHeader('Z regionu', 'Aktualności', 'Zapowiedzi i informacje powiązane z wydarzeniami na Kociewiu.')}<div class="simple-news-list">${cards || '<div class="simple-empty">Brak aktualności.</div>'}</div></div>`;
}

function renderAboutPage() {
  const site = getState().config?.site || {};
  document.querySelector('#main').innerHTML = `<div class="simple-subpage">${subpageHeader('O nas', 'Wydarzenia, które są obok Ciebie', site.description || 'Kalendarz wydarzeń Kociewia.')}
    <div class="simple-info-grid"><article class="simple-info-card"><strong>${events.length}</strong><span>wydarzeń w katalogu</span></article><article class="simple-info-card"><strong>${categories().length}</strong><span>kategorii</span></article><article class="simple-info-card"><strong>${locations().length}</strong><span>miejscowości</span></article></div>
    <article class="simple-article"><h2>Jak działa portal</h2><p>Zbieramy informacje o wydarzeniach z oficjalnych i regionalnych źródeł. Szczegóły każdej imprezy prowadzą do strony organizatora lub wydawcy.</p><p>Materiały są zatwierdzane przed publikacją. Niepotwierdzone zdjęcia i teksty nie trafiają automatycznie do publicznego widoku.</p><a class="simple-action" href="${esc(site.repoUrl || 'https://github.com/adrianmikigo-cloud/01')}">Repozytorium projektu ↗</a></article></div>`;
}

function renderContactPage() {
  const site = getState().config?.site || {};
  document.querySelector('#main').innerHTML = `<div class="simple-subpage">${subpageHeader('Kontakt', 'Napisz do redakcji', 'Zgłoś wydarzenie, poprawkę albo problem z działaniem portalu.')}
    <div class="simple-contact-grid"><article class="simple-info-card"><span class="simple-info-card__icon">✉</span><h2>Zgłoszenie i poprawki</h2><p>Portal jest statyczny — zgłoszenie przygotuj przez publiczny kanał projektu.</p><a class="simple-action simple-action--primary" href="${esc(site.issuesUrl || 'https://github.com/adrianmikigo-cloud/01/issues')}">Otwórz zgłoszenia ↗</a></article><article class="simple-info-card"><span class="simple-info-card__icon">⌘</span><h2>Informacje o projekcie</h2><p>Źródła, dane i historia zmian są dostępne w repozytorium.</p><a class="simple-action" href="${esc(site.repoUrl || 'https://github.com/adrianmikigo-cloud/01')}">Repozytorium ↗</a></article></div></div>`;
}

function renderSourcesPage() {
  const sources = getState().sources || [];
  const cards = sources.map((source) => `<a class="directory-card" href="${esc(source.url)}" target="_blank" rel="noopener noreferrer"><span class="directory-card__icon" aria-hidden="true">↗</span><span><strong>${esc(source.name)}</strong><small>${esc(source.region || source.type || 'Źródło regionalne')}</small></span><span aria-hidden="true">↗</span></a>`).join('');
  document.querySelector('#main').innerHTML = `<div class="simple-subpage">${subpageHeader('Przejrzystość', 'Źródła danych', 'Każde wydarzenie prowadzi do swojego źródła. Otwórz źródło, aby sprawdzić aktualne informacje.') }<div class="directory-grid">${cards}</div></div>`;
}

function renderExtraPage(section) {
  const extras = {
    planer: ['Planer weekendowy', 'Wybierz wydarzenia z listy i otwieraj ich szczegóły w prostym widoku.', 'Zobacz wydarzenia'],
    powiadomienia: ['Przypomnienia', 'Przypomnienia są zapisywane lokalnie w pełnej wersji portalu. Z tego uproszczonego widoku możesz szybko wrócić do wydarzeń.', 'Przeglądaj wydarzenia'],
    'zglos-wydarzenie': ['Zgłoś wydarzenie', 'Prześlij tytuł, datę, miejsce i link do oficjalnego źródła. Każde zgłoszenie trafia do ręcznej weryfikacji.', 'Otwórz formularz zgłoszeniowy'],
  };
  const [title, description, action] = extras[section] || extras.planer;
  const href = section === 'zglos-wydarzenie' ? (getState().config?.site?.issuesUrl || 'https://github.com/adrianmikigo-cloud/01/issues') : sectionUrl('wydarzenia');
  const external = section === 'zglos-wydarzenie' ? ' target="_blank" rel="noopener noreferrer"' : '';
  document.querySelector('#main').innerHTML = `<div class="simple-subpage">${subpageHeader('Więcej', title, description)}<div class="simple-info-card"><a class="simple-action simple-action--primary" href="${href}"${external}>${action} ↗</a></div></div>`;
}

function renderSection(section = 'wydarzenia', params = new URLSearchParams(location.search)) {
  document.title = `${({ wydarzenia: 'Wydarzenia', kalendarz: 'Kalendarz', mapa: 'Mapa', kategorie: 'Kategorie', miejscowosci: 'Miejscowości', aktualnosci: 'Aktualności', 'o-portalu': 'O portalu', kontakt: 'Kontakt', zrodla: 'Źródła danych' })[section] || 'Kociewie Live'} | KOCIEWIE LIVE`;
  if (section === 'wydarzenia') {
    activeCategory = params.get('category') || 'all';
    activeLocation = params.get('location') || '';
    document.querySelector('#main').innerHTML = `<section class="simple-hero" aria-labelledby="pageTitle"><div class="simple-hero__copy"><p class="simple-eyebrow"><span class="live-dot"></span> Kalendarz regionu</p><h1 id="pageTitle">Co dzieje się <span>na Kociewiu?</span></h1><p class="simple-intro">Koncerty, spotkania, sport i wydarzenia rodzinne. Bez zbędnych dodatków — szybko znajdź coś dla siebie.</p></div><div class="simple-count" aria-live="polite"><strong id="upcomingCount">—</strong><span>nadchodzących wydarzeń</span></div></section>
      <section class="simple-controls" aria-label="Wyszukaj i filtruj wydarzenia"><label class="search-box" for="eventSearch"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"></circle><path d="m16 16 5 5"></path></svg><input id="eventSearch" type="search" placeholder="Szukaj wydarzenia lub miejscowości" autocomplete="off"><kbd>/</kbd></label><label class="range-control" for="eventRange"><span class="visually-hidden">Zakres wydarzeń</span><select id="eventRange"><option value="upcoming">Nadchodzące</option><option value="all">Wszystkie wydarzenia</option></select></label></section>
      <nav class="category-strip" id="categoryStrip" aria-label="Filtruj kategorię"></nav><section class="results-head" aria-live="polite"><div><p class="simple-eyebrow">W Twojej okolicy</p><h2 id="resultsTitle">Najbliższe wydarzenia</h2></div><span class="results-count" id="resultsCount">Wczytywanie…</span></section><section class="simple-results" id="eventResults" aria-live="polite"></section>`;
    upcomingCount = document.querySelector('#upcomingCount');
    categoryStrip = document.querySelector('#categoryStrip');
    results = document.querySelector('#eventResults');
    resultsCount = document.querySelector('#resultsCount');
    resultsTitle = document.querySelector('#resultsTitle');
    searchInput = document.querySelector('#eventSearch');
    rangeSelect = document.querySelector('#eventRange');
    upcomingCount.textContent = events.filter((event) => event.startDate >= todayISO()).length;
    renderCategories();
    searchInput.addEventListener('input', renderEvents);
    rangeSelect.addEventListener('change', renderEvents);
    renderEvents();
    return;
  }
  if (section === 'kalendarz') return renderCalendarPage(params.get('month') || todayISO().slice(0, 7));
  if (section === 'kategorie') return renderCategoriesPage();
  if (section === 'miejscowosci') return renderLocationsPage(false);
  if (section === 'mapa') return renderLocationsPage(true);
  if (section === 'aktualnosci') return renderNewsPage(params.get('news') || '');
  if (section === 'o-portalu') return renderAboutPage();
  if (section === 'kontakt') return renderContactPage();
  if (section === 'zrodla') return renderSourcesPage();
  return renderExtraPage(section);
}

function renderEvents() {
  const query = searchInput.value.trim().toLocaleLowerCase('pl');
  const upcomingOnly = rangeSelect.value === 'upcoming';
  const today = todayISO();
  const matching = events
    .filter((event) => !upcomingOnly || event.startDate >= today)
    .filter((event) => activeCategory === 'all' || event.category === activeCategory || (event.categories || []).includes(activeCategory))
    .filter((event) => !activeLocation || event.locationId === activeLocation)
    .filter((event) => !query || [event.title, event.city, event.venue, event.shortDescription, event.description, event.categoryMeta?.label].join(' ').toLocaleLowerCase('pl').includes(query))
    .sort((a, b) => (a.startDate || '').localeCompare(b.startDate || '') || a.title.localeCompare(b.title, 'pl'));

  resultsCount.textContent = `${matching.length} ${matching.length === 1 ? 'wydarzenie' : 'wydarzeń'}`;
  const categoryName = categories().find((item) => item.id === activeCategory)?.label;
  const locationName = locations().find((item) => item.id === activeLocation)?.name;
  resultsTitle.textContent = locationName || categoryName || (upcomingOnly ? 'Najbliższe wydarzenia' : 'Wszystkie wydarzenia');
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
menuToggle?.addEventListener('click', () => setMenuOpen(!menu.classList.contains('is-open')));
document.addEventListener('click', (event) => {
  if (event.target.closest('[data-open-menu]')) setMenuOpen(true);
});
document.querySelector('#simpleMenuClose')?.addEventListener('click', () => setMenuOpen(false));
menuBackdrop?.addEventListener('click', () => setMenuOpen(false));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') setMenuOpen(false);
  if (event.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
    event.preventDefault();
    searchInput.focus();
  }
});

syncView();
try {
  await loadData();
  events = baseEvents();
  const params = new URLSearchParams(location.search);
  const detailId = params.get('event');
  renderMenu(getState().config?.navigation || []);
  if (detailId) {
    const event = events.find((item) => item.slug === detailId || item.id === detailId);
    if (event) renderDetail(event);
    else document.querySelector('#main').innerHTML = '<div class="simple-empty">Nie znaleziono wydarzenia. <a href="prosty.html">Wróć do listy</a>.</div>';
  } else {
    renderSection(params.get('section') || 'wydarzenia', params);
    if (params.get('focus') === '1') searchInput?.focus();
  }
} catch (error) {
  console.error('Nie udało się wczytać wydarzeń:', error);
  resultsCount.textContent = '';
  results.innerHTML = '<div class="simple-empty">Nie udało się wczytać wydarzeń. Sprawdź połączenie i odśwież stronę.</div>';
}
