import './data/index.js';
import { state } from './state.js';
import { APIS, CATEGORIES, SOURCES, getLicense } from './data/index.js';
import { icon, openModal, closeModal, toast, confirmAction } from './ui.js';
import { csvStringify, downloadFile, escapeHtml, normalizeUrl, safeUrl } from './utils.js';
import { renderDashboard } from './views/dashboard.js';
import { catalogView, resetCatalog, renderCatalog } from './views/catalog.js';
import { renderResource } from './views/resource.js';
import { performSearch, renderSearch, resetSearch, searchView } from './views/search.js';
import { apiView, openApiTester, renderApis, runApiTest } from './views/apis.js';
import { discoverView, renderDiscover, runCatalogAudit, runDiscovery, runLinkCheck, saveDiscovery } from './views/discover.js';
import { licenseView, renderLicenses } from './views/licenses.js';
import { exportCollection, importResourceFile, openCollectionForm, openCollectionResourcePicker, openCustomResourceForm, renderCollections } from './views/collections.js';
import { exportProject, openProjectForm, openProjectResourcePicker, printProject, renderProjects } from './views/projects.js';
import { downloadAsset, openAssetPreview, renderAssets } from './views/assets.js';
import { analyzeProject, assistantReport, assistantView, renderAssistant, runAssistant, saveAssistantCollection, saveAssistantProject } from './views/assistant.js';
import { exportSettingsData, renderSettings } from './views/settings.js';
import { generateAttribution } from './data/licenses.js';

const NAV_GROUPS = [
  { label: 'PLATFORMA', items: [{ id: 'overview', label: 'OVERVIEW', href: '#/overview', icon: 'grid' }] },
  { label: 'WIEDZA I ZASOBY', items: [
    { id: 'encyclopedias', label: 'ENCYCLOPEDIAS', href: '#/catalog/encyclopedias', icon: 'book' },
    { id: 'knowledge', label: 'KNOWLEDGE BASE', href: '#/catalog/knowledge', icon: 'layers' },
    { id: 'images', label: 'PHOTO LIBRARIES', href: '#/catalog/images', icon: 'image' },
    { id: 'video', label: 'VIDEO LIBRARIES', href: '#/catalog/video', icon: 'video' },
    { id: 'audio', label: 'AUDIO LIBRARIES', href: '#/catalog/audio', icon: 'audio' },
    { id: 'books', label: 'DIGITAL BOOKS', href: '#/catalog/books', icon: 'library' },
    { id: 'archives', label: 'HISTORICAL ARCHIVES', href: '#/catalog/archives', icon: 'archive' },
    { id: 'science', label: 'SCIENCE & RESEARCH', href: '#/catalog/science', icon: 'flask' },
    { id: 'data', label: 'OPEN DATA', href: '#/catalog/data', icon: 'database' },
    { id: 'geo', label: 'MAPS & GEOGRAPHY', href: '#/catalog/geo', icon: 'map' },
    { id: 'programming', label: 'PROGRAMMING LIBRARIES', href: '#/catalog/programming', icon: 'code' },
    { id: 'design', label: 'ICONS & FONTS', href: '#/catalog/design', icon: 'palette' },
    { id: 'ai', label: 'AI MODELS', href: '#/catalog/ai', icon: 'sparkles' }
  ] },
  { label: 'NARZĘDZIA', items: [
    { id: 'search', label: 'CENTRAL SEARCH', href: '#/search', icon: 'search' },
    { id: 'apis', label: 'API EXPLORER', href: '#/apis', icon: 'code' },
    { id: 'discover', label: 'DISCOVER SOURCES', href: '#/discover', icon: 'compass' },
    { id: 'licenses', label: 'LICENSE CHECKER', href: '#/licenses', icon: 'shield' },
    { id: 'assistant', label: 'RESOURCE ASSISTANT', href: '#/assistant', icon: 'bot' },
    { id: 'assets', label: 'FILE MANAGER', href: '#/assets', icon: 'folder' }
  ] },
  { label: 'MOJA PRZESTRZEŃ', items: [
    { id: 'collections', label: 'MY COLLECTIONS', href: '#/collections', icon: 'star', count: () => state.favorites.length },
    { id: 'projects', label: 'PROJECT WORKSPACE', href: '#/projects', icon: 'briefcase', count: () => state.projects.length },
    { id: 'settings', label: 'SETTINGS', href: '#/settings', icon: 'settings' }
  ] }
];

