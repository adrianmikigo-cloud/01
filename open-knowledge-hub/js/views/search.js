import { state } from '../state.js';
import { ADAPTERS, searchExternal } from '../adapters.js';
import { CATEGORIES, LICENSE_LIST } from '../data/index.js';
import { emptyState, icon, pageHeader, resultCard, sourceCard } from '../ui.js';
import { escapeHtml, formatDate } from '../utils.js';
import { matchesResource, sortResources } from '../search.js';

export const searchView = {
  query: '', provider: 'none', category: '', license: '', api: '', language: '', author: '', title: '',
  source: '', tag: '', type: '', format: '', yearFrom: '', yearTo: '', sort: 'relevance',
  localResults: [], liveResults: [], error: '', loading: false, searched: false
};

export function resetSearch(query = '') {
  Object.assign(searchView, { query, provider: 'none', category: '', license: '', api: '', language: '', author: '', title: '', source: '', tag: '', type: '', format: '', yearFrom: '', yearTo: '', sort: 'relevance', localResults: [], liveResults: [], error: '', loading: false, searched: false });
}

export async function performSearch() {
  searchView.loading = true;
  searchView.error = '';
  searchView.liveResults = [];
  searchView.searched = true;
  state.addHistory(searchView.query, searchView.provider === 'none' ? 'local' : 'live');
  searchView.localResults = sortResources(state.allResources().filter((item) => matchesResource(item, searchView)), searchView.sort);
  if (searchView.provider !== 'none') {
    try {
      searchView.liveResults = await searchExternal(searchView.provider, searchView.query, 8);
      searchView.liveResults.forEach((item) => state.cachePreview(item));
    } catch (error) {
      searchView.error = error.message;
    }
  }
  searchView.loading = false;
}

