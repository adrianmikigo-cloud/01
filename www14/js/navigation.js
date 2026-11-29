/**
 * EVENTO — Moduł nawigacji, przełącznika 3 wariantów stylistycznych,
 * mobilnego menu oraz wielopoziomowego selektora lokalizacji (Polska -> Województwo -> Miasto -> Dzielnica)
 */

import {
  POLAND_LOCATIONS,
  FEATURED_CITIES,
  locationStore,
  formatLocationLabel,
  getCitiesForVoivodeship,
  getDistrictsForCity
} from './locations-data.js';
import { escapeHtml, showToast } from './ui-components.js';

const THEME_STORAGE_KEY = 'evento_theme_variant_v14';
export const VALID_THEMES = [
  'dark-premium',
  'modern-light',
  'colorful-event',
  'editorial-ivory',
  'cyber-baltic'
];

export const THEME_LABELS = {
  'dark-premium': 'Dark Premium',
  'modern-light': 'Modern Light',
  'colorful-event': 'Colorful Event',
  'editorial-ivory': 'Editorial Ivory',
  'cyber-baltic': 'Cyber Baltic'
};

export function initThemeSystem() {
  const params = new URLSearchParams(window.location.search);
  const urlTheme = params.get('theme');
  const urlNum = Number(params.get('v'));
  let initial = 'dark-premium';

  if (urlTheme && VALID_THEMES.includes(urlTheme)) {
    initial = urlTheme;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, initial);
    } catch {
      // ignoruj
    }
  } else if (urlNum >= 1 && urlNum <= VALID_THEMES.length) {
    initial = VALID_THEMES[urlNum - 1];
    try {
      localStorage.setItem(THEME_STORAGE_KEY, initial);
    } catch {
      // ignoruj
    }
  } else {
    try {
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      if (stored && VALID_THEMES.includes(stored)) {
        initial = stored;
      }
    } catch {
      // ignoruj
    }
  }

  applyTheme(initial, false);

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-theme-set]');
    if (!btn) return;
    const next = btn.getAttribute('data-theme-set');
    if (VALID_THEMES.includes(next)) {
      applyTheme(next, true);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) {
      return;
    }
    const idx = Number(e.key) - 1;
    if (idx >= 0 && idx < VALID_THEMES.length) {
      applyTheme(VALID_THEMES[idx], true);
    }
  });
}

export function applyTheme(themeId, announce = false) {
  if (!VALID_THEMES.includes(themeId)) return;
  document.documentElement.setAttribute('data-theme', themeId);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, themeId);
  } catch {
    // ignoruj
  }

  document.querySelectorAll('[data-theme-set]').forEach((btn) => {
    const active = btn.getAttribute('data-theme-set') === themeId;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });

  const labelEl = document.querySelector('[data-current-theme-label]');
  if (labelEl) {
    labelEl.textContent = THEME_LABELS[themeId] || themeId;
  }

  if (announce) {
    showToast(`Aktywowano styl: ${THEME_LABELS[themeId]}`);
  }
}

export function initStickyHeaderAndMobileMenu() {
  const header = document.querySelector('[data-site-header]');
  const mobileToggle = document.querySelector('[data-mobile-menu-toggle]');
  const mobileDrawer = document.querySelector('[data-mobile-drawer]');
  const mobileBackdrop = document.querySelector('[data-mobile-backdrop]');

  const onScroll = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const closeMobile = () => {
    if (!mobileDrawer || !mobileToggle) return;
    mobileDrawer.classList.remove('is-open');
    if (mobileBackdrop) mobileBackdrop.classList.remove('is-open');
    mobileToggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-locked');
  };

  const openMobile = () => {
    if (!mobileDrawer || !mobileToggle) return;
    mobileDrawer.classList.add('is-open');
    if (mobileBackdrop) mobileBackdrop.classList.add('is-open');
    mobileToggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('menu-locked');
  };

  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      const expanded = mobileToggle.getAttribute('aria-expanded') === 'true';
      if (expanded) closeMobile();
      else openMobile();
    });

    document.querySelectorAll('[data-mobile-close]').forEach((el) => {
      el.addEventListener('click', closeMobile);
    });

    if (mobileBackdrop) {
      mobileBackdrop.addEventListener('click', closeMobile);
    }

    mobileDrawer.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', closeMobile);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        closeMobile();
        mobileToggle.focus();
      }
    });
  }
}

/**
 * Inicjalizuje wielopoziomowy modal wyboru lokalizacji:
 * Poziom 1: Polska -> Poziom 2: 16 Województw -> Poziom 3: Miasto -> Poziom 4: Dzielnica / okolica
 */
