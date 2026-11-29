/**
 * EVENTO — Główny kontroler aplikacji strony głównej (index.html)
 * Spina moduły danych, lokalizacji, kalendarza, wyszukiwarki/filtrów, ulubionych i widoków szczegółowych.
 */

import {
  EVENT_CATEGORIES,
  loadEventsCatalog,
  getEventById,
  getSimilarEvents
} from './events-data.js';
import {
  POLAND_LOCATIONS,
  FEATURED_CITIES,
  locationStore,
  getCitiesForVoivodeship,
  getDistrictsForCity,
  findVoivodeshipByCity
} from './locations-data.js';
import { favoritesStore } from './favorites.js';
import { DEFAULT_FILTERS, filterAndSortEvents } from './filters.js';
import { EventCalendarController } from './calendar.js';
import {
  initThemeSystem,
  initStickyHeaderAndMobileMenu,
  initLocationSelectorModal
} from './navigation.js';
import {
  renderCategoryTile,
  renderFeaturedCard,
  renderEventCard,
  renderEventDetailMarkup,
  formatPriceLabel,
  formatPolishDateLong,
  escapeHtml,
  icon,
  showToast
} from './ui-components.js';

let allEvents = [];
let filterState = { ...DEFAULT_FILTERS };
let viewMode = 'grid'; // 'grid' | 'list'
let calendarCtrl = null;
let lastDetailTrigger = null;

async function bootstrap() {
  initThemeSystem();
  initStickyHeaderAndMobileMenu();
  initLocationSelectorModal();

  allEvents = await loadEventsCatalog();

  // Zsynchronizuj początkową lokalizację z LocalStorage do filtrów katalogu
  const savedLoc = locationStore.get();
  filterState.voivodeship = savedLoc.voivodeship || '';
  filterState.city = savedLoc.city || '';
  filterState.district = savedLoc.district || '';

  populateHeroControls();
  populateFilterControls();
  renderCategoriesSection();
  renderFeaturedSection();
  renderCitiesExplorer();
  renderStarogardHubCounts();
  renderCatalogResults();
  renderFavoritesViews();

  const calRoot = document.getElementById('calendar-module');
  calendarCtrl = new EventCalendarController({
    rootEl: calRoot,
    events: allEvents,
    getLocationState: () => locationStore.get()
  });
  calendarCtrl.init();

  bindGlobalDelegates();
  bindSearchAndFilterInputs();
  bindStateSubscriptions();
  initScrollReveal();
  checkInitialUrlParams();

  const yearEl = document.querySelector('[data-current-year]');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
}

