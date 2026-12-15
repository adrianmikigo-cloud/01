const STORAGE_KEY = 'kociewie.content-approval.v1';
const EXPORT_FORMAT = 'kociewie-content-approval-v1';
const DECISION_STATUSES = new Set(['pending', 'approved', 'changes', 'rejected']);
const STATUS = {
  pending: { label: 'Do decyzji', order: 0 },
  changes: { label: 'Do poprawy', order: 1 },
  outdated: { label: 'Nieaktualna decyzja', order: 2 },
  rejected: { label: 'Odrzucone', order: 3 },
  approved: { label: 'Zaakceptowane', order: 4 },
};

const $ = (selector) => document.querySelector(selector);
const statusMessage = $('#statusMessage');
const workspace = $('#workspace');
const eventList = $('#eventList');
const reviewPanel = $('#reviewPanel');
const exportButton = $('#exportButton');
const saveState = $('#saveState');

let events = [];
let reviews = Object.create(null);
let selectedId = null;
let storageReadable = true;
let storageHealthy = true;
let storageIssue = '';
const filters = { query: '', status: 'all', sort: 'date' };

const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

function safeUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return '';
  try {
    const base = globalThis.location?.href || 'https://adrianmikigo-cloud.github.io/01/www32/zatwierdzanie.html';
    const url = new URL(value.trim(), base);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

function linkHtml(value, label) {
  const url = safeUrl(value);
  if (!url) return esc(label || value || '—');
  return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label || value)} ↗</a>`;
}

function fold(value) {
  return String(value ?? '')
    .toLocaleLowerCase('pl')
    .replace(/ł/g, 'l')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function stableHash(value) {
  const text = JSON.stringify(value);
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return `fnv1a-${(hash >>> 0).toString(16).padStart(8, '0')}`;
}

function contentProjection(event) {
  return [event.title ?? null, event.shortDescription ?? null, event.description ?? null];
}

function detailsProjection(event) {
  return [
    event.startDate ?? null,
    event.endDate ?? null,
    event.startTime ?? null,
    event.endTime ?? null,
    event.timezone ?? null,
    event.category ?? null,
    Array.isArray(event.categories) ? event.categories : [],
    event.city ?? null,
    event.locationId ?? null,
    event.venue ?? null,
    event.address ?? null,
    event.lat ?? null,
    event.lng ?? null,
    event.organizer ?? null,
    event.price ?? null,
    event.isFree ?? null,
    event.familyFriendly ?? null,
    event.featured ?? null,
    event.status ?? null,
    event.ticketUrl ?? null,
    event.sourceName ?? null,
    event.sourceUrl ?? null,
    Array.isArray(event.additionalSources) ? event.additionalSources : [],
  ];
}

function mediaItems(event) {
  const items = new Map();
  const add = (image, role) => {
    const variants = typeof image === 'string'
      ? { jpg: image, webp: '', avif: '' }
      : {
          jpg: typeof image?.jpg === 'string' ? image.jpg : '',
          webp: typeof image?.webp === 'string' ? image.webp : '',
          avif: typeof image?.avif === 'string' ? image.avif : '',
        };
    const url = variants.jpg || variants.webp || variants.avif;
    if (!url) return;
    if (items.has(url)) {
      const item = items.get(url);
      if (!item.roles.includes(role)) item.roles.push(role);
      for (const format of ['jpg', 'webp', 'avif']) {
        if (!item.variants[format] && variants[format]) item.variants[format] = variants[format];
      }
      return;
    }
    items.set(url, { key: url, url, variants, roles: [role] });
  };
  add(event.image, 'main');
  if (Array.isArray(event.gallery)) event.gallery.forEach((image) => add(image, 'gallery'));
  return [...items.values()];
}

function mediaItemProjection(item) {
  return [item.url, item.variants.jpg || null, item.variants.webp || null, item.variants.avif || null, item.roles];
}

function normalizeSection(raw) {
  return {
    status: DECISION_STATUSES.has(raw?.status) ? raw.status : 'pending',
    note: typeof raw?.note === 'string' ? raw.note : '',
    reviewedAt: typeof raw?.reviewedAt === 'string' ? raw.reviewedAt : null,
    sourceHash: typeof raw?.sourceHash === 'string' ? raw.sourceHash : '',
  };
}

function normalizeMediaItem(raw) {
  return {
    status: DECISION_STATUSES.has(raw?.status) ? raw.status : 'pending',
    reviewedAt: typeof raw?.reviewedAt === 'string' ? raw.reviewedAt : null,
    sourceHash: typeof raw?.sourceHash === 'string' ? raw.sourceHash : '',
  };
}

function normalizeReview(raw) {
  const items = Object.create(null);
  if (raw?.media?.items && typeof raw.media.items === 'object' && !Array.isArray(raw.media.items)) {
    for (const [key, value] of Object.entries(raw.media.items)) {
      if (value && typeof value === 'object') items[key] = normalizeMediaItem(value);
    }
  }
  return {
    content: normalizeSection(raw?.content),
    details: normalizeSection(raw?.details),
    media: {
      note: typeof raw?.media?.note === 'string' ? raw.media.note : '',
      reviewedAt: typeof raw?.media?.reviewedAt === 'string' ? raw.media.reviewedAt : null,
      items,
    },
    updatedAt: typeof raw?.updatedAt === 'string' ? raw.updatedAt : null,
  };
}

function loadStoredReviews() {
  storageReadable = true;
  storageHealthy = true;
  storageIssue = '';
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed?.version !== 1 || !parsed.events || typeof parsed.events !== 'object' || Array.isArray(parsed.events)) {
      throw new Error('Nieprawidłowy format');
    }
    const loaded = Object.create(null);
    for (const [id, record] of Object.entries(parsed.events)) loaded[id] = normalizeReview(record);
    reviews = loaded;
  } catch {
    storageReadable = false;
    storageHealthy = false;
    storageIssue = 'Nie można odczytać zapisanych decyzji. Dane nie zostaną nadpisane. Sprawdź dostęp do localStorage i odśwież stronę.';
  }
}

function updateSaveState(text, warning = false) {
  if (!saveState) return;
  saveState.textContent = text || (!storageReadable
    ? 'Pamięć niedostępna — decyzje nie są trwałe'
    : storageHealthy
      ? 'Zapisano lokalnie · nie opublikowano'
      : 'Nie udało się zapisać — sprawdź pamięć przeglądarki');
  saveState.classList.toggle('warning', warning || !storageHealthy);
}

function saveStoredReviews() {
  if (!storageReadable) return false;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      version: 1,
      updatedAt: new Date().toISOString(),
      events: reviews,
    }));
    storageHealthy = true;
    updateSaveState();
    return true;
  } catch {
    storageHealthy = false;
    updateSaveState('Nie udało się zapisać decyzji. Nie zamykaj strony i sprawdź miejsce w pamięci przeglądarki.', true);
    return false;
  }
}

function reviewFor(event, create = false) {
  if (!reviews[event.id] && create) reviews[event.id] = normalizeReview({});
  return reviews[event.id] || null;
}

function contentView(event) {
  const stored = reviewFor(event)?.content;
  if (!stored) return { status: 'pending', note: '', reviewedAt: null, sourceHash: '' };
  const currentHash = stableHash(contentProjection(event));
  return {
    ...stored,
    status: stored.status !== 'pending' && stored.sourceHash !== currentHash ? 'outdated' : stored.status,
    currentHash,
  };
}

function detailsView(event) {
  const stored = reviewFor(event)?.details;
  if (!stored) return { status: 'pending', note: '', reviewedAt: null, sourceHash: '' };
  const currentHash = stableHash(detailsProjection(event));
  return {
    ...stored,
    status: stored.status !== 'pending' && stored.sourceHash !== currentHash ? 'outdated' : stored.status,
    currentHash,
  };
}

function mediaView(event) {
  const record = reviewFor(event);
  const items = mediaItems(event).map((item) => {
    const stored = record?.media?.items?.[item.key];
    const currentHash = stableHash(mediaItemProjection(item));
    const storedStatus = stored?.status || 'pending';
    return {
      ...item,
      status: storedStatus !== 'pending' && stored?.sourceHash !== currentHash ? 'outdated' : storedStatus,
      reviewedAt: stored?.reviewedAt || null,
      sourceHash: stored?.sourceHash || '',
      currentHash,
    };
  });
  const statuses = items.map((item) => item.status);
  let status = 'approved';
  if (!items.length) status = 'approved';
  else if (statuses.includes('outdated')) status = 'outdated';
  else if (statuses.includes('changes')) status = 'changes';
  else if (statuses.includes('pending')) status = 'pending';
  else if (statuses.every((value) => value === 'rejected')) status = 'rejected';
  else if (!statuses.includes('approved')) status = 'pending';
  return {
    status,
    items,
    note: record?.media?.note || '',
    reviewedAt: record?.media?.reviewedAt || null,
  };
}

function overallStatus(event) {
  const statuses = [contentView(event).status, mediaView(event).status, detailsView(event).status];
  if (statuses.includes('outdated')) return 'outdated';
  if (statuses.includes('rejected')) return 'rejected';
  if (statuses.includes('changes')) return 'changes';
  if (statuses.every((status) => status === 'approved')) return 'approved';
  return 'pending';
}

function hasReview(event) {
  const record = reviewFor(event);
  if (!record) return false;
  if (record.content.note.trim() || record.details.note.trim() || record.media.note.trim()) return true;
  if (contentView(event).status !== 'pending' || detailsView(event).status !== 'pending') return true;
  return mediaView(event).items.some((item) => item.status !== 'pending');
}

function formatDate(value, short = false) {
  if (!value) return 'Nie podano';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return String(value);
  const date = new Date(`${value}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat('pl-PL', short
    ? { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' }
    : { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
}

function formatDateTime(value) {
  if (!value) return 'Brak zapisanej decyzji';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat('pl-PL', {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Warsaw',
  }).format(date);
}

function dateRange(event) {
  if (!event.startDate) return 'Nie podano';
  const start = formatDate(event.startDate);
  return event.endDate && event.endDate !== event.startDate
    ? `${start} – ${formatDate(event.endDate)}`
    : start;
}

function timeRange(event) {
  if (!event.startTime && !event.endTime) return 'Nie podano';
  if (event.startTime && event.endTime) return `${event.startTime}–${event.endTime}`;
  return event.startTime || event.endTime;
}

function booleanLabel(value, yes = 'Tak', no = 'Nie') {
  if (value === true) return yes;
  if (value === false) return no;
  return 'Nie określono';
}

function statusBadge(status) {
  return `<span class="status-badge status-badge--${esc(status)}">${esc(STATUS[status]?.label || STATUS.pending.label)}</span>`;
}

function contentField(label, value, count) {
  const text = String(value ?? '').trim();
  return `<div class="content-field${text ? '' : ' content-field--empty'}">
    <h4>${esc(label)}${Number.isFinite(count) ? `<span>${count} znaków</span>` : ''}</h4>
    <p>${text ? esc(text) : 'Brak treści'}</p>
  </div>`;
}

function decisionButtons(section, current, labels) {
  const options = [
    ['approved', labels.approved],
    ['changes', labels.changes],
    ['rejected', labels.rejected],
  ];
  return `<div class="section-actions" aria-label="Decyzja: ${esc(labels.group)}">
    ${options.map(([status, label]) => `<button class="button${status === 'approved' ? ' button--primary' : status === 'rejected' ? ' button--danger' : ''}" type="button" data-section-decision data-section="${esc(section)}" data-decision="${status}" aria-pressed="${current === status}">${esc(label)}</button>`).join('')}
  </div>`;
}

function renderContentSection(event, view) {
  return `<section class="review-section" aria-labelledby="contentHeading">
    <div class="review-section__head">
      <div class="review-section__heading">
        <span class="section-number" aria-hidden="true">01</span>
        <div><h3 id="contentHeading">Treść strony</h3><p>Tytuł, zajawka i pełny opis publikowany w katalogu.</p></div>
      </div>
      ${statusBadge(view.status)}
    </div>
    <div class="content-fields">
      ${contentField('Tytuł', event.title, String(event.title ?? '').length)}
      ${contentField('Krótki opis', event.shortDescription, String(event.shortDescription ?? '').length)}
      ${contentField('Pełny opis', event.description, String(event.description ?? '').length)}
    </div>
    <label class="review-note">
      <span>Uwaga redakcyjna do treści</span>
      <textarea data-section-note="content" placeholder="Np. co poprawić przed publikacją…">${esc(view.note)}</textarea>
    </label>
    ${decisionButtons('content', view.status, {
      group: 'treść', approved: 'Zatwierdź treść', changes: 'Treść do poprawy', rejected: 'Odrzuć treść',
    })}
  </section>`;
}

function mediaPicture(item, event) {
  const jpg = safeUrl(item.variants.jpg);
  const webp = safeUrl(item.variants.webp);
  const avif = safeUrl(item.variants.avif);
  const fallback = jpg || webp || avif;
  if (!fallback) return '<div class="media-card__placeholder">Nie można wyświetlić tego adresu multimediów.</div>';
  const alt = `${item.roles.includes('main') ? 'Grafika główna' : 'Grafika z galerii'}: ${event.title}`;
  return `<picture>
    ${avif ? `<source srcset="${esc(avif)}" type="image/avif">` : ''}
    ${webp ? `<source srcset="${esc(webp)}" type="image/webp">` : ''}
    <img src="${esc(fallback)}" alt="${esc(alt)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">
  </picture>`;
}

function renderMediaCard(event, item) {
  const roles = [
    item.roles.includes('main') ? 'Grafika główna' : '',
    item.roles.includes('gallery') ? 'Galeria' : '',
  ].filter(Boolean).join(' · ');
  const options = [
    ['pending', 'Do decyzji'],
    ['approved', 'Zatwierdzone — publikuj'],
    ['changes', 'Do poprawy'],
    ['rejected', 'Odrzucone — nie publikuj'],
  ];
  const original = safeUrl(item.url);
  return `<article class="media-card">
    <div class="media-card__preview">${mediaPicture(item, event)}</div>
    <div class="media-card__body">
      <div class="media-card__top"><span class="media-role">${esc(roles)}</span></div>
      ${statusBadge(item.status)}
      <label class="media-decision">
        <span>Decyzja dla tego pliku</span>
        <select data-media-key="${esc(encodeURIComponent(item.key))}" aria-label="Decyzja dla grafiki: ${esc(event.title)}">
          ${options.map(([value, label]) => `<option value="${value}" ${item.status === value ? 'selected' : ''}>${esc(label)}</option>`).join('')}
        </select>
      </label>
      ${original ? `<a class="media-card__link" href="${esc(original)}" target="_blank" rel="noopener noreferrer">Otwórz oryginał ↗</a>` : ''}
    </div>
  </article>`;
}

function renderMediaSection(event, view) {
  const approved = view.items.filter((item) => item.status === 'approved').length;
  const rejected = view.items.filter((item) => item.status === 'rejected').length;
  const waiting = view.items.filter((item) => ['pending', 'changes', 'outdated'].includes(item.status)).length;
  return `<section class="review-section" aria-labelledby="mediaHeading">
    <div class="review-section__head">
      <div class="review-section__heading">
        <span class="section-number" aria-hidden="true">02</span>
        <div><h3 id="mediaHeading">Multimedia</h3><p>Grafika główna i galeria. Odrzucony plik nie trafi do eksportu publikacji.</p></div>
      </div>
      ${statusBadge(view.status)}
    </div>
    <p class="media-summary">${view.items.length} ${view.items.length === 1 ? 'plik' : 'plików'} · ${approved} zatwierdzone · ${waiting} do decyzji lub poprawy · ${rejected} odrzucone</p>
    ${view.items.length
      ? `<div class="media-grid">${view.items.map((item) => renderMediaCard(event, item)).join('')}</div>`
      : '<div class="empty-list">To wydarzenie nie ma grafiki głównej ani galerii.</div>'}
    <label class="review-note">
      <span>Uwaga redakcyjna do multimediów</span>
      <textarea data-media-note placeholder="Np. które zdjęcie podmienić, jaka jest jakość lub źródło…">${esc(view.note)}</textarea>
    </label>
    <div class="media-bulk-actions">
      <button class="button" type="button" data-media-bulk="approved">Zatwierdź wszystkie multimedia</button>
      <button class="button button--danger" type="button" data-media-bulk="rejected">Odrzuć wszystkie multimedia</button>
    </div>
  </section>`;
}

function textRow(label, value, wide = false) {
  const text = Array.isArray(value) ? value.filter(Boolean).join(', ') : value;
  return `<div class="detail-row${wide ? ' detail-row--wide' : ''}"><dt>${esc(label)}</dt><dd>${text === null || text === undefined || text === '' ? '—' : esc(text)}</dd></div>`;
}

function htmlRow(label, html, wide = false) {
  return `<div class="detail-row${wide ? ' detail-row--wide' : ''}"><dt>${esc(label)}</dt><dd>${html || '—'}</dd></div>`;
}

function renderDetailsSection(event, view) {
  const categories = Array.isArray(event.categories) && event.categories.length
    ? event.categories.join(', ')
    : event.category;
  const additionalSources = Array.isArray(event.additionalSources) && event.additionalSources.length
    ? event.additionalSources.map((source) => linkHtml(source?.url || source, source?.name || source?.url || source)).join('<br>')
    : '';
  return `<section class="review-section" aria-labelledby="detailsHeading">
    <div class="review-section__head">
      <div class="review-section__heading">
        <span class="section-number" aria-hidden="true">03</span>
        <div><h3 id="detailsHeading">Dane wydarzenia i linki</h3><p>Termin, miejsce, organizator, kategorie oraz źródła.</p></div>
      </div>
      ${statusBadge(view.status)}
    </div>
    <dl class="details-grid">
      ${textRow('Data', dateRange(event))}
      ${textRow('Godzina', timeRange(event))}
      ${textRow('Miejscowość', event.city)}
      ${textRow('Miejsce', event.venue)}
      ${textRow('Adres', event.address, true)}
      ${textRow('Kategorie', categories)}
      ${textRow('Organizator', event.organizer)}
      ${textRow('Cena / wstęp', event.price || (event.isFree === true ? 'Bezpłatne' : ''))}
      ${textRow('Wydarzenie rodzinne', booleanLabel(event.familyFriendly))}
      ${textRow('Status w katalogu', event.status)}
      ${textRow('Zweryfikowano', event.verifiedAt ? formatDate(event.verifiedAt) : '')}
      ${htmlRow('Źródło', linkHtml(event.sourceUrl, event.sourceName || event.sourceUrl), true)}
      ${event.ticketUrl ? htmlRow('Bilety / zapisy', linkHtml(event.ticketUrl, event.ticketUrl), true) : ''}
      ${additionalSources ? htmlRow('Dodatkowe źródła', additionalSources, true) : ''}
      ${event.dataNotes ? textRow('Notatka o danych', event.dataNotes, true) : ''}
    </dl>
    <label class="review-note">
      <span>Uwaga redakcyjna do danych i linków</span>
      <textarea data-section-note="details" placeholder="Np. sprawdź godzinę, adres albo źródło…">${esc(view.note)}</textarea>
    </label>
    ${decisionButtons('details', view.status, {
      group: 'dane', approved: 'Zatwierdź dane', changes: 'Dane do poprawy', rejected: 'Odrzuć dane',
    })}
  </section>`;
}

function latestReviewTimestamp(event) {
  const record = reviewFor(event);
  if (!record) return null;
  const values = [
    record.updatedAt,
    record.content.reviewedAt,
    record.details.reviewedAt,
    record.media.reviewedAt,
    ...Object.values(record.media.items).map((item) => item.reviewedAt),
  ].filter(Boolean);
  return values.sort().at(-1) || null;
}

function renderReview() {
  const event = events.find((item) => item.id === selectedId);
  if (!event) {
    reviewPanel.innerHTML = '<div class="placeholder"><h2>Wybierz wydarzenie</h2><p>Otwórz pozycję z kolejki, aby sprawdzić treść, multimedia i dane.</p></div>';
    return;
  }
  const content = contentView(event);
  const media = mediaView(event);
  const details = detailsView(event);
  const overall = overallStatus(event);
  const publicUrl = `prosty.html?event=${encodeURIComponent(event.slug || event.id)}`;
  reviewPanel.innerHTML = `<article class="review-card">
    <header class="review-header">
      <div>
        ${statusBadge(overall)}
        <h2>${esc(event.title || 'Bez tytułu')}</h2>
        <p>${esc(dateRange(event))} · ${esc(event.city || 'Brak miejscowości')} · ${media.items.length} ${media.items.length === 1 ? 'multimedium' : 'multimediów'}</p>
        <code class="review-id">${esc(event.id)}</code>
      </div>
      <div class="review-header__actions">
        <a class="button" href="${esc(publicUrl)}" target="_blank" rel="noopener noreferrer">Podgląd publiczny ↗</a>
        ${safeUrl(event.sourceUrl) ? `<a class="button" href="${esc(safeUrl(event.sourceUrl))}" target="_blank" rel="noopener noreferrer">Źródło ↗</a>` : ''}
      </div>
    </header>
    ${overall === 'outdated'
      ? '<div class="stale-notice"><strong>Katalog zmienił się po ostatniej decyzji.</strong><br>Sprawdź ponownie oznaczone obszary i zatwierdź ich aktualną wersję. Pozostałe decyzje pozostają zachowane.</div>'
      : ''}
    <div class="global-actions" aria-label="Decyzja dla całego wydarzenia">
      <button class="button button--primary" type="button" data-global-decision="approved">Zatwierdź cały wpis</button>
      <button class="button" type="button" data-global-decision="changes">Cały wpis do poprawy</button>
      <button class="button button--danger" type="button" data-global-decision="rejected">Odrzuć cały wpis</button>
      <p class="global-actions__help">„Zatwierdź cały wpis” zachowuje wcześniejsze odrzucenia pojedynczych grafik. Multimedia i tak można ocenić osobno.</p>
    </div>
    ${renderContentSection(event, content)}
    ${renderMediaSection(event, media)}
    ${renderDetailsSection(event, details)}
    <footer class="review-footer">
      <p>Ostatnia decyzja: ${esc(formatDateTime(latestReviewTimestamp(event)))}<br>Eksport nie publikuje zmian.</p>
      <button class="button button--quiet" type="button" data-reset-event>Wyczyść decyzje tego wpisu</button>
    </footer>
  </article>`;
}

function filteredEvents() {
  const query = fold(filters.query.trim());
  const result = events.filter((event) => {
    if (filters.status !== 'all' && overallStatus(event) !== filters.status) return false;
    if (!query) return true;
    return [event.title, event.city, event.venue, event.id, event.slug].some((value) => fold(value).includes(query));
  });
  const statusOrder = (event) => STATUS[overallStatus(event)]?.order ?? 0;
  result.sort((a, b) => {
    if (filters.sort === 'title') return String(a.title).localeCompare(String(b.title), 'pl');
    if (filters.sort === 'status') {
      return statusOrder(a) - statusOrder(b)
        || String(a.startDate || '9999').localeCompare(String(b.startDate || '9999'))
        || String(a.title).localeCompare(String(b.title), 'pl');
    }
    return String(a.startDate || '9999-12-31').localeCompare(String(b.startDate || '9999-12-31'))
      || String(a.title).localeCompare(String(b.title), 'pl');
  });
  return result;
}

function renderSummary() {
  const statuses = events.map((event) => overallStatus(event));
  const approved = statuses.filter((status) => status === 'approved').length;
  const pendingMedia = events.reduce((sum, event) => sum
    + mediaView(event).items.filter((item) => ['pending', 'outdated'].includes(item.status)).length, 0);
  $('#statTotal').textContent = String(events.length);
  $('#statPending').textContent = String(statuses.filter((status) => status === 'pending').length);
  $('#statApproved').textContent = String(approved);
  $('#statAttention').textContent = String(statuses.filter((status) => ['changes', 'outdated'].includes(status)).length);
  $('#statRejected').textContent = String(statuses.filter((status) => status === 'rejected').length);
  $('#statMedia').textContent = String(pendingMedia);
  const percent = events.length ? Math.round((approved / events.length) * 100) : 0;
  $('#progressPercent').textContent = `${percent}%`;
  $('#approvalProgress').value = String(percent);
  $('#approvalProgress').textContent = `${percent}%`;
  const reviewed = events.filter(hasReview).length;
  exportButton.disabled = reviewed === 0 || !storageHealthy;
  exportButton.textContent = reviewed ? `Eksportuj raport decyzji (${reviewed}) ↓` : 'Eksportuj raport decyzji ↓';
}

function renderList() {
  const visible = filteredEvents();
  $('#resultCount').textContent = `Pokazano ${visible.length} z ${events.length} wydarzeń`;
  if (!visible.length) {
    eventList.innerHTML = '<p class="empty-list">Brak wydarzeń dla tych filtrów.</p>';
    return;
  }
  eventList.innerHTML = visible.map((event) => {
    const overall = overallStatus(event);
    const content = contentView(event).status;
    const media = mediaView(event).status;
    const details = detailsView(event).status;
    return `<button class="queue-item${event.id === selectedId ? ' active' : ''}" type="button" data-event-id="${esc(event.id)}" ${event.id === selectedId ? 'aria-current="true"' : ''}>
      <span class="queue-item__top">
        ${statusBadge(overall)}
        <time class="queue-item__date" datetime="${esc(event.startDate || '')}">${esc(formatDate(event.startDate, true))}</time>
      </span>
      <strong class="queue-item__title">${esc(event.title || 'Bez tytułu')}</strong>
      <span class="queue-item__place">${esc(event.city || 'Brak miejscowości')} · ${mediaItems(event).length} multimedia</span>
      <span class="mini-statuses">
        <span class="mini-status mini-status--${esc(content)}" title="Treść: ${esc(STATUS[content].label)}">Treść</span>
        <span class="mini-status mini-status--${esc(media)}" title="Multimedia: ${esc(STATUS[media].label)}">Media</span>
        <span class="mini-status mini-status--${esc(details)}" title="Dane: ${esc(STATUS[details].label)}">Dane</span>
      </span>
    </button>`;
  }).join('');
}

function renderAll() {
  renderSummary();
  renderList();
  renderReview();
}

function touchSection(event, section, status) {
  const record = reviewFor(event, true);
  const now = new Date().toISOString();
  const projection = section === 'content' ? contentProjection(event) : detailsProjection(event);
  record[section] = {
    ...record[section],
    status,
    reviewedAt: now,
    sourceHash: stableHash(projection),
  };
  record.updatedAt = now;
}

function setSectionDecision(event, section, status) {
  if (!['content', 'details'].includes(section) || !DECISION_STATUSES.has(status)) return;
  touchSection(event, section, status);
  saveStoredReviews();
  renderAll();
}

function setMediaDecision(event, key, status) {
  if (!DECISION_STATUSES.has(status)) return;
  const item = mediaItems(event).find((candidate) => candidate.key === key);
  if (!item) return;
  const record = reviewFor(event, true);
  const now = new Date().toISOString();
  record.media.items[key] = {
    status,
    reviewedAt: now,
    sourceHash: stableHash(mediaItemProjection(item)),
  };
  record.media.reviewedAt = now;
  record.updatedAt = now;
  saveStoredReviews();
  renderAll();
}

function setAllMedia(event, status) {
  if (!['approved', 'rejected'].includes(status)) return;
  const record = reviewFor(event, true);
  const now = new Date().toISOString();
  for (const item of mediaItems(event)) {
    record.media.items[item.key] = {
      status,
      reviewedAt: now,
      sourceHash: stableHash(mediaItemProjection(item)),
    };
  }
  record.media.reviewedAt = now;
  record.updatedAt = now;
  saveStoredReviews();
  renderAll();
}

function setGlobalDecision(event, decision) {
  if (!['approved', 'changes', 'rejected'].includes(decision)) return;
  const record = reviewFor(event, true);
  touchSection(event, 'content', decision);
  touchSection(event, 'details', decision);
  const now = new Date().toISOString();
  for (const item of mediaItems(event)) {
    const existing = record.media.items[item.key];
    if (decision === 'approved' && existing?.status === 'rejected') continue;
    record.media.items[item.key] = {
      status: decision === 'approved' ? 'approved' : decision === 'rejected' ? 'rejected' : 'changes',
      reviewedAt: now,
      sourceHash: stableHash(mediaItemProjection(item)),
    };
  }
  record.media.reviewedAt = now;
  record.updatedAt = now;
  saveStoredReviews();
  renderAll();
}

function resetEventReview(event) {
  delete reviews[event.id];
  saveStoredReviews();
  renderAll();
}

function updateNote(event, section, value) {
  const record = reviewFor(event, true);
  const now = new Date().toISOString();
  if (section === 'media') record.media.note = value;
  else if (['content', 'details'].includes(section)) record[section].note = value;
  else return;
  record.updatedAt = now;
  saveStoredReviews();
  renderSummary();
}

function exportDetails(event) {
  return {
    startDate: event.startDate ?? null,
    endDate: event.endDate ?? null,
    startTime: event.startTime ?? null,
    endTime: event.endTime ?? null,
    timezone: event.timezone ?? null,
    category: event.category ?? null,
    categories: Array.isArray(event.categories) ? event.categories : [],
    city: event.city ?? null,
    locationId: event.locationId ?? null,
    venue: event.venue ?? null,
    address: event.address ?? null,
    lat: event.lat ?? null,
    lng: event.lng ?? null,
    organizer: event.organizer ?? null,
    price: event.price ?? null,
    isFree: event.isFree ?? null,
    familyFriendly: event.familyFriendly ?? null,
    featured: event.featured ?? null,
    status: event.status ?? null,
    ticketUrl: event.ticketUrl ?? null,
    sourceName: event.sourceName ?? null,
    sourceUrl: event.sourceUrl ?? null,
    additionalSources: Array.isArray(event.additionalSources) ? event.additionalSources : [],
  };
}

function buildExport() {
  const records = events.filter(hasReview).map((event) => {
    const content = contentView(event);
    const media = mediaView(event);
    const details = detailsView(event);
    return {
      id: event.id,
      slug: event.slug,
      title: event.title,
      sourceUrl: event.sourceUrl ?? null,
      status: overallStatus(event),
      content: {
        status: content.status,
        reviewedAt: content.reviewedAt,
        sourceHash: content.sourceHash || null,
        note: content.note,
        fields: {
          title: event.title ?? null,
          shortDescription: event.shortDescription ?? null,
          description: event.description ?? null,
        },
      },
      media: {
        status: media.status,
        reviewedAt: media.reviewedAt,
        note: media.note,
        items: media.items.map((item) => ({
          key: item.key,
          url: item.url,
          variants: item.variants,
          roles: item.roles,
          status: item.status,
          reviewedAt: item.reviewedAt,
          sourceHash: item.sourceHash || null,
        })),
      },
      details: {
        status: details.status,
        reviewedAt: details.reviewedAt,
        sourceHash: details.sourceHash || null,
        note: details.note,
        fields: exportDetails(event),
      },
    };
  });
  const statuses = events.map(overallStatus);
  return {
    format: EXPORT_FORMAT,
    version: 1,
    generatedAt: new Date().toISOString(),
    source: 'data/events.json',
    autoPublish: false,
    instructions: 'Raport roboczy do ręcznej weryfikacji. Nie nadpisuje data/events.json. Publikuj wyłącznie pozycje o statusie approved i ponownie sprawdź je przed wdrożeniem.',
    summary: {
      catalogEvents: events.length,
      reviewedEvents: records.length,
      approved: statuses.filter((status) => status === 'approved').length,
      pending: statuses.filter((status) => status === 'pending').length,
      changes: statuses.filter((status) => status === 'changes').length,
      rejected: statuses.filter((status) => status === 'rejected').length,
      outdated: statuses.filter((status) => status === 'outdated').length,
    },
    events: records,
  };
}

function downloadExport() {
  if (!storageHealthy || exportButton.disabled) return;
  const report = buildExport();
  if (!report.events.length) return;
  const json = `${JSON.stringify(report, null, 2)}\n`;
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const date = new Date().toISOString().slice(0, 10);
  anchor.href = url;
  anchor.download = `kociewie-akceptacja-${date}.json`;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  updateSaveState(`Pobrano raport: ${report.events.length} ${report.events.length === 1 ? 'wpis' : 'wpisów'} · nic nie opublikowano`);
}

async function loadEvents() {
  let lastError;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const suffix = attempt ? `?retry=${Date.now()}-${attempt}` : '';
      const response = await fetch(`./data/events.json${suffix}`, { cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error('Nieprawidłowa struktura events.json');
      return data;
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error('Nie udało się pobrać events.json');
}

function showLoadError(error) {
  statusMessage.hidden = false;
  statusMessage.className = 'status-message warning';
  statusMessage.textContent = `Nie udało się wczytać katalogu: ${error.message}. Lokalne decyzje pozostają bez zmian.`;
  const retry = document.createElement('button');
  retry.type = 'button';
  retry.className = 'button';
  retry.textContent = 'Spróbuj ponownie';
  retry.addEventListener('click', () => init());
  statusMessage.append(' ', retry);
}

async function init() {
  loadStoredReviews();
  try {
    events = await loadEvents();
    if (!events.length) throw new Error('Katalog nie zawiera wydarzeń');
    if (!events.some((event) => event.id === selectedId)) selectedId = events[0].id;
    workspace.hidden = false;
    if (storageIssue) {
      statusMessage.hidden = false;
      statusMessage.className = 'status-message warning';
      statusMessage.textContent = storageIssue;
    } else {
      statusMessage.hidden = true;
    }
    updateSaveState();
    renderAll();
  } catch (error) {
    workspace.hidden = true;
    showLoadError(error);
  }
}

eventList.addEventListener('click', (event) => {
  const button = event.target.closest('[data-event-id]');
  if (!button) return;
  selectedId = button.dataset.eventId;
  renderList();
  renderReview();
  if (globalThis.matchMedia?.('(max-width: 850px)').matches) {
    reviewPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
});

$('#searchInput').addEventListener('input', (event) => {
  filters.query = event.target.value;
  renderList();
});
$('#statusFilter').addEventListener('change', (event) => {
  filters.status = event.target.value;
  renderList();
});
$('#sortSelect').addEventListener('change', (event) => {
  filters.sort = event.target.value;
  renderList();
});
exportButton.addEventListener('click', downloadExport);

reviewPanel.addEventListener('click', (event) => {
  const current = events.find((item) => item.id === selectedId);
  if (!current) return;
  const sectionButton = event.target.closest('[data-section-decision]');
  if (sectionButton) {
    setSectionDecision(current, sectionButton.dataset.section, sectionButton.dataset.decision);
    return;
  }
  const globalButton = event.target.closest('[data-global-decision]');
  if (globalButton) {
    setGlobalDecision(current, globalButton.dataset.globalDecision);
    return;
  }
  const mediaButton = event.target.closest('[data-media-bulk]');
  if (mediaButton) {
    setAllMedia(current, mediaButton.dataset.mediaBulk);
    return;
  }
  if (event.target.closest('[data-reset-event]')) {
    const accepted = globalThis.confirm?.('Usunąć wszystkie decyzje i uwagi dla tego wydarzenia?') ?? true;
    if (accepted) resetEventReview(current);
  }
});

reviewPanel.addEventListener('change', (event) => {
  const select = event.target.closest('select[data-media-key]');
  if (!select) return;
  const current = events.find((item) => item.id === selectedId);
  if (!current) return;
  try {
    setMediaDecision(current, decodeURIComponent(select.dataset.mediaKey), select.value);
  } catch {
    updateSaveState('Nie rozpoznano wybranego pliku multimedialnego.', true);
  }
});

reviewPanel.addEventListener('input', (event) => {
  const current = events.find((item) => item.id === selectedId);
  if (!current) return;
  const sectionNote = event.target.closest('textarea[data-section-note]');
  if (sectionNote) {
    updateNote(current, sectionNote.dataset.sectionNote, sectionNote.value);
    return;
  }
  const mediaNote = event.target.closest('textarea[data-media-note]');
  if (mediaNote) updateNote(current, 'media', mediaNote.value);
});

init();