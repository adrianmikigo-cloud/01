/**
 * EVENTO — Moduł Ulubionych wydarzeń (LocalStorage, bez konieczności logowania)
 */

const FAVORITES_KEY = 'evento_favorites_v14';

class FavoritesManager {
  constructor() {
    this.listeners = new Set();
    this.ids = new Set(this.load());

    if (typeof window !== 'undefined') {
      window.addEventListener('storage', (e) => {
        if (e.key === FAVORITES_KEY) {
          this.ids = new Set(this.load());
          this.notify();
        }
      });
    }
  }

  load() {
    try {
      const raw = localStorage.getItem(FAVORITES_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
    } catch {
      return [];
    }
  }

  save() {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify([...this.ids]));
    } catch {
      // Ignoruj ograniczenia pamięci w trybie prywatnym
    }
  }

  has(eventId) {
    return this.ids.has(eventId);
  }

  toggle(eventId) {
    if (!eventId) return false;
    let added = false;
    if (this.ids.has(eventId)) {
      this.ids.delete(eventId);
    } else {
      this.ids.add(eventId);
      added = true;
    }
    this.save();
    this.notify({ eventId, added });
    return added;
  }

  remove(eventId) {
    if (this.ids.delete(eventId)) {
      this.save();
      this.notify({ eventId, added: false });
    }
  }

  clear() {
    this.ids.clear();
    this.save();
    this.notify({ cleared: true });
  }

  getAllIds() {
    return [...this.ids];
  }

  count() {
    return this.ids.size;
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify(meta = {}) {
    const ids = this.getAllIds();
    this.listeners.forEach((fn) => fn(ids, meta));
  }
}

export const favoritesStore = new FavoritesManager();
