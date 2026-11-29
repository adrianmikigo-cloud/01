/**
 * OKAZJA LOKALNIE (www15) — Moduł Ulubionych, Obserwowanych Sklepów,
 * Ulubionych Kategorii oraz Architektura Powiadomień Lokalnych (LocalStorage -> gotowa pod API).
 */

const FAV_DEALS_KEY = 'okazja_lokalnie_fav_deals_v15';
const FOLLOWED_SHOPS_KEY = 'okazja_lokalnie_fav_shops_v15';
const FAV_CATEGORIES_KEY = 'okazja_lokalnie_fav_cats_v15';
const NOTIF_PREFS_KEY = 'okazja_lokalnie_notif_prefs_v15';

function readList(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeList(key, arr) {
  try {
    localStorage.setItem(key, JSON.stringify([...new Set(arr)]));
  } catch {
    // ignore
  }
}

export function getFavoriteDealIds() {
  return readList(FAV_DEALS_KEY);
}

export function isFavoriteDeal(dealId) {
  return getFavoriteDealIds().includes(dealId);
}

export function toggleFavoriteDeal(dealId) {
  const current = getFavoriteDealIds();
  const exists = current.includes(dealId);
  const next = exists ? current.filter((id) => id !== dealId) : [dealId, ...current];
  writeList(FAV_DEALS_KEY, next);
  return !exists;
}

export function getFollowedShopIds() {
  return readList(FOLLOWED_SHOPS_KEY);
}

export function isFollowedShop(shopId) {
  return getFollowedShopIds().includes(shopId);
}

export function toggleFollowShop(shopId) {
  const current = getFollowedShopIds();
  const exists = current.includes(shopId);
  const next = exists ? current.filter((id) => id !== shopId) : [shopId, ...current];
  writeList(FOLLOWED_SHOPS_KEY, next);
  return !exists;
}

export function getFavoriteCategoryIds() {
  return readList(FAV_CATEGORIES_KEY);
}

export function isFavoriteCategory(catId) {
  return getFavoriteCategoryIds().includes(catId);
}

export function toggleFavoriteCategory(catId) {
  const current = getFavoriteCategoryIds();
  const exists = current.includes(catId);
  const next = exists ? current.filter((id) => id !== catId) : [catId, ...current];
  writeList(FAV_CATEGORIES_KEY, next);
  return !exists;
}

export function getTotalSavedCount() {
  return (
    getFavoriteDealIds().length +
    getFollowedShopIds().length +
    getFavoriteCategoryIds().length
  );
}

/**
 * Architektura subskrypcji powiadomień o nowych promocjach w wybranym mieście.
 * W wersji produkcyjnej obiekt przekazywany jest do endpointu POST /api/notifications/subscribe.
 */
export function getNotificationPrefs() {
  try {
    const raw = localStorage.getItem(NOTIF_PREFS_KEY);
    if (!raw) {
      return {
        enabled: false,
        city: 'Warszawa',
        radiusKm: 10,
        onlyEndingToday: true,
        shortExpiryAlerts: true,
        channel: 'browser-digest',
        emailOrPhone: ''
      };
    }
    return JSON.parse(raw);
  } catch {
    return {
      enabled: false,
      city: 'Warszawa',
      radiusKm: 10,
      onlyEndingToday: true,
      shortExpiryAlerts: true,
      channel: 'browser-digest',
      emailOrPhone: ''
    };
  }
}

export function saveNotificationPrefs(prefs) {
  const payload = {
    ...getNotificationPrefs(),
    ...prefs,
    updatedAt: new Date().toISOString()
  };
  try {
    localStorage.setItem(NOTIF_PREFS_KEY, JSON.stringify(payload));
  } catch {
    // ignore
  }
  return payload;
}
