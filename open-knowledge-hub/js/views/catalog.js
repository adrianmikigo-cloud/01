import { state } from '../state.js';
import { APIS, CATEGORIES, CATEGORY_MAP, LICENSE_LIST } from '../data/index.js';
import { emptyState, icon, pageHeader, sourceCard } from '../ui.js';
import { escapeHtml } from '../utils.js';
import { matchesResource, sortResources } from '../search.js';

export const catalogView = { category: '', query: '', license: '', api: '', sort: 'relevance', page: 1, pageSize: 24 };

export function resetCatalog(category = '') {
  Object.assign(catalogView, { category, query: '', license: '', api: '', sort: 'relevance', page: 1 });
}

export function renderCatalog(category = '') {
  catalogView.category = category || catalogView.category;
  const activeCategory = CATEGORY_MAP[catalogView.category];
  const resources = state.allResources();
  const sourceNames = [...new Set(resources.map((item) => item.sourceName || item.publisher).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pl'));
  const filtered = sortResources(resources.filter((item) => matchesResource(item, catalogView)), catalogView.sort);
  const visible = filtered.slice(0, catalogView.page * catalogView.pageSize);
  return `${pageHeader(activeCategory ? activeCategory.menu : 'KNOWLEDGE BASE', activeCategory ? activeCategory.name : 'Pełny katalog źródeł', activeCategory?.description || 'Wszystkie kuratorowane źródła w jednym wspólnym formacie.', `<button class="button button--ghost" data-action="nav" data-href="#/search">${icon('search')} Wyszukiwanie zaawansowane</button><button class="button button--primary" data-action="add-custom-resource">${icon('plus')} Dodaj zasób</button>`)}
    <form class="filter-bar" data-form="catalog-filter">
      <label class="search-field">${icon('search', 18)}<input name="query" type="search" value="${escapeHtml(catalogView.query)}" placeholder="Nazwa, temat, autor, tag…" aria-label="Filtruj katalog" /></label>
      <label><span>Kategoria</span><select name="category"><option value="">Wszystkie</option>${CATEGORIES.map((item) => `<option value="${item.id}" ${catalogView.category === item.id ? 'selected' : ''}>${item.name}</option>`).join('')}</select></label>
      <label><span>Licencja</span><select name="license"><option value="">Wszystkie</option>${LICENSE_LIST.map((item) => `<option value="${item.id}" ${catalogView.license === item.id ? 'selected' : ''}>${item.short}</option>`).join('')}</select></label>
      <label><span>API</span><select name="api"><option value="">Wszystkie</option><option value="true" ${catalogView.api === 'true' ? 'selected' : ''}>Ma API</option><option value="false" ${catalogView.api === 'false' ? 'selected' : ''}>Bez API</option></select></label>
      <label><span>Sortowanie</span><select name="sort"><option value="relevance" ${catalogView.sort === 'relevance' ? 'selected' : ''}>Domyślne</option><option value="name" ${catalogView.sort === 'name' ? 'selected' : ''}>Nazwa A–Z</option><option value="license" ${catalogView.sort === 'license' ? 'selected' : ''}>Potwierdzona licencja</option></select></label>
      <button class="button button--primary" type="submit">${icon('filter')} Filtruj</button>
    </form>
    <div class="results-summary"><span><strong>${filtered.length}</strong> zasobów · ${APIS.length} API w osobnym explorerze</span><span>Widok lokalnego katalogu — nie są to wyniki zewnętrznych API.</span></div>
    ${visible.length ? `<div class="source-grid">${visible.map(sourceCard).join('')}</div>${visible.length < filtered.length ? `<div class="load-more"><button class="button button--ghost" data-action="more-catalog">Pokaż więcej (${filtered.length - visible.length})</button></div>` : ''}` : emptyState('Brak wyników', 'Zmień filtry lub wyczyść wyszukiwanie.', `<button class="button button--ghost" data-action="clear-catalog">Wyczyść filtry</button>`)}
    <details class="source-directory"><summary>Źródła według wydawcy (${sourceNames.length})</summary><div class="tag-cloud">${sourceNames.map((name) => `<span class="chip">${escapeHtml(name)}</span>`).join('')}</div></details>`;
}
