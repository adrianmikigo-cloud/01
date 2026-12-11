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

export function render(root, ctx) {
  const config = getConfig();
  const repoUrl = config.repoUrl || '';
  const health = healthChecks();
  const drafts = getDrafts();
  const page = document.createElement('div');
  page.className = 'view view--admin';
  root.replaceChildren(page);

  page.innerHTML = `
    ${pageHead({
      eyebrow: 'Redakcja · wersja statyczna',
      title: 'Dodawanie i edycja wydarzeń',
      lead: 'Portal nie ma backendu ani logowania. Nowe wydarzenie przygotowujesz jako szkic lokalny, kopiujesz JSON i wklejasz go do pliku data/events.json w repozytorium. Poniżej pełny, uczciwy opis procesu i ograniczeń.',
      breadcrumbs: [{ label: 'Start', route: '/' }, { label: 'Admin', route: '/admin' }],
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
              <h2 id="scraperTitle">Zbieraj kandydatów z RSS i iCalendar</h2>
              <p>Na stronie statycznej pobieranie uruchamia się lokalnie w repozytorium — przeglądarka nie odpytuje obcych serwisów. Scraper respektuje robots.txt, pobiera tylko skonfigurowane kanały Owidza i MOK Pelplin, a wyniki zapisuje jako niepubliczne szkice do ręcznego sprawdzenia.</p>
              <pre><code>node www32/scripts/scrape-feeds.mjs
node www32/scripts/scrape-feeds.mjs --source owidz</code></pre>
              <p>Wynik trafia do <code>www32/data/scrape-inbox/latest.json</code> (plik lokalny, ignorowany przez Git). Kandydaci nie są publikowani automatycznie.</p>
            </div>
          </div>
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
            <li>Nie pobiera danych ze źródeł w czasie rzeczywistym. Odświeżanie to ręczna migracja/uzupełnienie.</li>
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

  page.addEventListener('click', async (event) => {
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
    title: 'Panel redakcyjny — KOCIEWIE LIVE',
    description: 'Statyczny workflow dodawania wydarzeń: szkic lokalny, eksport JSON, walidacja i publikacja przez GitHub Pages. Bez backendu i bez danych logowania w kodzie.',
    canonical: `${getSiteUrl()}index.html#/admin`,
  });
  refreshReveals(page);
  return undefined;
}