function populateHeroControls() {
  const heroCity = document.getElementById('hero-city');
  const heroCat = document.getElementById('hero-category');

  if (heroCity) {
    const loc = locationStore.get();
    heroCity.innerHTML = [
      `<option value="">Cała Polska</option>`,
      ...FEATURED_CITIES.map(
        (city) =>
          `<option value="${escapeHtml(city)}" ${loc.city === city ? 'selected' : ''}>${escapeHtml(city)}</option>`
      )
    ].join('');
  }

  if (heroCat) {
    heroCat.innerHTML = [
      `<option value="">Wszystkie kategorie</option>`,
      ...EVENT_CATEGORIES.map(
        (c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`
      )
    ].join('');
  }
}

function populateFilterControls() {
  const voivEl = document.getElementById('filter-voivodeship');
  const cityEl = document.getElementById('filter-city');
  const distEl = document.getElementById('filter-district');
  const catEl = document.getElementById('filter-category');

  if (voivEl) {
    voivEl.innerHTML = [
      `<option value="">Wszystkie województwa (16)</option>`,
      ...POLAND_LOCATIONS.map(
        (v) =>
          `<option value="${escapeHtml(v.name)}" ${filterState.voivodeship === v.name ? 'selected' : ''}>${escapeHtml(v.name)}</option>`
      )
    ].join('');
  }

  if (cityEl) {
    const cities = getCitiesForVoivodeship(filterState.voivodeship);
    cityEl.innerHTML = [
      `<option value="">Wszystkie miasta</option>`,
      ...cities.map(
        (c) =>
          `<option value="${escapeHtml(c.name)}" ${filterState.city === c.name ? 'selected' : ''}>${escapeHtml(c.name)}</option>`
      )
    ].join('');
  }

  if (distEl) {
    const districts = getDistrictsForCity(filterState.city);
    distEl.disabled = districts.length === 0;
    distEl.innerHTML = [
      `<option value="">${filterState.city ? 'Wszystkie dzielnice / okolice' : 'Wybierz miasto...'}</option>`,
      ...districts.map(
        (d) =>
          `<option value="${escapeHtml(d)}" ${filterState.district === d ? 'selected' : ''}>${escapeHtml(d)}</option>`
      )
    ].join('');
  }

  if (catEl) {
    catEl.innerHTML = [
      `<option value="">Wszystkie kategorie (8)</option>`,
      ...EVENT_CATEGORIES.map(
        (c) =>
          `<option value="${escapeHtml(c.id)}" ${filterState.category === c.id ? 'selected' : ''}>${escapeHtml(c.name)}</option>`
      )
    ].join('');
  }
}

function renderCategoriesSection() {
  const grid = document.getElementById('categories-grid');
  if (!grid) return;

  grid.innerHTML = EVENT_CATEGORIES.map((cat) => {
    const count = allEvents.filter((ev) => ev.category === cat.id).length;
    return renderCategoryTile(cat, count, filterState.category === cat.id);
  }).join('');
}

function renderFeaturedSection() {
  const grid = document.getElementById('featured-grid');
  const noteEl = document.getElementById('featured-scope-note');
  if (!grid) return;

  const loc = locationStore.get();
  let featured = allEvents.filter((ev) => ev.featured);

  if (loc.city) {
    const cityFeatured = featured.filter((ev) => ev.city === loc.city);
    if (cityFeatured.length >= 2) {
      featured = cityFeatured;
      if (noteEl) noteEl.textContent = `Wyróżnione propozycje w mieście ${loc.city}`;
    } else {
      const cityAny = allEvents.filter((ev) => ev.city === loc.city).slice(0, 4);
      if (cityAny.length > 0) {
        featured = cityAny;
        if (noteEl) noteEl.textContent = `Wybrane wydarzenia w mieście ${loc.city}`;
      } else if (noteEl) {
        noteEl.textContent = `Najciekawsze wydarzenia z całej Polski`;
      }
    }
  } else if (loc.voivodeship) {
    const voivEvents = allEvents.filter((ev) => ev.voivodeship === loc.voivodeship);
    if (voivEvents.length > 0) {
      featured = voivEvents.slice(0, 6);
      if (noteEl) noteEl.textContent = `Polecane w woj. ${loc.voivodeship.toLowerCase()}`;
    }
  } else if (noteEl) {
    noteEl.textContent = 'Wyróżnione wydarzenia ze Starogardu Gdańskiego (starogard.pl, naszemiasto.pl) i całej Polski';
    const stgFeatured = featured.filter((ev) => ev.isScraped).slice(0, 3);
    const plFeatured = featured.filter((ev) => !ev.isScraped).slice(0, 3);
    featured = [...stgFeatured, ...plFeatured];
  }

  grid.innerHTML = featured
    .slice(0, 6)
    .map((ev) => renderFeaturedCard(ev, favoritesStore.has(ev.id)))
    .join('');
}

function renderStarogardHubCounts() {
  const totalScraped = allEvents.filter((e) => e.isScraped).length;
  const stgPortalCount = allEvents.filter((e) => e.sourcePortal === 'starogard.pl').length;
  const nmPortalCount = allEvents.filter((e) => e.sourcePortal === 'naszemiasto.pl').length;

  document.querySelectorAll('[data-total-events-count]').forEach((el) => {
    el.textContent = String(allEvents.length);
  });
  document.querySelectorAll('[data-scraped-total-count]').forEach((el) => {
    el.textContent = String(totalScraped);
  });
  document.querySelectorAll('[data-scraped-stg-count]').forEach((el) => {
    el.textContent = String(stgPortalCount);
  });
  document.querySelectorAll('[data-scraped-nm-count]').forEach((el) => {
    el.textContent = String(nmPortalCount);
  });
}

function renderCitiesExplorer() {
  const citiesGrid = document.getElementById('cities-explorer-grid');
  const voivPills = document.getElementById('voivodeships-pills');
  const loc = locationStore.get();

  if (citiesGrid) {
    citiesGrid.innerHTML = FEATURED_CITIES.map((cityName) => {
      const count = allEvents.filter((ev) => ev.city === cityName).length;
      const voiv = findVoivodeshipByCity(cityName);
      const active = loc.city === cityName;
      return `
        <button
          type="button"
          class="city-card ${active ? 'is-active' : ''}"
          data-select-city-card="${escapeHtml(cityName)}"
          aria-pressed="${active ? 'true' : 'false'}"
        >
          <div class="city-card__top">
            <span class="city-card__pin">${icon('pin')}</span>
            <span class="city-card__count">${count} wyd.</span>
          </div>
          <strong class="city-card__name">${escapeHtml(cityName)}</strong>
          <span class="city-card__voiv">${escapeHtml(voiv)}</span>
        </button>
      `;
    }).join('');
  }

  if (voivPills) {
    voivPills.innerHTML = [
      `<button type="button" class="voiv-pill ${!loc.voivodeship && !loc.city ? 'is-active' : ''}" data-select-voiv="">Cała Polska (${allEvents.length})</button>`,
      ...POLAND_LOCATIONS.map((v) => {
        const count = allEvents.filter((ev) => ev.voivodeship === v.name).length;
        const active = loc.voivodeship === v.name && !loc.city;
        return `
          <button
            type="button"
            class="voiv-pill ${active ? 'is-active' : ''}"
            data-select-voiv="${escapeHtml(v.name)}"
          >
            <span>${escapeHtml(v.name)}</span>
            <span class="voiv-pill__num">${count}</span>
          </button>
        `;
      })
    ].join('');
  }
}

function renderCatalogResults() {
  const container = document.getElementById('events-results-container');
  const counterEl = document.getElementById('events-results-count');
  const activeTagsEl = document.getElementById('active-filters-bar');
  if (!container) return;

  const results = filterAndSortEvents(allEvents, filterState);
  container.classList.toggle('events-grid--list', viewMode === 'list');

  if (counterEl) {
    counterEl.textContent = `Znaleziono ${results.length} z ${allEvents.length} wydarzeń`;
  }

  renderActiveFilterChips(activeTagsEl);

  if (results.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        ${icon('search')}
        <h3>Nie znaleźliśmy wydarzeń spełniających wszystkie filtry</h3>
        <p>Spróbuj poszerzyć zakres dat, zwiększyć maksymalną cenę lub przełączyć lokalizację na całą Polskę.</p>
        <button type="button" class="btn btn--primary" data-reset-all-filters>
          Wyczyść wszystkie filtry
        </button>
      </div>
    `;
    return;
  }

  container.innerHTML = results
    .map((ev) => renderEventCard(ev, favoritesStore.has(ev.id)))
    .join('');
}

function renderActiveFilterChips(barEl) {
  if (!barEl) return;
  const chips = [];

  if (filterState.query) {
    chips.push({ key: 'query', label: `Szukaj: „${filterState.query}”` });
  }
  if (filterState.voivodeship) {
    chips.push({ key: 'voivodeship', label: `Woj.: ${filterState.voivodeship}` });
  }
  if (filterState.city) {
    chips.push({ key: 'city', label: `Miasto: ${filterState.city}` });
  }
  if (filterState.district) {
    chips.push({ key: 'district', label: `Okolica: ${filterState.district}` });
  }
  if (filterState.category) {
    const cat = EVENT_CATEGORIES.find((c) => c.id === filterState.category);
    chips.push({ key: 'category', label: `Kategoria: ${cat ? cat.name : filterState.category}` });
  }
  if (filterState.dateFrom || filterState.dateTo) {
    chips.push({
      key: 'dates',
      label: `Data: ${filterState.dateFrom || '...'} → ${filterState.dateTo || '...'}`
    });
  }
  if (filterState.maxPrice < 350) {
    chips.push({ key: 'maxPrice', label: `Cena do ${filterState.maxPrice} zł` });
  }
  if (filterState.onlyFree) {
    chips.push({ key: 'onlyFree', label: 'Tylko darmowe' });
  }
  if (filterState.forKids) {
    chips.push({ key: 'forKids', label: 'Dla dzieci i rodzin' });
  }
  if (filterState.onlyScraped) {
    chips.push({ key: 'onlyScraped', label: 'Zescrapowane (Starogard Gd.)' });
  }
  if (filterState.sourcePortal) {
    chips.push({ key: 'sourcePortal', label: `Źródło: ${filterState.sourcePortal}` });
  }

  if (chips.length === 0) {
    barEl.innerHTML = '';
    barEl.hidden = true;
    return;
  }

  barEl.hidden = false;
  barEl.innerHTML = [
    ...chips.map(
      (c) => `
        <button type="button" class="active-chip" data-clear-chip="${escapeHtml(c.key)}">
          <span>${escapeHtml(c.label)}</span>
          ${icon('close')}
        </button>
      `
    ),
    `<button type="button" class="active-chip active-chip--reset" data-reset-all-filters>Wyczyść wszystko</button>`
  ].join('');
}

function renderFavoritesViews() {
  const favIds = favoritesStore.getAllIds();
  const favEvents = favIds
    .map((id) => getEventById(id))
    .filter(Boolean);

  // Liczniki w Headerze i w sekcji
  document.querySelectorAll('[data-fav-count]').forEach((el) => {
    el.textContent = String(favEvents.length);
    el.classList.toggle('has-items', favEvents.length > 0);
  });

  // Sekcja #ulubione na stronie głównej
  const sectionGrid = document.getElementById('favorites-section-grid');
  if (sectionGrid) {
    if (favEvents.length === 0) {
      sectionGrid.innerHTML = `
        <div class="empty-state empty-state--compact">
          ${icon('heart')}
          <h3>Twoja lista ulubionych wydarzeń jest jeszcze pusta</h3>
          <p>Kliknij ikonę serca na dowolnej karcie wydarzenia lub na stronie szczegółów — zapiszemy Twój wybór w przeglądarce bez konieczności zakładania konta.</p>
          <a href="#wydarzenia" class="btn btn--outline">Przeglądaj nadchodzące wydarzenia</a>
        </div>
      `;
    } else {
      sectionGrid.innerHTML = favEvents
        .map((ev) => renderEventCard(ev, true))
        .join('');
    }
  }

  // Szuflada (drawer) ulubionych otwierana z Headera
  const drawerBody = document.getElementById('favorites-drawer-list');
  if (drawerBody) {
    if (favEvents.length === 0) {
      drawerBody.innerHTML = `
        <div class="empty-state empty-state--compact">
          ${icon('heart')}
          <h4>Brak zapisanych wydarzeń</h4>
          <p>Dodaj interesujące Cię koncerty, spektakle lub festiwale przyciskiem serca.</p>
        </div>
      `;
    } else {
      drawerBody.innerHTML = favEvents
        .map(
          (ev) => `
            <div class="fav-drawer-item">
              <img src="${escapeHtml(ev.image)}" alt="${escapeHtml(ev.title)}" class="fav-drawer-item__img" loading="lazy"/>
              <div class="fav-drawer-item__info">
                <span class="fav-drawer-item__meta">${escapeHtml(ev.city)} · ${escapeHtml(ev.date)}</span>
                <a href="${escapeHtml(ev.ticketUrl)}" class="fav-drawer-item__title" data-open-event="${escapeHtml(ev.id)}">${escapeHtml(ev.title)}</a>
                <span class="fav-drawer-item__price">${escapeHtml(formatPriceLabel(ev))}</span>
              </div>
              <button type="button" class="icon-btn" data-fav-toggle="${escapeHtml(ev.id)}" aria-label="Usuń z ulubionych">
                ${icon('close')}
              </button>
            </div>
          `
        )
        .join('');
    }
  }
}

function syncFormInputsFromState() {
  const searchMain = document.getElementById('filter-query');
  const headerSearch = document.getElementById('header-quick-search');
  const heroSearch = document.getElementById('hero-query');
  if (searchMain && searchMain.value !== filterState.query) searchMain.value = filterState.query;
  if (headerSearch && headerSearch.value !== filterState.query) headerSearch.value = filterState.query;
  if (heroSearch && heroSearch.value !== filterState.query) heroSearch.value = filterState.query;

  populateFilterControls();

  const dateFrom = document.getElementById('filter-date-from');
  const dateTo = document.getElementById('filter-date-to');
  if (dateFrom) dateFrom.value = filterState.dateFrom;
  if (dateTo) dateTo.value = filterState.dateTo;

  const priceRange = document.getElementById('filter-max-price');
  const priceLabel = document.getElementById('filter-price-value');
  if (priceRange) priceRange.value = String(filterState.maxPrice);
  if (priceLabel) {
    priceLabel.textContent =
      filterState.maxPrice >= 350 ? 'Dowolna cena (350+ zł)' : `Do ${filterState.maxPrice} zł`;
  }

  const freeChk = document.getElementById('filter-only-free');
  const kidsChk = document.getElementById('filter-for-kids');
  const scrapedChk = document.getElementById('filter-only-scraped');
  const sourceEl = document.getElementById('filter-source-portal');
  if (freeChk) freeChk.checked = filterState.onlyFree;
  if (kidsChk) kidsChk.checked = filterState.forKids;
  if (scrapedChk) scrapedChk.checked = filterState.onlyScraped;
  if (sourceEl) sourceEl.value = filterState.sourcePortal;

  document.querySelectorAll('[data-quick-starogard]').forEach((btn) => {
    const mode = btn.getAttribute('data-quick-starogard');
    const isActive =
      (mode === 'all' && filterState.city === 'Starogard Gdański' && !filterState.sourcePortal) ||
      (mode === 'starogard.pl' && filterState.sourcePortal === 'starogard.pl') ||
      (mode === 'naszemiasto.pl' && filterState.sourcePortal === 'naszemiasto.pl');
    btn.classList.toggle('is-active', isActive);
    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
  });

  const sortEl = document.getElementById('filter-sort');
  if (sortEl) sortEl.value = filterState.sortBy;
}

function bindSearchAndFilterInputs() {
  // Szybka wyszukiwarka w Headerze
  const headerSearchForm = document.getElementById('header-search-form');
  const headerSearchInput = document.getElementById('header-quick-search');
  if (headerSearchForm && headerSearchInput) {
    headerSearchInput.addEventListener('input', () => {
      filterState.query = headerSearchInput.value;
      const filterQuery = document.getElementById('filter-query');
      if (filterQuery) filterQuery.value = filterState.query;
      renderCatalogResults();
    });
    headerSearchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      filterState.query = headerSearchInput.value;
      syncFormInputsFromState();
      renderCatalogResults();
      document.getElementById('wydarzenia')?.scrollIntoView({ behavior: 'smooth' });
    });
  }

  // Wyszukiwarka w sekcji HERO
  const heroForm = document.getElementById('hero-search-form');
  if (heroForm) {
    heroForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = document.getElementById('hero-query')?.value || '';
      const city = document.getElementById('hero-city')?.value || '';
      const cat = document.getElementById('hero-category')?.value || '';
      const dt = document.getElementById('hero-date')?.value || '';

      filterState.query = q;
      filterState.category = cat;
      if (dt) {
        filterState.dateFrom = dt;
        filterState.dateTo = dt;
      }
      if (city) {
        locationStore.set({
          voivodeship: findVoivodeshipByCity(city),
          city,
          district: ''
        });
      } else {
        locationStore.reset();
      }

      syncFormInputsFromState();
      renderCategoriesSection();
      renderCatalogResults();
      document.getElementById('wydarzenia')?.scrollIntoView({ behavior: 'smooth' });
    });
  }

  // Główny panel filtrów i sortowania w #wydarzenia
  const filterQuery = document.getElementById('filter-query');
  if (filterQuery) {
    filterQuery.addEventListener('input', () => {
      filterState.query = filterQuery.value;
      if (headerSearchInput) headerSearchInput.value = filterState.query;
      renderCatalogResults();
    });
  }

  const voivEl = document.getElementById('filter-voivodeship');
  if (voivEl) {
    voivEl.addEventListener('change', () => {
      filterState.voivodeship = voivEl.value;
      filterState.city = '';
      filterState.district = '';
      locationStore.set({
        voivodeship: filterState.voivodeship,
        city: '',
        district: ''
      });
    });
  }

  const cityEl = document.getElementById('filter-city');
  if (cityEl) {
    cityEl.addEventListener('change', () => {
      const city = cityEl.value;
      const voiv = city ? findVoivodeshipByCity(city) : filterState.voivodeship;
      locationStore.set({
        voivodeship: voiv,
        city,
        district: ''
      });
    });
  }

  const distEl = document.getElementById('filter-district');
  if (distEl) {
    distEl.addEventListener('change', () => {
      locationStore.set({ district: distEl.value });
    });
  }

  const catEl = document.getElementById('filter-category');
  if (catEl) {
    catEl.addEventListener('change', () => {
      filterState.category = catEl.value;
      renderCategoriesSection();
      renderCatalogResults();
    });
  }

  const dateFrom = document.getElementById('filter-date-from');
  const dateTo = document.getElementById('filter-date-to');
  if (dateFrom) {
    dateFrom.addEventListener('change', () => {
      filterState.dateFrom = dateFrom.value;
      renderCatalogResults();
    });
  }
  if (dateTo) {
    dateTo.addEventListener('change', () => {
      filterState.dateTo = dateTo.value;
      renderCatalogResults();
    });
  }

  const priceRange = document.getElementById('filter-max-price');
  const priceLabel = document.getElementById('filter-price-value');
  if (priceRange) {
    priceRange.addEventListener('input', () => {
      filterState.maxPrice = Number(priceRange.value);
      if (priceLabel) {
        priceLabel.textContent =
          filterState.maxPrice >= 350 ? 'Dowolna cena (350+ zł)' : `Do ${filterState.maxPrice} zł`;
      }
      renderCatalogResults();
    });
  }

  const freeChk = document.getElementById('filter-only-free');
  if (freeChk) {
    freeChk.addEventListener('change', () => {
      filterState.onlyFree = freeChk.checked;
      renderCatalogResults();
    });
  }

  const kidsChk = document.getElementById('filter-for-kids');
  if (kidsChk) {
    kidsChk.addEventListener('change', () => {
      filterState.forKids = kidsChk.checked;
      renderCatalogResults();
    });
  }

  const scrapedChk = document.getElementById('filter-only-scraped');
  if (scrapedChk) {
    scrapedChk.addEventListener('change', () => {
      filterState.onlyScraped = scrapedChk.checked;
      syncFormInputsFromState();
      renderCatalogResults();
    });
  }

  const sourceEl = document.getElementById('filter-source-portal');
  if (sourceEl) {
    sourceEl.addEventListener('change', () => {
      filterState.sourcePortal = sourceEl.value;
      if (filterState.sourcePortal) {
        filterState.onlyScraped = true;
      }
      syncFormInputsFromState();
      renderCatalogResults();
    });
  }

  const sortEl = document.getElementById('filter-sort');
  if (sortEl) {
    sortEl.addEventListener('change', () => {
      filterState.sortBy = sortEl.value;
      renderCatalogResults();
    });
  }
}