export function initLocationSelectorModal() {
  const modal = document.getElementById('location-modal');
  if (!modal) {
    // Aktualizuj jedynie etykiety na podstronach bez pełnego modalu
    const updateSimpleLabels = (loc) => {
      document.querySelectorAll('[data-location-label]').forEach((el) => {
        el.textContent = formatLocationLabel(loc);
      });
    };
    updateSimpleLabels(locationStore.get());
    locationStore.subscribe(updateSimpleLabels);
    return;
  }

  let draft = locationStore.get();
  let lastTrigger = null;

  const voivSelect = modal.querySelector('[data-loc-voivodeship]');
  const citySelect = modal.querySelector('[data-loc-city]');
  const districtSelect = modal.querySelector('[data-loc-district]');
  const quickCitiesWrap = modal.querySelector('[data-loc-quick-cities]');
  const breadcrumbEl = modal.querySelector('[data-loc-breadcrumb]');

  const renderQuickCities = () => {
    if (!quickCitiesWrap) return;
    quickCitiesWrap.innerHTML = [
      `<button type="button" class="city-chip ${!draft.voivodeship && !draft.city ? 'is-active' : ''}" data-loc-quick-all>Cała Polska</button>`,
      ...FEATURED_CITIES.map(
        (city) => `
          <button
            type="button"
            class="city-chip ${draft.city === city ? 'is-active' : ''}"
            data-loc-quick-city="${escapeHtml(city)}"
          >${escapeHtml(city)}</button>
        `
      )
    ].join('');
  };

  const renderSelects = () => {
    if (voivSelect) {
      voivSelect.innerHTML = [
        `<option value="">Wszystkie województwa (16)</option>`,
        ...POLAND_LOCATIONS.map(
          (v) =>
            `<option value="${escapeHtml(v.name)}" ${draft.voivodeship === v.name ? 'selected' : ''}>${escapeHtml(v.name)}</option>`
        )
      ].join('');
    }

    if (citySelect) {
      const cities = getCitiesForVoivodeship(draft.voivodeship);
      citySelect.innerHTML = [
        `<option value="">Wszystkie miasta ${draft.voivodeship ? `w woj. (${cities.length})` : 'w Polsce'}</option>`,
        ...cities.map(
          (c) =>
            `<option value="${escapeHtml(c.name)}" ${draft.city === c.name ? 'selected' : ''}>${escapeHtml(c.name)}${!draft.voivodeship ? ` (${escapeHtml(c.voivodeship)})` : ''}</option>`
        )
      ].join('');
    }

    if (districtSelect) {
      const districts = getDistrictsForCity(draft.city);
      districtSelect.disabled = districts.length === 0;
      districtSelect.innerHTML = [
        `<option value="">${draft.city ? 'Wszystkie dzielnice / okolice' : 'Najpierw wybierz miasto'}</option>`,
        ...districts.map(
          (d) =>
            `<option value="${escapeHtml(d)}" ${draft.district === d ? 'selected' : ''}>${escapeHtml(d)}</option>`
        )
      ].join('');
    }

    if (breadcrumbEl) {
      const parts = ['1. Polska'];
      if (draft.voivodeship) parts.push(`2. ${draft.voivodeship}`);
      if (draft.city) parts.push(`3. ${draft.city}`);
      if (draft.district) parts.push(`4. ${draft.district}`);
      breadcrumbEl.textContent = parts.join('  →  ');
    }

    renderQuickCities();
  };

  const openModal = (triggerEl) => {
    lastTrigger = triggerEl || null;
    draft = locationStore.get();
    renderSelects();
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-locked');
  };

  const closeModal = () => {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-locked');
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  };

  document.addEventListener('click', (e) => {
    const openBtn = e.target.closest('[data-open-location-modal]');
    if (openBtn) {
      openModal(openBtn);
      return;
    }

    if (e.target.closest('[data-close-location-modal]')) {
      closeModal();
      return;
    }

    if (e.target === modal) {
      closeModal();
      return;
    }

    const quickAll = e.target.closest('[data-loc-quick-all]');
    if (quickAll) {
      draft = { country: 'Polska', voivodeship: '', city: '', district: '' };
      renderSelects();
      return;
    }

    const quickCity = e.target.closest('[data-loc-quick-city]');
    if (quickCity) {
      const city = quickCity.getAttribute('data-loc-quick-city') || '';
      const parentVoiv = POLAND_LOCATIONS.find((v) => v.cities.some((c) => c.name === city));
      draft = {
        country: 'Polska',
        voivodeship: parentVoiv ? parentVoiv.name : '',
        city,
        district: ''
      };
      renderSelects();
    }
  });

  if (voivSelect) {
    voivSelect.addEventListener('change', () => {
      draft.voivodeship = voivSelect.value;
      draft.city = '';
      draft.district = '';
      renderSelects();
    });
  }

  if (citySelect) {
    citySelect.addEventListener('change', () => {
      const chosenCity = citySelect.value;
      draft.city = chosenCity;
      draft.district = '';
      if (chosenCity && !draft.voivodeship) {
        const parentVoiv = POLAND_LOCATIONS.find((v) => v.cities.some((c) => c.name === chosenCity));
        if (parentVoiv) draft.voivodeship = parentVoiv.name;
      }
      renderSelects();
    });
  }

  if (districtSelect) {
    districtSelect.addEventListener('change', () => {
      draft.district = districtSelect.value;
      renderSelects();
    });
  }

  const applyBtn = modal.querySelector('[data-loc-apply]');
  if (applyBtn) {
    applyBtn.addEventListener('click', () => {
      locationStore.set(draft);
      closeModal();
      showToast(`Lokalizacja: ${formatLocationLabel(locationStore.get())}`);
    });
  }

  const resetBtn = modal.querySelector('[data-loc-reset]');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      locationStore.reset();
      draft = locationStore.get();
      renderSelects();
      closeModal();
      showToast('Wyświetlanie wydarzeń z całej Polski');
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      closeModal();
    }
  });

  const syncLabels = (loc) => {
    document.querySelectorAll('[data-location-label]').forEach((el) => {
      el.textContent = formatLocationLabel(loc);
    });
  };
  syncLabels(locationStore.get());
  locationStore.subscribe(syncLabels);
}
