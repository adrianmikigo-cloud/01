/**
 * Tiny IndexedDB wrapper. Everything the studio owns lives here: projects,
 * source photos, variant metadata, animation prompts and the image blobs
 * themselves (as Blobs, not data URLs, so large photos do not bloat memory).
 */
const DB_NAME = 'image-studio';
const DB_VERSION = 2;

export type StoreName = 'projects' | 'sources' | 'variants' | 'animations' | 'blobs' | 'meta' | 'cinema';

let dbp: Promise<IDBDatabase> | null = null;

export function openDb(): Promise<IDBDatabase> {
  if (dbp) return dbp;
  dbp = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('projects')) db.createObjectStore('projects', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('sources')) {
        const s = db.createObjectStore('sources', { keyPath: 'id' });
        s.createIndex('projectId', 'projectId');
      }
      if (!db.objectStoreNames.contains('variants')) {
        const s = db.createObjectStore('variants', { keyPath: 'id' });
        s.createIndex('projectId', 'projectId');
        s.createIndex('sourceId', 'sourceId');
        s.createIndex('category', 'category');
      }
      if (!db.objectStoreNames.contains('animations')) {
        const s = db.createObjectStore('animations', { keyPath: 'id' });
        s.createIndex('projectId', 'projectId');
      }
      if (!db.objectStoreNames.contains('cinema')) {
        const s = db.createObjectStore('cinema', { keyPath: 'id' });
        s.createIndex('projectId', 'projectId');
        s.createIndex('sourceId', 'sourceId');
      }
      if (!db.objectStoreNames.contains('blobs')) db.createObjectStore('blobs');
      if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta');
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbp;
}

function tx<T>(store: StoreName, mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return openDb().then((db) => new Promise<T>((resolve, reject) => {
    const t = db.transaction(store, mode);
    const req = run(t.objectStore(store));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  }));
}

export const put = <T>(store: StoreName, value: T): Promise<IDBValidKey> => tx(store, 'readwrite', (s) => s.put(value));
export const get = <T>(store: StoreName, key: IDBValidKey): Promise<T | undefined> =>
  tx<T | undefined>(store, 'readonly', (s) => s.get(key) as IDBRequest<T | undefined>);
export const del = (store: StoreName, key: IDBValidKey): Promise<undefined> => tx(store, 'readwrite', (s) => s.delete(key));
export const getAll = <T>(store: StoreName): Promise<T[]> => tx<T[]>(store, 'readonly', (s) => s.getAll() as IDBRequest<T[]>);
export const clearStore = (store: StoreName): Promise<undefined> => tx(store, 'readwrite', (s) => s.clear());

/* --------------------------------------------------------------- blobs --- */
export const putBlob = (key: string, blob: Blob): Promise<IDBValidKey> =>
  tx('blobs', 'readwrite', (s) => s.put(blob, key));
export const getBlob = (key: string) => get<Blob>('blobs', key);
export const delBlob = (key: string) => del('blobs', key);

const urlCache = new Map<string, string>();
/** Object URL for a stored blob, cached so grids do not re-create URLs. */
export async function blobUrl(key: string): Promise<string | null> {
  const cached = urlCache.get(key);
  if (cached) return cached;
  const blob = await getBlob(key);
  if (!blob) return null;
  const url = URL.createObjectURL(blob);
  urlCache.set(key, url);
  return url;
}
export function forgetBlobUrl(key: string): void {
  const u = urlCache.get(key);
  if (u) URL.revokeObjectURL(u);
  urlCache.delete(key);
}

/* ------------------------------------------------------------ settings --- */
const SETTINGS_KEY = 'image-studio.settings.v1';
export function loadSettings<T>(fallback: T): T {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return fallback;
    return { ...fallback, ...(JSON.parse(raw) as T) };
  } catch {
    return fallback;
  }
}
export function saveSettings<T>(value: T): void {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(value)); } catch { /* storage full or blocked */ }
}

export const uid = (prefix: string): string =>
  `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