function bindGlobalDelegates() {
  document.addEventListener('click', (e) => {
    // 1. Serduszko ulubionych
    const favBtn = e.target.closest('[data-fav-toggle]');
    if (favBtn) {
      e.preventDefault();
      e.stopPropagation();
      const id = favBtn.getAttribute('data-fav-toggle');
      const added = favoritesStore.toggle(id);
      const ev = getEventById(id);
      showToast(
        added
          ? `Dodano do ulubionych: ${ev ? ev.title : ''}`
          : 'Usunięto wydarzenie z ulubionych'
      );
      return;
    }

    // 2. Otwarcie widoku szczegółów wydarzenia (chyba że użytkownik otwiera w nowej karcie z Ctrl/Cmd)
    const openEvLink = e.target.closest('[data-open-event]');
    if (openEvLink && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
      e.preventDefault();
      const eventId = openEvLink.getAttribute('data-open-event');
      closeFavoritesDrawer();
      openEventDetailModal(eventId, openEvLink);
      return;
    }

    // 3. Kliknięcie kafelka kategorii
    const catTile = e.target.closest('[data-category-select]');
    if (catTile) {
      const catId = catTile.getAttribute('data-category-select');
      filterState.category = filterState.category === catId ? '' : catId;
      syncFormInputsFromState();
      renderCategoriesSection();
      renderCatalogResults();
      document.getElementById('wydarzenia')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    // 4. Wybór karty miasta w sekcji #miasta
    const cityCard = e.target.closest('[data-select-city-card]');
    if (cityCard) {
      const cityName = cityCard.getAttribute('data-select-city-card');
      const current = locationStore.get();
      if (current.city === cityName) {
        locationStore.reset();
        showToast('Wyświetlanie wydarzeń z całej Polski');
      } else {
        locationStore.set({
          voivodeship: findVoivodeshipByCity(cityName),
          city: cityName,
          district: ''
        });
        showToast(`Wybrano miasto: ${cityName}`);
      }
      document.getElementById('wydarzenia')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    // 5. Wybór pigułki województwa w sekcji #miasta
    const voivPill = e.target.closest('[data-select-voiv]');
    if (voivPill) {
      const voivName = voivPill.getAttribute('data-select-voiv') || '';
      if (!voivName) {
        locationStore.reset();
        showToast('Wyświetlanie wydarzeń z całej Polski');
      } else {
        locationStore.set({ voivodeship: voivName, city: '', district: '' });
        showToast(`Wybrano województwo: ${voivName}`);
      }
      document.getElementById('wydarzenia')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    // 5b. Szybki filtr źródeł ze Starogardu Gdańskiego
    const stgBtn = e.target.closest('[data-quick-starogard]');
    if (stgBtn) {
      const mode = stgBtn.getAttribute('data-quick-starogard');
      if (mode === 'reset') {
        filterState.onlyScraped = false;
        filterState.sourcePortal = '';
        locationStore.reset();
        syncFormInputsFromState();
        renderCatalogResults();
        showToast('Wyświetlanie pełnego katalogu w Polsce');
        return;
      }
      locationStore.set({
        voivodeship: 'Pomorskie',
        city: 'Starogard Gdański',
        district: ''
      });
      filterState.onlyScraped = true;
      filterState.sourcePortal = mode === 'all' ? '' : mode;
      syncFormInputsFromState();
      renderCatalogResults();
      showToast(
        mode === 'all'
          ? 'Wybrano wszystkie zescrapowane wydarzenia: Starogard Gdański'
          : `Źródło: ${mode} (Starogard Gdański)`
      );
      document.getElementById('wydarzenia')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    // 6. Usuwanie pojedynczego chipa filtra
    const chipBtn = e.target.closest('[data-clear-chip]');
    if (chipBtn) {
      const key = chipBtn.getAttribute('data-clear-chip');
      if (key === 'voivodeship') {
        locationStore.reset();
      } else if (key === 'city') {
        locationStore.set({ city: '', district: '' });
      } else if (key === 'district') {
        locationStore.set({ district: '' });
      } else if (key === 'dates') {
        filterState.dateFrom = '';
        filterState.dateTo = '';
      } else if (key === 'maxPrice') {
        filterState.maxPrice = 350;
      } else if (key === 'onlyFree') {
        filterState.onlyFree = false;
      } else if (key === 'forKids') {
        filterState.forKids = false;
      } else if (key === 'onlyScraped') {
        filterState.onlyScraped = false;
      } else if (key === 'sourcePortal') {
        filterState.sourcePortal = '';
      } else {
        filterState[key] = '';
      }
      syncFormInputsFromState();
      renderCategoriesSection();
      renderCatalogResults();
      return;
    }

    // 7. Reset wszystkich filtrów
    if (e.target.closest('[data-reset-all-filters]')) {
      filterState = { ...DEFAULT_FILTERS, sortBy: filterState.sortBy };
      locationStore.reset();
      syncFormInputsFromState();
      renderCategoriesSection();
      renderCatalogResults();
      showToast('Wyczyszczono wszystkie filtry');
      return;
    }

    // 8. Przełącznik widoku Siatka / Lista
    const viewBtn = e.target.closest('[data-view-mode]');
    if (viewBtn) {
      viewMode = viewBtn.getAttribute('data-view-mode') || 'grid';
      document.querySelectorAll('[data-view-mode]').forEach((b) => {
        const active = b.getAttribute('data-view-mode') === viewMode;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      renderCatalogResults();
      return;
    }

    // 9. Szuflada Ulubionych z Headera
    if (e.target.closest('[data-open-favorites-drawer]')) {
      openFavoritesDrawer();
      return;
    }
    if (
      e.target.closest('[data-close-favorites-drawer]') ||
      e.target.id === 'favorites-drawer-backdrop'
    ) {
      closeFavoritesDrawer();
      return;
    }
    if (e.target.closest('[data-clear-favorites]')) {
      favoritesStore.clear();
      showToast('Wyczyszczono listę ulubionych');
      return;
    }

    // 10. Zamknięcie modalu szczegółów wydarzenia
    if (
      e.target.closest('[data-close-event-modal]') ||
      e.target.id === 'event-detail-modal'
    ) {
      closeEventDetailModal();
      return;
    }

    // 11. Symulator wyboru biletu DEMO
    const ticketBtn = e.target.closest('[data-demo-ticket]');
    if (ticketBtn) {
      const eventId = ticketBtn.getAttribute('data-demo-ticket');
      openDemoTicketModal(eventId);
      return;
    }
    if (
      e.target.closest('[data-close-ticket-modal]') ||
      e.target.id === 'ticket-demo-modal'
    ) {
      closeDemoTicketModal();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const ticketModal = document.getElementById('ticket-demo-modal');
      if (ticketModal?.classList.contains('is-open')) {
        closeDemoTicketModal();
        return;
      }
      const evModal = document.getElementById('event-detail-modal');
      if (evModal?.classList.contains('is-open')) {
        closeEventDetailModal();
        return;
      }
      const favDrawer = document.getElementById('favorites-drawer');
      if (favDrawer?.classList.contains('is-open')) {
        closeFavoritesDrawer();
      }
    }
  });
}

function bindStateSubscriptions() {
  locationStore.subscribe((loc) => {
    filterState.voivodeship = loc.voivodeship || '';
    filterState.city = loc.city || '';
    filterState.district = loc.district || '';

    const heroCity = document.getElementById('hero-city');
    if (heroCity) {
      heroCity.value = FEATURED_CITIES.includes(loc.city) ? loc.city : '';
    }

    syncFormInputsFromState();
    renderFeaturedSection();
    renderCitiesExplorer();
    renderCatalogResults();
    if (calendarCtrl) calendarCtrl.refresh();
  });

  favoritesStore.subscribe(() => {
    renderFeaturedSection();
    renderCatalogResults();
    renderFavoritesViews();
    if (calendarCtrl) calendarCtrl.refresh();

    // Odśwież stan przycisku w otwartym modalu szczegółów, jeśli jest otwarty
    const openDetailModal = document.getElementById('event-detail-modal');
    if (openDetailModal?.classList.contains('is-open')) {
      const currentId = openDetailModal.getAttribute('data-current-event-id');
      if (currentId) {
        const isFav = favoritesStore.has(currentId);
        openDetailModal.querySelectorAll(`[data-fav-toggle="${currentId}"]`).forEach((btn) => {
          btn.classList.toggle('is-fav', isFav);
          btn.setAttribute('aria-pressed', isFav ? 'true' : 'false');
          const lbl = btn.querySelector('[data-fav-label]');
          if (lbl) {
            btn.innerHTML = `${isFav ? icon('heartSolid') : icon('heart')}<span data-fav-label>${isFav ? 'Zapisano w ulubionych' : 'Dodaj do ulubionych'}</span>`;
          } else {
            btn.innerHTML = isFav ? icon('heartSolid') : icon('heart');
          }
        });
      }
    }
  });
}

function openFavoritesDrawer() {
  const drawer = document.getElementById('favorites-drawer');
  const backdrop = document.getElementById('favorites-drawer-backdrop');
  if (!drawer) return;
  drawer.classList.add('is-open');
  drawer.setAttribute('aria-hidden', 'false');
  backdrop?.classList.add('is-open');
  document.body.classList.add('modal-locked');
}

function closeFavoritesDrawer() {
  const drawer = document.getElementById('favorites-drawer');
  const backdrop = document.getElementById('favorites-drawer-backdrop');
  if (!drawer) return;
  drawer.classList.remove('is-open');
  drawer.setAttribute('aria-hidden', 'true');
  backdrop?.classList.remove('is-open');
  if (!document.getElementById('event-detail-modal')?.classList.contains('is-open')) {
    document.body.classList.remove('modal-locked');
  }
}

function openEventDetailModal(eventId, triggerEl = null) {
  const ev = getEventById(eventId);
  const modal = document.getElementById('event-detail-modal');
  const body = document.getElementById('event-detail-modal-body');
  if (!ev || !modal || !body) return;

  lastDetailTrigger = triggerEl;
  const similar = getSimilarEvents(ev, 3);
  body.innerHTML = renderEventDetailMarkup(ev, similar, favoritesStore.has(ev.id), {
    standalone: false
  });

  // Zsynchronizuj serduszka w kartach podobnych wydarzeń
  body.querySelectorAll('[data-similar-grid] [data-fav-toggle]').forEach((btn) => {
    const simId = btn.getAttribute('data-fav-toggle');
    if (favoritesStore.has(simId)) {
      btn.classList.add('is-fav');
      btn.setAttribute('aria-pressed', 'true');
      btn.innerHTML = icon('heartSolid');
    }
  });

  modal.setAttribute('data-current-event-id', ev.id);
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-locked');
  modal.querySelector('.modal-sheet')?.scrollTo({ top: 0 });

  const url = new URL(window.location.href);
  url.searchParams.set('event', ev.id);
  window.history.replaceState({}, '', url.toString());
}

function closeEventDetailModal() {
  const modal = document.getElementById('event-detail-modal');
  if (!modal) return;
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  modal.removeAttribute('data-current-event-id');
  document.body.classList.remove('modal-locked');

  const url = new URL(window.location.href);
  url.searchParams.delete('event');
  window.history.replaceState({}, '', url.toString());

  if (lastDetailTrigger && typeof lastDetailTrigger.focus === 'function') {
    lastDetailTrigger.focus();
  }
}

export function openDemoTicketModal(eventId) {
  const ev = getEventById(eventId);
  const modal = document.getElementById('ticket-demo-modal');
  const content = document.getElementById('ticket-demo-body');
  if (!ev || !modal || !content) return;

  const basePrice = ev.price || 0;
  const premiumPrice = ev.priceMax && ev.priceMax > ev.price ? ev.priceMax : basePrice + 40;

  content.innerHTML = `
    <div class="ticket-sim">
      <span class="ev-badge ev-badge--demo">Tryb demonstracyjny (DEMO)</span>
      <h3 class="ticket-sim__title">${escapeHtml(ev.title)}</h3>
      <p class="ticket-sim__meta">${escapeHtml(formatPolishDateLong(ev.date, ev.endDate))} · ${escapeHtml(ev.time)} · ${escapeHtml(ev.city)}</p>

      <form id="ticket-sim-form" class="ticket-sim__form">
        <div class="form-field">
          <label for="sim-tier">Rodzaj wejściówki</label>
          <select id="sim-tier" class="ev-input">
            ${
              ev.isFree && (!ev.priceMax || ev.priceMax === 0)
                ? `<option value="0">Bezpłatna wejściówka (0 zł)</option>`
                : `<option value="${basePrice}">Bilet standardowy — ${basePrice} zł</option>
                   <option value="${premiumPrice}">Strefa Komfort / Golden Circle — ${premiumPrice} zł</option>`
            }
          </select>
        </div>

        <div class="form-field">
          <label for="sim-qty">Liczba biletów</label>
          <select id="sim-qty" class="ev-input">
            <option value="1">1 bilet</option>
            <option value="2" selected>2 bilety</option>
            <option value="3">3 bilety</option>
            <option value="4">4 bilety</option>
          </select>
        </div>

        <div class="ticket-sim__summary">
          <span>Podsumowanie symulacji:</span>
          <strong id="sim-total">${basePrice * 2} zł</strong>
        </div>

        <p class="ticket-sim__disclaimer">
          To interaktywna makieta procesu biletowego portalu EVENTO — nie pobiera płatności i nie generuje rzeczywistych biletów wstępu.
        </p>

        <button type="submit" class="btn btn--primary btn--block">
          ${icon('check')}
          <span>Potwierdź symulację rezerwacji</span>
        </button>
      </form>
    </div>
  `;

  const tierEl = content.querySelector('#sim-tier');
  const qtyEl = content.querySelector('#sim-qty');
  const totalEl = content.querySelector('#sim-total');
  const updateSum = () => {
    const sum = Number(tierEl.value) * Number(qtyEl.value);
    totalEl.textContent = sum === 0 ? '0 zł (bezpłatnie)' : `${sum} zł`;
  };
  tierEl?.addEventListener('change', updateSum);
  qtyEl?.addEventListener('change', updateSum);
  updateSum();

  content.querySelector('#ticket-sim-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    closeDemoTicketModal();
    showToast('Symulacja rezerwacji DEMO zakończona pomyślnie!');
  });

  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
}

function closeDemoTicketModal() {
  const modal = document.getElementById('ticket-demo-modal');
  if (!modal) return;
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
}

function checkInitialUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const cityParam = params.get('city');
  if (cityParam) {
    locationStore.set({
      voivodeship: findVoivodeshipByCity(cityParam),
      city: cityParam,
      district: ''
    });
  }
  const sourceParam = params.get('source');
  if (sourceParam === 'starogard.pl' || sourceParam === 'naszemiasto.pl') {
    filterState.onlyScraped = true;
    filterState.sourcePortal = sourceParam;
    syncFormInputsFromState();
    renderCatalogResults();
  }
  const eventId = params.get('event');
  if (eventId && getEventById(eventId)) {
    openEventDetailModal(eventId);
  }
}

function initScrollReveal() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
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
    { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
  );

  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
}

document.addEventListener('DOMContentLoaded', bootstrap);