function filterOptions() {
  const resources = state.allResources();
  const languages = [...new Set(resources.map((item) => item.language).filter(Boolean))].sort();
  const sources = [...new Set(resources.map((item) => item.sourceName || item.publisher).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pl'));
  return { languages, sources };
}

export function renderSearch() {
  const { languages, sources } = filterOptions();
  const suggestions = [...new Set([...state.allResources().flatMap((item) => [item.name, ...(item.tags || [])]), ...state.history.map((item) => item.query)])].slice(0, 120);
  return `${pageHeader('CENTRAL SEARCH', 'Wyszukiwarka zasobów', 'Najpierw przeszukaj lokalny katalog. Opcjonalnie wykonaj rzeczywiste zapytanie do wybranego publicznego API.', `<button class="button button--ghost" data-action="clear-history">${icon('clock')} Wyczyść historię</button>`)}
    <form class="search-console panel" data-form="search-form">
      <div class="search-console__main">
        <label class="search-field search-field--large">${icon('search', 22)}<input id="globalSearchInput" name="query" type="search" list="searchSuggestions" value="${escapeHtml(searchView.query)}" placeholder='Np. "public domain" historia autor:NASA CC0…' aria-label="Fraza wyszukiwania" autocomplete="off" /></label>
        <button class="button button--primary button--large" type="submit">${searchView.loading ? icon('refresh') : icon('search')} Szukaj</button>
      </div>
      <datalist id="searchSuggestions">${suggestions.map((item) => `<option value="${escapeHtml(item)}"></option>`).join('')}</datalist>
      <div class="search-console__options">
        <label><span>Zakres wyników</span><select name="provider"><option value="none">Tylko lokalny katalog</option>${Object.entries(ADAPTERS).map(([key, adapter]) => `<option value="${key}" ${searchView.provider === key ? 'selected' : ''}>Katalog + ${adapter.label} API</option>`).join('')}</select></label>
        <label><span>Kategoria</span><select name="category"><option value="">Wszystkie</option>${CATEGORIES.map((item) => `<option value="${item.id}" ${searchView.category === item.id ? 'selected' : ''}>${item.name}</option>`).join('')}</select></label>
        <label><span>Licencja</span><select name="license"><option value="">Wszystkie</option>${LICENSE_LIST.map((item) => `<option value="${item.id}" ${searchView.license === item.id ? 'selected' : ''}>${item.short}</option>`).join('')}</select></label>
        <label><span>API</span><select name="api"><option value="">Wszystkie</option><option value="true" ${searchView.api === 'true' ? 'selected' : ''}>Ma API</option><option value="false" ${searchView.api === 'false' ? 'selected' : ''}>Bez API</option></select></label>
        <label><span>Sortowanie</span><select name="sort"><option value="relevance" ${searchView.sort === 'relevance' ? 'selected' : ''}>Domyślne</option><option value="name" ${searchView.sort === 'name' ? 'selected' : ''}>Nazwa A–Z</option><option value="newest" ${searchView.sort === 'newest' ? 'selected' : ''}>Najnowsze</option><option value="license" ${searchView.sort === 'license' ? 'selected' : ''}>Licencja</option></select></label>
      </div>
      <details class="advanced-search" ${searchView.author || searchView.title || searchView.yearFrom || searchView.format ? 'open' : ''}><summary>${icon('filter', 16)} Wyszukiwanie zaawansowane</summary>
        <div class="advanced-search__grid">
          <label><span>Tytuł</span><input name="title" value="${escapeHtml(searchView.title)}" placeholder="Fragment tytułu" /></label>
          <label><span>Autor / wydawca</span><input name="author" value="${escapeHtml(searchView.author)}" placeholder="Nazwisko lub organizacja" /></label>
          <label><span>Język</span><select name="language"><option value="">Wszystkie</option>${languages.map((item) => `<option value="${escapeHtml(item)}" ${searchView.language === item ? 'selected' : ''}>${escapeHtml(item)}</option>`).join('')}</select></label>
          <label><span>Źródło</span><select name="source"><option value="">Wszystkie</option>${sources.map((item) => `<option value="${escapeHtml(item)}" ${searchView.source === item ? 'selected' : ''}>${escapeHtml(item)}</option>`).join('')}</select></label>
          <label><span>Tag</span><input name="tag" value="${escapeHtml(searchView.tag)}" placeholder="np. maps, CC0" /></label>
          <label><span>Typ</span><input name="type" value="${escapeHtml(searchView.type)}" placeholder="np. Katalog / źródło wiedzy" /></label>
          <label><span>Format pliku</span><input name="format" value="${escapeHtml(searchView.format)}" placeholder="np. SVG, JSON, PDF" /></label>
          <label><span>Rok od</span><input name="yearFrom" type="number" min="0" max="2100" value="${escapeHtml(searchView.yearFrom)}" /></label>
          <label><span>Rok do</span><input name="yearTo" type="number" min="0" max="2100" value="${escapeHtml(searchView.yearTo)}" /></label>
        </div>
      </details>
    </form>
    <div class="suggestion-row"><span>Szybkie frazy:</span>${['historyczne zdjęcia', 'biblioteki animacji 2D', 'dane geograficzne', 'otwarte modele AI', 'darmowe fonty', 'dzieła CC0'].map((query) => `<button class="chip" data-action="example-search" data-query="${query}">${query}</button>`).join('')}</div>
    ${searchView.loading ? `<div class="loading-state">${icon('refresh', 24)} Trwa wyszukiwanie w katalogu i API…</div>` : ''}
    ${searchView.searched ? `<section class="search-results">
      <div class="search-results__header"><div><p class="eyebrow">KATALOG LOKALNY</p><h2>${searchView.localResults.length} wyników</h2></div><span>Dane z pliku katalogu w tej aplikacji.</span></div>
      ${searchView.localResults.length ? `<div class="source-grid">${searchView.localResults.slice(0, 24).map(sourceCard).join('')}</div>` : emptyState('Brak wyników lokalnych', 'Zmień frazę lub wyczyść filtry.', '', 'search')}
      ${searchView.provider !== 'none' ? `<div class="live-results"><div class="search-results__header"><div><p class="eyebrow">RZECZYWISTE WYNIKI API</p><h2>${ADAPTERS[searchView.provider].label} · ${searchView.liveResults.length}</h2></div><span>Odpowiedź pobrana bezpośrednio z publicznego endpointu.</span></div>${searchView.error ? `<div class="notice notice--danger">${icon('alert', 18)}<p><strong>API niedostępne z tej przeglądarki.</strong> ${escapeHtml(searchView.error)} Wyniki lokalne pozostają widoczne.</p></div>` : ''}${searchView.liveResults.length ? `<div class="result-grid">${searchView.liveResults.map(resultCard).join('')}</div>` : !searchView.error ? emptyState('API nie zwróciło wyników', 'Nie zastępujemy pustej odpowiedzi przykładowymi danymi.', '', 'info') : ''}</div>` : ''}
    </section>` : emptyState('Gotowy do wyszukiwania', 'Wpisz frazę i wybierz zakres. Frazy w cudzysłowie są wyszukiwane jako całość.', '', 'search')}
    ${state.history.length ? `<section class="panel history-panel"><h2>Historia wyszukiwania</h2><div class="table-wrap"><table class="data-table"><thead><tr><th>Fraza</th><th>Zakres</th><th>Kiedy</th></tr></thead><tbody>${state.history.slice(0, 10).map((item) => `<tr><td><button class="text-link" data-action="history-search" data-query="${escapeHtml(item.query)}">${escapeHtml(item.query)}</button></td><td>${item.scope === 'live' ? 'Katalog + API' : 'Katalog'}</td><td>${formatDate(item.at)}</td></tr>`).join('')}</tbody></table></div></section>` : ''}`;
}
