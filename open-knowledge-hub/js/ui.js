import { state } from './state.js';
import { categoryName } from './data/categories.js';
import { licenseBadges } from './data/licenses.js';
import { answerLabel, escapeHtml, formatDate, safeUrl, truncate } from './utils.js';

const ICONS = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/>',
  layers: '<path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
  video: '<rect x="3" y="5" width="13" height="14" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
  audio: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  library: '<path d="M4 3v18M8 3v18M12 3v18M16 3l5 17"/>',
  archive: '<rect x="3" y="3" width="18" height="5" rx="1"/><path d="M5 8v12h14V8M9 12h6"/>',
  flask: '<path d="M9 3h6M10 3v6l-6 10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2L14 9V3M8 14h8"/>',
  database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5M3 12c0 1.7 4 3 9 3s9-1.3 9-3"/>',
  map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6ZM9 3v15M15 6v15"/>',
  code: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
  palette: '<circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2a10 10 0 1 0 0 20c2 0 2.5-1.5 1.5-3s0-3 2-3h2a4.5 4.5 0 0 0 4.5-4.5C22 5.5 17.5 2 12 2Z"/>',
  sparkles: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3ZM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5L16 8Z"/>',
  shield: '<path d="M12 2 3 6v6c0 5 4 9 9 10 5-1 9-5 9-10V6l-9-4Z"/><path d="m9 12 2 2 4-4"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V4h8v3M3 12h18M10 12v2h4v-2"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21h-4v-.1A1.7 1.7 0 0 0 9 19.4a1.7 1.7 0 0 0-1.9.3l-.1.1-2.8-2.8.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3.1 14H3v-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1 2.8-2.8.1.1A1.7 1.7 0 0 0 9 4.6 1.7 1.7 0 0 0 10 3.1V3h4v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1 2.8 2.8-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.5 1h.1v4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
  star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  external: '<path d="M14 3h7v7M21 3l-9 9"/><path d="M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 21h16"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  alert: '<path d="m12 3 10 18H2L12 3Z"/><path d="M12 9v4M12 17h.01"/>',
  filter: '<path d="M3 5h18l-7 8v6l-4 2v-8L3 5Z"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  upload: '<path d="M12 16V4m-5 5 5-5 5 5M4 20h16"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
  trash: '<path d="M3 6h18M8 6V3h8v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/>',
  edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4L16.5 3.5Z"/>',
  link: '<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2"/>',
  refresh: '<path d="M20 7v5h-5M4 17v-5h5"/><path d="M6 7a7 7 0 0 1 12-2l2 2M4 17l2 2a7 7 0 0 0 12-2"/>',
  play: '<path d="m8 5 11 7-11 7V5Z"/>',
  bot: '<rect x="3" y="7" width="18" height="13" rx="3"/><path d="M12 3v4M8 12h.01M16 12h.01M8 16h8"/>',
  tag: '<path d="M20 13 13 20 3 10V3h7l10 10Z"/><circle cx="7.5" cy="7.5" r="1"/>',
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',
  github: '<path d="M9 19c-4 1-4-2-6-2m12 5v-4a3.5 3.5 0 0 0-1-3c3 0 6-2 6-6a5 5 0 0 0-1-3 5 5 0 0 0 0-3s-2 0-4 2a13 13 0 0 0-6 0C7 1 5 1 5 1a5 5 0 0 0 0 3 5 5 0 0 0-1 3c0 4 3 6 6 6a3.5 3.5 0 0 0-1 3v4"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  print: '<path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="7"/>',
  save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12l4 4v12a2 2 0 0 1-2 2Z"/><path d="M7 3v6h10V3M7 21v-8h10v8"/>',
  more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>'
};

