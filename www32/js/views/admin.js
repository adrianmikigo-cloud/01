/**
 * KOCIEWIE LIVE — statyczne narzędzie redakcyjne.
 * Brak backendu: szkice wydarzeń zapisują się w localStorage, eksportują do JSON
 * i można je wkleić do data/events.json. Panel NIE publikuje danych sam.
 */

import { icon } from '../core/icons.js';
import { esc } from '../core/dom.js';
import { link, setDocumentMeta } from '../core/router.js';
import { allEvents, categories, locations, getConfig, getSiteUrl, sources, news } from '../core/data.js';
import { pageHead } from '../components/pagehead.js';
import { toast } from '../components/toast.js';
import { refreshReveals } from '../core/motion.js';
import { getDrafts, saveDraft, removeDraft, clearDrafts } from '../core/store.js';
import { downloadFile, todayISO, slugify } from '../core/format.js';
import { findEventDuplicates } from '../core/duplicates.js';

function healthChecks() {
  const events = allEvents();
  const ids = new Set();
  const slugs = new Set();
  const duplicates = [];
  const missingSource = [];
  const missingCoords = [];
  const missingTime = [];
  events.forEach((event) => {
    if (ids.has(event.id)) duplicates.push(event.id);
    ids.add(event.id);
    if (slugs.has(event.slug)) duplicates.push(event.slug);
    slugs.add(event.slug);
    if (!event.sourceUrl) missingSource.push(event.title);
    if (!Number.isFinite(event.lat) || !Number.isFinite(event.lng)) missingCoords.push(event.title);
    if (!event.startTime) missingTime.push(event.title);
  });
  return {
    total: events.length,
    duplicates,
    missingSource,
    missingCoords,
    missingTime,
    upcoming: events.filter((event) => event.phase === 'upcoming' || event.phase === 'ongoing').length,
  };
}

function listBlock(title, items, limit = 4) {
  if (!items.length) return '';
  return `<div class="health-item">
    <strong>${esc(title)}: ${items.length}</strong>
    <span class="muted">${items.slice(0, limit).map((item) => esc(item)).join(' · ')}${items.length > limit ? ` … +${items.length - limit}` : ''}</span>
  </div>`;
}

function draftCard(draft) {
  return `<article class="draft-card" data-draft="${esc(draft.slug)}">
    <div class="draft-card__head">
      <div>
        <span class="eyebrow">Szkic lokalny · ${esc(draft.startDate || 'brak daty')}</span>
        <h3>${esc(draft.title)}</h3>
      </div>
      <span class="badge">${esc(draft.city || 'brak miejsca')}</span>
    </div>
    <div class="draft-card__actions">
      <button class="btn btn--outline btn--sm" type="button" data-copy-draft="${esc(draft.slug)}">${icon('link')} Kopiuj JSON</button>
      <button class="btn btn--ghost btn--sm" type="button" data-remove-draft="${esc(draft.slug)}">${icon('trash')} Usuń</button>
    </div>
    <pre class="draft-card__json">${esc(JSON.stringify(draft, null, 2))}</pre>
  </article>`;
}

const SCRAPE_REVIEW_KEY = 'kl_scrape_review_v1';
const SCRAPE_FILTERS = [
  { id: 'pending', label: 'Do sprawdzenia' },
  { id: 'approved', label: 'Zaakceptowane' },
  { id: 'rejected', label: 'Odrzucone' },
  { id: 'all', label: 'Wszystkie' },
];

function loadScrapeQueue() {
  try {
    const parsed = JSON.parse(localStorage.getItem(SCRAPE_REVIEW_KEY) || '[]');
    if (!Array.isArray(parsed)) return [];
    const safe = normaliseScrapeQueue({ candidates: parsed });
    return safe.map((candidate, index) => ({
      ...candidate,
      reviewStatus: ['pending', 'approved', 'rejected'].includes(parsed[index]?.reviewStatus) ? parsed[index].reviewStatus : 'pending',
    }));
  } catch { return []; }
}

function saveScrapeQueue(candidates) {
  try { localStorage.setItem(SCRAPE_REVIEW_KEY, JSON.stringify(candidates.slice(0, 500))); return true; }
  catch { return false; }
}

function scrapeLink(value) {
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && !url.username && !url.password && url.href.length <= 2048) return url.href;
  } catch { /* pomiń błędny adres */ }
  return '';
}

function normaliseScrapeQueue(payload) {
  if (!payload || !Array.isArray(payload.candidates)) throw new Error('W pliku nie ma tablicy candidates.');
  return payload.candidates.slice(0, 500).map((item, index) => {
    if (!item || typeof item !== 'object') throw new Error(`Kandydat ${index + 1} ma nieprawidłowy format.`);
    const candidateId = String(item.candidateId || '').trim();
    const title = String(item.title || '').trim();
    const sourceUrl = scrapeLink(item.sourceUrl);
    if (!candidateId || !title || !sourceUrl) throw new Error(`Kandydat ${index + 1} wymaga identyfikatora, tytułu i linku HTTPS.`);
    return {
      candidateId,
      title: title.slice(0, 300),
      sourceId: String(item.sourceId || '').slice(0, 100),
      sourceName: String(item.sourceName || 'Nieznane źródło').slice(0, 180),
      sourceUrl,
      description: String(item.description || '').slice(0, 6000),
      detailError: String(item.detailError || '').slice(0, 240),
      downloads: Array.isArray(item.downloads) ? item.downloads.slice(0, 12).map(entry => ({
        url: scrapeLink(entry?.url),
        file: /^images\/[a-z0-9-]+\.(jpg|webp|avif|png)$/.test(entry?.file) ? entry.file : '',
        error: String(entry?.error || '').slice(0, 180),
      })) : [],
      eventSlug: String(item.eventSlug || '').slice(0, 200),
      catalogEventId: String(item.catalogEventId || '').slice(0, 200),
      updateExistingEvent: item.updateExistingEvent === true,
      address: String(item.address || '').slice(0, 300),
      organizer: String(item.organizer || '').slice(0, 240),
      price: String(item.price || '').slice(0, 100),
      ticketUrl: scrapeLink(item.ticketUrl),
      images: Array.isArray(item.images) ? [...new Set(item.images.map(scrapeLink).filter(Boolean))].slice(0, 12) : [],
      startDate: String(item.startDate || '').slice(0, 40),
      startTime: String(item.startTime || '').slice(0, 20),
      endDate: String(item.endDate || '').slice(0, 40),
      endTime: String(item.endTime || '').slice(0, 20),
      publishedAt: String(item.publishedAt || '').slice(0, 50),
      venue: String(item.venue || '').slice(0, 240),
      missing: Array.isArray(item.missing) ? item.missing.slice(0, 20).map((value) => String(value).slice(0, 80)) : [],
      isDemo: item.isDemo === true,
      manualEdited: item.manualEdited === true,
      reviewStatus: 'pending',
    };
  });
}

