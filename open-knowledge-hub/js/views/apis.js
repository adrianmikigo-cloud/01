import { APIS, API_MAP } from '../data/index.js';
import { emptyState, icon, openModal, pageHeader, badge, toast } from '../ui.js';
import { escapeHtml, fetchWithTimeout, truncate } from '../utils.js';

export const apiView = { query: '', category: '', key: 'all' };

export function renderApis() {
  const filtered = APIS.filter((item) => {
    const haystack = `${item.name} ${item.description} ${item.category} ${item.baseUrl}`.toLowerCase();
    return (!apiView.query || haystack.includes(apiView.query.toLowerCase())) && (!apiView.category || item.category === apiView.category) && (apiView.key === 'all' || String(item.keyRequired) === apiView.key);
  });
  const categories = [...new Set(APIS.map((item) => item.category))].sort();
  const publicTestable = APIS.filter((item) => item.test && !item.keyRequired).length;
  return `${pageHeader('API EXPLORER', 'Katalog API i tester', 'Oficjalne dokumentacje, limity, autoryzacja i rzeczywiste testy publicznych endpointów.', `<button class="button button--ghost" data-action="nav" data-href="#/licenses">${icon('shield')} License checker</button>`)}
    <div class="api-summary"><div>${icon('code', 22)}<span><strong>${APIS.length}</strong> API w katalogu</span></div><div>${icon('play', 22)}<span><strong>${publicTestable}</strong> publicznych testerów</span></div><div>${icon('lock', 22)}<span><strong>${APIS.filter((item) => item.keyRequired).length}</strong> wymaga backendu / klucza</span></div></div>
    <form class="filter-bar" data-form="api-filter"><label class="search-field">${icon('search', 18)}<input name="query" value="${escapeHtml(apiView.query)}" placeholder="Nazwa, kategoria, endpoint…" /></label><label><span>Kategoria</span><select name="category"><option value="">Wszystkie</option>${categories.map((item) => `<option value="${item.id || item}" ${apiView.category === item ? 'selected' : ''}>${item}</option>`).join('')}</select></label><label><span>Dostęp</span><select name="key"><option value="all">Wszystkie</option><option value="false" ${apiView.key === 'false' ? 'selected' : ''}>Bez klucza</option><option value="true" ${apiView.key === 'true' ? 'selected' : ''}>Wymaga klucza</option></select></label><button class="button button--primary">${icon('filter')} Filtruj</button></form>
    <div class="api-grid">${filtered.map((item) => `<article class="api-card">
      <div class="api-card__head"><div><span class="api-card__category">${escapeHtml(item.category)}</span><h2>${escapeHtml(item.name)}</h2></div>${badge(item.protocol, 'info')}</div>
      <p>${escapeHtml(item.description)}</p>
      <dl class="api-card__facts"><div><dt>Endpoint</dt><dd><code>${escapeHtml(item.baseUrl)}</code></dd></div><div><dt>Metody</dt><dd>${item.methods.map((method) => badge(method, 'neutral')).join(' ')}</dd></div><div><dt>Autoryzacja</dt><dd>${escapeHtml(item.auth)}</dd></div><div><dt>Limity</dt><dd>${escapeHtml(item.limits)}</dd></div><div><dt>Koszt</dt><dd>${escapeHtml(item.cost)}</dd></div><div><dt>Format</dt><dd>${escapeHtml(item.responseFormat)}</dd></div></dl>
      <details><summary>Przykładowe zapytanie</summary><pre class="code-block"><code>${escapeHtml(item.example.method)} ${escapeHtml(item.example.url)}</code></pre><p>${escapeHtml(item.example.note)}</p></details>
      <details><summary>Przykładowa integracja</summary><pre class="code-block"><code>${escapeHtml(item.integration)}</code></pre></details>
      <div class="api-card__footer"><a class="text-link" href="${escapeHtml(item.docs)}" target="_blank" rel="noopener noreferrer">Dokumentacja ${icon('external', 14)}</a><button class="button button--small ${item.test && !item.keyRequired ? 'button--primary' : 'button--ghost'}" data-action="api-test" data-api-id="${item.id}">${icon('play', 15)} ${item.keyRequired ? 'Wymaga backendu' : item.test ? 'Testuj API' : 'Pokaż integrację'}</button></div>
    </article>`).join('')}</div>
    ${!filtered.length ? emptyState('Brak API', 'Zmień filtry.', '', 'code') : ''}
    <div class="notice notice--warning">${icon('lock', 18)}<p><strong>Bezpieczeństwo:</strong> kluczy API nie wpisuj w tym interfejsie. Integracje wymagające sekretów potrzebują zewnętrznego backendu lub proxy. Tester wysyła tylko GET do predefiniowanych publicznych endpointów.</p></div>`;
}

export function openApiTester(id) {
  const api = API_MAP[id];
  if (!api) return;
  const canTest = Boolean(api.test && !api.keyRequired);
  const body = `<div class="tester-meta"><dl class="facts-grid facts-grid--compact"><div><dt>Endpoint</dt><dd><code>${escapeHtml(api.baseUrl)}</code></dd></div><div><dt>Autoryzacja</dt><dd>${escapeHtml(api.auth)}</dd></div><div><dt>Limity</dt><dd>${escapeHtml(api.limits)}</dd></div></dl></div>
    ${canTest ? `<form data-form="api-test-form" data-api-id="${api.id}"><label><span>Fraza testowa</span><input name="query" value="open knowledge" required ${api.test.queryParam ? '' : 'disabled'} /></label><p class="form-hint">Zapytanie zostanie zakodowane i wysłane metodą GET. Bez zapisu kluczy.</p><button class="button button--primary" type="submit">${icon('play', 16)} Uruchom rzeczywiste zapytanie</button></form><div id="apiTestResult" class="api-test-result"><p class="muted">Odpowiedź pojawi się tutaj.</p></div>` : `<div class="notice notice--warning">${icon('lock', 18)}<p>Ten endpoint wymaga klucza, konta lub niestandardowego zapytania. Ze względów bezpieczeństwa nie jest dostępny w publicznym testerze. Użyj dokumentacji i własnego backendu.</p></div><pre class="code-block"><code>${escapeHtml(api.integration)}</code></pre>`}`;
  openModal({ title: `API Tester · ${api.name}`, body, wide: true });
}

export function buildTestUrl(api, query = '') {
  if (!api.test) throw new Error('Brak zdefiniowanego publicznego testu.');
  const url = new URL(api.test.url);
  if (!['https:', 'http:'].includes(url.protocol)) throw new Error('Niedozwolony protokół.');
  if (api.test.queryParam && query) url.searchParams.set(api.test.queryParam, query);
  Object.entries(api.test.params || {}).forEach(([key, value]) => url.searchParams.set(key, value));
  return url.href;
}

export async function runApiTest(id, query) {
  const api = API_MAP[id];
  if (!api?.test || api.keyRequired) throw new Error('Ten endpoint nie jest dozwolony w testerze.');
  const url = buildTestUrl(api, query);
  const started = performance.now();
  const response = await fetchWithTimeout(url, { headers: { Accept: 'application/json' } }, 12000);
  const text = await response.text();
  const latency = Math.round(performance.now() - started);
  let pretty = text;
  try { pretty = JSON.stringify(JSON.parse(text), null, 2); } catch { /* keep text */ }
  return { url, status: response.status, ok: response.ok, contentType: response.headers.get('content-type') || '—', latency, size: new Blob([text]).size, preview: truncate(pretty, 18000) };
}