const ROUTE_TITLES = {
  overview: 'OVERVIEW', catalog: 'KNOWLEDGE BASE', resource: 'RESOURCE DETAIL', search: 'CENTRAL SEARCH',
  apis: 'API EXPLORER', discover: 'DISCOVER SOURCES', licenses: 'LICENSE CHECKER', collections: 'MY COLLECTIONS',
  projects: 'PROJECT WORKSPACE', assets: 'FILE MANAGER', assistant: 'RESOURCE ASSISTANT', settings: 'SETTINGS'
};

let renderedRoute = '';
let rendering = false;

function renderNavigation(activeId) {
  const nav = document.getElementById('primaryNav');
  nav.innerHTML = NAV_GROUPS.map((group) => `<div class="nav-group"><div class="nav-group__label">${group.label}</div>${group.items.map((item) => {
    const count = item.count ? item.count() : null;
    return `<a class="nav-link ${item.id === activeId ? 'is-active' : ''}" href="${item.href}" ${item.id === activeId ? 'aria-current="page"' : ''}>${icon(item.icon)}<span>${item.label}</span>${count ? `<span class="nav-link__count">${count}</span>` : ''}</a>`;
  }).join('')}</div>`).join('');
}

function setShell(routeName, param) {
  const category = CATEGORIES.find((item) => item.id === param);
  const title = routeName === 'catalog' && category ? category.menu : ROUTE_TITLES[routeName] || 'OPEN KNOWLEDGE';
  document.getElementById('breadcrumb').innerHTML = `<span>OPEN KNOWLEDGE HUB</span><strong>${escapeHtml(title)}</strong>`;
  document.title = `${title} · Open Knowledge Hub`;
  const activeId = routeName === 'catalog' ? (param || 'knowledge') : routeName === 'collections' || routeName === 'projects' ? routeName : routeName;
  renderNavigation(activeId);
}

function enhanceImages() {
  document.querySelectorAll('#mainContent img').forEach((image) => {
    image.addEventListener('error', () => {
      image.style.display = 'none';
      const parent = image.parentElement;
      if (parent) parent.classList.add('result-card__media--empty');
    }, { once: true });
  });
}

function renderRoute(scroll = false) {
  if (rendering) return;
  rendering = true;
  const raw = location.hash.replace(/^#\/?/, '') || 'overview';
  const [routeName, param = ''] = raw.split('/');
  const main = document.getElementById('mainContent');
  try {
    let html = '';
    switch (routeName) {
      case 'overview': html = renderDashboard(); break;
      case 'catalog':
        if (renderedRoute !== raw) resetCatalog(param);
        html = renderCatalog(param);
        break;
      case 'resource': html = renderResource(param); break;
      case 'search': html = renderSearch(); break;
      case 'apis': html = renderApis(); break;
      case 'discover': html = renderDiscover(); break;
      case 'licenses': html = renderLicenses(); break;
      case 'collections': html = renderCollections(param); break;
      case 'projects': html = renderProjects(param); break;
      case 'assets': html = renderAssets(); break;
      case 'assistant': html = renderAssistant(); break;
      case 'settings': html = renderSettings(); break;
      default: html = renderDashboard();
    }
    main.innerHTML = html;
    setShell(routeName, param);
    const favoriteCount = document.getElementById('favoriteCount');
    if (favoriteCount) favoriteCount.textContent = state.favorites.length;
    enhanceImages();
    if (scroll && renderedRoute !== raw) window.scrollTo({ top: 0, behavior: 'auto' });
    renderedRoute = raw;
  } catch (error) {
    console.error(error);
    main.innerHTML = `<div class="notice notice--danger">${icon('alert')}<p>Nie udało się wyrenderować widoku: ${escapeHtml(error.message)}</p></div>`;
  } finally {
    rendering = false;
  }
}

function navigate(href) {
  if (location.hash === href) renderRoute();
  else location.hash = href;
}

function formObject(form) {
  return Object.fromEntries(new FormData(form).entries());
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    document.execCommand('copy');
    area.remove();
  }
}

