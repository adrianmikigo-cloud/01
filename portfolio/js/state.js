const STORAGE_KEYS = {
  layout: 'portfolio_layout_v1',
  theme: 'portfolio_theme_v1',
};

const VALID_LAYOUTS = new Set(['grid', 'masonry', 'showcase']);
const VALID_THEMES = new Set(['dark', 'light', 'midnight', 'creative']);

function readSaved(key, validSet, fallback) {
  try {
    const val = localStorage.getItem(key);
    if (val && validSet.has(val)) return val;
  } catch {}
  return fallback;
}

function writeSaved(key, val) {
  try {
    localStorage.setItem(key, val);
  } catch {}
}

export function createPortfolioState(initialProjects = [], summary = {}) {
  const state = {
    allProjects: initialProjects,
    summary,
    searchQuery: '',
    folderFilter: 'all',
    techFilter: 'all',
    featureFilter: 'all',
    statusFilter: 'all',
    sortBy: 'folder-asc',
    layout: readSaved(STORAGE_KEYS.layout, VALID_LAYOUTS, 'grid'),
    theme: readSaved(STORAGE_KEYS.theme, VALID_THEMES, 'dark'),
  };

  const listeners = new Set();

  function notify(reason = 'filter') {
    listeners.forEach((fn) => fn(state, reason));
  }

  function setFilters(partial) {
    Object.assign(state, partial);
    notify('filter');
  }

  function resetFilters() {
    state.searchQuery = '';
    state.folderFilter = 'all';
    state.techFilter = 'all';
    state.featureFilter = 'all';
    state.statusFilter = 'all';
    state.sortBy = 'folder-asc';
    notify('reset');
  }

  function setLayout(layout) {
    if (!VALID_LAYOUTS.has(layout)) return;
    state.layout = layout;
    document.documentElement.setAttribute('data-layout', layout);
    writeSaved(STORAGE_KEYS.layout, layout);
    notify('layout');
  }

  function setTheme(theme) {
    if (!VALID_THEMES.has(theme)) return;
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    writeSaved(STORAGE_KEYS.theme, theme);
    notify('theme');
  }

  function getFilteredProjects() {
    const q = state.searchQuery.trim().toLowerCase();

    const filtered = state.allProjects.filter((proj) => {
      if (state.folderFilter !== 'all') {
        if (state.folderFilter === 'www-series') {
          if (!/^ww/i.test(proj.folder)) return false;
        } else if (state.folderFilter === 'other-series') {
          if (/^ww/i.test(proj.folder)) return false;
        } else if (proj.folder !== state.folderFilter) {
          return false;
        }
      }

      if (state.techFilter !== 'all' && !proj.technologies.includes(state.techFilter)) {
        return false;
      }

      if (state.featureFilter !== 'all' && !proj.features.includes(state.featureFilter)) {
        return false;
      }

      if (state.statusFilter !== 'all' && proj.status !== state.statusFilter) {
        return false;
      }

      if (q) {
        const haystack = [
          proj.folder,
          proj.displayCode,
          proj.title,
          proj.description,
          ...(proj.technologies || []),
          ...(proj.features || []),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    filtered.sort((a, b) => {
      switch (state.sortBy) {
        case 'folder-desc':
          return b.folder.localeCompare(a.folder, 'pl', { numeric: true });
        case 'title-asc':
          return a.title.localeCompare(b.title, 'pl', { numeric: true });
        case 'title-desc':
          return b.title.localeCompare(a.title, 'pl', { numeric: true });
        case 'updated-desc':
          return new Date(b.lastUpdated || 0).getTime() - new Date(a.lastUpdated || 0).getTime();
        case 'updated-asc':
          return new Date(a.lastUpdated || 0).getTime() - new Date(b.lastUpdated || 0).getTime();
        case 'features-desc':
          return (b.features?.length || 0) - (a.features?.length || 0);
        case 'folder-asc':
        default: {
          // Najpierw seria www numerycznie (www01 -> www30), potem pozostałe alfabetycznie
          const aIsWww = /^ww/i.test(a.folder);
          const bIsWww = /^ww/i.test(b.folder);
          if (aIsWww !== bIsWww) return aIsWww ? -1 : 1;
          return a.folder.localeCompare(b.folder, 'pl', { numeric: true });
        }
      }
    });

    return filtered;
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  return {
    state,
    setFilters,
    resetFilters,
    setLayout,
    setTheme,
    getFilteredProjects,
    subscribe,
  };
}
