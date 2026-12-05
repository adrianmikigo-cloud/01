import { state } from '../state.js';
import { CATEGORIES, LICENSE_LIST, getLicense } from '../data/index.js';
import { emptyState, icon, openModal, pageHeader, sectionHeader, sourceCard } from '../ui.js';
import { csvStringify, downloadFile, escapeHtml, formatDate } from '../utils.js';

export function renderCollections(collectionId = '') {
  const collection = state.collections.find((item) => item.id === collectionId);
  if (collection) {
    const resources = collection.resourceIds.map((id) => state.findResource(id)).filter(Boolean);
    return `${pageHeader('MY COLLECTIONS', collection.name, collection.description || 'Kolekcja zasobów.', `<button class="button button--ghost" data-action="nav" data-href="#/collections">${icon('arrow')} Wszystkie kolekcje</button><button class="button button--primary" data-action="add-collection-resource" data-collection-id="${collection.id}">${icon('plus')} Dodaj zasób</button>`)}
      <div class="collection-hero panel" style="--collection-color:${escapeHtml(collection.color || '#6ee7b7')}"><div class="collection-hero__icon">${icon('folder', 30)}</div><div><span class="eyebrow">${resources.length} ZASOBÓW</span><h2>${escapeHtml(collection.category || 'Kolekcja tematyczna')}</h2><p>Utworzono: ${formatDate(collection.createdAt)} · Aktualizacja: ${formatDate(collection.updatedAt || collection.createdAt)}</p></div><div class="collection-hero__actions"><button class="button button--ghost" data-action="export-collection-json" data-collection-id="${collection.id}">${icon('download')} JSON</button><button class="button button--ghost" data-action="export-collection-csv" data-collection-id="${collection.id}">${icon('download')} CSV</button><button class="button button--ghost" data-action="edit-collection" data-collection-id="${collection.id}">${icon('edit')} Edytuj</button><button class="button button--danger" data-action="delete-collection" data-collection-id="${collection.id}">${icon('trash')} Usuń</button></div></div>
      ${resources.length ? `<div class="source-grid">${resources.map(sourceCard).join('')}</div>` : emptyState('Kolekcja jest pusta', 'Dodaj zasoby z katalogu lub zapisanych odkryć.', `<button class="button button--primary" data-action="add-collection-resource" data-collection-id="${collection.id}">${icon('plus')} Dodaj zasób</button>`, 'folder')}`;
  }
  return `${pageHeader('RESOURCE MANAGER', 'Moje kolekcje i zasoby', 'Prywatny katalog zapisany w IndexedDB tej przeglądarki.', `<button class="button button--ghost" data-action="import-resources">${icon('upload')} Import JSON / CSV</button><button class="button button--ghost" data-action="export-library-json">${icon('download')} Eksport JSON</button><button class="button button--primary" data-action="create-collection">${icon('plus')} Nowa kolekcja</button>`)}
    <input id="resourceImport" type="file" accept=".json,.csv,application/json,text/csv" hidden />
    <section>${sectionHeader('Kolekcje tematyczne', 'Przykładowe zestawy gotowe do rozbudowy.')}<div class="collection-grid">${state.collections.map((item) => {
      const count = (item.resourceIds || []).filter((id) => state.findResource(id)).length;
      return `<article class="collection-card" style="--collection-color:${escapeHtml(item.color || '#6ee7b7')}"><button class="collection-card__main" data-action="nav" data-href="#/collections/${item.id}"><span class="collection-card__icon">${icon('folder', 24)}</span><span><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(item.description || 'Brak opisu')}</small></span></button><div class="collection-card__footer"><span>${count} zasobów</span><div><button class="icon-button" data-action="export-collection-json" data-collection-id="${item.id}" aria-label="Eksport JSON">${icon('download', 16)}</button><button class="icon-button" data-action="nav" data-href="#/collections/${item.id}" aria-label="Otwórz">${icon('arrow', 16)}</button></div></div></article>`;
    }).join('')}</div></section>
    <section class="panel manager-panel">${sectionHeader('Własne zasoby', 'Linki i materiały dodane ręcznie lub z discovery.', `<button class="button button--primary button--small" data-action="add-custom-resource">${icon('plus')} Dodaj zasób</button>`)}
      ${state.resources.length ? `<div class="table-wrap"><table class="data-table"><thead><tr><th>Nazwa</th><th>Kategoria</th><th>Licencja</th><th>Źródło</th><th>Akcje</th></tr></thead><tbody>${state.resources.map((item) => `<tr><td><button class="text-link" data-action="resource" data-resource-id="${item.id}">${escapeHtml(item.name)}</button>${item.notes ? `<small class="table-note">${escapeHtml(item.notes)}</small>` : ''}</td><td>${(item.categories || []).join(', ')}</td><td>${escapeHtml(item.license?.short || 'Unknown')}</td><td><a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" class="text-link">Otwórz ${icon('external', 13)}</a></td><td><button class="icon-button" data-action="delete-resource" data-resource-id="${item.id}" aria-label="Usuń">${icon('trash', 16)}</button></td></tr>`).join('')}</tbody></table></div>` : emptyState('Brak własnych zasobów', 'Dodaj pierwszy link lub zaimportuj plik JSON/CSV.', '', 'file')}
      <div class="manager-actions"><button class="button button--ghost" data-action="export-resources-json">${icon('download')} Eksport własnych JSON</button><button class="button button--ghost" data-action="export-resources-csv">${icon('download')} Eksport własnych CSV</button><button class="button button--ghost" data-action="detect-duplicates">${icon('search')} Wykryj duplikaty</button></div>
    </section>
    <section class="panel">${sectionHeader('Ulubione', `${state.favorites.length} zapisanych zasobów.`)}${state.favorites.length ? `<div class="source-grid">${state.favorites.slice(0, 8).map(sourceCard).join('')}</div>` : emptyState('Brak ulubionych', 'Zapisuj źródła z katalogu.', '', 'star')}</section>`;
}