export function icon(name, size = 18) {
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.file}</svg>`;
}

export function badge(label, tone = 'neutral') {
  return `<span class="badge badge--${escapeHtml(tone)}">${escapeHtml(label)}</span>`;
}

export function licenseBadgeList(license, compact = true) {
  const badges = licenseBadges(license);
  return `<div class="badge-list">${badges.slice(0, compact ? 3 : 10).map((item) => badge(item.label, item.tone)).join('')}</div>`;
}

export function statCard(label, value, iconName, tone = '') {
  return `<article class="stat-card ${tone}"><div class="stat-card__icon">${icon(iconName, 20)}</div><div><strong>${escapeHtml(value)}</strong><span>${escapeHtml(label)}</span></div></article>`;
}

export function pageHeader(eyebrow, title, description = '', actions = '') {
  return `<header class="page-header"><div><p class="eyebrow">${escapeHtml(eyebrow)}</p><h1>${escapeHtml(title)}</h1>${description ? `<p class="page-header__desc">${escapeHtml(description)}</p>` : ''}</div>${actions ? `<div class="page-header__actions">${actions}</div>` : ''}</header>`;
}

export function sectionHeader(title, description = '', action = '') {
  return `<div class="section-header"><div><h2>${escapeHtml(title)}</h2>${description ? `<p>${escapeHtml(description)}</p>` : ''}</div>${action}</div>`;
}

export function emptyState(title, description = '', action = '', iconName = 'search') {
  return `<div class="empty-state"><div class="empty-state__icon">${icon(iconName, 30)}</div><h3>${escapeHtml(title)}</h3>${description ? `<p>${escapeHtml(description)}</p>` : ''}${action}</div>`;
}

export function sourceCard(resource) {
  const url = safeUrl(resource.url);
  const favorite = state.isFavorite(resource.id);
  const categories = (resource.categories || []).slice(0, 2).map((id) => badge(categoryName(id))).join('');
  return `<article class="source-card" data-resource-card="${escapeHtml(resource.id)}">
    <div class="source-card__top">
      <div class="source-card__mark">${icon(resource.categories?.[0] === 'ai' ? 'sparkles' : resource.categories?.[0] === 'images' ? 'image' : resource.categories?.[0] === 'geo' ? 'map' : 'book', 20)}</div>
      <div class="badge-list">${resource.api ? badge('API', 'info') : badge('KATALOG')} ${categories}</div>
      <button class="icon-button ${favorite ? 'is-favorite' : ''}" data-action="favorite" data-resource-id="${escapeHtml(resource.id)}" aria-label="${favorite ? 'Usuń z ulubionych' : 'Dodaj do ulubionych'}" title="Ulubione">${icon('star', 17)}</button>
    </div>
    <button class="source-card__title" data-action="resource" data-resource-id="${escapeHtml(resource.id)}">${escapeHtml(resource.name)}</button>
    <p class="source-card__desc">${escapeHtml(truncate(resource.description || '', 165))}</p>
    <div class="source-card__meta">${badge(resource.license?.short || 'Unknown', resource.license?.verified ? 'success' : 'warning')} ${resource.auth ? badge(resource.auth, 'neutral') : ''}</div>
    <div class="source-card__footer">
      <span>${escapeHtml(resource.subcategory || resource.sourceName || resource.publisher || 'Zasób')}</span>
      <div>${url ? `<a class="icon-button" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" aria-label="Otwórz źródło" title="Otwórz źródło">${icon('external', 16)}</a>` : ''}<button class="icon-button" data-action="resource" data-resource-id="${escapeHtml(resource.id)}" aria-label="Szczegóły" title="Szczegóły">${icon('arrow', 16)}</button></div>
    </div>
  </article>`;
}

export function resultCard(resource) {
  const url = safeUrl(resource.url);
  const thumbnail = safeUrl(resource.thumbnail);
  const favorite = state.isFavorite(resource.id);
  return `<article class="result-card">
    ${thumbnail ? `<div class="result-card__media"><img src="${escapeHtml(thumbnail)}" alt="" loading="lazy" referrerpolicy="no-referrer" /></div>` : `<div class="result-card__media result-card__media--empty">${icon(resource.categories?.includes('science') ? 'flask' : resource.categories?.includes('books') ? 'book' : resource.categories?.includes('ai') ? 'sparkles' : 'file', 30)}</div>`}
    <div class="result-card__body">
      <div class="result-card__top"><span class="result-card__source">${escapeHtml(resource.sourceName || resource.publisher || 'Wynik zewnętrzny')}</span><button class="icon-button ${favorite ? 'is-favorite' : ''}" data-action="favorite" data-resource-id="${escapeHtml(resource.id)}" aria-label="Ulubione">${icon('star', 16)}</button></div>
      <button class="result-card__title" data-action="resource" data-resource-id="${escapeHtml(resource.id)}">${escapeHtml(resource.name)}</button>
      <p>${escapeHtml(truncate(resource.description || '', 150))}</p>
      <div class="result-card__license">${badge(resource.license?.short || 'Unknown', resource.license?.verified ? 'success' : 'warning')}${resource.year ? badge(resource.year) : ''}</div>
      <div class="result-card__actions">${url ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="text-link">Otwórz źródło ${icon('external', 14)}</a>` : ''}<button class="text-link" data-action="resource" data-resource-id="${escapeHtml(resource.id)}">Szczegóły ${icon('arrow', 14)}</button></div>
    </div>
  </article>`;
}

