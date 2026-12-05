import { db, STORES } from './db.js';
import { SOURCES, SOURCE_MAP, COLLECTION_SEEDS, PROJECT_SEEDS } from './data/index.js';
import { normalizeUrl, uid } from './utils.js';

const SETTINGS_KEY = 'okh.settings.v1';
const HISTORY_KEY = 'okh.history.v1';
const RECENT_KEY = 'okh.recent.v1';
const SEEDED_KEY = 'okh.seeded.v1';

function readJson(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage may be disabled */ }
}

export const state = {
  ready: false,
  favorites: [],
  resources: [],
  collections: [],
  projects: [],
  assets: [],
  reports: [],
  previewResources: [],
  settings: readJson(SETTINGS_KEY, { theme: 'dark', compact: false }),
  history: readJson(HISTORY_KEY, []),
  recent: readJson(RECENT_KEY, []),

  async init() {
    const [favorites, resources, collections, projects, assets, reports] = await Promise.all([
      db.getAll('favorites'), db.getAll('resources'), db.getAll('collections'), db.getAll('projects'), db.getAll('assets'), db.getAll('reports')
    ]);
    this.favorites = favorites;
    this.resources = resources;
    const seeded = readJson(SEEDED_KEY, false);
    this.collections = collections;
    this.projects = projects;
    if (!seeded && !collections.length) {
      this.collections = COLLECTION_SEEDS.map((item) => ({ ...item, createdAt: new Date().toISOString() }));
      await db.putMany('collections', this.collections);
    }
    if (!seeded && !projects.length) {
      this.projects = PROJECT_SEEDS.map((item) => ({ ...item, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }));
      await db.putMany('projects', this.projects);
    }
    writeJson(SEEDED_KEY, true);
    this.assets = assets;
    this.reports = reports;
    this.applySettings();
    this.ready = true;
  },

  applySettings() {
    document.documentElement.dataset.theme = this.settings.theme || 'dark';
    document.documentElement.dataset.density = this.settings.compact ? 'compact' : 'comfortable';
  },

  updateSettings(patch) {
    this.settings = { ...this.settings, ...patch };
    writeJson(SETTINGS_KEY, this.settings);
    this.applySettings();
  },

  allResources() {
    return [...SOURCES, ...this.resources];
  },

  findResource(id) {
    return SOURCE_MAP[id] || this.resources.find((item) => item.id === id) || this.previewResources.find((item) => item.id === id) || this.favorites.find((item) => item.id === id) || null;
  },

  cachePreview(resource) {
    if (!resource?.id) return;
    this.previewResources = [resource, ...this.previewResources.filter((item) => item.id !== resource.id)].slice(0, 60);
  },

  isFavorite(id) {
    return this.favorites.some((item) => item.id === id);
  },

  async toggleFavorite(resource) {
    if (!resource?.id) return false;
    const existing = this.favorites.find((item) => item.id === resource.id);
    if (existing) {
      await db.remove('favorites', resource.id);
      this.favorites = this.favorites.filter((item) => item.id !== resource.id);
      return false;
    }
    const favorite = { ...resource, savedAt: new Date().toISOString() };
    await db.put('favorites', favorite);
    this.favorites.unshift(favorite);
    return true;
  },

  async addResource(resource) {
    if (!normalizeUrl(resource.url)) throw new Error('Nieprawidłowy URL zasobu. Dozwolone są tylko adresy HTTP i HTTPS.');
    const duplicate = this.allResources().find((item) => normalizeUrl(item.url) && normalizeUrl(item.url) === normalizeUrl(resource.url));
    if (duplicate) throw new Error(`Duplikat URL: zasób „${duplicate.name}” już istnieje.`);
    const entry = { ...resource, id: resource.id || uid('resource'), createdAt: new Date().toISOString() };
    await db.put('resources', entry);
    this.resources.unshift(entry);
    return entry;
  },

  async importResources(items) {
    const added = [];
    const skipped = [];
    for (const item of items) {
      try {
        const addedItem = await this.addResource(item);
        added.push(addedItem);
      } catch (error) {
        skipped.push({ item, reason: error.message });
      }
    }
    return { added, skipped };
  },

  async removeResource(id) {
    await Promise.all([db.remove('resources', id), db.remove('favorites', id)]);
    this.resources = this.resources.filter((item) => item.id !== id);
    this.favorites = this.favorites.filter((item) => item.id !== id);
    for (const collection of this.collections) {
      if (collection.resourceIds?.includes(id)) {
        collection.resourceIds = collection.resourceIds.filter((resourceId) => resourceId !== id);
        await db.put('collections', collection);
      }
    }
    for (const project of this.projects) {
      if (project.resourceIds?.includes(id)) {
        project.resourceIds = project.resourceIds.filter((resourceId) => resourceId !== id);
        await db.put('projects', project);
      }
    }
  },

  async saveCollection(collection) {
    const entry = { ...collection, id: collection.id || uid('collection'), updatedAt: new Date().toISOString() };
    await db.put('collections', entry);
    const index = this.collections.findIndex((item) => item.id === entry.id);
    if (index >= 0) this.collections[index] = entry;
    else this.collections.unshift(entry);
    return entry;
  },

  async deleteCollection(id) {
    await db.remove('collections', id);
    this.collections = this.collections.filter((item) => item.id !== id);
  },

  async saveProject(project) {
    const entry = { ...project, id: project.id || uid('project'), updatedAt: new Date().toISOString() };
    await db.put('projects', entry);
    const index = this.projects.findIndex((item) => item.id === entry.id);
    if (index >= 0) this.projects[index] = entry;
    else this.projects.unshift(entry);
    return entry;
  },

  async deleteProject(id) {
    await db.remove('projects', id);
    this.projects = this.projects.filter((item) => item.id !== id);
  },

  async addAsset(file, metadata = {}) {
    const entry = {
      id: uid('asset'), name: file.name, type: file.type || 'application/octet-stream', size: file.size,
      lastModified: file.lastModified, blob: file, createdAt: new Date().toISOString(), ...metadata
    };
    await db.put('assets', entry);
    this.assets.unshift(entry);
    return entry;
  },

  async removeAsset(id) {
    await db.remove('assets', id);
    this.assets = this.assets.filter((item) => item.id !== id);
  },

  async addReport(report) {
    const entry = { ...report, id: report.id || uid('report'), createdAt: new Date().toISOString() };
    await db.put('reports', entry);
    this.reports.unshift(entry);
    return entry;
  },

  addRecent(id) {
    this.recent = [id, ...this.recent.filter((item) => item !== id)].slice(0, 12);
    writeJson(RECENT_KEY, this.recent);
  },

  addHistory(query, scope = 'local') {
    if (!query?.trim()) return;
    this.history = [{ query: query.trim(), scope, at: new Date().toISOString() }, ...this.history.filter((item) => item.query !== query.trim())].slice(0, 30);
    writeJson(HISTORY_KEY, this.history);
  },

  clearHistory() {
    this.history = [];
    this.recent = [];
    writeJson(HISTORY_KEY, []);
    writeJson(RECENT_KEY, []);
  },

  exportAll() {
    return {
      schema: 'open-knowledge-hub/v1', exportedAt: new Date().toISOString(),
      favorites: this.favorites, resources: this.resources, collections: this.collections,
      projects: this.projects, reports: this.reports, settings: this.settings,
      assetManifest: this.assets.map(({ blob, ...metadata }) => ({ ...metadata, binaryExported: false })),
      exportNotes: 'Import przywraca zasoby. Pliki binarne pozostają w IndexedDB tej przeglądarki i nie są serializowane do JSON.'
    };
  },

  async reset() {
    await Promise.all(STORES.map((store) => db.clear(store)));
    localStorage.removeItem(SETTINGS_KEY);
    localStorage.removeItem(HISTORY_KEY);
    localStorage.removeItem(RECENT_KEY);
    localStorage.removeItem(SEEDED_KEY);
    this.settings = { theme: 'dark', compact: false };
    this.history = [];
    this.recent = [];
    await this.init();
  }
};