export function openCollectionForm(collection = null) {
  const item = collection || { name: '', description: '', category: '', color: '#6ee7b7' };
  openModal({
    title: collection ? 'Edytuj kolekcję' : 'Nowa kolekcja',
    body: `<form data-form="collection-form" data-collection-id="${collection?.id || ''}"><div class="form-grid"><label><span>Nazwa</span><input name="name" value="${escapeHtml(item.name)}" required maxlength="80" /></label><label><span>Kategoria</span><select name="category"><option value="">Bez kategorii</option>${CATEGORIES.map((category) => `<option value="${category.name}" ${item.category === category.name ? 'selected' : ''}>${category.name}</option>`).join('')}</select></label><label class="form-grid__full"><span>Opis</span><textarea name="description" rows="3" maxlength="300">${escapeHtml(item.description)}</textarea></label><label><span>Kolor</span><input name="color" type="color" value="${escapeHtml(item.color || '#6ee7b7')}" /></label></div><button class="button button--primary" type="submit">${icon('save')} Zapisz kolekcję</button></form>`
  });
}

export function openCollectionResourcePicker(collectionId) {
  const collection = state.collections.find((item) => item.id === collectionId);
  if (!collection) return;
  const available = state.allResources().filter((item) => !collection.resourceIds.includes(item.id));
  openModal({
    title: `Dodaj do: ${collection.name}`,
    body: available.length ? `<form data-form="collection-resource-form" data-collection-id="${collection.id}"><label><span>Zasób</span><select name="resourceId" required>${available.map((item) => `<option value="${item.id}">${escapeHtml(item.name)} — ${escapeHtml(item.license?.short || 'Unknown')}</option>`).join('')}</select></label><button class="button button--primary" type="submit">${icon('plus')} Dodaj</button></form>` : emptyState('Wszystko już dodane', 'Nie ma więcej zasobów do wybrania.', '', 'check')
  });
}

