/**
 * OKAZJA LOKALNIE (www15) — Wyszukiwanie, Filtrowanie i Sortowanie ofert.
 * Wszystkie filtry działają w czasie rzeczywistym na rzeczywistych danych projektu.
 */

import { getCityMeta, haversineKm } from './locations-data.js';
import { formatIsoDateLocal } from './demo-deals.js';

export function normalizePolishText(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ł/g, 'l');
}

export function createDefaultFilters(savedLoc = {}) {
  return {
    query: '',
    voivodeship: savedLoc.voivodeship || '',
    city: savedLoc.city || '',
    district: savedLoc.district || '',
    radiusKm: Number(savedLoc.radiusKm) || 20,
    categoryId: '',
    promoType: '',
    maxPrice: 400, // 400 oznacza brak górnego limitu (400+ zł)
    minDiscount: 0,
    endingToday: false,
    shortExpiry: false,
    onlyFree: false,
    sortBy: 'biggest-discount' // 'biggest-discount' | 'lowest-price' | 'newest' | 'ending-soon' | 'nearest'
  };
}

/**
 * Oblicza odległość oferty od wybranego miasta (lub Warszawy jako domyślnego punktu odniesienia dla sortowania „Najbliżej mnie”).
 */
export function attachDistances(deals, cityName) {
  const origin = getCityMeta(cityName) || getCityMeta('Warszawa');
  return deals.map((deal) => {
    const distanceKm = origin
      ? haversineKm(origin.lat, origin.lng, deal.lat, deal.lng)
      : null;
    return {
      ...deal,
      distanceKm
    };
  });
}

export function filterAndSortDeals(deals, filters = {}) {
  const todayIso = formatIsoDateLocal(new Date());
  const q = normalizePolishText(filters.query || '').trim();
  const originCity = filters.city ? getCityMeta(filters.city) : null;
  const radiusKm = Number(filters.radiusKm) || 0;

  const withDist = attachDistances(deals, filters.city);

  const filtered = withDist.filter((deal) => {
    // 1. Wyszukiwarka tekstowa
    if (q) {
      const haystack = normalizePolishText(
        `${deal.title} ${deal.description} ${deal.shop.name} ${deal.shop.branch} ${deal.city} ${deal.district} ${deal.voivodeship} ${deal.categoryName} ${deal.promoLabel}`
      );
      const tokens = q.split(/\s+/).filter(Boolean);
      if (!tokens.every((tok) => haystack.includes(tok))) {
        return false;
      }
    }

    // 2. Lokalizacja: Polska -> Województwo -> Miasto (+ promień km) -> Okolica
    if (originCity) {
      if (filters.district) {
        // Gdy wybrano konkretną dzielnicę/okolicę, zawężamy dokładnie do miasta i dzielnicy
        if (deal.city !== originCity.name || deal.district !== filters.district) {
          return false;
        }
      } else if (radiusKm > 0) {
        const dist = haversineKm(originCity.lat, originCity.lng, deal.lat, deal.lng);
        if (dist > radiusKm && deal.city !== originCity.name) {
          return false;
        }
      } else if (deal.city !== originCity.name) {
        return false;
      }
    } else if (filters.voivodeship) {
      if (deal.voivodeship !== filters.voivodeship) {
        return false;
      }
    }

    // 3. Kategoria
    if (filters.categoryId && deal.categoryId !== filters.categoryId) {
      return false;
    }

    // 4. Rodzaj promocji
    if (filters.promoType && deal.promoType !== filters.promoType) {
      return false;
    }

    // 5. Cena maksymalna (400 = dowolna cena)
    const maxPrice = Number(filters.maxPrice);
    if (!Number.isNaN(maxPrice) && maxPrice < 400 && deal.promoPrice > maxPrice) {
      return false;
    }

    // 6. Minimalny rabat %
    const minDiscount = Number(filters.minDiscount) || 0;
    if (minDiscount > 0 && deal.discountPercent < minDiscount) {
      return false;
    }

    // 7. Szybkie przełączniki
    if (filters.endingToday && deal.endDate !== todayIso) {
      return false;
    }

    if (
      filters.shortExpiry &&
      deal.promoType !== 'krotki-termin' &&
      !deal.expiryDate
    ) {
      return false;
    }

    if (
      filters.onlyFree &&
      deal.promoPrice > 0 &&
      deal.promoType !== 'darmowe'
    ) {
      return false;
    }

    return true;
  });

  // Sortowanie
  const sortBy = filters.sortBy || 'biggest-discount';
  filtered.sort((a, b) => {
    switch (sortBy) {
      case 'lowest-price':
        if (a.promoPrice !== b.promoPrice) return a.promoPrice - b.promoPrice;
        return b.discountPercent - a.discountPercent;

      case 'newest':
        if (a.createdAt !== b.createdAt) return b.createdAt.localeCompare(a.createdAt);
        return b.id.localeCompare(a.id);

      case 'ending-soon':
        if (a.endDate !== b.endDate) return a.endDate.localeCompare(b.endDate);
        return b.discountPercent - a.discountPercent;

      case 'nearest':
        if ((a.distanceKm ?? 9999) !== (b.distanceKm ?? 9999)) {
          return (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999);
        }
        return b.discountPercent - a.discountPercent;

      case 'biggest-discount':
      default:
        if (b.discountPercent !== a.discountPercent) {
          return b.discountPercent - a.discountPercent;
        }
        return a.promoPrice - b.promoPrice;
    }
  });

  return filtered;
}
