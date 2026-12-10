import { createPortfolioState } from './state.js';
import {
  animateCounters,
  populateFilterControls,
  renderProjectsGallery,
} from './renderer.js';
import { createModalController } from './modal.js';
import { initPersonalizer } from './personalizer.js';

function initMobileNav() {
  const navToggle = document.getElementById('navToggle');
  const siteNav = document.getElementById('siteNav');
  if (!navToggle || !siteNav) return;

  const closeMenu = () => {
    siteNav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
  };

  navToggle.addEventListener('click', () => {
    const open = siteNav.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(open));
  });

  siteNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });
}

function initFooterYear(generatedAt) {
  const yearEl = document.getElementById('footerYear');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const scanTimeEl = document.getElementById('lastScanTimestamp');
  if (scanTimeEl && generatedAt) {
    const d = new Date(generatedAt);
    if (!Number.isNaN(d.getTime())) {
      scanTimeEl.textContent = d.toLocaleString('pl-PL', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
  }
}

async function bootstrap() {
  initMobileNav();
  const auditRequest = fetch('./portfolio/data/audit-report.json', { cache: 'no-cache' })
    .then((response) => response.ok ? response.json() : null)
    .catch(() => null);

  let payload;
  try {
    const res = await fetch('./portfolio/data/projects.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    payload = await res.json();
  } catch (err) {
    const gallery = document.getElementById('projectsGallery');
    if (gallery) {
      gallery.innerHTML = `<div class="empty-state"><h3 class="empty-state__title">Nie udało się wczytać katalogu projects.json</h3><p class="empty-state__desc">Uruchom portfolio przez serwer HTTP lub GitHub Pages (${String(err.message)}).</p></div>`;
    }
    return;
  }

  // The project catalogue remains usable when the independent report cannot be loaded.
  const auditPayload = await auditRequest;
  const projects = payload.projects || [];
  const auditByFolder = new Map((auditPayload?.projects || []).map((entry) => [entry.folder, entry]));
  const summary = payload.summary || {
    totalDetected: projects.length,
    publishedCount: projects.filter((p) => p.status === 'published').length,
    thumbnailsCount: projects.filter((p) => p.hasThumbnail).length,
  };

  initFooterYear(payload.generatedAt);
  animateCounters(summary);
  populateFilterControls(projects);

  const store = createPortfolioState(projects, summary);
  const projectMap = new Map(projects.map((p) => [p.folder, p]));
  const modalController = createModalController((folder) => projectMap.get(folder));

  initPersonalizer(store);

  const searchInput = document.getElementById('searchInput');
  const folderFilter = document.getElementById('folderFilter');
  const techFilter = document.getElementById('techFilter');
  const featureFilter = document.getElementById('featureFilter');
  const sortSelect = document.getElementById('sortSelect');
  const statusChips = document.querySelectorAll('[data-status-chip]');
  const resetButtons = document.querySelectorAll('[data-reset-filters]');

  const syncControlsFromState = () => {
    if (searchInput && searchInput.value !== store.state.searchQuery) {
      searchInput.value = store.state.searchQuery;
    }
    if (folderFilter) folderFilter.value = store.state.folderFilter;
    if (techFilter) techFilter.value = store.state.techFilter;
    if (featureFilter) featureFilter.value = store.state.featureFilter;
    if (sortSelect) sortSelect.value = store.state.sortBy;
    statusChips.forEach((chip) => {
      const active = chip.dataset.statusChip === store.state.statusFilter;
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-pressed', String(active));
    });
  };

  const render = () => {
    const filtered = store.getFilteredProjects();
    renderProjectsGallery(filtered, projects.length, {
      onQuickPreview: (folder, triggerEl) => modalController.openQuickPreview(folder, triggerEl),
      onThumbPreview: (folder, triggerEl) => modalController.openThumbPreview(folder, triggerEl),
      auditByFolder,
    });
  };

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      store.setFilters({ searchQuery: e.target.value });
    });
  }
  if (folderFilter) {
    folderFilter.addEventListener('change', (e) => {
      store.setFilters({ folderFilter: e.target.value });
    });
  }
  if (techFilter) {
    techFilter.addEventListener('change', (e) => {
      store.setFilters({ techFilter: e.target.value });
    });
  }
  if (featureFilter) {
    featureFilter.addEventListener('change', (e) => {
      store.setFilters({ featureFilter: e.target.value });
    });
  }
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      store.setFilters({ sortBy: e.target.value });
    });
  }

  statusChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      store.setFilters({ statusFilter: chip.dataset.statusChip });
      syncControlsFromState();
    });
  });

  resetButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      store.resetFilters();
      syncControlsFromState();
    });
  });

  store.subscribe((_state, reason) => {
    if (reason === 'filter' || reason === 'reset') {
      render();
    }
  });

  syncControlsFromState();
  render();
}

bootstrap();