function openAddToCollection(resourceId) {
  const resource = state.findResource(resourceId);
  if (!resource) return;
  if (!state.collections.length) return toast('Najpierw utwórz kolekcję.', 'info');
  openModal({
    title: 'Dodaj do kolekcji',
    body: `<form data-form="favorite-collection-form" data-resource-id="${resource.id}"><label><span>Kolekcja</span><select name="collectionId">${state.collections.map((collection) => `<option value="${collection.id}">${escapeHtml(collection.name)}</option>`).join('')}</select></label><p class="form-hint">${escapeHtml(resource.name)}</p><button class="button button--primary" type="submit">${icon('folder')} Dodaj</button></form>`
  });
}

function openBrokenReport(resourceId) {
  const resource = state.findResource(resourceId);
  if (!resource) return;
  openModal({
    title: 'Zgłoś niedziałający link',
    body: `<form data-form="report-form" data-resource-id="${resource.id}"><p><strong>${escapeHtml(resource.name)}</strong><br><span class="muted">${escapeHtml(resource.url)}</span></p><label><span>Co jest nie tak?</span><select name="reason"><option>Link nie działa</option><option>Brak dostępu / paywall</option><option>Nieprawidłowa licencja</option><option>Inny problem</option></select></label><label><span>Notatka</span><textarea name="note" rows="3" maxlength="500"></textarea></label><button class="button button--danger" type="submit">${icon('alert')} Zapisz zgłoszenie lokalnie</button></form>`
  });
}

