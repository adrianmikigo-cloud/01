import {
  DEFAULT_CONFIG,
  SORT_OPTIONS,
  TYPE_FILTERS,
} from './config/design-config.js';
import { initAnimations } from './modules/animations.js';
import { initCustomizer } from './modules/customizer.js';
import { filterAndSortEntries, renderGallery } from './modules/gallery-renderer.js';
import { renderHero } from './modules/hero-renderer.js';
import { createMediaViewer } from './modules/media-viewer.js';
import { createProjectModal } from './modules/project-modal.js';
import { escapeHtml } from './modules/utils.js';

const filterState = {
  viewMode: 'projects',
  query: '',
  typeFilter: 'all',
  category: 'ALL',
  sortBy: 'newest',
};

async function bootstrap() {
  const heroContainer = document.getElementById('heroSection');
  const stageEl = document.getElementById('galleryStage');
  const emptyEl = document.getElementById('emptyState');
  const counterEl = document.getElementById('resultsCounter');
  const clearBtnEl = document.getElementById('clearFiltersBtn');
  const emptyResetBtn = document.getElementById('emptyResetBtn');
  const searchInput = document.getElementById('searchInput');
  const searchClearBtn = document.getElementById('searchClearBtn');
  const sortSelect = document.getElementById('sortSelect');
  const typeFiltersRow = document.getElementById('typeFiltersRow');
  const categoryFiltersRow = document.getElementById('categoryFiltersRow');
  const viewProjectsBtn = document.getElementById('viewProjectsBtn');
  const viewAssetsBtn = document.getElementById('viewAssetsBtn');
  const footerStatsEl = document.getElementById('footerStatsSummary');

  const animations = initAnimations();

  let indexData = null;
  try {
    const res = await fetch('./data/media-index.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    indexData = await res.json();
  } catch (err) {
    if (stageEl) {
      stageEl.innerHTML = `<div class="empty-state"><h2 class="empty-state__title">Nie udało się wczytać media-index.json</h2><p class="empty-state__desc">${escapeHtml(err.message)}</p></div>`;
    }
    return;
  }

  let activeLayoutId =
    document.documentElement.getAttribute('data-layout') || DEFAULT_CONFIG.layout;

  // Populate Sort options
  if (sortSelect) {
    sortSelect.innerHTML = SORT_OPTIONS.map(
      (opt) => `<option value="${escapeHtml(opt.id)}">${escapeHtml(opt.label)}</option>`
    ).join('');
    sortSelect.value = filterState.sortBy;
  }

  function renderFilterChips() {
    if (typeFiltersRow) {
      typeFiltersRow.innerHTML =
        `<span class="filter-row__label">Typ mediów:</span>` +
        TYPE_FILTERS.map((tf) => {
          const isActive = filterState.typeFilter === tf.id ? 'is-active' : '';
          return `<button type="button" class="chip-btn ${isActive}" data-type-filter="${escapeHtml(tf.id)}" aria-pressed="${filterState.typeFilter === tf.id}">${escapeHtml(tf.label)}</button>`;
        }).join('');
    }

    if (categoryFiltersRow) {
      const catCounts = indexData.summary?.categoryCounts || {};
      const allBtn = `<button type="button" class="chip-btn ${filterState.category === 'ALL' ? 'is-active' : ''}" data-cat-filter="ALL" aria-pressed="${filterState.category === 'ALL'}">Wszystkie kategorie <span class="chip-btn__count">${Number(indexData.summary?.totalFiles || 0)}</span></button>`;
      const catBtns = (indexData.categories || [])
        .map((cat) => {
          const cnt = Number(catCounts[cat] || 0);
          const isActive = filterState.category === cat ? 'is-active' : '';
          return `<button type="button" class="chip-btn ${isActive}" data-cat-filter="${escapeHtml(cat)}" aria-pressed="${filterState.category === cat}">${escapeHtml(cat)} <span class="chip-btn__count">${cnt}</span></button>`;
        })
        .join('');
      categoryFiltersRow.innerHTML =
        `<span class="filter-row__label">Kategoria:</span>` + allBtn + catBtns;
    }

    if (viewProjectsBtn && viewAssetsBtn) {
      const isProj = filterState.viewMode === 'projects';
      viewProjectsBtn.classList.toggle('is-active', isProj);
      viewProjectsBtn.setAttribute('aria-pressed', String(isProj));
      viewAssetsBtn.classList.toggle('is-active', !isProj);
      viewAssetsBtn.setAttribute('aria-pressed', String(!isProj));
    }
  }

  function refreshGallery(withAnim = true) {
    renderFilterChips();
    renderGallery({
      stageEl,
      emptyEl,
      counterEl,
      clearBtnEl,
      indexData,
      filterState,
      activeLayoutId,
    });
    if (withAnim) animations.animateGalleryCards();
  }

  function getViewerContextItems() {
    if (filterState.viewMode === 'assets') {
      const visible = filterAndSortEntries(indexData, filterState);
      if (visible.length) return visible;
    }
    return indexData.items || [];
  }

  const mediaViewer = createMediaViewer(getViewerContextItems);
  const projectModal = createProjectModal(indexData, (assetId, projAssets) => {
    mediaViewer.openById(assetId, projAssets);
  });

  const customizer = initCustomizer({
    onLayoutChange: (newLayout) => {
      activeLayoutId = newLayout;
      renderHero(heroContainer, indexData, activeLayoutId);
      refreshGallery(true);
    },
    onThemeChange: () => {
      // Zmienne CSS aktualizują kolory natychmiast bez przeładowania
    },
  });

  activeLayoutId = customizer.getActiveLayout();
  renderHero(heroContainer, indexData, activeLayoutId);
  refreshGallery(true);

  if (footerStatsEl && indexData.summary) {
    const s = indexData.summary;
    footerStatsEl.textContent = `Zindeksowano ${s.totalFiles} plików w ${s.totalProjects} projektach (${s.totalSizeFormatted}) · Wykluczono ${s.excludedWwwCount} katalogów www* · Pominięto ${s.duplicatesSkippedCount} duplikatów SHA-1.`;
  }

  // Search, Filters, View Mode & Sort handlers
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      filterState.query = searchInput.value.trim();
      if (searchClearBtn) searchClearBtn.hidden = !filterState.query;
      refreshGallery(false);
    });
  }

  if (searchClearBtn) {
    searchClearBtn.addEventListener('click', () => {
      filterState.query = '';
      if (searchInput) {
        searchInput.value = '';
        searchInput.focus();
      }
      searchClearBtn.hidden = true;
      refreshGallery(true);
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', () => {
      filterState.sortBy = sortSelect.value;
      refreshGallery(true);
    });
  }

  if (viewProjectsBtn) {
    viewProjectsBtn.addEventListener('click', () => {
      filterState.viewMode = 'projects';
      refreshGallery(true);
    });
  }

  if (viewAssetsBtn) {
    viewAssetsBtn.addEventListener('click', () => {
      filterState.viewMode = 'assets';
      refreshGallery(true);
    });
  }

  function resetAllFilters() {
    filterState.query = '';
    filterState.typeFilter = 'all';
    filterState.category = 'ALL';
    filterState.sortBy = 'newest';
    if (searchInput) searchInput.value = '';
    if (searchClearBtn) searchClearBtn.hidden = true;
    if (sortSelect) sortSelect.value = 'newest';
    refreshGallery(true);
  }

  if (clearBtnEl) clearBtnEl.addEventListener('click', resetAllFilters);
  if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetAllFilters);

  if (typeFiltersRow) {
    typeFiltersRow.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-type-filter]');
      if (!btn) return;
      filterState.typeFilter = btn.getAttribute('data-type-filter') || 'all';
      refreshGallery(true);
    });
  }

  if (categoryFiltersRow) {
    categoryFiltersRow.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cat-filter]');
      if (!btn) return;
      filterState.category = btn.getAttribute('data-cat-filter') || 'ALL';
      refreshGallery(true);
    });
  }

  // Delegated clicks for opening projects, assets, view switches, mobile drawer
  document.addEventListener('click', (e) => {
    const viewSwitchTrigger = e.target.closest('[data-switch-view]');
    if (viewSwitchTrigger) {
      filterState.viewMode = viewSwitchTrigger.getAttribute('data-switch-view') || 'projects';
      refreshGallery(true);
      document.getElementById('explorer')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    const openAssetBtn = e.target.closest('[data-open-asset]');
    if (openAssetBtn) {
      e.preventDefault();
      const assetId = openAssetBtn.getAttribute('data-open-asset');
      mediaViewer.openById(assetId);
      return;
    }

    const openProjBtn = e.target.closest('[data-open-project]');
    if (openProjBtn) {
      e.preventDefault();
      const projId = openProjBtn.getAttribute('data-open-project');
      mediaViewer.close();
      projectModal.openById(projId);
    }
  });

  // Keyboard Enter/Space on role="button" visual cards
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const target = e.target;
    if (!(target instanceof HTMLElement) || target.tagName === 'BUTTON' || target.tagName === 'A') return;
    if (target.hasAttribute('data-open-project')) {
      e.preventDefault();
      projectModal.openById(target.getAttribute('data-open-project'));
    } else if (target.hasAttribute('data-open-asset')) {
      e.preventDefault();
      mediaViewer.openById(target.getAttribute('data-open-asset'));
    }
  });

  // Mobile navigation drawer
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileNavDrawer = document.getElementById('mobileNavDrawer');
  const mobileNavCloseBtn = document.getElementById('mobileNavCloseBtn');

  const closeMobileNav = () => {
    if (!mobileNavDrawer) return;
    mobileNavDrawer.classList.remove('is-open');
    mobileNavDrawer.setAttribute('aria-hidden', 'true');
    mobileMenuBtn?.setAttribute('aria-expanded', 'false');
  };

  if (mobileMenuBtn && mobileNavDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      mobileNavDrawer.classList.add('is-open');
      mobileNavDrawer.setAttribute('aria-hidden', 'false');
      mobileMenuBtn.setAttribute('aria-expanded', 'true');
    });
    mobileNavCloseBtn?.addEventListener('click', closeMobileNav);
    mobileNavDrawer.addEventListener('click', (e) => {
      if (e.target === mobileNavDrawer || e.target.closest('a, button')) {
        closeMobileNav();
      }
    });
  }
}

bootstrap();
