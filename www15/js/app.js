/**
 * OKAZJA LOKALNIE (www15) — Główny kontroler aplikacji (index.html).
 * Spina 3 warianty designu (Modern Market / Local Deals / Premium Local),
 * system lokalizacji z promieniem km, wyszukiwarkę i filtry, mapę okazji,
 * kalendarz promocji, ulubione z powiadomieniami oraz panel sprzedawcy.
 */

import {
  ensureInitialized,
  getShops,
  getShopById,
  getActivePublicDeals,
  getDealById,
  incrementDealViews,
  getSavedTheme,
  saveTheme,
  VALID_THEMES,
  resetToDemoDefaults,
  setActiveSellerShopId
} from './storage-service.js';
import { CATEGORIES, PROMO_TYPES, getCategoryById } from './demo-shops.js';
import {
  getAllVoivodeships,
  getAllCitiesFlat,
  getCitiesByVoivodeship,
  getDistrictsForCity,
  getNearbyCities,
  FEATURED_CITIES,
  RADIUS_OPTIONS,
  loadSavedLocation,
  saveLocationSelection,
  getCityMeta,
  haversineKm
} from './locations-data.js';
import {
  toggleFavoriteDeal,
  toggleFollowShop,
  toggleFavoriteCategory,
  getFavoriteDealIds,
  getFollowedShopIds,
  getFavoriteCategoryIds,
  getTotalSavedCount,
  getNotificationPrefs,
  saveNotificationPrefs,
  isFollowedShop
} from './favorites.js';
import { createDefaultFilters, filterAndSortDeals } from './search-filters.js';
import {
  renderDealCard,
  renderCategoryTile,
  renderDealDetailMarkup,
  escapeHtml,
  showToast
} from './deal-card.js';
import { createMapController } from './map-module.js';
import {
  CALENDAR_RANGES,
  filterCalendarDeals,
  renderCalendarResults,
  renderLastChanceSection
} from './calendar-module.js';
import { createSellerPanelController } from './seller-panel.js';

const THEME_META_COLORS = {
  'modern-market': '#faf8f5',
  'local-deals': '#f3f4f8',
  'premium-local': '#101216'
};