async function handleAction(action, element, event) {
  const id = element.dataset.resourceId;
  switch (action) {
    case 'toggle-sidebar': {
      const sidebar = document.getElementById('sidebar');
      const open = sidebar.classList.toggle('is-open');
      document.getElementById('sidebarBackdrop').hidden = !open;
      element.setAttribute('aria-expanded', String(open));
      break;
    }
    case 'close-sidebar':
      document.getElementById('sidebar').classList.remove('is-open');
      document.getElementById('sidebarBackdrop').hidden = true;
      document.querySelector('[data-action="toggle-sidebar"]')?.setAttribute('aria-expanded', 'false');
      break;
    case 'nav': navigate(element.dataset.href); break;
    case 'toggle-theme':
      state.updateSettings({ theme: state.settings.theme === 'dark' ? 'light' : 'dark' });
      renderRoute();
      break;
    case 'favorite': {
      const resource = state.findResource(id);
      if (!resource) break;
      const added = await state.toggleFavorite(resource);
      toast(added ? 'Dodano do ulubionych.' : 'Usunięto z ulubionych.', added ? 'success' : 'info');
      renderRoute();
      break;
    }
    case 'resource':
      if (id) { state.addRecent(id); navigate(`#/resource/${id}`); }
      break;
    case 'close-modal': closeModal(); break;
    case 'add-custom-resource': openCustomResourceForm(); break;
    case 'create-collection': openCollectionForm(); break;
    case 'edit-collection': openCollectionForm(state.collections.find((item) => item.id === element.dataset.collectionId)); break;
    case 'delete-collection': {
      const collection = state.collections.find((item) => item.id === element.dataset.collectionId);
      if (!collection) break;
      if (await confirmAction('Usunąć kolekcję?', `Kolekcja „${collection.name}” zostanie usunięta. Zasoby w katalogu pozostaną.`)) {
        await state.deleteCollection(collection.id); toast('Kolekcja usunięta.', 'info'); navigate('#/collections');
      }
      break;
    }
    case 'add-collection-resource': openCollectionResourcePicker(element.dataset.collectionId); break;
    case 'add-to-collection': openAddToCollection(id); break;
    case 'export-collection-json': exportCollection(element.dataset.collectionId, 'json'); break;
    case 'export-collection-csv': exportCollection(element.dataset.collectionId, 'csv'); break;
    case 'import-resources': document.getElementById('resourceImport')?.click(); break;
    case 'export-library-json': downloadFile('open-knowledge-library.json', JSON.stringify(state.exportAll(), null, 2)); break;
    case 'export-resources-json': downloadFile('open-knowledge-resources.json', JSON.stringify(state.resources, null, 2)); break;
    case 'export-resources-csv': downloadFile('open-knowledge-resources.csv', csvStringify(state.resources.map((item) => ({ name: item.name, url: item.url, description: item.description, author: item.author, license: item.license?.name, categories: item.categories, tags: item.tags, notes: item.notes })), ['name', 'url', 'description', 'author', 'license', 'categories', 'tags', 'notes']), 'text/csv;charset=utf-8'); break;
    case 'delete-resource': {
      const resource = state.findResource(id);
      if (!resource || SOURCES.some((item) => item.id === id)) break;
      if (await confirmAction('Usunąć własny zasób?', `„${resource.name}” zostanie usunięty z biblioteki i kolekcji.`)) {
        await state.removeResource(id); toast('Zasób usunięty.', 'info'); renderRoute();
      }
      break;
    }
    case 'detect-duplicates': {
      const seen = new Map(); const duplicates = [];
      state.allResources().forEach((item) => { const key = normalizeUrl(item.url); if (!key) return; if (seen.has(key)) duplicates.push(`${item.name} ↔ ${seen.get(key)}`); else seen.set(key, item.name); });
      openModal({ title: 'Wykrywanie duplikatów', body: duplicates.length ? `<ul class="report-list">${duplicates.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>` : '<p>Nie znaleziono duplikatów URL.</p>' });
      break;
    }
    case 'create-project': openProjectForm(); break;
    case 'edit-project': openProjectForm(state.projects.find((item) => item.id === element.dataset.projectId)); break;
    case 'delete-project': {
      const project = state.projects.find((item) => item.id === element.dataset.projectId);
      if (project && await confirmAction('Usunąć projekt?', `Projekt „${project.name}” zostanie usunięty.`)) { await state.deleteProject(project.id); toast('Projekt usunięty.', 'info'); navigate('#/projects'); }
      break;
    }
    case 'add-project-resource': openProjectResourcePicker(element.dataset.projectId); break;
    case 'remove-project-resource': {
      const project = state.projects.find((item) => item.id === element.dataset.projectId);
      if (project) { project.resourceIds = project.resourceIds.filter((resourceId) => resourceId !== id); await state.saveProject(project); renderRoute(); }
      break;
    }
    case 'export-project-json': exportProject(element.dataset.projectId, 'json'); break;
    case 'export-project-csv': exportProject(element.dataset.projectId, 'csv'); break;
    case 'export-project-md': exportProject(element.dataset.projectId, 'md'); break;
    case 'export-project-pdf': printProject(element.dataset.projectId); break;
    case 'asset-upload': document.getElementById('assetInput')?.click(); break;
    case 'asset-preview': await openAssetPreview(element.dataset.assetId); break;
    case 'asset-download': downloadAsset(element.dataset.assetId); break;
    case 'asset-delete': {
      const asset = state.assets.find((item) => item.id === element.dataset.assetId);
      if (asset && await confirmAction('Usunąć plik?', `Plik „${asset.name}” zostanie usunięty z IndexedDB.`)) { await state.removeAsset(asset.id); toast('Plik usunięty.', 'info'); renderRoute(); }
      break;
    }
    case 'api-test': openApiTester(element.dataset.apiId); break;
    case 'save-discovery': {
      const resource = state.findResource(id);
      if (resource) { await saveDiscovery(resource); toast('Zapisano do własnego katalogu.'); renderRoute(); }
      break;
    }
    case 'link-check':
      toast('Rozpoczynam ręczną kontrolę maks. 15 linków…', 'info');
      await runLinkCheck(); renderRoute(); toast('Kontrola zakończona. CORS nie jest dowodem awarii.', 'info');
      break;
    case 'catalog-audit': await runCatalogAudit(); renderRoute(); toast('Audyt katalogu zakończony.'); break;
    case 'copy-link': {
      const resource = state.findResource(id); if (resource) { await copyText(resource.url); toast('Skopiowano link źródłowy.'); } break;
    }
    case 'copy-attribution': {
      const resource = state.findResource(id); if (resource) { await copyText(generateAttribution(resource)); toast('Skopiowano atrybucję.'); } break;
    }
    case 'report-broken': openBrokenReport(id); break;
    case 'resource-api': {
      const api = APIS.find((item) => item.sourceId === id);
      if (api) { navigate('#/apis'); setTimeout(() => openApiTester(api.id), 30); } else toast('Brak dedykowanego API dla tego zasobu.', 'info');
      break;
    }
    case 'history-search': resetSearch(element.dataset.query || ''); navigate('#/search'); await performSearch(); renderRoute(); break;
    case 'example-search': resetSearch(element.dataset.query || ''); navigate('#/search'); await performSearch(); renderRoute(); break;
    case 'clear-history': state.clearHistory(); renderRoute(); toast('Historia wyczyszczona.', 'info'); break;
    case 'more-catalog': catalogView.page += 1; renderRoute(); break;
    case 'clear-catalog': resetCatalog(); renderRoute(); break;
    case 'assistant-example': assistantView.description = element.dataset.query || ''; runAssistant(); renderRoute(); break;
    case 'assistant-report': if (assistantView.result) downloadFile('resource-assistant-report.md', assistantReport(assistantView.result), 'text/markdown;charset=utf-8'); break;
    case 'assistant-save-collection': await saveAssistantCollection(); break;
    case 'assistant-save-project': await saveAssistantProject(); break;
    case 'settings-export': exportSettingsData(); break;
    case 'settings-reset':
      if (await confirmAction('Zresetować wszystkie dane?', 'Ulubione, własne zasoby, kolekcje, projekty, pliki, raporty i historia zostaną usunięte z tej przeglądarki.', 'Resetuj dane')) { await state.reset(); toast('Dane zostały zresetowane.', 'info'); navigate('#/overview'); }
      break;
    default: break;
  }
}