export function openCustomResourceForm() {
  openModal({
    title: 'Dodaj własny zasób',
    wide: true,
    body: `<form data-form="custom-resource-form"><div class="form-grid"><label><span>Nazwa *</span><input name="name" required maxlength="140" /></label><label><span>Oryginalny URL *</span><input name="url" type="url" required placeholder="https://…" /></label><label><span>Kategoria *</span><select name="category" required>${CATEGORIES.map((category) => `<option value="${category.id}">${category.name}</option>`).join('')}</select></label><label><span>Autor / wydawca</span><input name="author" maxlength="140" /></label><label><span>Język</span><input name="language" value="pl" /></label><label><span>Typ</span><input name="type" value="Własny zasób" /></label><label class="form-grid__full"><span>Opis</span><textarea name="description" rows="3" maxlength="500"></textarea></label><label><span>Licencja</span><select name="license">${LICENSE_LIST.map((license) => `<option value="${license.id}">${license.name}</option>`).join('')}</select></label><label><span>Tagi (oddziel przecinkami)</span><input name="tags" placeholder="maps, historia, CC0" /></label><label><span>API</span><select name="api"><option value="false">Brak</option><option value="true">Tak</option></select></label><label><span>Pobieranie dozwolone</span><select name="downloadAllowed"><option value="false">Nie / niepotwierdzone</option><option value="true">Tak, potwierdzone</option></select></label><label><span>Link do licencji</span><input name="licenseUrl" type="url" placeholder="https://…" /></label><label class="toggle-row"><span><strong>Potwierdziłem licencję w źródle</strong><small>Bez tego oznaczenie pozostanie „wymaga weryfikacji”.</small></span><input name="licenseConfirmed" type="checkbox" /></label><label><span>Link do dokumentacji</span><input name="docs" type="url" placeholder="https://…" /></label><label><span>Oryginalny plik do pobrania</span><input name="originalDownload" type="url" placeholder="https://…" /></label><label class="form-grid__full"><span>Notatki i ograniczenia</span><textarea name="notes" rows="3" maxlength="600"></textarea></label></div><button class="button button--primary" type="submit">${icon('save')} Zapisz zasób</button></form>`
  });
}

export function exportCollection(collectionId, format = 'json') {
  const collection = state.collections.find((item) => item.id === collectionId);
  if (!collection) return;
  const resources = collection.resourceIds.map((id) => state.findResource(id)).filter(Boolean);
  if (format === 'csv') {
    downloadFile(`${collection.name.toLowerCase().replace(/\s+/g, '-')}.csv`, csvStringify(resources.map((item) => ({ name: item.name, url: item.url, author: item.author || '', license: item.license?.name || '', categories: item.categories, notes: item.notes || '' })), ['name', 'url', 'author', 'license', 'categories', 'notes']), 'text/csv;charset=utf-8');
  } else {
    downloadFile(`${collection.name.toLowerCase().replace(/\s+/g, '-')}.json`, JSON.stringify({ ...collection, resources }, null, 2));
  }
}

export async function importResourceFile(file) {
  const text = await file.text();
  let items;
  if (file.name.toLowerCase().endsWith('.csv')) items = csvParse(text);
  else {
    const parsed = JSON.parse(text);
    items = Array.isArray(parsed) ? parsed : parsed.resources || [];
  }
  if (!Array.isArray(items) || !items.length) throw new Error('Plik nie zawiera zasobów.');
  const normalized = items.map((item) => {
    const rawLicense = item.license;
    const matchedLicense = typeof rawLicense === 'string'
      ? LICENSE_LIST.find((license) => [license.id, license.short, license.name].some((value) => String(value).toLowerCase() === rawLicense.trim().toLowerCase()))
      : null;
    const license = rawLicense?.id
      ? { ...getLicense(rawLicense.id), ...rawLicense }
      : matchedLicense || { id: 'UNKNOWN', name: typeof rawLicense === 'string' && rawLicense.trim() ? rawLicense : 'Licencja nieznana', short: 'Unknown', verified: false };
    const category = CATEGORIES.some((entry) => entry.id === item.category) ? item.category : 'knowledge';
    const categories = Array.isArray(item.categories)
      ? item.categories.filter((id) => CATEGORIES.some((entry) => entry.id === id))
      : [category];
    return {
      name: item.name || item.title, url: item.url, description: item.description || '',
      categories: categories.length ? categories : ['knowledge'], license,
      author: item.author || '', tags: Array.isArray(item.tags) ? item.tags : String(item.tags || '').split(',').map((tag) => tag.trim()).filter(Boolean),
      notes: item.notes || '', docs: item.docs || '', catalogDate: new Date().toISOString().slice(0, 10)
    };
  }).filter((item) => item.name && item.url);
  return state.importResources(normalized);
}
