import { state } from '../state.js';
import { CATEGORIES, APIS } from '../data/index.js';
import { emptyState, icon, pageHeader, sectionHeader, sourceCard, statCard } from '../ui.js';
import { formatDate } from '../utils.js';

export function renderDashboard() {
  const resources = state.allResources();
  const verifiedLicenses = resources.filter((item) => item.license?.verified).length;
  const apiSources = resources.filter((item) => item.api).length;
  const keySources = resources.filter((item) => item.keyRequired).length;
  const recent = state.recent.map((id) => state.findResource(id)).filter(Boolean).slice(0, 5);
  const recentSources = resources.slice(-8).reverse();
  return `${pageHeader('OPEN KNOWLEDGE · DIGITAL ASSET HUB', 'Centrum otwartej wiedzy', 'Odkrywaj, weryfikuj i organizuj darmowe źródła, API, biblioteki oraz zasoby cyfrowe dla swoich projektów.', `<button class="button button--ghost" data-action="open-assistant">${icon('bot')} Asystent</button><button class="button button--primary" data-action="nav" data-href="#/discover">${icon('compass')} Discover new sources</button>`)}
    <section class="stats-grid" aria-label="Statystyki platformy">
      ${statCard('Źródła w katalogu', resources.length, 'layers')}
      ${statCard('Kategorie', CATEGORIES.length, 'grid')}
      ${statCard('API w explorerze', APIS.length, 'code', 'stat-card--cyan')}
      ${statCard('Ulubione', state.favorites.length, 'star', 'stat-card--amber')}
      ${statCard('Kolekcje', state.collections.length, 'folder', 'stat-card--violet')}
      ${statCard('Projekty', state.projects.length, 'briefcase', 'stat-card--green')}
    </section>
    <section class="dashboard-grid">
      <article class="panel panel--wide">
        ${sectionHeader('Kategorie wiedzy', 'Szybki dostęp do głównych bibliotek.', `<button class="text-link" data-action="nav" data-href="#/catalog">Zobacz wszystkie ${icon('arrow', 15)}</button>`)}
        <div class="category-grid">${CATEGORIES.map((category) => {
          const count = resources.filter((item) => item.categories.includes(category.id)).length;
          return `<button class="category-card" data-action="nav" data-href="#/catalog/${category.id}"><span class="category-card__icon">${icon(category.icon, 21)}</span><span><strong>${category.name}</strong><small>${count} źródeł</small></span>${icon('arrow', 15)}</button>`;
        }).join('')}</div>
      </article>
      <article class="panel">
        ${sectionHeader('Status katalogu', 'Dane katalogu, nie obietnica dostępności.')}
        <div class="status-list">
          <div><span class="status-dot status-dot--green"></span><span>Potwierdzone licencje</span><strong>${verifiedLicenses}</strong></div>
          <div><span class="status-dot status-dot--cyan"></span><span>Źródła z API</span><strong>${apiSources}</strong></div>
          <div><span class="status-dot status-dot--amber"></span><span>Wymagają klucza / konta</span><strong>${keySources}</strong></div>
          <div><span class="status-dot status-dot--violet"></span><span>Do weryfikacji licencji</span><strong>${resources.length - verifiedLicenses}</strong></div>
        </div>
        <div class="notice notice--info">${icon('info', 18)}<p>Status źródła zmienia się dopiero po rzeczywistym teście. Katalog nie uruchamia automatycznego monitorowania.</p></div>
      </article>
      <article class="panel panel--wide">
        ${sectionHeader('Ostatnio dodane do katalogu', 'Najnowsze pozycje w kuratorowanym zestawieniu.')}
        <div class="source-grid source-grid--dashboard">${recentSources.map(sourceCard).join('')}</div>
      </article>
      <article class="panel">
        ${sectionHeader('Ostatnio używane', 'Twoja lokalna historia w tej przeglądarce.')}
        ${recent.length ? `<div class="compact-list">${recent.map((item) => `<button data-action="resource" data-resource-id="${item.id}"><span class="compact-list__icon">${icon('clock', 16)}</span><span><strong>${item.name}</strong><small>${item.sourceName || item.publisher || 'Zasób'}</small></span>${icon('arrow', 14)}</button>`).join('')}</div>` : emptyState('Brak historii', 'Otwórz dowolny zasób, aby pojawił się tutaj.', '', 'clock')}
        ${state.history.length ? `<div class="history-chips">${state.history.slice(0, 5).map((item) => `<button class="chip" data-action="history-search" data-query="${item.query}">${icon('search', 13)} ${item.query}</button>`).join('')}</div>` : ''}
      </article>
      <article class="panel">
        ${sectionHeader('Ulubione', 'Podgląd zapisanych zasobów.')}
        ${state.favorites.length ? `<div class="compact-list">${state.favorites.slice(0, 5).map((item) => `<button data-action="resource" data-resource-id="${item.id}"><span class="compact-list__icon">${icon('star', 16)}</span><span><strong>${item.name}</strong><small>${item.license?.short || 'Unknown'}</small></span>${icon('arrow', 14)}</button>`).join('')}</div>` : emptyState('Brak ulubionych', 'Zapisuj źródła przyciskiem z gwiazdką.', `<button class="button button--ghost button--small" data-action="nav" data-href="#/catalog">Przeglądaj katalog</button>`, 'star')}
      </article>
      <article class="panel panel--wide">
        ${sectionHeader('Ostatnie wyszukiwania', 'Historia jest przechowywana tylko lokalnie.')}
        ${state.history.length ? `<div class="table-wrap"><table class="data-table"><thead><tr><th>Fraza</th><th>Zakres</th><th>Data</th></tr></thead><tbody>${state.history.slice(0, 6).map((item) => `<tr><td><button class="text-link" data-action="history-search" data-query="${item.query}">${item.query}</button></td><td>${item.scope === 'live' ? 'Katalog + API' : 'Katalog lokalny'}</td><td>${formatDate(item.at)}</td></tr>`).join('')}</tbody></table></div>` : emptyState('Brak wyszukiwań', 'Użyj szybkiego wyszukiwania u góry.', '', 'search')}
      </article>
    </section>`;
}