document.addEventListener('click', async (event) => {
  const actionElement = event.target.closest('[data-action]');
  if (!actionElement) {
    if (event.target.id === 'sidebarBackdrop') await handleAction('close-sidebar', actionElement, event);
    return;
  }
  if (actionElement.disabled) return;
  event.preventDefault();
  try { await handleAction(actionElement.dataset.action, actionElement, event); }
  catch (error) { console.error(error); toast(error.message || 'Wystąpił nieoczekiwany błąd.', 'danger'); }
});

document.addEventListener('submit', async (event) => {
  const form = event.target.closest('form[data-form]');
  if (!form) return;
  event.preventDefault();
  const type = form.dataset.form;
  const data = formObject(form);
  try {
    switch (type) {
      case 'quick-search': {
        resetSearch(data.query || '');
        navigate('#/search');
        await performSearch();
        renderRoute();
        break;
      }
      case 'catalog-filter':
        Object.assign(catalogView, data, { page: 1 });
        renderRoute();
        break;
      case 'search-form':
        Object.assign(searchView, data);
        await performSearch();
        renderRoute();
        break;
      case 'api-filter':
        Object.assign(apiView, data);
        renderRoute();
        break;
      case 'discovery-form':
        discoverView.query = data.query; discoverView.provider = data.provider;
        await runDiscovery(); renderRoute();
        break;
      case 'assistant-form':
        assistantView.description = data.description || '';
        runAssistant(); renderRoute();
        break;
      case 'custom-resource-form': {
        const baseLicense = getLicense(data.license);
        const resource = await state.addResource({
          name: data.name.trim(), url: safeUrl(data.url), description: data.description.trim(), categories: [data.category],
          author: data.author.trim(), language: data.language.trim() || 'en', type: data.type.trim() || 'Własny zasób',
          api: data.api === 'true', apiName: data.api === 'true' ? 'Własna integracja' : '', auth: 'Do weryfikacji', keyRequired: false,
          cost: 'Do weryfikacji', limits: 'Do weryfikacji', format: [], tags: data.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
          license: { ...baseLicense, url: data.licenseUrl || baseLicense.url, verified: data.licenseConfirmed === 'on' && baseLicense.verified },
          licenseScope: 'Deklaracja użytkownika — potwierdź w źródle', downloadAllowed: data.downloadAllowed === 'true',
          originalDownload: safeUrl(data.originalDownload), docs: safeUrl(data.docs), notes: data.notes.trim(), status: 'custom', catalogDate: new Date().toISOString().slice(0, 10)
        });
        closeModal(); toast('Zasób zapisany.'); navigate('#/collections');
        break;
      }
      case 'collection-form': {
        const existing = state.collections.find((item) => item.id === form.dataset.collectionId);
        await state.saveCollection({ id: existing?.id, name: data.name.trim(), description: data.description.trim(), category: data.category, color: data.color, resourceIds: existing?.resourceIds || [] });
        closeModal(); toast('Kolekcja zapisana.'); renderRoute();
        break;
      }
      case 'collection-resource-form': {
        const collection = state.collections.find((item) => item.id === form.dataset.collectionId);
        if (collection) { collection.resourceIds = [...new Set([...(collection.resourceIds || []), data.resourceId])]; await state.saveCollection(collection); }
        closeModal(); toast('Zasób dodany do kolekcji.'); renderRoute();
        break;
      }
      case 'favorite-collection-form': {
        const collection = state.collections.find((item) => item.id === data.collectionId);
        if (collection) { collection.resourceIds = [...new Set([...(collection.resourceIds || []), form.dataset.resourceId])]; await state.saveCollection(collection); }
        closeModal(); toast('Dodano do kolekcji.'); renderRoute();
        break;
      }
      case 'project-form': {
        const existing = state.projects.find((item) => item.id === form.dataset.projectId);
        await state.saveProject({ id: existing?.id, name: data.name.trim(), description: data.description.trim(), category: data.category, status: data.status, notes: data.notes.trim(), resourceIds: existing?.resourceIds || [] });
        closeModal(); toast('Projekt zapisany.'); renderRoute();
        break;
      }
      case 'project-resource-form': {
        const project = state.projects.find((item) => item.id === form.dataset.projectId);
        if (project) { project.resourceIds = [...new Set([...(project.resourceIds || []), data.resourceId])]; await state.saveProject(project); }
        closeModal(); toast('Zasób przypisany do projektu.'); renderRoute();
        break;
      }
      case 'api-test-form': {
        const container = document.getElementById('apiTestResult');
        try {
          const result = await runApiTest(form.dataset.apiId, data.query);
          if (container) container.innerHTML = `<div class="test-status"><span class="badge badge--${result.ok ? 'success' : 'danger'}">HTTP ${result.status}</span><span class="badge">${escapeHtml(result.contentType)}</span><span class="badge">${result.latency} ms</span><span class="badge">${Math.ceil(result.size / 1024)} KB</span></div><p class="form-hint">GET ${escapeHtml(result.url)}</p><pre class="code-block"><code>${escapeHtml(result.preview)}</code></pre>`;
        } catch (error) {
          if (container) container.innerHTML = `<div class="notice notice--danger">${icon('alert', 18)}<p><strong>Nie udało się wykonać testu.</strong> ${escapeHtml(error.message)} Żadne fikcyjne dane nie zostały pokazane.</p></div>`;
        }
        break;
      }
      case 'report-form': {
        const resource = state.findResource(form.dataset.resourceId);
        await state.addReport({ type: 'broken-link', title: `Zgłoszenie: ${resource?.name || 'Zasób'}`, resourceId: resource?.id, url: resource?.url, reason: data.reason, note: data.note });
        closeModal(); toast('Zgłoszenie zapisane lokalnie.', 'info');
        break;
      }
      default: break;
    }
  } catch (error) {
    console.error(error);
    toast(error.message || 'Operacja nie powiodła się.', 'danger');
  }
});