export function resourceFacts(resource) {
  const license = resource.license || {};
  const facts = [
    ['Kategoria', (resource.categories || []).map(categoryName).join(', ') || '—'],
    ['Typ', resource.type || '—'], ['Język', resource.language || '—'], ['Format', (resource.format || []).join(', ') || '—'],
    ['Autor', resource.author || '—'], ['Wydawca', resource.publisher || resource.sourceName || '—'], ['Rok', resource.year || '—'],
    ['Rozdzielczość', resource.resolution || '—'], ['API', resource.api ? resource.apiName || 'Tak' : 'Brak'],
    ['Autoryzacja', resource.auth || '—'], ['Koszt', resource.cost || '—'], ['Limity', resource.limits || '—'],
    ['Licencja', license.name || 'Nieznana'], ['Zakres licencji', resource.licenseScope || license.scope || '—'],
    ['Użytek komercyjny', answerLabel(license.commercial)], ['Modyfikacje', answerLabel(license.modification)],
    ['Atrybucja', answerLabel(license.attribution)], ['Redystrybucja', answerLabel(license.redistribution)],
    ['Ostatnia weryfikacja', resource.lastVerified ? formatDate(resource.lastVerified) : 'Nie testowano'],
    ['Data katalogu', resource.catalogDate ? formatDate(resource.catalogDate) : '—']
  ];
  return `<dl class="facts-grid">${facts.map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value || '—')}</dd></div>`).join('')}</dl>`;
}

export function openModal({ title, body, footer = '', wide = false }) {
  let dialog = document.getElementById('appModal');
  if (!dialog) {
    dialog = document.createElement('dialog');
    dialog.id = 'appModal';
    dialog.className = 'modal';
    dialog.innerHTML = `<div class="modal__panel"><header class="modal__header"><h2 id="modalTitle"></h2><button class="icon-button" data-action="close-modal" aria-label="Zamknij">${icon('x', 20)}</button></header><div class="modal__body" id="modalBody"></div>${footer ? '<footer class="modal__footer" id="modalFooter"></footer>' : ''}</div>`;
    document.body.append(dialog);
  }
  dialog.className = `modal ${wide ? 'modal--wide' : ''}`;
  dialog.querySelector('#modalTitle').textContent = title;
  dialog.querySelector('#modalBody').innerHTML = body;
  const footerElement = dialog.querySelector('#modalFooter');
  if (footerElement) footerElement.innerHTML = footer;
  if (!dialog.open) dialog.showModal();
  return dialog;
}

export function closeModal() {
  const dialog = document.getElementById('appModal');
  if (dialog?.open) dialog.close();
}

export function toast(message, tone = 'success') {
  let container = document.getElementById('toastRegion');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastRegion';
    container.className = 'toast-region';
    container.setAttribute('aria-live', 'polite');
    document.body.append(container);
  }
  const item = document.createElement('div');
  item.className = `toast toast--${tone}`;
  item.innerHTML = `${icon(tone === 'danger' ? 'alert' : tone === 'info' ? 'info' : 'check', 18)}<span>${escapeHtml(message)}</span>`;
  container.append(item);
  setTimeout(() => item.remove(), 4200);
}

export function confirmAction(title, message, confirmLabel = 'Potwierdź', tone = 'danger') {
  return new Promise((resolve) => {
    const dialog = openModal({
      title,
      body: `<p class="confirm-message">${escapeHtml(message)}</p>`,
      footer: `<button class="button button--ghost" data-action="confirm-cancel">Anuluj</button><button class="button button--${tone}" data-action="confirm-ok">${escapeHtml(confirmLabel)}</button>`
    });
    dialog.dataset.confirm = 'true';
    dialog.addEventListener('close', () => {
      if (dialog.dataset.confirm === 'true') {
        dialog.dataset.confirm = 'resolved';
        resolve(false);
      }
    }, { once: true });
    dialog.querySelector('[data-action="confirm-ok"]').addEventListener('click', () => {
      dialog.dataset.confirm = 'resolved';
      resolve(true);
      dialog.close();
    }, { once: true });
    dialog.querySelector('[data-action="confirm-cancel"]').addEventListener('click', () => {
      dialog.dataset.confirm = 'resolved';
      resolve(false);
      dialog.close();
    }, { once: true });
  });
}
