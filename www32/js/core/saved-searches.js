/** Local, per-browser saved filter presets for the events listing. */
const KEY = 'kl_saved_searches_v1';
const LIMIT = 8;
const FILTER_KEYS = ['q', 'kategoria', 'miejscowosc', 'data', 'od', 'do', 'cena', 'rodzinne', 'ulubione', 'aktualne', 'sort'];

export function getSavedSearches() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
    if (!Array.isArray(saved)) return [];
    return saved.filter((item) => item && typeof item.id === 'string' && typeof item.name === 'string' && item.params && typeof item.params === 'object').slice(0, LIMIT);
  } catch {
    return [];
  }
}

function persist(presets) {
  try {
    localStorage.setItem(KEY, JSON.stringify(presets.slice(0, LIMIT)));
    try { window.dispatchEvent(new CustomEvent('kl:saved-searches')); } catch { /* optional notification */ }
    return true;
  } catch {
    return false;
  }
}

export function saveSearchPreset(name, params = {}) {
  const cleanName = String(name || '').trim().replace(/\s+/g, ' ').slice(0, 40);
  if (!cleanName) return { ok: false, reason: 'name' };
  const existing = getSavedSearches();
  const index = existing.findIndex((item) => item.name.toLocaleLowerCase('pl') === cleanName.toLocaleLowerCase('pl'));
  if (index < 0 && existing.length >= LIMIT) return { ok: false, reason: 'limit' };
  const safeParams = Object.fromEntries(FILTER_KEYS.filter((key) => params[key] !== undefined && params[key] !== '').map((key) => [key, String(params[key])]));
  const previous = index >= 0 ? existing[index] : null;
  const preset = {
    id: previous?.id || `search-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    name: cleanName,
    params: safeParams,
    updatedAt: new Date().toISOString(),
  };
  if (index >= 0) existing[index] = preset;
  else existing.unshift(preset);
  return persist(existing) ? { ok: true, preset, presets: getSavedSearches(), replaced: Boolean(previous) } : { ok: false, reason: 'storage' };
}

export function removeSearchPreset(id) {
  const next = getSavedSearches().filter((item) => item.id !== id);
  return persist(next);
}

export { LIMIT as SAVED_SEARCH_LIMIT };
