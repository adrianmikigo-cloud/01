/**
 * OKAZJA LOKALNIE (www15) — Warstwa danych i repozytorium (LocalStorage + DEMO).
 * Zaprojektowana jako czysta warstwa usługowa, którą można zastąpić wywołaniami
 * REST API / GraphQL bez przebudowy komponentów UI.
 */

import { DEMO_SHOPS, getCategoryById, getPromoTypeById } from './demo-shops.js';
import { buildDemoDeals, calcDiscountPercent, formatIsoDateLocal, addDaysIso } from './demo-deals.js';
import { getCityMeta } from './locations-data.js';

const SHOPS_KEY = 'okazja_lokalnie_shops_state_v15';
const DEALS_KEY = 'okazja_lokalnie_deals_state_v15';
const ACTIVE_SELLER_KEY = 'okazja_lokalnie_active_seller_v15';
const THEME_KEY = 'okazja_lokalnie_theme_v15';

export const VALID_THEMES = ['modern-market', 'local-deals', 'premium-local'];

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Przekroczony limit lub tryb prywatny
  }
}

/**
 * Inicjalizuje stan w LocalStorage przy pierwszym wejściu, a przy kolejnych
 * zachowuje dodane przez użytkownika promocje i sklepy.
 */
export function ensureInitialized() {
  const existingShops = readJson(SHOPS_KEY, null);
  if (!Array.isArray(existingShops) || existingShops.length === 0) {
    writeJson(SHOPS_KEY, DEMO_SHOPS);
  }

  const existingDeals = readJson(DEALS_KEY, null);
  if (!Array.isArray(existingDeals) || existingDeals.length === 0) {
    writeJson(DEALS_KEY, buildDemoDeals(new Date()));
  }
}

export function resetToDemoDefaults() {
  writeJson(SHOPS_KEY, DEMO_SHOPS);
  writeJson(DEALS_KEY, buildDemoDeals(new Date()));
}

export function getShops() {
  ensureInitialized();
  return readJson(SHOPS_KEY, DEMO_SHOPS);
}

export function getShopById(shopId) {
  return getShops().find((s) => s.id === shopId) || null;
}

/**
 * Zwraca cykl życia promocji na podstawie bieżącej daty (automatyczne wygasanie po terminie):
 * - 'ended'     : ręcznie zakończona przez sprzedawcę
 * - 'expired'   : termin zakończenia minął (automatyczne wygaszenie)
 * - 'scheduled' : data rozpoczęcia przypada w przyszłości (oczekuje na publikację)
 * - 'active'    : aktualnie widoczna dla klientów
 */
export function getDealLifecycle(deal, todayIso = formatIsoDateLocal(new Date())) {
  if (deal.status === 'ended') return 'ended';
  if (deal.endDate && deal.endDate < todayIso) return 'expired';
  if (deal.startDate && deal.startDate > todayIso) return 'scheduled';
  return 'active';
}

export function enrichDeal(deal, shopsMap, todayIso = formatIsoDateLocal(new Date())) {
  const shop = shopsMap.get(deal.shopId) || DEMO_SHOPS[0];
  const discountPercent = calcDiscountPercent(deal.regularPrice, deal.promoPrice);
  const lifecycle = getDealLifecycle(deal, todayIso);
  const category = getCategoryById(deal.categoryId);
  const promoMeta = getPromoTypeById(deal.promoType);
  const isEndingToday = lifecycle === 'active' && deal.endDate === todayIso;
  const tomorrowIso = addDaysIso(1);
  const isEndingTomorrow = lifecycle === 'active' && deal.endDate === tomorrowIso;
  const savingsAmount = Math.max(0, Number(deal.regularPrice || 0) - Number(deal.promoPrice || 0));

  return {
    ...deal,
    images: Array.isArray(deal.images) && deal.images.length > 0
      ? deal.images
      : [category.image],
    discountPercent,
    savingsAmount: Math.round(savingsAmount * 100) / 100,
    lifecycle,
    isEndingToday,
    isEndingTomorrow,
    isEndingSoon: isEndingToday || isEndingTomorrow,
    shop,
    city: shop.city,
    district: shop.district || '',
    voivodeship: shop.voivodeship,
    lat: shop.lat,
    lng: shop.lng,
    categoryName: category.name,
    promoLabel: promoMeta.label,
    promoTone: promoMeta.tone
  };
}

