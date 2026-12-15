import { loadData, baseEvents, categories, locations, news, getState } from './core/data.js';
import { formatDate, formatTime, pluralPl, todayISO, addDays } from './core/format.js';
import { esc, assetRoot } from './core/dom.js';
import { picture, approvedEventThumbnail } from './components/cards.js';

let searchInput = document.querySelector('#eventSearch');
let rangeSelect = document.querySelector('#eventRange');
let categoryStrip = document.querySelector('#categoryStrip');
let results = document.querySelector('#eventResults');
let resultsCount = document.querySelector('#resultsCount');
let resultsTitle = document.querySelector('#resultsTitle');
let upcomingCount = document.querySelector('#upcomingCount');
const modeButtons = [...document.querySelectorAll('[data-view-choice]')];
const footerNav = document.querySelector('#simpleFooterNav');
const mobileQuery = window.matchMedia('(max-width: 720px)');

let events = [];
let activeCategory = 'all';
let activeLocation = '';

function syncView() {
  let view = 'cards';
  let mobileView = 'compact';
  try {
    const savedMobileView = localStorage.getItem('kl_simple_mobile_view');
    if (['compact', 'photos', 'list'].includes(savedMobileView)) mobileView = savedMobileView;
  } catch { /* pamięć przeglądarki może być wyłączona */ }
  if (mobileQuery.matches) view = 'mobile';
  else {
    try {
      const saved = localStorage.getItem('kl_simple_view');
      if (saved === 'list' || saved === 'cards') view = saved;
    } catch { /* pamięć przeglądarki może być wyłączona */ }
  }
  document.documentElement.dataset.view = view;
  document.documentElement.dataset.mobileLayout = mobileView;
  modeButtons.forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.viewChoice === view || (view === 'mobile' && button.dataset.viewChoice === 'list')));
  });
  document.querySelectorAll('[data-mobile-view-choice]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.mobileViewChoice === mobileView));
  });
}

function sectionUrl(section) {
  return `prosty.html?section=${encodeURIComponent(section)}`;
}

