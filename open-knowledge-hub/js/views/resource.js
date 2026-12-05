import { state } from '../state.js';
import { SOURCES } from '../data/index.js';
import { generateAttribution, licenseBadges } from '../data/licenses.js';
import { emptyState, icon, pageHeader, resourceFacts, sourceCard } from '../ui.js';
import { answerLabel, escapeHtml, safeUrl } from '../utils.js';

export function renderResource(id) {
  const resource = state.findResource(id);
  if (!resource) return `${pageHeader('RESOURCE DETAIL', 'Nie znaleziono zasobu')}${emptyState('Zasób niedostępny', 'Mógł zostać usunięty lub nie był zapisany w tej przeglądarce.', `<button class="button button--primary" data-action="nav" data-href="#/catalog">Wróć do katalogu</button>`, 'alert')}`;
  const url = safeUrl(resource.url);
  const docs = safeUrl(resource.docs);
  const download = safeUrl(resource.originalDownload);
  const favorite = state.isFavorite(resource.id);
  const related = SOURCES.filter((item) => item.id !== resource.id && item.categories.some((category) => resource.categories?.includes(category))).slice(0, 4);
  const attribution = generateAttribution(resource);
  return `${pageHeader(resource.sourceName || resource.publisher || 'RESOURCE DETAIL', resource.name, resource.description || '', `<button class="button button--ghost" data-action="nav" data-href="#/catalog">${icon('arrow')} Wróć</button><button class="button ${favorite ? 'button--ghost is-favorite' : 'button--primary'}" data-action="favorite" data-resource-id="${resource.id}">${icon('star')} ${favorite ? 'W ulubionych' : 'Ulubione'}</button>`)}
    <div class="resource-hero panel">
      <div class="resource-hero__main">
        <div class="badge-list">${licenseBadges(resource.license, false).map((item) => `<span class="badge badge--${item.tone}">${item.label}</span>`).join('')}${resource.api ? '<span class="badge badge--info">API ACCESS</span>' : ''}</div>
        <p class="resource-hero__scope">${escapeHtml(resource.licenseScope || resource.license?.scope || 'Zakres licencji nie został określony.')}</p>
        <div class="resource-actions">
          ${url ? `<a class="button button--primary" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${icon('external')} OFFICIAL WEBSITE</a>` : ''}
          ${docs ? `<a class="button button--ghost" href="${escapeHtml(docs)}" target="_blank" rel="noopener noreferrer">${icon('book')} DOCUMENTATION</a>` : ''}
          ${resource.api ? `<button class="button button--ghost" data-action="resource-api" data-resource-id="${resource.id}">${icon('code')} API ACCESS</button>` : ''}
          ${resource.downloadAllowed && download ? `<a class="button button--ghost" href="${escapeHtml(download)}" target="_blank" rel="noopener noreferrer" download>${icon('download')} DOWNLOAD</a>` : ''}
          <button class="button button--ghost" data-action="add-to-collection" data-resource-id="${resource.id}">${icon('folder')} ADD TO COLLECTION</button>
          <button class="button button--ghost" data-action="copy-link" data-resource-id="${resource.id}">${icon('copy')} COPY SOURCE LINK</button>
          <button class="button button--ghost" data-action="report-broken" data-resource-id="${resource.id}">${icon('alert')} REPORT BROKEN LINK</button>
        </div>
      </div>
      <aside class="license-summary">
        <span class="license-summary__icon">${icon('shield', 25)}</span>
        <h2>${escapeHtml(resource.license?.name || 'Licencja nieznana')}</h2>
        <p>${escapeHtml(resource.license?.restrictions || 'Brak potwierdzenia warunków licencji.')}</p>
        <div class="license-answers">
          <div><span>Komercyjnie</span><strong>${answerLabel(resource.license?.commercial)}</strong></div>
          <div><span>Modyfikacje</span><strong>${answerLabel(resource.license?.modification)}</strong></div>
          <div><span>Atrybucja</span><strong>${answerLabel(resource.license?.attribution)}</strong></div>
          <div><span>Redystrybucja</span><strong>${answerLabel(resource.license?.redistribution)}</strong></div>
        </div>
        ${resource.license?.url ? `<a class="text-link" href="${escapeHtml(safeUrl(resource.license.url))}" target="_blank" rel="noopener noreferrer">Tekst licencji ${icon('external', 14)}</a>` : ''}
      </aside>
    </div>
    <div class="detail-grid">
      <article class="panel">${resourceFacts(resource)}</article>
      <article class="panel">
        <h2>Opis i zastosowanie</h2>
        <p>${escapeHtml(resource.description || 'Brak opisu.')}</p>
        ${resource.notes ? `<div class="notice notice--warning">${icon('alert', 18)}<p>${escapeHtml(resource.notes)}</p></div>` : ''}
        ${resource.tags?.length ? `<div class="tag-cloud">${resource.tags.map((tag) => `<span class="chip">${escapeHtml(tag)}</span>`).join('')}</div>` : ''}
        <h3>Atrybucja</h3>
        <textarea class="code-area" readonly aria-label="Wygenerowana atrybucja">${escapeHtml(attribution)}</textarea>
        <button class="button button--ghost button--small" data-action="copy-attribution" data-resource-id="${resource.id}">${icon('copy', 15)} Kopiuj atrybucję</button>
      </article>
    </div>
    ${related.length ? `<section class="related-section">${'<h2>Powiązane źródła</h2>'}<div class="source-grid">${related.map(sourceCard).join('')}</div></section>` : ''}`;
}