document.addEventListener('change', async (event) => {
  const target = event.target;
  try {
    if (target.matches('[data-action="license-select"]')) { licenseView.resourceId = target.value; renderRoute(); }
    if (target.matches('[data-action="theme-select"]')) { state.updateSettings({ theme: target.value }); renderRoute(); }
    if (target.matches('[data-action="compact-toggle"]')) { state.updateSettings({ compact: target.checked }); renderRoute(); }
    if (target.id === 'resourceImport' && target.files?.[0]) {
      const result = await importResourceFile(target.files[0]);
      toast(`Import: ${result.added.length} dodanych, ${result.skipped.length} pominiętych.`, result.skipped.length ? 'info' : 'success');
      target.value = ''; renderRoute();
    }
    if (target.id === 'assetInput' && target.files?.length) {
      for (const file of target.files) await state.addAsset(file);
      toast(`Dodano ${target.files.length} plików.`); target.value = ''; renderRoute();
    }
  } catch (error) { console.error(error); toast(error.message || 'Nie udało się przetworzyć pliku.', 'danger'); }
});

document.addEventListener('dragover', (event) => {
  if (event.target.closest('.upload-zone')) { event.preventDefault(); event.target.closest('.upload-zone').style.borderColor = 'var(--accent)'; }
});
document.addEventListener('dragleave', (event) => {
  const zone = event.target.closest('.upload-zone');
  if (zone && !zone.contains(event.relatedTarget)) zone.style.borderColor = '';
});
document.addEventListener('drop', async (event) => {
  const zone = event.target.closest('.upload-zone');
  if (!zone) return;
  event.preventDefault(); zone.style.borderColor = '';
  for (const file of event.dataTransfer.files) await state.addAsset(file);
  toast(`Dodano ${event.dataTransfer.files.length} plików.`); renderRoute();
});