export function getAllDealsEnriched() {
  ensureInitialized();
  const shops = getShops();
  const shopsMap = new Map(shops.map((s) => [s.id, s]));
  const deals = readJson(DEALS_KEY, []);
  const todayIso = formatIsoDateLocal(new Date());
  return deals.map((d) => enrichDeal(d, shopsMap, todayIso));
}

export function getActivePublicDeals() {
  return getAllDealsEnriched().filter((d) => d.lifecycle === 'active');
}

export function getDealById(dealId) {
  return getAllDealsEnriched().find((d) => d.id === dealId) || null;
}

export function saveDeal(dealInput) {
  ensureInitialized();
  const deals = readJson(DEALS_KEY, []);
  const todayIso = formatIsoDateLocal(new Date());
  const regPrice = dealInput.promoType === 'darmowe'
    ? Math.max(0, Number(dealInput.regularPrice) || 0)
    : Math.max(0.01, Number(dealInput.regularPrice) || 0);
  const promoPrice = dealInput.promoType === 'darmowe'
    ? 0
    : Math.max(0, Number(dealInput.promoPrice) || 0);

  const normalized = {
    id: dealInput.id || `deal-user-${Date.now()}`,
    shopId: dealInput.shopId,
    title: String(dealInput.title || '').trim(),
    images: Array.isArray(dealInput.images) && dealInput.images.length > 0
      ? dealInput.images
      : [getCategoryById(dealInput.categoryId).image],
    regularPrice: Math.round(regPrice * 100) / 100,
    promoPrice: Math.round(promoPrice * 100) / 100,
    discountPercent: calcDiscountPercent(regPrice, promoPrice),
    categoryId: dealInput.categoryId || 'spozywcze',
    promoType: dealInput.promoType || 'lokalna-okazja',
    stockQty: dealInput.stockQty === '' || dealInput.stockQty === null || dealInput.stockQty === undefined
      ? null
      : Math.max(1, parseInt(dealInput.stockQty, 10) || 1),
    startDate: dealInput.startDate || todayIso,
    endDate: dealInput.endDate || todayIso,
    expiryDate: dealInput.expiryDate || '',
    description: String(dealInput.description || '').trim(),
    featured: Boolean(dealInput.featured),
    status: dealInput.status || 'auto',
    views: typeof dealInput.views === 'number' ? dealInput.views : 1,
    createdAt: dealInput.createdAt || todayIso,
    isDemo: dealInput.isDemo !== undefined ? dealInput.isDemo : false
  };

  const idx = deals.findIndex((item) => item.id === normalized.id);
  if (idx >= 0) {
    deals[idx] = { ...deals[idx], ...normalized };
  } else {
    deals.unshift(normalized);
  }
  writeJson(DEALS_KEY, deals);
  return getDealById(normalized.id);
}

export function duplicateDeal(dealId) {
  const deals = readJson(DEALS_KEY, []);
  const src = deals.find((d) => d.id === dealId);
  if (!src) return null;
  const todayIso = formatIsoDateLocal(new Date());
  const copy = {
    ...src,
    id: `deal-copy-${Date.now()}`,
    title: `${src.title.replace(/ \(kopia\)$/i, '')} (kopia)`,
    startDate: todayIso,
    endDate: addDaysIso(3),
    status: 'auto',
    views: 1,
    createdAt: todayIso,
    isDemo: false
  };
  deals.unshift(copy);
  writeJson(DEALS_KEY, deals);
  return getDealById(copy.id);
}

export function endDealNow(dealId) {
  const deals = readJson(DEALS_KEY, []);
  const idx = deals.findIndex((d) => d.id === dealId);
  if (idx < 0) return null;
  deals[idx].status = 'ended';
  writeJson(DEALS_KEY, deals);
  return getDealById(dealId);
}