function renderMenu(navigation) {
  const section = new URLSearchParams(location.search).get('section') || 'wydarzenia';
  const currentLocation = new URLSearchParams(location.search).get('location') || '';
  const locationOptions = locations().map((item) => `<option value="${esc(item.id)}"${item.id === currentLocation ? ' selected' : ''}>${esc(item.name)}</option>`).join('');
  const extras = [
    { path: 'planer', label: 'Planer weekendowy' },
    { path: 'powiadomienia', label: 'Przypomnienia' },
    { path: 'zglos-wydarzenie', label: 'Zgłoś wydarzenie' },
    { path: 'zrodla', label: 'Źródła danych' },
  ];
  const linkMarkup = (item) => `<a class="simple-footer__link" href="${sectionUrl(item.path)}"${item.path === section ? ' aria-current="page"' : ''}>${esc(item.label)}</a>`;
  const primaryLinks = navigation.filter((item) => item.path !== 'miejscowosci').map(linkMarkup).join('');
  const extraLinks = extras.map(linkMarkup).join('');
  const locationControl = `<label class="simple-footer__location"><span>Wybierz miejscowość</span><select id="footerLocationSelect" aria-label="Wybierz miejscowość"><option value="">Miejscowości</option>${locationOptions}</select></label>`;
  footerNav.innerHTML = `<div class="simple-footer__group"><h2>Odkrywaj</h2>${primaryLinks}${locationControl}</div><div class="simple-footer__group"><h2>Więcej</h2>${extraLinks}</div>`;
  const locationSelect = footerNav.querySelector('#footerLocationSelect');
  locationSelect?.addEventListener('change', () => {
    if (locationSelect.value) location.href = sectionUrl('wydarzenia') + `&location=${encodeURIComponent(locationSelect.value)}`;
    else location.href = sectionUrl('wydarzenia');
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

function eventIcon(name) {
  const safeName = /^[a-z]+$/.test(name) ? name : 'info';
  return `<svg class="simple-icon simple-icon--${safeName}" aria-hidden="true" focusable="false"><use href="${esc(assetRoot())}assets/icons/event-icons.svg#${safeName}"></use></svg>`;
}

function eventEmphasisTerms(event) {
  const terms = new Map();
  const add = (value) => {
    const clean = String(value || '').replace(/\s+/g, ' ').trim();
    if (clean.length < 3 || clean.length > 90) return;
    const key = clean.toLocaleLowerCase('pl');
    if (!terms.has(key)) terms.set(key, clean);
  };
  [event.venue, event.city, event.organizer, ...(event.performers || [])].forEach(add);
  const title = String(event.title || '').trim();
  const leading = title.split(/\s+[–—|]\s+/u)[0].trim();
  const capitalized = leading.match(/^[\p{Lu}][\p{L}\p{M}.-]*(?:\s+(?:z|i|&|de|von)?\s*[\p{Lu}][\p{L}\p{M}.-]*)*/u);
  const candidates = [leading, capitalized?.[0] || ''];
  for (const candidate of [...candidates]) {
    add(candidate);
    candidate.split(/\s+(?:i|&)\s+/iu).forEach(add);
  }
  return [...terms.values()].filter((term) => !['Wydarzenie', 'Koncert', 'Teatr', 'Kabaret', 'Finał', 'Wieczór'].includes(term));
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function editorialParagraphs(text, event = {}) {
  const factIcons = '📅|🕘|🕙|🕛|🕐|🕑|🕒|🕓|🕔|🕕|🕖|🕗|🕘|🕙|🕚|🕛|⏰|📍|🎟️|🎫|📝|💶|💰|☎️|📞|🌐';
  const factIconStart = new RegExp(`(?=${factIcons})`, 'u');
  const startsWithFactIcon = new RegExp(`^(?:${factIcons})`, 'u');
  const hasEmoji = /\p{Extended_Pictographic}/u;
  const label = '(?:DATA|TERMIN|GODZINA|GODZINY|GODZ\\.|MIEJSCE|GDZIE|LOKALIZACJA|WSTĘP|WPISOWE|ORGANIZATOR(?:ZY)?|BILETY|CENA|CENY|ZAPISY|REZERWACJA|SPRZEDAŻ|ADRES|KONTAKT|TELEFON|E-MAIL|EMAIL|STRONA|PATRONAT|PATRONI(?: MEDIALNI)?|PARTNER(?:ZY)?(?: MEDIALNI)?|SCENARIUSZ(?: I REŻYSERIA)?|REŻYSERIA|OBSADA|W OBSADZIE|ZESPÓŁ INSTRUMENTALNY|KATEGORIA WIEKOWA|CZAS TRWANIA|PRODUKCJA|WERSJA JĘZYKOWA|SCENOGRAFIA|MUZYKA|KOSTIUMY|ONLINE|STACJONARNIE|DOSTĘPNE BILETY|INFORMACJE O FILMIE|TWÓRCY|ILUSTRACJA)';
  const keyLine = new RegExp(`^(${label})\\s*[:–—-]\\s*(.*)$`, 'iu');
  const redundantNameLabel = /^NAZWA WYDARZENIA\s*[:–—-]\s*/iu;
  const inlineLabel = new RegExp(`(^|\\s)(${label})(:)`, 'giu');
  const bulletMarker = /^[-–—*•▪◦●]\s+/u;
  const numberedMarker = /^\d+[.)]\s+/u;
  const emphasisTerms = eventEmphasisTerms(event)
    .sort((a, b) => b.length - a.length)
    .map((term) => escapeRegExp(esc(term)));
  const entityPattern = emphasisTerms.length
    ? new RegExp(`(^|[^\\p{L}\\p{N}_./-])(${emphasisTerms.join('|')})(?=$|[^\\p{L}\\p{N}_./-])`, 'giu')
    : null;
  const timePattern = /(^|[^\p{L}\p{N}])((?:o\s+)?godz\.?\s*)?((?:[01]?\d|2[0-3])[:.][0-5]\d(?:\s*[-–—]\s*(?:[01]?\d|2[0-3])[:.][0-5]\d)?)(?=$|[^\p{L}\p{N}])/giu;
  const formatInline = (value) => {
    let formatted = esc(value);
    if (entityPattern) formatted = formatted.replace(entityPattern, '$1<strong>$2</strong>');
    formatted = formatted.replace(timePattern, '$1<strong>$2$3</strong>');
    return formatted.replace(inlineLabel, '$1<strong>$2$3</strong>');
  };
  const isHeading = (line) => {
    if (line.length > 96 || line.includes(':')) return false;
    const emoji = hasEmoji.test(line);
    if (!emoji) return !/[.,;?]/u.test(line);
    return line.length <= 72 && !/[.,;]/u.test(line) && /[?!]$/u.test(line);
  };
  const isListItem = (line) => !hasEmoji.test(line)
    && !isHeading(line)
    && (bulletMarker.test(line)
      || numberedMarker.test(line)
      || (/^\p{Ll}/u.test(line) && line.length <= 120)
      || /[,;]$/u.test(line));
  const stripMarker = (line) => line.replace(bulletMarker, '').replace(numberedMarker, '');

  const renderBlock = (block) => {
    const lines = block.split('\n').map((line) => line.trim().replace(redundantNameLabel, '')).filter(Boolean);
    if (lines.length === 1) {
      const line = lines[0];
      // Etykieta „Opis wydarzenia” powtarza nagłówek sekcji — pomijamy ją.
      if (/^opis(?: wydarzenia)?$/iu.test(line)) return '';
      if (isHeading(line)) return `<h3>${esc(line)}</h3>`;
      if (bulletMarker.test(line) || numberedMarker.test(line)) {
        return `<p>${formatInline(stripMarker(line))}</p>`;
      }
    }
    if (lines.length > 1 && lines.every((line) => isListItem(line))) {
      return `<ul class="simple-detail__bullet-list">${lines.map((line) => `<li>${formatInline(stripMarker(line))}</li>`).join('')}</ul>`;
    }
    const parts = block.split(factIconStart).map((part) => part.trim()).filter(Boolean);
    if (parts.length > 1 && parts.every((part) => startsWithFactIcon.test(part) && /[\p{L}\p{N}]/u.test(part))) {
      return `<ul class="simple-detail__bullet-list simple-detail__fact-list">${parts.map((part) => `<li>${formatInline(part)}</li>`).join('')}</ul>`;
    }
    return lines.map((line) => {
      const match = line.match(keyLine);
      return match
        ? `<p class="simple-detail__key-line"><strong>${esc(match[1])}:</strong> ${formatInline(match[2])}</p>`
        : `<p>${formatInline(line)}</p>`;
    }).join('');
  };

  const blocks = String(text || '').replace(/\r/g, '').split(/\n\s*\n/).map((block) => block.trim()).filter(Boolean);
  const nodes = [];
  for (let index = 0; index < blocks.length;) {
    if (isListItem(blocks[index])) {
      const items = [];
      while (index < blocks.length && isListItem(blocks[index])) {
        items.push(stripMarker(blocks[index]));
        index += 1;
      }
      nodes.push(items.length > 1
        ? `<ul class="simple-detail__bullet-list">${items.map((item) => `<li>${formatInline(item)}</li>`).join('')}</ul>`
        : renderBlock(items[0]));
      continue;
    }
    nodes.push(renderBlock(blocks[index]));
    index += 1;
  }
  return nodes.filter(Boolean).join('');
}

function eventShareUrl(event) {
  try {
    return new URL(`wydarzenia/${encodeURIComponent(event.slug)}.html`, location.href).href;
  } catch {
    return location.href;
  }
}

async function copyShareText(value) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch { /* fallback poniżej */ }
  try {
    const field = document.createElement('textarea');
    field.value = value;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.append(field);
    field.select();
    const copied = typeof document.execCommand === 'function' && document.execCommand('copy');
    field.remove();
    return Boolean(copied);
  } catch {
    return false;
  }
}

function renderDetail(event) {
  const main = document.querySelector('#main');
  const detailImage = event.image?.jpg || event.sourceArticleImages?.[0] || '';
  const detailImageSource = event.image?.jpg === detailImage ? event.image : { jpg: detailImage };
  const hero = detailImage
    ? `<a class="simple-detail__hero-image" href="${esc(detailImage)}" target="_blank" rel="noopener noreferrer" aria-label="Otwórz oryginalną grafikę wydarzenia">${picture(detailImageSource, `${event.title} — ${event.city}`, { eager: true, sizes: '(max-width: 960px) 100vw, 960px' })}<span>Otwórz oryginalną grafikę ↗</span></a>`
    : '<div class="simple-detail__no-image">Brak zatwierdzonej grafiki wydarzenia</div>';
  const gallery = (event.sourceArticleImages || []).filter((url) => url !== detailImage).slice(0, 12).map((url, index) => `
    <a href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="Otwórz zdjęcie ${index + 1}">${picture({ jpg: url }, `${event.title} — zdjęcie ${index + 1}`, { sizes: '25vw' })}</a>
  `).join('');
  const price = event.isFree === true ? 'Wstęp wolny' : event.price || 'Sprawdź u organizatora';
  const approvedText = approvedTextMatchesEvent(event, event.sourceArticleText) ? event.sourceArticleText : '';
  const relatedNews = news().find((item) => item.eventId === event.id && item.sourceUrl === event.sourceUrl);
  const detailsText = approvedText || (relatedNews?.body || []).join('\n\n');
  const intro = event.shortDescription || event.description || '';
  const aboutText = event.description && event.description !== intro ? event.description : '';
  const about = aboutText ? `<div class="simple-detail__info-lead">${editorialParagraphs(aboutText, event)}</div>` : '';
  const sourceDetails = detailsText ? `<div class="simple-detail__info-body">${editorialParagraphs(detailsText, event)}</div>` : '';
  const info = about || sourceDetails
    ? `<section class="simple-detail__story simple-detail__story--source simple-detail__story--info" aria-labelledby="eventInfoTitle"><h2 id="eventInfoTitle"><span class="simple-detail__section-icon simple-detail__section-icon--info">${eventIcon('info')}</span> info</h2>${about}${sourceDetails}</section>`
    : '';
  const startDate = event.startDate ? formatDate(event.startDate, 'long') : 'Termin niepodany';
  const timeRange = event.startTime ? `${formatTime(event.startTime)}${event.endTime ? `–${formatTime(event.endTime)}` : ''}` : '';
  const facts = [
    { icon: 'calendar', label: 'Data', value: startDate },
    timeRange ? { icon: 'clock', label: 'Godzina', value: timeRange } : null,
    { icon: 'pin', label: 'Miejsce', value: event.venue || 'Nie podano' },
    { icon: 'map', label: 'Gdzie', value: [event.address, event.city].filter(Boolean).join(', ') || 'Nie podano' },
    { icon: 'ticket', label: 'Wstęp', value: price },
    event.organizer ? { icon: 'building', label: 'Organizator', value: event.organizer } : null,
  ].filter(Boolean);
  const sourceNotice = event.sourceUrl ? `<p class="simple-detail__source-note">Szczegóły i ewentualne zmiany sprawdź u organizatora: <a href="${esc(event.sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(event.sourceName || 'oficjalne źródło')} ↗</a>.</p>` : '';
  const mediaCaption = detailImage ? `<figcaption>Grafika wydarzenia${event.sourceName ? ` · ${esc(event.sourceName)}` : ''}</figcaption>` : '';
  const shareUrl = eventShareUrl(event);
  const facebookShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
  const facebookIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 22v-8h2.7l.4-3.1h-3.1V8.9c0-.9.3-1.5 1.6-1.5h1.7V4.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H7.4V14h2.7v8h3.4z"/></svg>';
  const instagramIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.4" cy="6.7" r="1.2" fill="currentColor"/></svg>';

  main.innerHTML = `<article class="simple-detail">
      <div class="simple-detail__content simple-detail__article">
        <header class="simple-detail__header">
          <p class="simple-eyebrow">${eventIcon('sparkle')}<span>${esc(event.categoryMeta?.label || 'Wydarzenie')} · ${esc(event.city || '')}</span></p>
          <h1>${esc(event.title)}</h1>
          ${intro ? `<p class="simple-detail__intro">${esc(intro)}</p>` : ''}
        </header>
        <figure class="simple-detail__article-media">${hero}${mediaCaption}</figure>
        <div class="simple-detail__article-body">
          <dl class="simple-detail__facts">${facts.map((fact) => `<div class="simple-detail__fact simple-detail__fact--${fact.icon}"><dt><span class="simple-detail__fact-icon">${eventIcon(fact.icon)}</span><span>${esc(fact.label)}</span></dt><dd>${esc(fact.value)}</dd></div>`).join('')}</dl>
          ${info}
          ${sourceNotice}
          <div class="simple-detail__actions">
            ${event.ticketUrl ? `<a class="simple-action simple-action--primary" href="${esc(event.ticketUrl)}" target="_blank" rel="noopener noreferrer">Bilety ↗</a>` : ''}
            ${event.sourceUrl ? `<a class="simple-action" href="${esc(event.sourceUrl)}" target="_blank" rel="noopener noreferrer">Oryginalna strona wydarzenia ↗</a>` : ''}
          </div>
          <div class="simple-detail__share">
            <p class="simple-detail__share-title"><strong>Udostępnij wydarzenie</strong></p>
            <div class="simple-detail__share-actions">
              <a class="simple-share simple-share--facebook" href="${esc(facebookShareUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Udostępnij wydarzenie na Facebooku">${facebookIcon}<span>Facebook</span></a>
              <button class="simple-share simple-share--instagram" type="button" data-share-instagram aria-label="Udostępnij na Instagramie — skopiuj link i otwórz Instagram">${instagramIcon}<span>Instagram</span></button>
            </div>
            <p class="simple-detail__share-status" data-share-status role="status" aria-live="polite"></p>
          </div>
        </div>
      </div>
      ${gallery ? `<section class="simple-detail__gallery-block" aria-label="Galeria zdjęć"><h2><span class="simple-detail__section-icon simple-detail__section-icon--image">${eventIcon('image')}</span> Zdjęcia z wydarzenia</h2><div class="simple-detail__gallery">${gallery}</div></section>` : ''}
    </article>`;
  main.querySelector('[data-share-instagram]')?.addEventListener('click', async () => {
    const status = main.querySelector('[data-share-status]');
    // Instagram nie ma publicznego adresu do udostępniania linków jak Facebook.
    // Otwieramy serwis i kopiujemy gotowy adres do wklejenia w poście lub bio.
    window.open('https://www.instagram.com/', '_blank', 'noopener,noreferrer');
    const copied = await copyShareText(shareUrl);
    if (status) {
      status.textContent = copied
        ? 'Link wydarzenia skopiowany — wklej go w Instagramie.'
        : 'Nie udało się skopiować automatycznie. Skopiuj adres strony z paska przeglądarki.';
    }
  });
  document.title = `${event.title} — ${event.city} | KOCIEWIE LIVE`;
}

function subpageHeader(eyebrow, title, lead = '') {
  return `<header class="simple-subpage-head"><p class="simple-eyebrow">${esc(eyebrow)}</p><h1>${esc(title)}</h1>${lead ? `<p>${esc(lead)}</p>` : ''}</header>`;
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
  document.querySelector('.simple-header__calendar')?.setAttribute('aria-current', 'page');
  const safeMonth = /^\d{4}-\d{2}$/.test(month) ? month : todayISO().slice(0, 7);
  const params = new URLSearchParams(location.search);
  const requestedCategory = params.get('category') || 'all';
  const activeCalendarCategory = requestedCategory === 'all' || categories().some((category) => category.id === requestedCategory) ? requestedCategory : 'all';
  const requestedLocation = params.get('location') || 'all';
  const activeCalendarLocation = requestedLocation === 'all' || locations().some((item) => item.id === requestedLocation) ? requestedLocation : 'all';
  const query = params.get('q') || '';
  const categoryOptions = [{ id: 'all', label: 'Wszystkie kategorie' }, ...categories()].map((category) =>
    `<option value="${esc(category.id)}"${category.id === activeCalendarCategory ? ' selected' : ''}>${esc(category.label)}</option>`).join('');
  const locationOptions = [{ id: 'all', name: 'Całe Kociewie' }, ...locations()].map((item) =>
    `<option value="${esc(item.id)}"${item.id === activeCalendarLocation ? ' selected' : ''}>${esc(item.name)}</option>`).join('');

  document.querySelector('#main').innerHTML = `<div class="simple-subpage simple-calendar-page">
    ${subpageHeader('Planer', 'Kalendarz wydarzeń', 'Miesiąc, tydzień albo lista — wszystkie imprezy z prostego katalogu w jednym kalendarzu. Kliknij wydarzenie, aby zobaczyć szczegóły.')}
    <section class="calendar-panel" aria-label="Kalendarz imprez">
      <div class="calendar-filters">
        <label class="search-box calendar-filters__search" for="calendarSearch">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"></circle><path d="m16 16 5 5"></path></svg>
          <input id="calendarSearch" type="search" placeholder="Szukaj imprezy lub miejscowości" autocomplete="off" value="${esc(query)}">
        </label>
        <label class="calendar-filters__select"><span class="visually-hidden">Kategoria</span>
          <select id="calendarCategory" aria-label="Filtruj kalendarz po kategorii">${categoryOptions}</select>
        </label>
        <label class="calendar-filters__select"><span class="visually-hidden">Miejscowość</span>
          <select id="calendarLocation" aria-label="Filtruj kalendarz po miejscowości">${locationOptions}</select>
        </label>
      </div>
      <div class="calendar-results-head">
        <p id="calendarResultsCount" aria-live="polite">Wczytywanie wydarzeń…</p>
        <a href="prosty.html?section=wydarzenia">Wróć do listy ↗</a>
      </div>
      <div class="fullcalendar" id="fullCalendar"></div>
    </section>
  </div>`;

  const mount = document.querySelector('#fullCalendar');
  const CalendarClass = window.FullCalendar?.Calendar;
  if (!CalendarClass) {
    mount.innerHTML = '<div class="simple-empty">Nie udało się uruchomić kalendarza. <a href="prosty.html?section=wydarzenia">Przejdź do listy wydarzeń</a>.</div>';
    return;
  }

  const searchField = document.querySelector('#calendarSearch');
  const categoryField = document.querySelector('#calendarCategory');
  const locationField = document.querySelector('#calendarLocation');
  const countLabel = document.querySelector('#calendarResultsCount');
  const isMobile = mobileQuery.matches;

  const fold = (value) => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').toLocaleLowerCase('pl');
  const textColour = (hex) => {
    const match = String(hex || '').match(/^#([0-9a-f]{6})$/i);
    if (!match) return '#ffffff';
    const value = Number.parseInt(match[1], 16);
    const red = (value >> 16) & 255;
    const green = (value >> 8) & 255;
    const blue = value & 255;
    return (red * 0.299 + green * 0.587 + blue * 0.114) > 165 ? '#111827' : '#ffffff';
  };
  const asCalendarEvent = (event) => {
    const allDay = !event.startTime;
    const endDate = event.endDate || event.startDate;
    let end;
    if (allDay && endDate > event.startDate) end = addDays(endDate, 1);
    if (!allDay && event.endTime) {
      const eventEnd = endDate === event.startDate && event.endTime <= event.startTime ? addDays(endDate, 1) : endDate;
      end = `${eventEnd}T${event.endTime}`;
    }
    const colour = event.categoryMeta?.color || '#2858e8';
    return {
      id: event.id,
      title: event.title,
      start: allDay ? event.startDate : `${event.startDate}T${event.startTime}`,
      ...(end ? { end } : {}),
      allDay,
      backgroundColor: colour,
      borderColor: colour,
      textColor: textColour(colour),
      extendedProps: {
        slug: event.slug,
        city: event.city,
        venue: event.venue,
        category: event.categoryMeta?.label || event.category,
        categoryIds: [...new Set([event.category, ...(event.categories || []).map((item) => item?.id)].filter(Boolean))],
      },
    };
  };
  const filteredEvents = () => {
    const search = fold(searchField.value.trim());
    const category = categoryField.value;
    const place = locationField.value;
    return events
      .filter((event) => event.startDate)
      .filter((event) => category === 'all' || event.category === category || (event.categories || []).some((item) => item?.id === category))
      .filter((event) => place === 'all' || event.locationId === place)
      .filter((event) => !search || fold([event.title, event.city, event.venue, event.shortDescription, event.categoryMeta?.label].join(' ')).includes(search))
      .sort((a, b) => a.startDate.localeCompare(b.startDate) || String(a.startTime || '99:99').localeCompare(String(b.startTime || '99:99')) || a.title.localeCompare(b.title, 'pl'));
  };
  const syncUrl = (date) => {
    if (!window.history?.replaceState || !window.location?.href) return;
    const url = new URL(window.location.href);
    const viewDate = date || calendar?.getDate?.() || new Date(`${safeMonth}-01T12:00:00`);
    url.searchParams.set('section', 'kalendarz');
    url.searchParams.set('month', `${viewDate.getFullYear()}-${String(viewDate.getMonth() + 1).padStart(2, '0')}`);
    for (const [key, field, fallback] of [['category', categoryField, 'all'], ['location', locationField, 'all'], ['q', searchField, '']]) {
      if (field.value && field.value !== fallback) url.searchParams.set(key, field.value);
      else url.searchParams.delete(key);
    }
    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
  };
  const refreshEvents = () => {
    const filtered = filteredEvents();
    countLabel.textContent = `${filtered.length} ${pluralPl(filtered.length, 'wydarzenie', 'wydarzenia', 'wydarzeń')}`;
    calendar.removeAllEvents();
    calendar.addEventSource(filtered.map(asCalendarEvent));
    syncUrl();
  };

  let calendar;
  calendar = new CalendarClass(mount, {
    locale: 'pl',
    initialDate: `${safeMonth}-01`,
    initialView: isMobile ? 'listMonth' : 'dayGridMonth',
    headerToolbar: isMobile
      ? { left: 'prev,next', center: 'title', right: 'today' }
      : { left: 'prev,next today', center: 'title', right: 'dayGridMonth,timeGridWeek,listMonth' },
    footerToolbar: isMobile ? { center: 'dayGridMonth,timeGridWeek,listMonth' } : false,
    buttonText: { today: 'Dziś' },
    views: {
      dayGridMonth: { buttonText: 'Miesiąc' },
      timeGridWeek: { buttonText: 'Tydzień' },
      listMonth: { buttonText: 'Lista' },
    },
    firstDay: 1,
    height: 'auto',
    fixedWeekCount: false,
    dayMaxEvents: isMobile ? 2 : 3,
    moreLinkClick: 'popover',
    moreLinkText: (count) => `+${count} więcej`,
    noEventsText: 'Brak wydarzeń w tym okresie.',
    allDayText: 'cały dzień',
    eventTimeFormat: { hour: '2-digit', minute: '2-digit', hour12: false },
    displayEventEnd: true,
    eventOrder: 'start,title',
    events: filteredEvents().map(asCalendarEvent),
    eventDidMount: (info) => {
      const meta = info.event.extendedProps;
      info.el.title = [info.event.title, info.timeText, meta.city, meta.venue].filter(Boolean).join('\n');
    },
    eventClick: (info) => {
      info.jsEvent.preventDefault();
      const slug = info.event.extendedProps.slug;
      if (slug) window.location.href = `prosty.html?event=${encodeURIComponent(slug)}`;
    },
    datesSet: (info) => syncUrl(info.view.currentStart),
  });
  calendar.render();
  countLabel.textContent = `${filteredEvents().length} ${pluralPl(filteredEvents().length, 'wydarzenie', 'wydarzenia', 'wydarzeń')}`;
  searchField.addEventListener('input', refreshEvents);
  categoryField.addEventListener('change', refreshEvents);
  locationField.addEventListener('change', refreshEvents);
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
      <section class="simple-controls" aria-label="Wyszukaj i filtruj wydarzenia"><label class="search-box" for="eventSearch"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"></circle><path d="m16 16 5 5"></path></svg><input id="eventSearch" type="search" placeholder="Szukaj wydarzenia lub miejscowości" autocomplete="off"><kbd>/</kbd></label><label class="range-control" for="eventRange"><span class="visually-hidden">Zakres wydarzeń</span><select id="eventRange"><option value="all">Wszystkie wydarzenia</option></select></label></section>
      <nav class="category-strip" id="categoryStrip" aria-label="Filtruj kategorię"></nav>
      <section class="mobile-layout-picker" aria-label="Wybierz układ wydarzeń na telefonie"><span class="mobile-layout-picker__label">Układ wydarzeń</span><div class="mobile-layout-picker__choices" role="group" aria-label="Układ listy na telefonie"><button type="button" data-mobile-view-choice="compact" aria-pressed="true"><span aria-hidden="true">▤</span>Kompakt</button><button type="button" data-mobile-view-choice="photos" aria-pressed="false"><span aria-hidden="true">▧</span>Zdjęcia</button><button type="button" data-mobile-view-choice="list" aria-pressed="false"><span aria-hidden="true">☷</span>Lista</button></div></section>
      <section class="results-head" aria-live="polite"><div><p class="simple-eyebrow">W Twojej okolicy</p><h2 id="resultsTitle">Najbliższe wydarzenia</h2></div><span class="results-count" id="resultsCount">Wczytywanie…</span></section><section class="simple-results" id="eventResults" aria-live="polite"></section>`;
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
  const today = todayISO();
  const matching = events
    .filter((event) => event.startDate >= today)
    .filter((event) => activeCategory === 'all' || event.category === activeCategory || (event.categories || []).includes(activeCategory))
    .filter((event) => !activeLocation || event.locationId === activeLocation)
    .filter((event) => !query || [event.title, event.city, event.venue, event.shortDescription, event.description, event.categoryMeta?.label].join(' ').toLocaleLowerCase('pl').includes(query))
    .sort((a, b) => (a.startDate || '').localeCompare(b.startDate || '') || a.title.localeCompare(b.title, 'pl'));

  resultsCount.textContent = `${matching.length} ${matching.length === 1 ? 'wydarzenie' : 'wydarzeń'}`;
  const categoryName = categories().find((item) => item.id === activeCategory)?.label;
  const locationName = locations().find((item) => item.id === activeLocation)?.name;
  resultsTitle.textContent = locationName || categoryName || 'Najbliższe wydarzenia';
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
document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-mobile-view-choice]');
  if (!button) return;
  const view = button.dataset.mobileViewChoice;
  if (!['compact', 'photos', 'list'].includes(view)) return;
  try { localStorage.setItem('kl_simple_mobile_view', view); } catch { /* pamięć przeglądarki może być wyłączona */ }
  syncView();
});
mobileQuery.addEventListener?.('change', syncView);
window.addEventListener('resize', syncView, { passive: true });
document.addEventListener('keydown', (event) => {
  if (event.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
    event.preventDefault();
    const activeSearch = document.querySelector('#eventSearch') || document.querySelector('#calendarSearch');
    activeSearch?.focus();
  }
});

syncView();
try {
  await loadData();
  // Prosty widok publikuje wyłącznie wydarzenia, które jeszcze się nie rozpoczęły.
  events = baseEvents().filter((event) => event.startDate >= todayISO());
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
