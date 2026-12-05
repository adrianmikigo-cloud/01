import { state } from '../state.js';
import { ADAPTERS, searchExternal } from '../adapters.js';
import { DISCOVERY_SEEDS } from '../data/index.js';
import { emptyState, icon, pageHeader, resultCard, sectionHeader, toast } from '../ui.js';
import { escapeHtml, fetchWithTimeout, normalizeUrl, truncate } from '../utils.js';

export const discoverView = { query: 'open source', provider: 'github', results: [], error: '', loading: false, checks: [], audit: null };

export async function runDiscovery() {
  discoverView.loading = true;
  discoverView.error = '';
  discoverView.results = [];
  try {
    discoverView.results = await searchExternal(discoverView.provider, discoverView.query, 10);
    discoverView.results.forEach((item) => state.cachePreview(item));
  } catch (error) {
    discoverView.error = error.message;
  }
  discoverView.loading = false;
}

export async function saveDiscovery(resource) {
  const entry = {
    ...resource, id: `discovered-${resource.provider}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: resource.name, url: resource.url, description: resource.description, categories: resource.categories || [],
    license: resource.license, author: resource.author || '', tags: resource.tags || [], sourceName: resource.sourceName,
    catalogDate: new Date().toISOString().slice(0, 10), status: 'discovered', notes: 'Zapisano z rzeczywistego wyniku API. Licencję i dostępność należy ponownie zweryfikować przed użyciem.'
  };
  await state.addResource(entry);
}

export async function runLinkCheck() {
  const resources = state.allResources().filter((item) => item.url).slice(0, 15);
  discoverView.checks = [];
  for (const resource of resources) {
    let result;
    try {
      const response = await fetchWithTimeout(resource.url, { method: 'HEAD', mode: 'cors', redirect: 'follow' }, 7000);
      result = { id: resource.id, name: resource.name, url: resource.url, status: response.ok ? 'available' : `http-${response.status}`, checkedAt: new Date().toISOString() };
    } catch (error) {
      result = { id: resource.id, name: resource.name, url: resource.url, status: error.name === 'AbortError' ? 'timeout' : 'unverified', checkedAt: new Date().toISOString(), note: 'CORS lub sieć uniemożliwiły pewną weryfikację; nie oznacza to niedziałającego linku.' };
    }
    discoverView.checks.push(result);
    await new Promise((resolve) => setTimeout(resolve, 180));
  }
  await state.addReport({ type: 'link-check', title: 'Ręczna kontrola linków', items: discoverView.checks });
}

export async function runCatalogAudit() {
  const resources = state.allResources();
  const urls = new Map();
  const duplicates = [];
  const missingLicenses = [];
  const missingDocs = [];
  resources.forEach((item) => {
    const normalized = normalizeUrl(item.url);
    if (!normalized) return;
    if (urls.has(normalized)) duplicates.push({ id: item.id, name: item.name, duplicateOf: urls.get(normalized).id });
    else urls.set(normalized, item);
    if (!item.license || item.license.id === 'UNKNOWN' || !item.license.verified) missingLicenses.push({ id: item.id, name: item.name, license: item.license?.name || 'Nieznana' });
    if (!item.docs) missingDocs.push({ id: item.id, name: item.name });
  });
  discoverView.audit = { checkedAt: new Date().toISOString(), total: resources.length, duplicates, missingLicenses, missingDocs };
  await state.addReport({ type: 'catalog-audit', title: 'Audyt katalogu', ...discoverView.audit });
  return discoverView.audit;
}

export function renderDiscover() {
  return `${pageHeader('DISCOVERY ENGINE', 'Odkrywaj nowe źródła', 'Rzeczywiste wyszukiwanie w publicznych API, zapisywanie odkryć i ręczna kontrola katalogu.', `<button class="button button--ghost" data-action="catalog-audit">${icon('shield')} Audytuj katalog</button><button class="button button--primary" data-action="link-check">${icon('refresh')} Sprawdź linki</button>`)}
    <div class="notice notice--info">${icon('info', 18)}<p><strong>Tryb ręczny.</strong> Platforma nie deklaruje automatycznego monitorowania. GitHub Actions może być uruchomiony ręcznie; żaden scheduler nie jest skonfigurowany.</p></div>
    <section class="panel discovery-console">
      <form data-form="discovery-form" class="discovery-form"><label class="search-field search-field--large">${icon('compass', 22)}<input name="query" value="${escapeHtml(discoverView.query)}" placeholder="Np. geospatial, animation, open data, diffusion…" required /></label><label><span>Źródło odkrywania</span><select name="provider">${Object.entries(ADAPTERS).map(([key, adapter]) => `<option value="${key}" ${discoverView.provider === key ? 'selected' : ''}>${adapter.label}</option>`).join('')}</select></label><button class="button button--primary button--large" type="submit">${discoverView.loading ? icon('refresh') : icon('compass')} DISCOVER NEW SOURCES</button></form>
      <div class="discovery-meta"><span>Limity API są przestrzegane przez cache, ograniczenie liczby wyników i brak zapytań cyklicznych.</span><span>Odkrycie nie jest automatycznie potwierdzoną licencją.</span></div>
    </section>
    ${discoverView.error ? `<div class="notice notice--danger">${icon('alert', 18)}<p>${escapeHtml(discoverView.error)}</p></div>` : ''}
    ${discoverView.loading ? `<div class="loading-state">${icon('refresh', 24)} Wyszukiwanie w publicznym API…</div>` : ''}
    ${discoverView.results.length ? `<section><div class="search-results__header"><div><p class="eyebrow">RZECZYWISTE ODKRYCIA</p><h2>${discoverView.results.length} wyników ${ADAPTERS[discoverView.provider].label}</h2></div><span>Zapisz wyłącznie zasoby, które chcesz ponownie zweryfikować.</span></div><div class="result-grid">${discoverView.results.map((item) => `<div class="discovery-result">${resultCard(item)}<button class="button button--ghost button--small" data-action="save-discovery" data-resource-id="${escapeHtml(item.id)}">${icon('save', 15)} Zapisz do katalogu</button></div>`).join('')}</div></section>` : ''}
    <div class="dashboard-grid">
      <article class="panel panel--wide">${sectionHeader('Katalogi startowe', 'Miejsca do dalszej eksploracji; nie są wszystkie otwartym API.')}<div class="seed-grid">${DISCOVERY_SEEDS.map((seed) => `<a class="seed-card" href="${escapeHtml(seed.url)}" target="_blank" rel="noopener noreferrer"><span class="seed-card__icon">${icon('globe', 19)}</span><span><strong>${escapeHtml(seed.name)}</strong><small>${escapeHtml(seed.note)}</small></span>${icon('external', 14)}</a>`).join('')}</div></article>
      <article class="panel">${sectionHeader('Kontrola linków', 'Sprawdza maks. 15 źródeł, bez równoległych ataków na API.')}${discoverView.checks.length ? `<div class="check-list">${discoverView.checks.map((item) => `<div><span class="status-dot ${item.status === 'available' ? 'status-dot--green' : item.status.startsWith('http') ? 'status-dot--red' : 'status-dot--amber'}"></span><span><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(item.status)}${item.note ? ` · ${escapeHtml(truncate(item.note, 70))}` : ''}</small></span></div>`).join('')}</div>` : emptyState('Nie uruchomiono', 'Użyj przycisku „Sprawdź linki”.', '', 'link')}</article>
      <article class="panel panel--wide">${sectionHeader('Raport audytu', 'Duplikaty, brakujące dokumentacje i licencje do weryfikacji.')}${discoverView.audit ? `<div class="audit-summary"><div><strong>${discoverView.audit.total}</strong><span>sprawdzonych</span></div><div><strong>${discoverView.audit.duplicates.length}</strong><span>duplikatów</span></div><div><strong>${discoverView.audit.missingLicenses.length}</strong><span>licencji do weryfikacji</span></div><div><strong>${discoverView.audit.missingDocs.length}</strong><span>brak dokumentacji</span></div></div>${discoverView.audit.duplicates.length ? `<h3>Duplikaty</h3><ul class="report-list">${discoverView.audit.duplicates.map((item) => `<li>${escapeHtml(item.name)} → ${escapeHtml(item.duplicateOf)}</li>`).join('')}</ul>` : '<p>Brak duplikatów URL.</p>'}` : emptyState('Audyt nieuruchomiony', 'Audyt działa lokalnie i nie wysyła danych na serwer.', '', 'shield')}</article>
    </div>`;
}