export function resumeDeal(dealId) {
  const deals = readJson(DEALS_KEY, []);
  const idx = deals.findIndex((d) => d.id === dealId);
  if (idx < 0) return null;
  const todayIso = formatIsoDateLocal(new Date());
  deals[idx].status = 'auto';
  if (!deals[idx].endDate || deals[idx].endDate < todayIso) {
    deals[idx].startDate = todayIso;
    deals[idx].endDate = addDaysIso(4);
  } else if (deals[idx].startDate > todayIso) {
    deals[idx].startDate = todayIso;
  }
  writeJson(DEALS_KEY, deals);
  return getDealById(dealId);
}

export function deleteDeal(dealId) {
  const deals = readJson(DEALS_KEY, []);
  const next = deals.filter((d) => d.id !== dealId);
  writeJson(DEALS_KEY, next);
}

export function incrementDealViews(dealId) {
  const deals = readJson(DEALS_KEY, []);
  const idx = deals.findIndex((d) => d.id === dealId);
  if (idx >= 0) {
    deals[idx].views = (Number(deals[idx].views) || 0) + 1;
    writeJson(DEALS_KEY, deals);
  }
}

export function saveShopProfile(shopInput) {
  ensureInitialized();
  const shops = getShops();
  const cityMeta = getCityMeta(shopInput.city);
  const initials = String(shopInput.name || 'SK')
    .replace(/[„”"']/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || 'SK';

  const normalized = {
    id: shopInput.id || `shop-user-${Date.now()}`,
    name: String(shopInput.name || '').trim(),
    branch: String(shopInput.branch || 'Sklep lokalny').trim(),
    categoryId: shopInput.categoryId || 'spozywcze',
    logoText: String(shopInput.logoText || initials).slice(0, 3).toUpperCase(),
    logoImage: shopInput.logoImage || '',
    image: shopInput.image || 'assets/images/shop-front-street.jpg',
    address: String(shopInput.address || '').trim(),
    city: shopInput.city || 'Warszawa',
    district: String(shopInput.district || '').trim(),
    voivodeship: shopInput.voivodeship || (cityMeta ? cityMeta.voivodeship : 'Mazowieckie'),
    lat: typeof shopInput.lat === 'number'
      ? shopInput.lat
      : cityMeta
        ? cityMeta.lat + (Math.random() - 0.5) * 0.018
        : 52.2297,
    lng: typeof shopInput.lng === 'number'
      ? shopInput.lng
      : cityMeta
        ? cityMeta.lng + (Math.random() - 0.5) * 0.024
        : 21.0122,
    openingHours: String(shopInput.openingHours || 'Pon–Pt 08:00–18:00, Sob 09:00–14:00').trim(),
    phone: String(shopInput.phone || '').trim(),
    website: String(shopInput.website || '').trim(),
    shortDesc: String(shopInput.shortDesc || '').trim(),
    isDemo: shopInput.isDemo !== undefined ? shopInput.isDemo : false
  };

  const idx = shops.findIndex((s) => s.id === normalized.id);
  if (idx >= 0) {
    shops[idx] = { ...shops[idx], ...normalized };
  } else {
    shops.unshift(normalized);
  }
  writeJson(SHOPS_KEY, shops);
  setActiveSellerShopId(normalized.id);
  return normalized;
}

export function getActiveSellerShopId() {
  ensureInitialized();
  const saved = localStorage.getItem(ACTIVE_SELLER_KEY);
  const shops = getShops();
  if (saved && shops.some((s) => s.id === saved)) return saved;
  return shops[0]?.id || 'shop-01';
}

export function setActiveSellerShopId(shopId) {
  try {
    localStorage.setItem(ACTIVE_SELLER_KEY, shopId);
  } catch {
    // ignore
  }
}

export function getSavedTheme() {
  const params = new URLSearchParams(window.location.search);
  const fromUrl = params.get('theme');
  if (fromUrl && VALID_THEMES.includes(fromUrl)) {
    saveTheme(fromUrl);
    return fromUrl;
  }
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved && VALID_THEMES.includes(saved)) return saved;
  } catch {
    // ignore
  }
  return 'modern-market';
}

export function saveTheme(themeId) {
  if (!VALID_THEMES.includes(themeId)) return;
  try {
    localStorage.setItem(THEME_KEY, themeId);
  } catch {
    // ignore
  }
}