document.addEventListener('keydown', (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); document.getElementById('quickSearchInput')?.focus(); }
  if (event.key === 'Escape') {
    document.getElementById('sidebar').classList.remove('is-open');
    document.getElementById('sidebarBackdrop').hidden = true;
  }
});

window.addEventListener('hashchange', () => renderRoute(true));

async function boot() {
  document.getElementById('currentYear').textContent = new Date().getFullYear();
  document.querySelector('.topbar__menu').innerHTML = icon('menu', 20);
  document.querySelector('[data-action="nav"][data-href="#/collections"].topbar__actions')?.removeAttribute('data-action');
  const favoriteButton = document.querySelector('.topbar__actions [data-action="nav"][data-href="#/collections"]');
  if (favoriteButton) favoriteButton.innerHTML = `${icon('star', 18)}<span class="nav-link__count" id="favoriteCount">0</span>`;
  const themeButton = document.querySelector('[data-action="toggle-theme"]');
  if (themeButton) themeButton.innerHTML = icon('sun', 18);
  try {
    await state.init();
    const count = document.getElementById('favoriteCount');
    if (count) count.textContent = state.favorites.length;
    if (!location.hash) history.replaceState(null, '', '#/overview');
    renderRoute();
  } catch (error) {
    console.error(error);
    document.getElementById('mainContent').innerHTML = `<div class="notice notice--danger">${icon('alert')}<p><strong>Nie udało się uruchomić lokalnej bazy.</strong> ${escapeHtml(error.message)} Sprawdź, czy przeglądarka pozwala na IndexedDB.</p></div>`;
  }
}

boot();