document.addEventListener('DOMContentLoaded', () => {
  ensureInitialized();

  // 1. Inicjalizacja wariantu graficznego (A / B / C)
  let currentTheme = getSavedTheme();
  applyTheme(currentTheme);

  // 2. Stan lokalizacji i filtrów
  let locationState = loadSavedLocation();
  let filters = createDefaultFilters(locationState);
  let visibleDealsLimit = 12;

  // Stan kalendarza promocji
  const calState = {
    range: 'today',
    voivodeship: '',
    city: '',
    categoryId: '',
    promoType: ''
  };

  // Kontroler Mapy i Panelu Sprzedawcy
  const mapCtrl = createMapController({
    canvasEl: document.getElementById('poland-map-canvas'),
    cardEl: document.getElementById('map-shop-inspector'),
    shopListEl: document.getElementById('map-shops-quicklist'),
    getShops,
    getActiveDeals: getActivePublicDeals,
    getLocationState: () => locationState,
    onOpenDeal: (dealId) => openDealModal(dealId),
    onOpenShop: (shopId) => openShopModal(shopId)
  });

  const sellerCtrl = createSellerPanelController({
    rootEl: document.getElementById('seller-panel-mount'),
    onDataMutated: () => refreshAllViews(),
    onOpenDeal: (dealId) => openDealModal(dealId),
    onOpenPublicShop: (shopId) => openShopModal(shopId)
  });

  // Inicjalizacja kontrolek formularzy filtrów i hero
  populateStaticSelects();
  syncFilterInputsFromState();
  bindGlobalEvents();
  refreshAllViews();
  sellerCtrl.render();
  initScrollReveal();

  // Aktualny rok w stopce
  document.querySelectorAll('[data-current-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  // =========================================================================
  // FUNKCJE MOTYWÓW (3 WARIANTY DESIGNU)
  // =========================================================================
  function applyTheme(themeId) {
    if (!VALID_THEMES.includes(themeId)) return;
    currentTheme = themeId;
    document.documentElement.setAttribute('data-theme', themeId);
    saveTheme(themeId);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', THEME_META_COLORS[themeId] || '#faf8f5');
    }

    document.querySelectorAll('[data-theme-set]').forEach((btn) => {
      const active = btn.getAttribute('data-theme-set') === themeId;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  // =========================================================================
  // ODŚWIEŻANIE SEKCJI PORTALU
  // =========================================================================
  function refreshAllViews() {
    const activeDeals = getActivePublicDeals();
    const shops = getShops();

    // Liczniki w Hero i nagłówku
    document.querySelectorAll('[data-stat-deals]').forEach((el) => {
      el.textContent = String(activeDeals.length);
    });
    document.querySelectorAll('[data-stat-shops]').forEach((el) => {
      el.textContent = String(shops.length);
    });
    updateSavedCounterBadge();
    updateHeaderCityBadge();

    renderFeaturedSection(activeDeals);
    renderCategoriesGrid(activeDeals);
    renderCatalogResults(activeDeals);
    renderNearbySection(activeDeals);
    renderLastChanceSection(
      document.getElementById('last-chance-grid'),
      document.getElementById('last-chance-count'),
      activeDeals
    );
    renderCalendarSection(activeDeals);
    mapCtrl.render();
  }

  function updateSavedCounterBadge() {
    const count = getTotalSavedCount();
    document.querySelectorAll('[data-saved-count]').forEach((el) => {
      el.textContent = String(count);
      el.hidden = count === 0;
    });
  }

  function updateHeaderCityBadge() {
    const label = locationState.city
      ? `${locationState.city} (+${locationState.radiusKm} km)`
      : locationState.voivodeship
        ? `woj. ${locationState.voivodeship}`
        : 'Cała Polska';
    document.querySelectorAll('[data-current-location-label]').forEach((el) => {
      el.textContent = label;
    });
  }

  function renderFeaturedSection(activeDeals) {
    const mount = document.getElementById('featured-deals-grid');
    if (!mount) return;
    const featured = [...activeDeals]
      .sort((a, b) => {
        if (Boolean(b.featured) !== Boolean(a.featured)) return b.featured ? 1 : -1;
        return b.discountPercent - a.discountPercent;
      })
      .slice(0, 6);

    mount.innerHTML = featured
      .map((d) => renderDealCard(d, { featured: true }))
      .join('');
  }

  function renderCategoriesGrid(activeDeals) {
    const mount = document.getElementById('categories-grid');
    if (!mount) return;
    mount.innerHTML = CATEGORIES.map((cat) => {
      const count = activeDeals.filter((d) => d.categoryId === cat.id).length;
      return renderCategoryTile(cat, count, filters.categoryId === cat.id);
    }).join('');
  }

  function renderCatalogResults(activeDeals) {
    const grid = document.getElementById('catalog-deals-grid');
    const countEl = document.getElementById('catalog-results-count');
    const moreWrap = document.getElementById('catalog-load-more-wrap');
    if (!grid) return;

    const matched = filterAndSortDeals(activeDeals, filters);
    if (countEl) {
      countEl.textContent = `Znaleziono ${matched.length} ${matched.length === 1 ? 'okazję' : matched.length >= 2 && matched.length <= 4 ? 'okazje' : 'okazji'}`;
    }

    if (matched.length === 0) {
      grid.innerHTML = `
        <div class="empty-state empty-state--wide">
          <h3>Nie znaleźliśmy promocji spełniających wszystkie filtry</h3>
          <p>Spróbuj zwiększyć promień wyszukiwania (np. do 50 km), wyczyścić minimalny rabat lub przełączyć na całą Polskę.</p>
          <button type="button" class="btn btn--outline btn--sm" data-reset-all-filters>Wyczyść filtry i pokaż wszystkie okazje</button>
        </div>
      `;
      if (moreWrap) moreWrap.hidden = true;
      return;
    }

    const slice = matched.slice(0, visibleDealsLimit);
    grid.innerHTML = slice
      .map((d) => renderDealCard(d, { showDistance: Boolean(filters.city || filters.sortBy === 'nearest') }))
      .join('');

    if (moreWrap) {
      moreWrap.hidden = matched.length <= visibleDealsLimit;
    }
  }

  function renderNearbySection(activeDeals) {
    const grid = document.getElementById('nearby-deals-grid');
    const titleCityEl = document.getElementById('nearby-city-name');
    const townsStrip = document.getElementById('nearby-towns-strip');
    if (!grid) return;

    const refCityName = locationState.city || 'Warszawa';
    const radius = locationState.radiusKm || 20;
    const refMeta = getCityMeta(refCityName) || getCityMeta('Warszawa');
    const nearbyTowns = getNearbyCities(refCityName, Math.max(radius, 30));

    if (titleCityEl) {
      titleCityEl.textContent = `${refCityName} i okolica (${radius} km)`;
    }

    if (townsStrip) {
      townsStrip.innerHTML = `
        <span class="nearby-towns__label">Pobliskie miejscowości:</span>
        <button type="button" class="chip-btn is-active" data-pick-quick-city="${escapeHtml(refCityName)}">
          📍 ${escapeHtml(refCityName)}
        </button>
        ${
          nearbyTowns.length > 0
            ? nearbyTowns
                .map(
                  (c) => `
                  <button type="button" class="chip-btn" data-pick-quick-city="${escapeHtml(c.name)}">
                    ${escapeHtml(c.name)} (${c.distanceKm.toFixed(0)} km)
                  </button>
                `
                )
                .join('')
            : FEATURED_CITIES.filter((n) => n !== refCityName)
                .slice(0, 4)
                .map(
                  (name) => `<button type="button" class="chip-btn" data-pick-quick-city="${escapeHtml(name)}">${escapeHtml(name)}</button>`
                )
                .join('')
        }
      `;
    }

    const nearbyDeals = activeDeals
      .map((d) => ({
        ...d,
        distanceKm: haversineKm(refMeta.lat, refMeta.lng, d.lat, d.lng)
      }))
      .filter((d) => d.distanceKm <= Math.max(radius, 25) || d.city === refCityName)
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 6);

    if (nearbyDeals.length === 0) {
      grid.innerHTML = `
        <div class="empty-state empty-state--wide">
          <h3>Brak aktywnych ofert w promieniu ${radius} km od miejscowości ${escapeHtml(refCityName)}</h3>
          <p>Wybierz większy promień (np. 50 km) lub sprawdź jedno z wyróżnionych miast powyżej.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = nearbyDeals
      .map((d) => renderDealCard(d, { showDistance: true }))
      .join('');
  }

  function renderCalendarSection(activeDeals) {
    const matched = filterCalendarDeals(activeDeals, calState);
    renderCalendarResults(
      document.getElementById('calendar-deals-grid'),
      document.getElementById('calendar-results-count'),
      matched,
      calState.range
    );
  }

  // =========================================================================
  // INICJALIZACJA SELECTÓW I SYNCHRONIZACJA STANU FILTRÓW
  // =========================================================================
  function populateStaticSelects() {
    const allCities = getAllCitiesFlat();
    const voivodeships = getAllVoivodeships();

    // Hero selects
    const heroCity = document.getElementById('hero-city');
    const heroCat = document.getElementById('hero-category');
    if (heroCity) {
      heroCity.innerHTML =
        `<option value="">Cała Polska (wszystkie miasta)</option>` +
        allCities
          .map((c) => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)} (${escapeHtml(c.voivodeship)})</option>`)
          .join('');
    }
    if (heroCat) {
      heroCat.innerHTML =
        `<option value="">Wszystkie kategorie (11)</option>` +
        CATEGORIES.map((c) => `<option value="${escapeHtml(c.id)}">${c.icon} ${escapeHtml(c.name)}</option>`).join('');
    }

    // Katalog — filtry główne
    const fCat = document.getElementById('filter-category');
    const fType = document.getElementById('filter-promo-type');
    const fVoiv = document.getElementById('filter-voivodeship');
    if (fCat) {
      fCat.innerHTML =
        `<option value="">Wszystkie kategorie</option>` +
        CATEGORIES.map((c) => `<option value="${escapeHtml(c.id)}">${c.icon} ${escapeHtml(c.name)}</option>`).join('');
    }
    if (fType) {
      fType.innerHTML =
        `<option value="">Wszystkie rodzaje okazji (7)</option>` +
        PROMO_TYPES.map((t) => `<option value="${escapeHtml(t.id)}">${escapeHtml(t.label)}</option>`).join('');
    }
    if (fVoiv) {
      fVoiv.innerHTML =
        `<option value="">Wszystkie województwa (16)</option>` +
        voivodeships.map((v) => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`).join('');
    }

    // Kalendarz — filtry
    const calTabs = document.getElementById('calendar-range-tabs');
    if (calTabs) {
      calTabs.innerHTML = CALENDAR_RANGES.map(
        (r) => `
          <button
            type="button"
            class="cal-tab ${r.id === calState.range ? 'is-active' : ''}"
            data-cal-range="${escapeHtml(r.id)}"
            aria-pressed="${r.id === calState.range}"
          >
            ${escapeHtml(r.label)}
          </button>
        `
      ).join('');
    }

    const calVoiv = document.getElementById('cal-voivodeship');
    const calCity = document.getElementById('cal-city');
    const calCat = document.getElementById('cal-category');
    const calType = document.getElementById('cal-promo-type');

    if (calVoiv) {
      calVoiv.innerHTML =
        `<option value="">Wszystkie województwa</option>` +
        voivodeships.map((v) => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`).join('');
    }
    if (calCity) {
      calCity.innerHTML =
        `<option value="">Wszystkie miasta</option>` +
        allCities.map((c) => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`).join('');
    }
    if (calCat) {
      calCat.innerHTML =
        `<option value="">Wszystkie kategorie</option>` +
        CATEGORIES.map((c) => `<option value="${escapeHtml(c.id)}">${c.icon} ${escapeHtml(c.name)}</option>`).join('');
    }
    if (calType) {
      calType.innerHTML =
        `<option value="">Wszystkie typy promocji</option>` +
        PROMO_TYPES.map((t) => `<option value="${escapeHtml(t.id)}">${escapeHtml(t.label)}</option>`).join('');
    }
  }

  function populateCatalogCityAndDistrict() {
    const fCity = document.getElementById('filter-city');
    const fDist = document.getElementById('filter-district');
    const cities = getCitiesByVoivodeship(filters.voivodeship);

    if (fCity) {
      fCity.innerHTML =
        `<option value="">Wszystkie miasta</option>` +
        cities.map((c) => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`).join('');
      fCity.value = filters.city || '';
    }

    if (fDist) {
      const districts = filters.city ? getDistrictsForCity(filters.city) : [];
      fDist.disabled = districts.length === 0;
      fDist.innerHTML =
        `<option value="">Całe miasto i promień ${filters.radiusKm} km</option>` +
        districts.map((d) => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('');
      fDist.value = filters.district || '';
    }
  }

  function syncFilterInputsFromState() {
    populateCatalogCityAndDistrict();

    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.value = val;
    };
    const setCheck = (id, checked) => {
      const el = document.getElementById(id);
      if (el) el.checked = Boolean(checked);
    };

    setVal('filter-query', filters.query);
    setVal('filter-voivodeship', filters.voivodeship);
    setVal('filter-radius', String(filters.radiusKm));
    setVal('filter-category', filters.categoryId);
    setVal('filter-promo-type', filters.promoType);
    setVal('filter-max-price', String(filters.maxPrice));
    setVal('filter-min-discount', String(filters.minDiscount));
    setVal('filter-sort', filters.sortBy);
    setVal('hero-city', locationState.city || '');

    setCheck('filter-ending-today', filters.endingToday);
    setCheck('filter-short-expiry', filters.shortExpiry);
    setCheck('filter-only-free', filters.onlyFree);

    updatePriceSliderLabel();
  }

  function updatePriceSliderLabel() {
    const lbl = document.getElementById('filter-price-label');
    if (!lbl) return;
    lbl.textContent = filters.maxPrice >= 400 ? 'Dowolna cena (400+ zł)' : `do ${filters.maxPrice} zł`;
  }

  function applyLocationChange(nextLoc) {
    locationState = {
      voivodeship: nextLoc.voivodeship || '',
      city: nextLoc.city || '',
      district: nextLoc.district || '',
      radiusKm: Number(nextLoc.radiusKm) || 20
    };
    if (locationState.city && !locationState.voivodeship) {
      const meta = getCityMeta(locationState.city);
      if (meta) locationState.voivodeship = meta.voivodeship;
    }
    saveLocationSelection(locationState);

    filters.voivodeship = locationState.voivodeship;
    filters.city = locationState.city;
    filters.district = locationState.district;
    filters.radiusKm = locationState.radiusKm;

    syncFilterInputsFromState();
    refreshAllViews();
  }

  // =========================================================================
  // MODALE: SZCZEGÓŁY PROMOCJI, WIZYTÓWKA SKLEPU, WYBÓR MIASTA, ULUBIONE
  // =========================================================================
  function openModalElement(dialogEl) {
    if (!dialogEl) return;
    dialogEl.hidden = false;
    document.body.classList.add('modal-open');
    requestAnimationFrame(() => {
      dialogEl.classList.add('is-open');
    });
  }

  function closeModalElement(dialogEl) {
    if (!dialogEl) return;
    dialogEl.classList.remove('is-open');
    document.body.classList.remove('modal-open');
    setTimeout(() => {
      dialogEl.hidden = true;
    }, 200);
  }

  function openDealModal(dealId) {
    incrementDealViews(dealId);
    const deal = getDealById(dealId);
    if (!deal) return;

    const modal = document.getElementById('deal-detail-modal');
    const mount = document.getElementById('deal-detail-mount');
    if (!modal || !mount) return;

    mount.innerHTML = renderDealDetailMarkup(deal);
    bindDealDetailInteractions(mount, modal);
    openModalElement(modal);
  }

  function bindDealDetailInteractions(mount, modal) {
    mount.querySelectorAll('[data-detail-thumb]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const src = btn.getAttribute('data-detail-thumb');
        const mainImg = mount.querySelector('#deal-detail-active-img');
        if (mainImg && src) mainImg.src = src;
        mount.querySelectorAll('[data-detail-thumb]').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
      });
    });

    mount.querySelector('[data-focus-shop-map]')?.addEventListener('click', (e) => {
      const shopId = e.currentTarget.getAttribute('data-focus-shop-map');
      closeModalElement(modal);
      if (shopId) mapCtrl.focusShop(shopId);
    });
  }

  function openShopModal(shopId) {
    const shop = getShopById(shopId);
    if (!shop) return;
    const modal = document.getElementById('shop-profile-modal');
    const mount = document.getElementById('shop-profile-mount');
    if (!modal || !mount) return;

    const deals = getActivePublicDeals().filter((d) => d.shopId === shop.id);
    const followed = isFollowedShop(shop.id);
    const cleanPhone = String(shop.phone || '').replace(/[^\d+]/g, '');

    mount.innerHTML = `
      <div class="public-shop-view">
        <div class="public-shop-view__hero">
          <img src="${escapeHtml(shop.image)}" alt="${escapeHtml(shop.name)}" class="public-shop-view__photo" width="480" height="320" />
          <div class="public-shop-view__info">
            <div class="public-shop-view__badges">
              <span class="promo-pill promo-pill--emerald">${escapeHtml(shop.branch)}</span>
              ${shop.isDemo ? '<span class="demo-tag">SKLEP DEMONSTRACYJNY</span>' : '<span class="demo-tag demo-tag--live">SKLEP DODANY W SESJI</span>'}
            </div>
            <h2>${escapeHtml(shop.name)}</h2>
            <p class="public-shop-view__desc">${escapeHtml(shop.shortDesc)}</p>
            <ul class="shop-box__details">
              <li><strong>📍 Adres:</strong> ${escapeHtml(shop.address)}, ${escapeHtml(shop.city)}${shop.district ? ` (${escapeHtml(shop.district)})` : ''}, woj. ${escapeHtml(shop.voivodeship)}</li>
              <li><strong>🕒 Godziny otwarcia:</strong> ${escapeHtml(shop.openingHours)}</li>
              <li><strong>📞 Telefon:</strong> <a href="tel:${escapeHtml(cleanPhone)}">${escapeHtml(shop.phone)}</a></li>
              ${shop.website ? `<li><strong>🌐 Strona:</strong> <a href="${escapeHtml(shop.website)}" target="_blank" rel="noopener noreferrer">${escapeHtml(shop.website)}</a></li>` : ''}
            </ul>
            <div class="deal-detail__actions">
              <a href="tel:${escapeHtml(cleanPhone)}" class="btn btn--primary btn--sm">📞 Zadzwoń do sklepu</a>
              <button type="button" class="btn btn--outline btn--sm ${followed ? 'is-active' : ''}" data-follow-shop="${escapeHtml(shop.id)}">
                ${followed ? '✓ Obserwujesz sklep' : '+ Obserwuj sklep'}
              </button>
              <button type="button" class="btn btn--ghost btn--sm" data-shop-modal-map="${escapeHtml(shop.id)}">🗺️ Pokaż na mapie</button>
              <button type="button" class="btn btn--ghost btn--sm" data-shop-manage-here="${escapeHtml(shop.id)}">⚙️ Zarządzaj jako właściciel</button>
            </div>
          </div>
        </div>

        <div class="public-shop-view__deals">
          <h3>Aktualne promocje w tym sklepie (${deals.length})</h3>
          ${
            deals.length === 0
              ? '<p class="muted-note">Ten sklep nie posiada w tej chwili aktywnych promocji.</p>'
              : `<div class="deals-grid deals-grid--compact">${deals.map((d) => renderDealCard(d)).join('')}</div>`
          }
        </div>
      </div>
    `;

    mount.querySelector('[data-shop-modal-map]')?.addEventListener('click', () => {
      closeModalElement(modal);
      mapCtrl.focusShop(shop.id);
    });

    mount.querySelector('[data-shop-manage-here]')?.addEventListener('click', () => {
      closeModalElement(modal);
      setActiveSellerShopId(shop.id);
      sellerCtrl.render();
      document.getElementById('panel-sprzedawcy')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    openModalElement(modal);
  }

  function openLocationModal() {
    const modal = document.getElementById('location-picker-modal');
    const mount = document.getElementById('location-picker-mount');
    if (!modal || !mount) return;

    const voivs = getAllVoivodeships();
    let draft = { ...locationState };

    function renderDraft() {
      const cities = getCitiesByVoivodeship(draft.voivodeship);
      const districts = draft.city ? getDistrictsForCity(draft.city) : [];
      const nearby = draft.city ? getNearbyCities(draft.city, Math.max(draft.radiusKm, 30)) : [];

      mount.innerHTML = `
        <div class="loc-modal-body">
          <div class="loc-featured-cities">
            <span class="loc-featured-cities__label">Szybki wybór miasta:</span>
            <div class="loc-featured-cities__chips">
              <button type="button" class="chip-btn ${!draft.city && !draft.voivodeship ? 'is-active' : ''}" data-loc-all>🇵🇱 Cała Polska</button>
              ${FEATURED_CITIES.map(
                (city) => `
                  <button type="button" class="chip-btn ${draft.city === city ? 'is-active' : ''}" data-loc-fast-city="${escapeHtml(city)}">
                    ${escapeHtml(city)}
                  </button>
                `
              ).join('')}
            </div>
          </div>

          <div class="promo-form__grid">
            <div class="form-field">
              <label for="lm-voiv">1. Województwo</label>
              <select id="lm-voiv" class="ol-input">
                <option value="">Wszystkie województwa (16)</option>
                ${voivs.map((v) => `<option value="${escapeHtml(v)}" ${v === draft.voivodeship ? 'selected' : ''}>${escapeHtml(v)}</option>`).join('')}
              </select>
            </div>

            <div class="form-field">
              <label for="lm-city">2. Miasto</label>
              <select id="lm-city" class="ol-input">
                <option value="">Wszystkie miasta</option>
                ${cities.map((c) => `<option value="${escapeHtml(c.name)}" ${c.name === draft.city ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('')}
              </select>
            </div>

            <div class="form-field">
              <label for="lm-district">3. Okolica / dzielnica (opcjonalnie)</label>
              <select id="lm-district" class="ol-input" ${districts.length === 0 ? 'disabled' : ''}>
                <option value="">Całe miasto i okolica</option>
                ${districts.map((d) => `<option value="${escapeHtml(d)}" ${d === draft.district ? 'selected' : ''}>${escapeHtml(d)}</option>`).join('')}
              </select>
            </div>

            <div class="form-field">
              <label>4. Promień wyszukiwania wokół miasta</label>
              <div class="radius-pills">
                ${RADIUS_OPTIONS.map(
                  (r) => `
                  <button type="button" class="chip-btn ${draft.radiusKm === r ? 'is-active' : ''}" data-loc-radius="${r}">
                    +${r} km
                  </button>
                `
                ).join('')}
              </div>
            </div>
          </div>

          ${
            nearby.length > 0
              ? `
              <div class="loc-nearby-box">
                <strong>Pobliskie miejscowości objęte wyszukiwaniem:</strong>
                <span>${nearby.map((n) => `${escapeHtml(n.name)} (${n.distanceKm.toFixed(0)} km)`).join(' · ')}</span>
              </div>
            `
              : ''
          }

          <div class="promo-form__actions">
            <button type="button" class="btn btn--primary" id="lm-apply">Zastosuj i zapamiętaj lokalizację</button>
          </div>
        </div>
      `;

      mount.querySelector('[data-loc-all]')?.addEventListener('click', () => {
        draft = { voivodeship: '', city: '', district: '', radiusKm: draft.radiusKm || 20 };
        renderDraft();
      });

      mount.querySelectorAll('[data-loc-fast-city]').forEach((b) => {
        b.addEventListener('click', () => {
          const city = b.getAttribute('data-loc-fast-city');
          const meta = getCityMeta(city);
          draft.city = city;
          draft.voivodeship = meta ? meta.voivodeship : '';
          draft.district = '';
          renderDraft();
        });
      });

      mount.querySelector('#lm-voiv')?.addEventListener('change', (e) => {
        draft.voivodeship = e.target.value;
        draft.city = '';
        draft.district = '';
        renderDraft();
      });

      mount.querySelector('#lm-city')?.addEventListener('change', (e) => {
        draft.city = e.target.value;
        const meta = getCityMeta(draft.city);
        if (meta) draft.voivodeship = meta.voivodeship;
        draft.district = '';
        renderDraft();
      });

      mount.querySelector('#lm-district')?.addEventListener('change', (e) => {
        draft.district = e.target.value;
      });

      mount.querySelectorAll('[data-loc-radius]').forEach((b) => {
        b.addEventListener('click', () => {
          draft.radiusKm = Number(b.getAttribute('data-loc-radius')) || 20;
          renderDraft();
        });
      });

      mount.querySelector('#lm-apply')?.addEventListener('click', () => {
        applyLocationChange(draft);
        closeModalElement(modal);
        showToast(
          draft.city
            ? `Wybrano lokalizację: ${draft.city} (+${draft.radiusKm} km)`
            : 'Wyświetlam promocje z całej Polski',
          'success'
        );
      });
    }

    renderDraft();
    openModalElement(modal);
  }

  function openFavoritesDrawer() {
    const modal = document.getElementById('favorites-modal');
    const mount = document.getElementById('favorites-mount');
    if (!modal || !mount) return;

    renderFavoritesContent(mount);
    openModalElement(modal);
  }

  function renderFavoritesContent(mount) {
    const favDealIds = getFavoriteDealIds();
    const followedShopIds = getFollowedShopIds();
    const favCatIds = getFavoriteCategoryIds();
    const allActive = getActivePublicDeals();
    const favDeals = allActive.filter((d) => favDealIds.includes(d.id));
    const favShops = getShops().filter((s) => followedShopIds.includes(s.id));
    const notif = getNotificationPrefs();
    const allCities = getAllCitiesFlat();

    mount.innerHTML = `
      <div class="fav-drawer-grid">
        <section class="fav-section">
          <h3>♥ Zapisane promocje (${favDeals.length})</h3>
          ${
            favDeals.length === 0
              ? '<p class="muted-note">Kliknij ikonę serca na wybranej karcie promocji, aby zapisać ją na później.</p>'
              : `<div class="deals-grid deals-grid--compact">${favDeals.map((d) => renderDealCard(d)).join('')}</div>`
          }
        </section>

        <div class="fav-side-col">
          <section class="fav-box">
            <h3>🏪 Obserwowane sklepy (${favShops.length})</h3>
            ${
              favShops.length === 0
                ? '<p class="muted-note">Nie obserwujesz jeszcze żadnego sklepu.</p>'
                : `
                <div class="fav-shops-list">
                  ${favShops
                    .map(
                      (s) => `
                    <div class="fav-shop-item">
                      <button type="button" class="fav-shop-item__link" data-open-shop="${escapeHtml(s.id)}">
                        <span class="shop-avatar-mini">${escapeHtml(s.logoText)}</span>
                        <span><strong>${escapeHtml(s.name)}</strong><br/><small>${escapeHtml(s.city)}</small></span>
                      </button>
                      <button type="button" class="btn btn--ghost btn--xs" data-follow-shop="${escapeHtml(s.id)}">Usuń</button>
                    </div>
                  `
                    )
                    .join('')}
                </div>
              `
            }
          </section>

          <section class="fav-box">
            <h3>★ Ulubione kategorie (${favCatIds.length})</h3>
            ${
              favCatIds.length === 0
                ? '<p class="muted-note">Kliknij gwiazdkę ★ przy kafelku kategorii na stronie głównej.</p>'
                : `
                <div class="fav-cats-chips">
                  ${favCatIds
                    .map((cid) => {
                      const c = getCategoryById(cid);
                      return `<button type="button" class="chip-btn is-active" data-fav-filter-cat="${escapeHtml(c.id)}">${c.icon} ${escapeHtml(c.name)}</button>`;
                    })
                    .join('')}
                </div>
              `
            }
          </section>

          <section class="fav-box fav-box--notif">
            <h3>🔔 Powiadomienia o okazjach w Twoim mieście</h3>
            <p class="muted-note">Skonfiguruj lokalny radar okazji (zapis w LocalStorage — gotowa architektura pod Web Push / e-mail API).</p>
            <form id="notif-prefs-form" class="notif-form">
              <label class="toggle-check">
                <input type="checkbox" id="np-enabled" ${notif.enabled ? 'checked' : ''} />
                <span>Aktywuj powiadomienia o nowych promocjach</span>
              </label>
              <label for="np-city">Miasto monitorowania</label>
              <select id="np-city" class="ol-input ol-input--sm">
                ${allCities
                  .map(
                    (c) => `<option value="${escapeHtml(c.name)}" ${c.name === (notif.city || locationState.city || 'Warszawa') ? 'selected' : ''}>${escapeHtml(c.name)}</option>`
                  )
                  .join('')}
              </select>
              <label class="toggle-check">
                <input type="checkbox" id="np-short" ${notif.shortExpiryAlerts ? 'checked' : ''} />
                <span>Alerty „Krótki termin” i „Oferta dnia”</span>
              </label>
              <input
                type="email"
                id="np-contact"
                class="ol-input ol-input--sm"
                placeholder="Twój e-mail pod przyszłe alerty (opcjonalnie)"
                value="${escapeHtml(notif.emailOrPhone || '')}"
              />
              <button type="submit" class="btn btn--primary btn--sm">Zapisz ustawienia powiadomień</button>
            </form>
          </section>
        </div>
      </div>
    `;

    mount.querySelectorAll('[data-fav-filter-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        filters.categoryId = btn.getAttribute('data-fav-filter-cat') || '';
        syncFilterInputsFromState();
        refreshAllViews();
        closeModalElement(document.getElementById('favorites-modal'));
        document.getElementById('promocje')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    mount.querySelector('#notif-prefs-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      saveNotificationPrefs({
        enabled: mount.querySelector('#np-enabled')?.checked ?? true,
        city: mount.querySelector('#np-city')?.value || 'Warszawa',
        shortExpiryAlerts: mount.querySelector('#np-short')?.checked ?? true,
        emailOrPhone: mount.querySelector('#np-contact')?.value || ''
      });
      showToast('Zapisano preferencje powiadomień o lokalnych okazjach!', 'success');
    });
  }

  // =========================================================================
  // Bindowanie zdarzeń globalnych i formularzy wyszukiwania
  // =========================================================================
  function bindGlobalEvents() {
    // Sticky header
    const header = document.getElementById('site-header');
    window.addEventListener(
      'scroll',
      () => {
        if (header) header.classList.toggle('is-scrolled', window.scrollY > 24);
      },
      { passive: true }
    );

    // Mobile hamburger
    const burger = document.getElementById('mobile-menu-toggle');
    const mobileNav = document.getElementById('mobile-nav-drawer');
    burger?.addEventListener('click', () => {
      const expanded = burger.getAttribute('aria-expanded') === 'true';
      burger.setAttribute('aria-expanded', String(!expanded));
      if (mobileNav) mobileNav.hidden = expanded;
    });

    mobileNav?.querySelectorAll('a, button').forEach((el) => {
      el.addEventListener('click', () => {
        burger?.setAttribute('aria-expanded', 'false');
        mobileNav.hidden = true;
      });
    });

    // Przełączanie 3 wariantów designu (kliknięcia + klawisze 1, 2, 3 bez opóźnienia!)
    document.addEventListener('click', (e) => {
      const themeBtn = e.target.closest('[data-theme-set]');
      if (themeBtn) {
        applyTheme(themeBtn.getAttribute('data-theme-set'));
        return;
      }

      // Ulubiona promocja
      const favDealBtn = e.target.closest('[data-fav-deal]');
      if (favDealBtn) {
        e.preventDefault();
        e.stopPropagation();
        const id = favDealBtn.getAttribute('data-fav-deal');
        const added = toggleFavoriteDeal(id);
        showToast(added ? 'Dodano promocję do ulubionych ♥' : 'Usunięto promocję z ulubionych');
        refreshAllViews();
        const openFavModal = document.getElementById('favorites-modal');
        if (openFavModal && !openFavModal.hidden) {
          renderFavoritesContent(document.getElementById('favorites-mount'));
        }
        const openDealMod = document.getElementById('deal-detail-modal');
        if (openDealMod && !openDealMod.hidden) {
          const d = getDealById(id);
          if (d) {
            const m = document.getElementById('deal-detail-mount');
            m.innerHTML = renderDealDetailMarkup(d);
            bindDealDetailInteractions(m, openDealMod);
          }
        }
        return;
      }

      // Obserwowanie sklepu
      const followBtn = e.target.closest('[data-follow-shop]');
      if (followBtn) {
        e.preventDefault();
        const shopId = followBtn.getAttribute('data-follow-shop');
        const added = toggleFollowShop(shopId);
        showToast(added ? 'Obserwujesz ten sklep!' : 'Przestałeś obserwować sklep');
        updateSavedCounterBadge();
        const openShopMod = document.getElementById('shop-profile-modal');
        if (openShopMod && !openShopMod.hidden) openShopModal(shopId);
        const openFavMod = document.getElementById('favorites-modal');
        if (openFavMod && !openFavMod.hidden) {
          renderFavoritesContent(document.getElementById('favorites-mount'));
        }
        const openDealMod = document.getElementById('deal-detail-modal');
        if (openDealMod && !openDealMod.hidden) {
          const curDealId = openDealMod.querySelector('[data-detail-deal-id]')?.getAttribute('data-detail-deal-id');
          if (curDealId) {
            const d = getDealById(curDealId);
            if (d) {
              const m = document.getElementById('deal-detail-mount');
              m.innerHTML = renderDealDetailMarkup(d);
              bindDealDetailInteractions(m, openDealMod);
            }
          }
        }
        return;
      }

      // Ulubiona kategoria
      const favCatBtn = e.target.closest('[data-fav-category]');
      if (favCatBtn) {
        e.preventDefault();
        e.stopPropagation();
        const catId = favCatBtn.getAttribute('data-fav-category');
        const added = toggleFavoriteCategory(catId);
        showToast(added ? 'Kategoria zapisana w ulubionych ★' : 'Usunięto kategorię z ulubionych');
        refreshAllViews();
        return;
      }

      // Kliknięcie kafelka kategorii
      const catSelectBtn = e.target.closest('[data-select-category]');
      if (catSelectBtn) {
        const catId = catSelectBtn.getAttribute('data-select-category');
        filters.categoryId = filters.categoryId === catId ? '' : catId;
        visibleDealsLimit = 12;
        syncFilterInputsFromState();
        refreshAllViews();
        document.getElementById('promocje')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }

      // Otwarcie szczegółów promocji w modalu (z zachowaniem działania Ctrl+Click dla deal.html)
      const openDealLink = e.target.closest('[data-open-deal]');
      if (openDealLink && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
        e.preventDefault();
        openDealModal(openDealLink.getAttribute('data-open-deal'));
        return;
      }

      // Otwarcie profilu sklepu w modalu
      const openShopBtn = e.target.closest('[data-open-shop]');
      if (openShopBtn && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
        e.preventDefault();
        openShopModal(openShopBtn.getAttribute('data-open-shop'));
        return;
      }

      // Szybki wybór pobliskiego miasta
      const quickCityBtn = e.target.closest('[data-pick-quick-city]');
      if (quickCityBtn) {
        const city = quickCityBtn.getAttribute('data-pick-quick-city');
        const meta = getCityMeta(city);
        applyLocationChange({
          voivodeship: meta ? meta.voivodeship : '',
          city,
          district: '',
          radiusKm: locationState.radiusKm || 20
        });
        return;
      }

      // Reset filtrów
      const resetBtn = e.target.closest('[data-reset-all-filters]');
      if (resetBtn) {
        locationState = { voivodeship: '', city: '', district: '', radiusKm: 20 };
        saveLocationSelection(locationState);
        filters = createDefaultFilters(locationState);
        visibleDealsLimit = 12;
        syncFilterInputsFromState();
        refreshAllViews();
        return;
      }

      // Otwarcie modalu miasta / ulubionych / szybkiego dodawania sklepu lub promocji
      if (e.target.closest('[data-open-location-modal]')) {
        openLocationModal();
        return;
      }
      if (e.target.closest('[data-open-favorites]')) {
        openFavoritesDrawer();
        return;
      }
      if (e.target.closest('[data-jump-add-shop]')) {
        e.preventDefault();
        sellerCtrl.switchTab('new-shop');
        document.getElementById('panel-sprzedawcy')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      if (e.target.closest('[data-jump-add-promo]')) {
        e.preventDefault();
        sellerCtrl.switchTab('add-promo');
        document.getElementById('panel-sprzedawcy')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      if (e.target.closest('[data-focus-search]')) {
        e.preventDefault();
        const input = document.getElementById('filter-query');
        document.getElementById('promocje')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setTimeout(() => input?.focus(), 260);
        return;
      }

      // Zamknięcie dowolnego modalu po kliknięciu tła lub przycisku [data-close-modal]
      const closeBtn = e.target.closest('[data-close-modal]');
      if (closeBtn) {
        closeModalElement(closeBtn.closest('.ol-modal'));
        return;
      }
      if (e.target.classList.contains('ol-modal')) {
        closeModalElement(e.target);
      }
    });

    // Klawisze: ESC zamyka modale; 1 / 2 / 3 przełącza warianty stylistyczne (bez animacji klawiaturowej!)
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.ol-modal:not([hidden])').forEach((m) => closeModalElement(m));
        if (mobileNav && !mobileNav.hidden) {
          burger?.setAttribute('aria-expanded', 'false');
          mobileNav.hidden = true;
        }
        return;
      }
      const tag = document.activeElement?.tagName || '';
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) || e.metaKey || e.ctrlKey || e.altKey) {
        return;
      }
      if (e.key === '1') applyTheme('modern-market');
      if (e.key === '2') applyTheme('local-deals');
      if (e.key === '3') applyTheme('premium-local');
    });

    // Hero Search Form
    document.getElementById('hero-search-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = document.getElementById('hero-query')?.value || '';
      const city = document.getElementById('hero-city')?.value || '';
      const cat = document.getElementById('hero-category')?.value || '';

      filters.query = q;
      filters.categoryId = cat;
      if (city) {
        const meta = getCityMeta(city);
        applyLocationChange({
          voivodeship: meta ? meta.voivodeship : '',
          city,
          district: '',
          radiusKm: locationState.radiusKm || 20
        });
      } else {
        applyLocationChange({ voivodeship: '', city: '', district: '', radiusKm: locationState.radiusKm || 20 });
      }
      syncFilterInputsFromState();
      refreshAllViews();
      document.getElementById('promocje')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    // Filtry katalogu
    document.getElementById('filter-query')?.addEventListener('input', (e) => {
      filters.query = e.target.value;
      visibleDealsLimit = 12;
      renderCatalogResults(getActivePublicDeals());
    });

    document.getElementById('filter-voivodeship')?.addEventListener('change', (e) => {
      applyLocationChange({
        voivodeship: e.target.value,
        city: '',
        district: '',
        radiusKm: filters.radiusKm
      });
    });

    document.getElementById('filter-city')?.addEventListener('change', (e) => {
      const city = e.target.value;
      const meta = getCityMeta(city);
      applyLocationChange({
        voivodeship: meta ? meta.voivodeship : filters.voivodeship,
        city,
        district: '',
        radiusKm: filters.radiusKm
      });
    });

    document.getElementById('filter-district')?.addEventListener('change', (e) => {
      applyLocationChange({
        ...locationState,
        district: e.target.value
      });
    });

    document.getElementById('filter-radius')?.addEventListener('change', (e) => {
      applyLocationChange({
        ...locationState,
        radiusKm: Number(e.target.value) || 20
      });
    });

    document.getElementById('filter-category')?.addEventListener('change', (e) => {
      filters.categoryId = e.target.value;
      visibleDealsLimit = 12;
      refreshAllViews();
    });

    document.getElementById('filter-promo-type')?.addEventListener('change', (e) => {
      filters.promoType = e.target.value;
      visibleDealsLimit = 12;
      renderCatalogResults(getActivePublicDeals());
    });

    document.getElementById('filter-max-price')?.addEventListener('input', (e) => {
      filters.maxPrice = Number(e.target.value) || 400;
      updatePriceSliderLabel();
      renderCatalogResults(getActivePublicDeals());
    });

    document.getElementById('filter-min-discount')?.addEventListener('change', (e) => {
      filters.minDiscount = Number(e.target.value) || 0;
      renderCatalogResults(getActivePublicDeals());
    });

    document.getElementById('filter-sort')?.addEventListener('change', (e) => {
      filters.sortBy = e.target.value;
      renderCatalogResults(getActivePublicDeals());
    });

    ['filter-ending-today', 'filter-short-expiry', 'filter-only-free'].forEach((id) => {
      document.getElementById(id)?.addEventListener('change', () => {
        filters.endingToday = Boolean(document.getElementById('filter-ending-today')?.checked);
        filters.shortExpiry = Boolean(document.getElementById('filter-short-expiry')?.checked);
        filters.onlyFree = Boolean(document.getElementById('filter-only-free')?.checked);
        visibleDealsLimit = 12;
        renderCatalogResults(getActivePublicDeals());
      });
    });

    document.getElementById('catalog-load-more-btn')?.addEventListener('click', () => {
      visibleDealsLimit += 12;
      renderCatalogResults(getActivePublicDeals());
    });

    // Filtry Kalendarza promocji
    document.getElementById('calendar-range-tabs')?.addEventListener('click', (e) => {
      const tab = e.target.closest('[data-cal-range]');
      if (!tab) return;
      calState.range = tab.getAttribute('data-cal-range') || 'today';
      document.querySelectorAll('[data-cal-range]').forEach((b) => {
        const active = b.getAttribute('data-cal-range') === calState.range;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      renderCalendarSection(getActivePublicDeals());
    });

    document.getElementById('cal-voivodeship')?.addEventListener('change', (e) => {
      calState.voivodeship = e.target.value;
      const calCity = document.getElementById('cal-city');
      if (calCity) {
        const cities = getCitiesByVoivodeship(calState.voivodeship);
        calCity.innerHTML =
          `<option value="">Wszystkie miasta</option>` +
          cities.map((c) => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`).join('');
        calState.city = '';
      }
      renderCalendarSection(getActivePublicDeals());
    });

    document.getElementById('cal-city')?.addEventListener('change', (e) => {
      calState.city = e.target.value;
      renderCalendarSection(getActivePublicDeals());
    });

    document.getElementById('cal-category')?.addEventListener('change', (e) => {
      calState.categoryId = e.target.value;
      renderCalendarSection(getActivePublicDeals());
    });

    document.getElementById('cal-promo-type')?.addEventListener('change', (e) => {
      calState.promoType = e.target.value;
      renderCalendarSection(getActivePublicDeals());
    });

    // Przywracanie czystych danych demonstracyjnych w stopce
    document.getElementById('reset-demo-data-btn')?.addEventListener('click', () => {
      resetToDemoDefaults();
      refreshAllViews();
      sellerCtrl.render();
      showToast('Przywrócono domyślny zestaw 18 sklepów i 48 promocji DEMO.', 'success');
    });
  }

  function initScrollReveal() {
    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    els.forEach((el) => io.observe(el));
  }
});