function scrapeReviewCard(candidate) {
  const labels = { pending: 'Do sprawdzenia', approved: 'Zaakceptowane', rejected: 'Odrzucone' };
  const date = [candidate.startDate, candidate.startTime].filter(Boolean).join(' · ');
  const possibleDuplicates = candidate.isDemo ? [] : findEventDuplicates(candidate, allEvents());
  const duplicateNotice = possibleDuplicates.length
    ? `<div class="scrape-duplicate-hint" role="note"><strong>${icon('alert')} Możliwy duplikat — sprawdź ręcznie</strong><ul>${possibleDuplicates.slice(0, 3).map((event) => `<li><a href="${link(`/wydarzenie/${event.slug}`)}">${esc(event.title)}</a> · ${esc(event.startDate)} · ${esc(event.city)}</li>`).join('')}</ul><span>To tylko podpowiedź; kandydat nie zostanie automatycznie scalony ani opublikowany.</span></div>`
    : '';
  return `<article class="scrape-review-card" data-review-card>
    <div class="scrape-review-card__top">
      <span class="scrape-review-status scrape-review-status--${candidate.reviewStatus}">${labels[candidate.reviewStatus] || labels.pending}</span>
      ${candidate.isDemo ? '<span class="scrape-demo-badge">TRYB TESTOWY · DANE FIKCYJNE</span>' : ''}
      ${candidate.updateExistingEvent ? `<span class="scrape-catalog-badge">Uzupełnienie istniejącego wpisu</span><a href="${link(`/wydarzenie/${candidate.eventSlug}`)}">Otwórz kartę ↗</a>` : ''}
      ${date ? `<time>${esc(date)}</time>` : '<span class="scrape-missing-date">Brak daty wydarzenia</span>'}
    </div>
    <h3>${esc(candidate.title)}</h3>
    <p class="scrape-review-card__source">${esc(candidate.sourceName)}${candidate.venue ? ` · ${esc(candidate.venue)}` : ''}</p>
    ${candidate.description ? `<p class="scrape-review-card__description">${esc(candidate.description)}</p>` : ''}
    ${candidate.detailError ? `<p class="scrape-review-card__missing">Nie pobrano szczegółów: ${esc(candidate.detailError)}</p>` : ''}
    <p class="scrape-review-card__source">${[candidate.address, candidate.organizer, candidate.price].filter(Boolean).map(esc).join(' · ')}
      ${candidate.ticketUrl ? `<a href="${esc(candidate.ticketUrl)}" target="_blank" rel="noopener noreferrer">Bilety ↗</a>` : ''}</p>
    ${candidate.images?.length ? `<details class="scrape-images">
      <summary>Grafiki ze źródła (${candidate.images.length})</summary>
      <p>Sprawdź zgodę na publikację. Kliknij miniaturę, aby otworzyć oryginał.</p>
      ${candidate.downloads?.length ? `<ul>${candidate.downloads.map((d, i) => `<li>${i + 1}. ${d.file ? `W ZIP: ${esc(d.file)}` : `Tylko link: ${esc(d.error)}`}</li>`).join('')}</ul>` : ''}
      ${candidate.downloads?.some(d => d.file) ? `<ul class="scrape-downloads">${candidate.downloads.filter(d => d.file).map(d => `<li><a href="./api/scrape-inbox/${esc(d.file)}" target="_blank" rel="noopener noreferrer">Pobrany plik: ${esc(d.file)}</a></li>`).join('')}</ul>` : ''}
      <div>${candidate.images.map((url, i) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer"><img loading="lazy" referrerpolicy="no-referrer" src="${esc(url)}" alt="Grafika ${i + 1}"></a>`).join('')}</div>
    </details>` : ''}
    ${duplicateNotice}
    <details class="scrape-edit"><summary>Edytuj dane, opis i linki</summary>
      <form data-edit-candidate="${esc(candidate.candidateId)}" class="scrape-edit__form">
        <label>Tytuł<input name="title" maxlength="300" required value="${esc(candidate.title)}"></label>
        <label>Nazwa źródła<input name="sourceName" maxlength="180" value="${esc(candidate.sourceName)}"></label>
        <label>Link źródła<input name="sourceUrl" type="url" required value="${esc(candidate.sourceUrl)}"></label>
        <label>Opis<textarea name="description" rows="5" maxlength="6000">${esc(candidate.description)}</textarea></label>
        <div class="scrape-edit__grid">
          <label>Data rozpoczęcia<input name="startDate" type="date" value="${esc(candidate.startDate)}"></label>
          <label>Godzina rozpoczęcia<input name="startTime" type="time" value="${esc(candidate.startTime)}"></label>
          <label>Data zakończenia<input name="endDate" type="date" value="${esc(candidate.endDate)}"></label>
          <label>Godzina zakończenia<input name="endTime" type="time" value="${esc(candidate.endTime)}"></label>
          <label>Miejsce<input name="venue" maxlength="240" value="${esc(candidate.venue)}"></label>
          <label>Adres<input name="address" maxlength="300" value="${esc(candidate.address)}"></label>
          <label>Organizator<input name="organizer" maxlength="240" value="${esc(candidate.organizer)}"></label>
          <label>Cena<input name="price" maxlength="100" value="${esc(candidate.price)}"></label>
          <label class="scrape-edit__wide">Link do biletów<input name="ticketUrl" type="url" value="${esc(candidate.ticketUrl)}"></label>
        </div>
        <label>Linki do grafik (jeden na linię)<textarea name="images" rows="4" placeholder="https://…">${esc(candidate.images.join('\n'))}</textarea></label>
        <button class="btn btn--primary btn--sm" type="submit">Zapisz zmiany lokalnie</button>
      </form>
    </details>
    ${candidate.missing.length ? `<p class="scrape-review-card__missing">Do uzupełnienia: ${candidate.missing.map(esc).join(' · ')}</p>` : ''}
    <div class="scrape-review-card__actions">
      <a class="btn btn--ghost btn--sm" href="${esc(candidate.sourceUrl)}" target="_blank" rel="noopener noreferrer">Otwórz źródło ${icon('external')}</a>
      <button class="btn btn--outline btn--sm" type="button" data-review-candidate="${esc(candidate.candidateId)}" data-review-action="approved">${icon('check')} Akceptuj do redakcji</button>
      <button class="btn btn--ghost btn--sm" type="button" data-review-candidate="${esc(candidate.candidateId)}" data-review-action="rejected">${icon('close')} Odrzuć</button>
    </div>
  </article>`;
}

export function render(root, ctx) {
  const moderationOnly = ctx?.path === 'moderacja';
  const config = getConfig();
  const repoUrl = config.repoUrl || '';
  const isStaticPages = location.hostname.endsWith('.github.io');
  const health = healthChecks();
  const drafts = getDrafts();
  let scrapeCandidates = loadScrapeQueue();
  let scrapeFilter = 'pending';
  const page = document.createElement('div');
  page.className = `view view--admin${moderationOnly ? ' view--scrape-moderation' : ''}`;
  root.replaceChildren(page);

  page.innerHTML = `
    ${pageHead({
      eyebrow: moderationOnly ? 'Moderacja · kolejka lokalna' : 'Redakcja · wersja statyczna',
      title: moderationOnly ? 'Weryfikacja kandydatów' : 'Dodawanie i edycja wydarzeń',
      lead: moderationOnly ? `Przeglądaj kandydatów z ${sources().filter(source => source.scrape?.enabled).length} aktywnych źródeł i poprawiaj dane przed dalszą redakcją. Decyzje są lokalne w tej przeglądarce i niczego nie publikują.` : 'Portal nie ma backendu ani logowania. Nowe wydarzenie przygotowujesz jako szkic lokalny, kopiujesz JSON i wklejasz go do pliku data/events.json w repozytorium. Poniżej pełny, uczciwy opis procesu i ograniczeń.',
      breadcrumbs: moderationOnly ? [{ label: 'Start', route: '/' }, { label: 'Moderacja scrapera', route: '/moderacja' }] : [{ label: 'Start', route: '/' }, { label: 'Admin', route: '/admin' }],
      count: { value: health.total, label: 'rekordów w bazie' },
    })}
    <div class="container admin-layout">
      <div class="admin-main">
        <div class="admin-warning">
          ${icon('shield')}
          <div>
            <strong>Brak danych logowania w kodzie.</strong>
            <p>Panel działa w całości w Twojej przeglądarce. Nie ma hasła, konta ani klucza API — bo nie ma serwera. Publikacja odbywa się przez commit do repozytorium (GitHub) i wdrożenie GitHub Pages.</p>
          </div>
        </div>

        <section class="admin-section" aria-labelledby="scraperTitle">
          <div class="section-head section-head--compact">
            <div class="section-head__text">
              <span class="eyebrow">Zbieranie kandydatów</span>
              <h2 id="scraperTitle">Pobierz szczegóły i grafiki wydarzeń</h2>
              <p>Na lokalnym serwerze redakcyjnym przycisk uruchamia scraper i od razu wczytuje wyniki. Publiczny GitHub Pages jest statyczny, więc tam uruchom zadanie przez GitHub Actions. Scraper respektuje robots.txt i nigdy nie publikuje automatycznie.</p>
              ${isStaticPages ? `<div class="scrape-pages-note"><strong>Scrapowanie na GitHub Pages</strong><p>Strona Pages nie ma serwera do pobierania danych. Uruchom zadanie przez GitHub Actions, pobierz ZIP z wynikiem, a potem wczytaj <code>latest.json</code> poniżej. Edycja kandydatów i linków działa bezpośrednio na Pages.</p><a class="btn btn--primary" href="${esc(`${repoUrl}/actions/workflows/scrape-feeds.yml`)}" target="_blank" rel="noopener noreferrer">${icon('sparkles')} Uruchom scraper w GitHub Actions ${icon('external')}</a></div>` : `<form class="scrape-run-form" data-scrape-run-form>
                <label>Źródło<select name="source"><option value="all">Wszystkie aktywne źródła</option>${sources().filter(source => source.scrape?.enabled).map(source => `<option value="${esc(source.id)}">${esc(source.name)}</option>`).join('')}</select></label>
                <label>Albo pojedyncze wydarzenie (slug lub link)<input name="event" placeholder="nie-tylko-przemyk-spektakl-w-tczewie-2026"></label>
                <button class="btn btn--primary" type="submit" data-run-scraper>${icon('sparkles')} Uruchom scraper i wczytaj wyniki</button>
                <p data-scrape-run-status role="status">Przycisk działa na lokalnym serwerze redakcyjnym. Na GitHub Pages uruchom scraper przez GitHub Actions.</p>
              </form>`}
              <div class="scrape-github-run">
                <a class="btn btn--outline" href="${esc(`${repoUrl}/actions/workflows/scrape-feeds.yml`)}" target="_blank" rel="noopener noreferrer">${icon('github')} Otwórz scraper w GitHub Actions ${icon('external')}</a>
                <ol><li>Kliknij <strong>Run workflow</strong>. Zwykłe pobranie wybiera kanał; aby ponownie pobrać opisy, daty i grafiki z bezpośrednich linków już zapisanych w katalogu, zaznacz pole <code>catalog_details</code>. Obrazy dodawaj do strony dopiero po ręcznym sprawdzeniu, że przedstawiają dane wydarzenie — kolejka może zawierać także grafiki nawigacyjne lub reklamowe. Dla jednego wydarzenia użyj pola <code>event</code>.</li><li>Po zakończeniu otwórz artefakt <code>scrape-inbox-latest</code> i pobierz ZIP.</li><li>Rozpakuj ZIP i wczytaj <code>latest.json</code> tutaj. Sprawdź różnice, popraw dane w formularzu i ręcznie zaakceptuj; nic nie publikuje się automatycznie.</li><li>Aby przejrzeć wszystkie grafiki stron (również poboczne), uruchom z gałęzi roboczej także <code>publish_media_review</code>, scal PR z kolejką, a następnie użyj <a href="./source-media-review.html">podglądu zdjęć do ręcznej weryfikacji</a>.</li><li>Pełny przegląd wydarzeń, zdjęć i tekstów otworzysz na <a href="./event-review.html">wspólnej stronie redakcyjnej</a>. Teksty pobiera opcja <code>publish_text_review</code>; obrazy i teksty nadal wymagają osobnej ręcznej akceptacji i osobnego eksportu.</li></ol>
              </div>
              <details class="scrape-local-run"><summary>Uruchom lokalny panel z przyciskiem scrapowania</summary><pre><code>python3 -m venv .venv
.venv/bin/pip install -r www32/scripts/scrapling-requirements.txt
SCRAPLING_PYTHON="$PWD/.venv/bin/python" npm run moderation --prefix www32/scripts</code></pre><p>Otwórz <code>http://localhost:4173/#/moderacja</code>. W tym lokalnym trybie przycisk uruchamia scraper i automatycznie dodaje wyniki do kolejki edycji.</p></details>
              <p>Decyzje i import działają w tej przeglądarce. Scraper działa w osobnym, ręcznie uruchamianym zadaniu GitHub Actions.</p>
            </div>
          </div>
        </section>

        <section class="admin-section" aria-labelledby="scrapeReviewTitle">
          <div class="section-head section-head--compact">
            <div class="section-head__text">
              <span class="eyebrow">Kolejka · lokalnie w tej przeglądarce</span>
              <h2 id="scrapeReviewTitle">Przegląd kandydatów</h2>
              <p>Możesz edytować tytuł, opis, daty, miejsce, organizatora, cenę oraz linki i grafiki. Zmiany i decyzje zapisują się lokalnie w tej przeglądarce; eksport przekazuje kandydatów do dalszej redakcji, nie publikuje ich.</p>
            </div>
            <div class="section-head__actions"><a class="btn btn--outline btn--sm" href="${link('/moderacja')}">${icon('arrow-right')} Otwórz osobny widok</a></div>
          </div>
          <div class="scrape-import" data-scrape-drop>
            <div class="scrape-import__icon">${icon('upload')}</div>
            <div><strong>Wczytaj plik latest.json</strong><p>Upuść plik z kolejką albo wybierz go z urządzenia. Wczytanie nie wysyła danych na serwer.</p></div>
            <label class="btn btn--outline btn--sm">Wybierz plik<input class="visually-hidden" type="file" accept="application/json,.json" data-scrape-file aria-label="Wybierz plik JSON kolejki scrapera"></label>
          </div>
          <div class="scrape-review-toolbar">
            <div class="scrape-review-filters" role="group" aria-label="Filtruj kolejkę kandydatów">
              ${SCRAPE_FILTERS.map((filter) => `<button type="button" class="scrape-filter" data-scrape-filter="${filter.id}" aria-pressed="${filter.id === scrapeFilter}">${esc(filter.label)} <b data-scrape-count="${filter.id}">${filter.id === 'all' ? scrapeCandidates.length : scrapeCandidates.filter((item) => item.reviewStatus === filter.id).length}</b></button>`).join('')}
            </div>
            <div class="scrape-review-toolbar__actions">
              <button class="btn btn--outline btn--sm" type="button" data-export-queue ${scrapeCandidates.some(item => !item.isDemo) ? '' : 'disabled'}>${icon('download')} Eksportuj kolejkę</button>
              <button class="btn btn--outline btn--sm" type="button" data-export-approved ${scrapeCandidates.some((item) => item.reviewStatus === 'approved' && !item.isDemo) ? '' : 'disabled'}>${icon('download')} Eksport zaakceptowanych</button>
              <button class="btn btn--ghost btn--sm" type="button" data-load-scrape-demo>${icon('sparkles')} Dane testowe</button>
            </div>
          </div>
          <div class="scrape-review-list" data-scrape-review-list aria-live="polite">
            ${scrapeCandidates.filter((item) => scrapeFilter === 'all' || item.reviewStatus === scrapeFilter).map(scrapeReviewCard).join('') || '<div class="scrape-review-empty"><strong>Brak kandydatów w tym widoku</strong><span>Wczytaj kolejkę albo dodaj fikcyjne dane testowe. Decyzje zostają zapisane tylko lokalnie.</span></div>'}
          </div>
          <p class="detail-note">Statusy zapisują się w localStorage tej przeglądarki. Eksport nie dodaje wydarzeń do <code>events.json</code>.</p>
        </section>

        <section class="admin-section" aria-labelledby="newEventTitle">
          <div class="section-head section-head--compact">
            <div class="section-head__text">
              <span class="eyebrow">Krok 1</span>
              <h2 id="newEventTitle">Szkic nowego wydarzenia</h2>
              <p>Wypełnij tylko dane potwierdzone w źródle. Braki zostaw puste — interfejs pokaże „Sprawdź u organizatora”.</p>
            </div>
          </div>
          <form class="admin-form" data-admin-form novalidate>
            <div class="form-grid form-grid--2">
              <label class="field"><span class="field__label">Tytuł *</span><input class="input" name="title" required></label>
              <label class="field"><span class="field__label">Organizator</span><input class="input" name="organizer"></label>
              <label class="field"><span class="field__label">Data rozpoczęcia *</span><input class="input" type="date" name="startDate" value="${todayISO()}" required></label>
              <label class="field"><span class="field__label">Data zakończenia</span><input class="input" type="date" name="endDate"></label>
              <label class="field"><span class="field__label">Godzina rozpoczęcia</span><input class="input" type="time" name="startTime"></label>
              <label class="field"><span class="field__label">Godzina zakończenia</span><input class="input" type="time" name="endTime"></label>
              <label class="field"><span class="field__label">Kategoria *</span>
                <select class="select" name="category" required>
                  ${categories().map((category) => `<option value="${esc(category.id)}">${esc(category.label)}</option>`).join('')}
                </select>
              </label>
              <label class="field"><span class="field__label">Miejscowość *</span>
                <select class="select" name="locationId" required>
                  ${locations().map((location) => `<option value="${esc(location.id)}">${esc(location.name)}</option>`).join('')}
                </select>
              </label>
              <label class="field"><span class="field__label">Obiekt / miejsce</span><input class="input" name="venue"></label>
              <label class="field"><span class="field__label">Adres</span><input class="input" name="address"></label>
              <label class="field"><span class="field__label">Szerokość geogr. (opcjonalnie)</span><input class="input" name="lat" inputmode="decimal" placeholder="np. 53.9672"></label>
              <label class="field"><span class="field__label">Długość geogr. (opcjonalnie)</span><input class="input" name="lng" inputmode="decimal" placeholder="np. 18.5258"></label>
              <label class="field"><span class="field__label">Cena (tekst ze źródła)</span><input class="input" name="price" placeholder="np. 20 zł / wstęp wolny"></label>
              <label class="field"><span class="field__label">Link do biletów</span><input class="input" type="url" name="ticketUrl" placeholder="https://…"></label>
              <label class="field"><span class="field__label">Nazwa źródła *</span><input class="input" name="sourceName" required placeholder="np. SCK Starogard"></label>
              <label class="field"><span class="field__label">URL źródła *</span><input class="input" type="url" name="sourceUrl" required placeholder="https://…"></label>
            </div>
            <label class="field"><span class="field__label">Krótki opis (1–2 zdania) *</span><textarea class="textarea" name="shortDescription" rows="3" required minlength="20"></textarea></label>
            <label class="field"><span class="field__label">Opis redakcyjny</span><textarea class="textarea" name="description" rows="5" placeholder="Własne podsumowanie na podstawie źródła — bez kopiowania całości."></textarea></label>
            <div class="admin-checks">
              <label class="checkbox"><input type="checkbox" name="familyFriendly"> Wydarzenie rodzinne</label>
              <label class="checkbox"><input type="checkbox" name="isFree"> Wstęp wolny (potwierdzony)</label>
              <label class="checkbox"><input type="checkbox" name="featured"> Wyróżnione przez redakcję</label>
            </div>
            <div class="admin-form__actions">
              <button class="btn btn--primary" type="submit">${icon('save')} Zapisz szkic lokalnie</button>
              <button class="btn btn--ghost" type="button" data-clear-drafts>${icon('trash')} Wyczyść wszystkie szkice</button>
            </div>
            <p class="detail-note">Szkic nie jest publikowany. Zapis trafia wyłącznie do localStorage tej przeglądarki.</p>
          </form>
        </section>

        <section class="admin-section" aria-labelledby="draftsTitle">
          <div class="section-head section-head--compact">
            <div class="section-head__text">
              <span class="eyebrow">Krok 2</span>
              <h2 id="draftsTitle">Szkice (${drafts.length})</h2>
              <p>Skopiuj JSON i dodaj go do tablicy w pliku <code>data/events.json</code>. Zadbaj o unikalne <code>id</code> i <code>slug</code>.</p>
            </div>
            ${drafts.length ? `<div class="section-head__actions"><button class="btn btn--outline btn--sm" type="button" data-export-drafts>${icon('download')} Eksportuj wszystkie</button></div>` : ''}
          </div>
          <div class="drafts" data-drafts>
            ${drafts.length ? drafts.map((draft) => draftCard(draft)).join('') : '<p class="muted">Brak szkiców. Wypełnij formularz powyżej.</p>'}
          </div>
        </section>

        <section class="admin-section" aria-labelledby="publishTitle">
          <div class="section-head section-head--compact">
            <div class="section-head__text">
              <span class="eyebrow">Krok 3</span>
              <h2 id="publishTitle">Publikacja i wdrożenie</h2>
            </div>
          </div>
          <ol class="admin-steps">
            <li><b>Dodaj rekord</b> do <code>www32/data/events.json</code>, zachowując pola modelu danych (id, slug, daty, sourceUrl, status, featured).</li>
            <li><b>Uruchom walidację:</b> <code>node www32/scripts/check-data.mjs</code> — sprawdza duplikaty, źródła, współrzędne i daty.</li>
            <li><b>Commit i push</b> na gałąź <code>main</code>. GitHub Pages publikuje katalog <code>www32/</code> automatycznie (statyczne pliki, bez buildu).</li>
            <li><b>Wyczyść cache</b> przeglądarki (Ctrl/Cmd+Shift+R), jeśli dane nie zmieniły się od razu.</li>
            <li><b>Sprawdź na żywo</b> kartę wydarzenia, mapę i kalendarz po wdrożeniu.</li>
          </ol>
          <div class="admin-links">
            ${
              repoUrl
                ? `<a class="btn btn--outline btn--sm" href="${esc(repoUrl)}/edit/main/www32/data/events.json" target="_blank" rel="noopener noreferrer">${icon('github')} Edytuj events.json w GitHub ${icon('external')}</a>
                   <a class="btn btn--ghost btn--sm" href="${esc(repoUrl)}/blob/main/www32/docs/DATA_SOURCES.md" target="_blank" rel="noopener noreferrer">${icon('book')} Dokumentacja danych ${icon('external')}</a>`
                : ''
            }
            <a class="btn btn--ghost btn--sm" href="${link('/zrodla')}">${icon('database')} Katalog źródeł</a>
          </div>
        </section>

        <section class="admin-section" aria-labelledby="limitsTitle">
          <div class="section-head section-head--compact">
            <div class="section-head__text">
              <span class="eyebrow">Ograniczenia</span>
              <h2 id="limitsTitle">Czego ten panel nie robi</h2>
            </div>
          </div>
          <ul class="admin-limits">
            <li>Nie publikuje zmian samodzielnie — wymaga commita do repozytorium.</li>
            <li>Nie wysyła e-maili, nie ma bazy użytkowników ani haseł.</li>
            <li>Nie synchronizuje bazy live. Scraper uruchamiasz ręcznie, a każdy wynik przechodzi przez lokalną kolejkę i redakcję.</li>
            <li>Nie generuje nowych plików statycznych wydarzeń — robi to skrypt <code>scripts/build-pages.mjs</code> przy publikacji.</li>
            <li>Nie zastępuje weryfikacji prawnej (prawa do zdjęć, RODO).</li>
          </ul>
          <p class="detail-note">To świadoma architektura: statyczny portal jest szybki i tani, ale redakcja odpowiada za jakość danych. Dlatego każdy rekord ma źródło i datę kontroli.</p>
        </section>
      </div>

      <aside class="admin-aside">
        <div class="detail-card">
          <h2>${icon('activity')} Stan danych</h2>
          <dl class="detail-facts">
            <div class="detail-fact"><dt>Rekordy</dt><dd>${health.total}</dd></div>
            <div class="detail-fact"><dt>Nadchodzące / trwające</dt><dd>${health.upcoming}</dd></div>
            <div class="detail-fact"><dt>Źródła</dt><dd>${sources().length}</dd></div>
            <div class="detail-fact"><dt>Aktualności</dt><dd>${news().length}</dd></div>
            <div class="detail-fact"><dt>Data migawki</dt><dd>${esc(config.dataUpdatedAt || '—')}</dd></div>
          </dl>
          <div class="admin-health">
            ${listBlock('Duplikaty id/slug', health.duplicates)}
            ${listBlock('Brak URL źródła', health.missingSource)}
            ${listBlock('Brak współrzędnych', health.missingCoords)}
            ${listBlock('Brak godziny', health.missingTime)}
            ${!health.duplicates.length && !health.missingSource.length ? `<p class="health-ok">${icon('check-circle')} Brak duplikatów i brakujących źródeł.</p>` : ''}
          </div>
        </div>
        <div class="detail-card">
          <h3>${icon('file')} Pliki danych</h3>
          <ul class="admin-files">
            <li><code>data/events.json</code><span>wydarzenia (główne)</span></li>
            <li><code>data/categories.json</code><span>kategorie i kolory</span></li>
            <li><code>data/locations.json</code><span>miejscowości i współrzędne</span></li>
            <li><code>data/sources.json</code><span>źródła i wiarygodność</span></li>
            <li><code>data/news.json</code><span>aktualności</span></li>
            <li><code>data/config.json</code><span>konfiguracja portalu</span></li>
          </ul>
        </div>
        <div class="detail-card">
          <h3>${icon('calendar')} Kalendarz redakcyjny</h3>
          <p class="detail-note">Rytm pracy: poniedziałek — przegląd źródeł; środa — uzupełnienie weekendu; piątek — kontrola linków i odwołań. Dane weryfikuj zawsze u organizatora.</p>
          <a class="btn btn--outline btn--sm btn--block" href="${link('/zrodla')}">Otwórz katalog źródeł</a>
        </div>
      </aside>
    </div>`;

  const form = page.querySelector('[data-admin-form]');
  const syncDrafts = () => {
    const current = getDrafts();
    page.querySelector('[data-drafts]').innerHTML = current.length
      ? current.map((draft) => draftCard(draft)).join('')
      : '<p class="muted">Brak szkiców. Wypełnij formularz powyżej.</p>';
    const heading = page.querySelector('#draftsTitle');
    if (heading) heading.textContent = `Szkice (${current.length})`;
    if (current.length && !page.querySelector('[data-export-drafts]')) {
      const actions = page.querySelector('#draftsTitle')?.closest('.section-head')?.querySelector('.section-head__actions');
      if (actions) actions.innerHTML = `<button class="btn btn--outline btn--sm" type="button" data-export-drafts>${icon('download')} Eksportuj wszystkie</button>`;
    }
  };

  const refreshScrapeReview = () => {
    for (const filter of SCRAPE_FILTERS) {
      const count = filter.id === 'all' ? scrapeCandidates.length : scrapeCandidates.filter((item) => item.reviewStatus === filter.id).length;
      const countNode = page.querySelector(`[data-scrape-count="${filter.id}"]`);
      if (countNode) countNode.textContent = count;
      page.querySelector(`[data-scrape-filter="${filter.id}"]`)?.setAttribute('aria-pressed', String(scrapeFilter === filter.id));
    }
    const visible = scrapeCandidates.filter((item) => scrapeFilter === 'all' || item.reviewStatus === scrapeFilter);
    page.querySelector('[data-scrape-review-list]').innerHTML = visible.map(scrapeReviewCard).join('') || '<div class="scrape-review-empty"><strong>Brak kandydatów w tym widoku</strong><span>Wczytaj kolejkę albo dodaj fikcyjne dane testowe. Decyzje zostają zapisane tylko lokalnie.</span></div>';
    page.querySelector('[data-export-approved]').disabled = !scrapeCandidates.some((item) => item.reviewStatus === 'approved' && !item.isDemo);
    page.querySelector('[data-export-queue]').disabled = !scrapeCandidates.some(item => !item.isDemo);
    refreshReveals(page.querySelector('[data-scrape-review-list]'));
  };

  const mergeScrapeQueue = (incoming) => {
    const existing = new Map(scrapeCandidates.map((item) => [item.candidateId, item]));
    for (const candidate of incoming) {
      const previous = existing.get(candidate.candidateId);
      const unchanged = previous && Object.keys(candidate).every(key => key === 'reviewStatus' || JSON.stringify(previous[key]) === JSON.stringify(candidate[key]));
      const editable = ['title','sourceName','sourceUrl','description','startDate','startTime','endDate','endTime','venue','address','organizer','price','ticketUrl','images'];
      const preserveEdits = previous?.manualEdited === true;
      existing.set(candidate.candidateId, { ...candidate, ...(preserveEdits ? Object.fromEntries(editable.map(key => [key, previous[key]])) : {}), manualEdited: preserveEdits, reviewStatus: previous && (unchanged || preserveEdits) ? previous.reviewStatus : 'pending' });
    }
    scrapeCandidates = [...existing.values()].slice(-500);
    const saved = saveScrapeQueue(scrapeCandidates);
    refreshScrapeReview();
    toast(saved ? `Wczytano kolejkę. Kandydatów: ${scrapeCandidates.length}.` : 'Kolejkę wczytano, ale przeglądarka nie pozwoliła zapisać jej lokalnie.', { type: saved ? 'success' : 'error' });
  };

  const demoCandidates = () => [
    {
      candidateId: 'demo:pelplin-warsztaty-ceramiczne', sourceId: 'demo', sourceName: '[PRÓBA] Fikcyjne źródło testowe',
      title: '[TEST] Warsztaty ceramiczne w Pelplinie', description: 'To przykładowy, fikcyjny rekord do sprawdzenia panelu. Nie jest prawdziwym wydarzeniem.',
      sourceUrl: 'https://example.org/test/warsztaty-ceramiczne', startDate: '2027-02-14', startTime: '12:00',
      venue: 'Miejsce przykładowe', missing: ['kategoria', 'zdjęcie', 'organizator'], isDemo: true, reviewStatus: 'pending',
    },
    {
      candidateId: 'demo:owidz-koncert', sourceId: 'demo', sourceName: '[PRÓBA] Fikcyjne źródło testowe',
      title: '[TEST] Koncert zimowy w Owidzu', description: 'Drugi fikcyjny rekord do testowania akceptacji i odrzucania kandydatów.',
      sourceUrl: 'https://example.org/test/koncert-zimowy', startDate: '', startTime: '',
      venue: '', missing: ['data', 'miejsce', 'kategoria', 'zdjęcie'], isDemo: true, reviewStatus: 'pending',
    },
  ];

  const readScrapeFile = async (file) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast('Plik kolejki przekracza limit 5 MiB.', { type: 'error' }); return; }
    try {
      const payload = JSON.parse(await file.text());
      mergeScrapeQueue(normaliseScrapeQueue(payload));
    } catch (error) {
      toast(`Nie udało się wczytać kolejki: ${error.message}`, { type: 'error' });
    }
  };

  const scrapeFileInput = page.querySelector('[data-scrape-file]');
  scrapeFileInput.addEventListener('change', () => {
    readScrapeFile(scrapeFileInput.files?.[0]);
    scrapeFileInput.value = '';
  });
  const dropZone = page.querySelector('[data-scrape-drop]');
  dropZone.addEventListener('dragover', (event) => { event.preventDefault(); dropZone.classList.add('is-dragging'); });
  dropZone.addEventListener('dragleave', (event) => { if (!dropZone.contains(event.relatedTarget)) dropZone.classList.remove('is-dragging'); });
  dropZone.addEventListener('drop', (event) => {
    event.preventDefault();
    dropZone.classList.remove('is-dragging');
    readScrapeFile(event.dataTransfer?.files?.[0]);
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const title = String(data.get('title') || '').trim();
    const startDate = String(data.get('startDate') || '');
    const sourceUrl = String(data.get('sourceUrl') || '').trim();
    const sourceName = String(data.get('sourceName') || '').trim();
    const shortDescription = String(data.get('shortDescription') || '').trim();
    const locationId = String(data.get('locationId') || '');
    const category = String(data.get('category') || '');

    if (title.length < 4 || !startDate || !locationId || !category) {
      toast('Uzupełnij tytuł, datę, kategorię i miejscowość.', { type: 'error' });
      return;
    }
    if (!sourceUrl || !sourceName) {
      toast('Każde wydarzenie musi mieć nazwę i URL źródła.', { type: 'error' });
      return;
    }
    if (shortDescription.length < 20) {
      toast('Krótki opis powinien mieć min. 20 znaków.', { type: 'error' });
      return;
    }

    const location = locations().find((item) => item.id === locationId);
    const slug = slugify(`${title}-${startDate}`);
    if (allEvents().some((event) => event.slug === slug || event.id === slug) || getDrafts().some((draft) => draft.slug === slug)) {
      toast('Wydarzenie o tej nazwie i dacie już istnieje w bazie lub szkicach. Zmień tytuł lub datę.', { type: 'error' });
      return;
    }
    const latValue = String(data.get('lat') || '').trim();
    const lngValue = String(data.get('lng') || '').trim();
    const lat = latValue ? Number(latValue) : null;
    const lng = lngValue ? Number(lngValue) : null;

    const draft = {
      id: slug,
      slug,
      title,
      shortDescription,
      description: String(data.get('description') || '').trim(),
      startDate,
      endDate: String(data.get('endDate') || '') || startDate,
      startTime: String(data.get('startTime') || '') || null,
      endTime: String(data.get('endTime') || '') || null,
      timezone: 'Europe/Warsaw',
      category,
      categories: [category],
      city: location?.name || '',
      locationId,
      venue: String(data.get('venue') || '').trim(),
      address: String(data.get('address') || '').trim(),
      lat: Number.isFinite(lat) ? lat : null,
      lng: Number.isFinite(lng) ? lng : null,
      coordinatePrecision: Number.isFinite(lat) && Number.isFinite(lng) ? 'venue' : 'none',
      organizer: String(data.get('organizer') || '').trim(),
      price: String(data.get('price') || '').trim() || null,
      isFree: data.get('isFree') === 'on',
      familyFriendly: data.get('familyFriendly') === 'on',
      ticketUrl: String(data.get('ticketUrl') || '').trim() || null,
      image: { jpg: 'assets/images/jpg/starogard-rynek-ratusz.jpg', webp: 'assets/images/webp/starogard-rynek-ratusz.webp', avif: 'assets/images/avif/starogard-rynek-ratusz.avif' },
      gallery: [],
      sourceName,
      sourceUrl,
      additionalSources: [],
      publishedAt: new Date().toISOString(),
      verifiedAt: todayISO(),
      status: 'scheduled',
      featured: data.get('featured') === 'on',
      dataNotes: 'Szkic redakcyjny — przed publikacją zweryfikuj datę, godzinę i cenę w źródle oraz podmień zdjęcie na materiał organizatora.',
    };

    saveDraft(draft);
    syncDrafts();
    toast('Szkic zapisany w tej przeglądarce.');
    form.reset();
    form.querySelector('input[name="startDate"]').value = todayISO();
    page.querySelector('#draftsTitle')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  page.querySelector('[data-scrape-run-form]')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const status = page.querySelector('[data-scrape-run-status]');
    const button = form.querySelector('[data-run-scraper]');
    const values = new FormData(form);
    const eventValue = String(values.get('event') || '').trim();
    const payload = eventValue ? { event: eventValue } : { source: String(values.get('source') || 'all') };
    button.disabled = true;
    status.textContent = 'Scraper pobiera kanały, strony szczegółowe i dostępne grafiki…';
    try {
      const response = await fetch('./api/scrape', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || `Błąd HTTP ${response.status}`);
      if (!result.candidates?.length) throw new Error(result.runs?.map(run => run.error).filter(Boolean).join('; ') || 'Nie znaleziono kandydatów.');
      mergeScrapeQueue(normaliseScrapeQueue(result));
      status.textContent = `Gotowe: ${result.candidates.length} kandydatów, ${result.candidates.reduce((n, c) => n + (c.images?.length || 0), 0)} linków do grafik. Wyniki dodano do kolejki.`;
    } catch (error) {
      status.textContent = `${error.message}. Jeśli panel jest na GitHub Pages, uruchom go lokalnie poleceniami z sekcji powyżej albo użyj GitHub Actions.`;
      toast('Nie udało się uruchomić scrapera z tej instancji panelu.', { type: 'error' });
    } finally { button.disabled = false; }
  });

  page.addEventListener('submit', (event) => {
    if (!event.target.matches('[data-edit-candidate]')) return;
    event.preventDefault();
    const form = event.target;
    const candidate = scrapeCandidates.find(item => item.candidateId === form.dataset.editCandidate);
    if (!candidate) return;
    const data = new FormData(form);
    for (const key of ['title','sourceName','description','startDate','startTime','endDate','endTime','venue','address','organizer','price']) candidate[key] = String(data.get(key) || '').trim();
    const sourceUrl = scrapeLink(String(data.get('sourceUrl') || '').trim());
    const ticketValue = String(data.get('ticketUrl') || '').trim();
    const ticketUrl = ticketValue ? scrapeLink(ticketValue) : '';
    const imagesRaw = String(data.get('images') || '').split(/\r?\n/).map(url => url.trim()).filter(Boolean);
    const images = [...new Set(imagesRaw.map(scrapeLink).filter(Boolean))].slice(0, 12);
    if (!sourceUrl || (ticketValue && !ticketUrl) || images.length !== imagesRaw.length) {
      toast('Link źródła, biletów i grafiki muszą być poprawnymi adresami HTTPS. Limit grafik: 12.', { type: 'error' });
      return;
    }
    candidate.sourceUrl = sourceUrl;
    candidate.ticketUrl = ticketUrl;
    candidate.images = images;
    candidate.manualEdited = true;
    const saved = saveScrapeQueue(scrapeCandidates);
    refreshScrapeReview();
    toast(saved ? 'Zmiany zapisano lokalnie. Nie zmieniono events.json.' : 'Zmiany widoczne do końca sesji, ale localStorage jest niedostępny.', { type: saved ? 'success' : 'error' });
  });

  page.addEventListener('click', async (event) => {
    const reviewButton = event.target.closest('[data-review-candidate]');
    if (reviewButton) {
      const item = scrapeCandidates.find((candidate) => candidate.candidateId === reviewButton.dataset.reviewCandidate);
      if (!item) return;
      item.reviewStatus = reviewButton.dataset.reviewAction === 'approved' ? 'approved' : 'rejected';
      saveScrapeQueue(scrapeCandidates);
      refreshScrapeReview();
      toast(item.isDemo ? 'Zapisano decyzję dla fikcyjnego przykładu testowego.' : 'Decyzja zapisana lokalnie; to nie publikuje wydarzenia.');
      return;
    }

    const filterButton = event.target.closest('[data-scrape-filter]');
    if (filterButton) {
      scrapeFilter = filterButton.dataset.scrapeFilter;
      refreshScrapeReview();
      return;
    }

    if (event.target.closest('[data-load-scrape-demo]')) {
      mergeScrapeQueue(demoCandidates());
      return;
    }

    if (event.target.closest('[data-export-queue]')) {
      const candidates = scrapeCandidates.filter(item => !item.isDemo);
      if (!candidates.length) return;
      downloadFile('kociewie-kolejka-po-edycji.json', JSON.stringify({ exportedAt: new Date().toISOString(), reviewRequired: true, autoPublish: false, candidates }, null, 2), 'application/json');
      toast(`Wyeksportowano kolejkę po edycji: ${candidates.length} kandydatów.`);
      return;
    }

    if (event.target.closest('[data-export-approved]')) {
      const accepted = scrapeCandidates.filter((item) => item.reviewStatus === 'approved' && !item.isDemo);
      if (!accepted.length) {
        toast('Brak zaakceptowanych kandydatów produkcyjnych do eksportu.', { type: 'error' });
        return;
      }
      downloadFile('kociewie-kandydaci-do-redakcji.json', JSON.stringify({ exportedAt: new Date().toISOString(), reviewRequired: true, candidates: accepted }, null, 2), 'application/json');
      toast(`Wyeksportowano ${accepted.length} kandydatów do dalszej redakcji.`);
      return;
    }

    const copyButton = event.target.closest('[data-copy-draft]');
    if (copyButton) {
      const slug = copyButton.dataset.copyDraft;
      const draft = getDrafts().find((item) => item.slug === slug);
      if (!draft) return;
      try {
        await navigator.clipboard.writeText(JSON.stringify(draft, null, 2));
        toast('JSON szkicu skopiowany.');
      } catch {
        toast('Nie udało się skopiować. Zaznacz JSON ręcznie.', { type: 'error' });
      }
      return;
    }

    const removeButton = event.target.closest('[data-remove-draft]');
    if (removeButton) {
      removeDraft(removeButton.dataset.removeDraft);
      syncDrafts();
      toast('Szkic usunięty.');
      return;
    }

    if (event.target.closest('[data-clear-drafts]')) {
      clearDrafts();
      syncDrafts();
      toast('Usunięto wszystkie szkice lokalne.');
      return;
    }

    if (event.target.closest('[data-export-drafts]')) {
      const current = getDrafts();
      if (!current.length) {
        toast('Brak szkiców do eksportu.', { type: 'error' });
        return;
      }
      downloadFile('kociewie-live-szkice.json', JSON.stringify(current, null, 2), 'application/json');
      toast('Wyeksportowano plik z szkicami.');
    }
  });

  setDocumentMeta({
    title: moderationOnly ? 'Moderacja scrapera — KOCIEWIE LIVE' : 'Panel redakcyjny — KOCIEWIE LIVE',
    description: moderationOnly ? 'Lokalny przegląd kandydatów wydarzeń z RSS i iCalendar. Weryfikacja i decyzje w przeglądarce, bez automatycznej publikacji.' : 'Statyczny workflow dodawania wydarzeń: szkic lokalny, eksport JSON, walidacja i publikacja przez GitHub Pages. Bez backendu i bez danych logowania w kodzie.',
    canonical: `${getSiteUrl()}index.html#/${moderationOnly ? 'moderacja' : 'admin'}`,
  });
  refreshReveals(page);
  return undefined;
}
