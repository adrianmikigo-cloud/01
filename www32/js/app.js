/**
 * KOCIEWIE LIVE — bootstrap aplikacji.
 * Kolejność: preferencje wyglądu → dane → powłoka (nagłówek, stopka, panel
 * wyglądu) → router → widok trasy. Router używa hasha, więc GitHub Pages nie
 * wymaga przekierowań serwera.
 */

import { loadData, getState, getConfig, baseEvents } from './core/data.js';
import { applyPreferences, getLayout, getTheme, toggleFavorite, toggleWeekendPlan, getWeekendPlan, removeReminder } from './core/store.js';
import { notifyDueReminders } from './core/notifications.js';
import { parseRoute, onRoute, startRouter, link, navigate, scrollTop } from './core/router.js';
import { initGlobalMotion, refreshReveals } from './core/motion.js';
import { renderHeader, updateFavoritesBadge, openDrawer, closeDrawer } from './components/header.js';
import { renderFooter } from './components/footer.js';
import { renderCustomizer, initCustomizer } from './components/customizer.js';
import { initSearchForms } from './components/searchbar.js';
import { toast } from './components/toast.js';

import * as home from './views/home.js';
import * as events from './views/events.js';
import * as detail from './views/detail.js';
import * as calendar from './views/calendar.js';
import * as mapView from './views/map.js';
import * as categories from './views/categories.js';
import * as locations from './views/locations.js';
import * as news from './views/news.js';
import * as about from './views/about.js';
import * as contact from './views/contact.js';
import * as sources from './views/sources.js';
import * as admin from './views/admin.js';
import * as planner from './views/planner.js';
import * as notifications from './views/notifications.js';
import * as submission from './views/submission.js';
import * as notfound from './views/notfound.js';

const ROUTES = [
  { pattern: /^$/, view: home, name: 'home' },
  { pattern: /^wydarzenia$/, view: events, name: 'events' },
  { pattern: /^wydarzenie\/([^/]+)$/, view: detail, name: 'detail' },
  { pattern: /^kalendarz$/, view: calendar, name: 'calendar' },
  { pattern: /^mapa$/, view: mapView, name: 'map' },
  { pattern: /^kategorie$/, view: { render: categories.renderIndex }, name: 'categories' },
  { pattern: /^kategoria\/([^/]+)$/, view: { render: categories.renderDetail }, name: 'category' },
  { pattern: /^miejscowosci$/, view: { render: locations.renderIndex }, name: 'locations' },
  { pattern: /^miejscowosc\/([^/]+)$/, view: { render: locations.renderDetail }, name: 'location' },
  { pattern: /^aktualnosci$/, view: { render: news.renderIndex }, name: 'news' },
  { pattern: /^aktualnosci\/([^/]+)$/, view: { render: news.renderDetail }, name: 'article' },
  { pattern: /^o-portalu$/, view: about, name: 'about' },
  { pattern: /^kontakt$/, view: contact, name: 'contact' },
  { pattern: /^zrodla$/, view: sources, name: 'sources' },
  { pattern: /^admin$/, view: admin, name: 'admin' },
  { pattern: /^moderacja$/, view: admin, name: 'scrape-review' },
  { pattern: /^planer$/, view: planner, name: 'planner' },
  { pattern: /^powiadomienia$/, view: notifications, name: 'notifications' },
  { pattern: /^zglos-wydarzenie$/, view: submission, name: 'submission' },
];

const PRELOADED_ID = window.__PRELOADED_EVENT_ID__ || null;
let disposeView = null;
let lastPath = null;
let pwaRegistration = null;
let deferredInstallPrompt = null;

async function registerOfflineSupport() {
  if (!('serviceWorker' in navigator)) return;
  try {
    pwaRegistration = await navigator.serviceWorker.register(new URL('../sw.js', import.meta.url));
    await navigator.serviceWorker.ready;
    await notifyDueReminders(pwaRegistration);
  } catch (error) {
    console.warn('[KOCIEWIE LIVE] Tryb offline nie został uruchomiony:', error);
  }
}

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  document.querySelectorAll('[data-install-app]').forEach((button) => {
    button.hidden = false;
    button.innerHTML = 'Zainstaluj aplikację';
  });
});

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  document.querySelectorAll('[data-install-app]').forEach((button) => { button.hidden = true; });
});

function resolveRoute(route) {
  if (PRELOADED_ID && (!route.path || route.path === '')) {
    const params = new URLSearchParams(route.params);
    params.set('slug', PRELOADED_ID);
    return {
      path: `wydarzenie/${PRELOADED_ID}`,
      segments: ['wydarzenie', PRELOADED_ID],
      params,
      full: `wydarzenie/${PRELOADED_ID}`,
      preloaded: true,
    };
  }
  return route;
}

function matchRoute(path) {
  for (const entry of ROUTES) {
    const match = path.match(entry.pattern);
    if (match) return { entry, match };
  }
  return null;
}

function shells() {
  return {
    header: document.getElementById('siteHeader'),
    footer: document.getElementById('siteFooter'),
    main: document.getElementById('main'),
    customizer: document.getElementById('customizerRoot'),
    scrim: document.getElementById('siteScrim'),
    progress: document.getElementById('scrollProgressBar'),
  };
}

function renderShells(route) {
  const { header, footer } = shells();
  const state = getState();
  if (header) header.innerHTML = renderHeader(state, route);
  if (footer) footer.innerHTML = renderFooter(state);
  updateFavoritesBadge();
}

function renderCustomizerShell() {
  const host = shells().customizer;
  if (host && !host.dataset.ready) {
    host.innerHTML = renderCustomizer();
    host.dataset.ready = '1';
  }
}

function renderRoute(rawRoute, { resetScroll = true } = {}) {
  const route = resolveRoute(rawRoute);
  const { main } = shells();
  if (!main) return;

  disposeView?.();
  disposeView = null;

  const matched = matchRoute(route.path);
  renderShells(route);

  if (!matched) {
    disposeView = notfound.render(main, route) || null;
  } else {
    try {
      disposeView = matched.entry.view.render(main, route) || null;
    } catch (error) {
      console.error('[KOCIEWIE LIVE] Błąd widoku:', error);
      main.innerHTML = `<div class="container view-error">
        <div class="empty-state">
          <span class="empty-state__icon">${'!'}</span>
          <h1>Nie udało się wyrenderować widoku</h1>
          <p>Wystąpił błąd skryptu: <code>${String(error?.message || error)}</code></p>
          <div class="empty-state__actions">
            <a class="btn btn--primary" href="${link('/')}">Strona główna</a>
            <a class="btn btn--outline" href="${link('/wydarzenia')}">Wydarzenia</a>
          </div>
        </div>
      </div>`;
      disposeView = null;
    }
  }

  document.body.dataset.route = route.path || 'home';
  document.body.dataset.routeName = matched?.entry.name || 'notfound';
  document.body.dataset.view = matched?.entry.name === 'home' ? 'home' : 'page';
  document.documentElement.dataset.view = matched?.entry.name === 'home' ? 'home' : 'page';

  if (resetScroll || lastPath !== route.path) {
    scrollTop(document.documentElement.dataset.initial ? 'auto' : 'auto');
    lastPath = route.path;
  }

  refreshReveals(main);
}

function initGlobalHandlers() {
  // Ulubione: jedno miejsce obsługi dla wszystkich kart i przycisków.
  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-fav]');
    if (!button) return;
    event.preventDefault();
    const ids = toggleFavorite(button.dataset.fav);
    const active = ids.includes(button.dataset.fav);
    if (!active) removeReminder(button.dataset.fav);
    updateFavoritesBadge();
    document.querySelectorAll('[data-fav]').forEach((item) => {
      if (item.dataset.fav === button.dataset.fav) item.setAttribute('aria-pressed', String(active));
    });
    toast(active ? 'Dodano do ulubionych.' : 'Usunięto z ulubionych.');
  });

  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-plan]');
    if (!button) return;
    event.preventDefault();
    const ids = toggleWeekendPlan(button.dataset.plan);
    const active = ids.includes(button.dataset.plan);
    toast(active ? 'Dodano do planu weekendowego.' : 'Usunięto z planu weekendowego.');
  });

  window.addEventListener('kl:weekend-plan', () => {
    const planned = new Set(getWeekendPlan());
    document.querySelectorAll('[data-plan]').forEach((button) => {
      const active = planned.has(button.dataset.plan);
      button.setAttribute('aria-pressed', String(active));
      button.setAttribute('aria-label', `${active ? 'Usuń z planu weekendowego' : 'Dodaj do planu weekendowego'}: ${button.dataset.plan}`);
      button.title = active ? 'W planie weekendowym' : 'Dodaj do planu weekendowego';
      const label = button.querySelector('[data-plan-label]');
      if (label) label.textContent = active ? 'W planie weekendowym' : 'Dodaj do planu weekendowego';
      button.classList.toggle('btn--primary', active);
      button.classList.toggle('btn--outline', !active);
    });
  });

  document.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-install-app]');
    if (!button) return;
    if (deferredInstallPrompt) {
      await deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      return;
    }
    toast('Na iPhonie/iPadzie wybierz Udostępnij → Dodaj do ekranu początkowego. Na komputerze sprawdź ikonę instalacji w pasku adresu.');
  });

  // Browser notifications are evaluated while the app is active and when it regains focus.
  window.addEventListener('focus', () => notifyDueReminders(pwaRegistration));
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) notifyDueReminders(pwaRegistration);
  });
  window.setInterval(() => notifyDueReminders(pwaRegistration), 60_000);

  // Menu mobilne.
  document.addEventListener('click', (event) => {
    if (event.target.closest('#navToggle')) {
      openDrawer();
      return;
    }
    if (event.target.closest('[data-close-drawer]') || event.target.closest('#siteScrim')) {
      closeDrawer();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeDrawer();
  });

  // Formularze wyszukiwania (nagłówek, hero, podstrony).
  initSearchForms((params) => {
    navigate('/wydarzenia', params);
  });

  // Zmiana układu: przerysuj bieżący widok bez przeładowania i bez skoku do góry.
  initCustomizer({
    onLayoutChange: () => {
      renderCustomizerShell();
      renderRoute(parseRoute(), { resetScroll: false });
    },
  });

  // Preferencje mogą zmienić się w innej karcie.
  window.addEventListener('storage', (event) => {
    if (event.key && event.key.startsWith('kl_')) {
      applyPreferences();
      renderRoute(parseRoute(), { resetScroll: false });
    }
  });
}

async function boot() {
  applyPreferences(getLayout(), getTheme());
  initGlobalMotion();
  initGlobalHandlers();

  const { main } = shells();
  if (main) {
    main.innerHTML = `<div class="container boot-skeleton" aria-live="polite">
      <p class="boot-skeleton__label">Wczytywanie wydarzeń Kociewia…</p>
      <div class="boot-skeleton__grid">${Array.from({ length: 6 })
        .map(() => '<span class="boot-skeleton__card"></span>')
        .join('')}</div>
    </div>`;
  }

  try {
    await loadData();
  } catch (error) {
    console.error(error);
    if (main) {
      main.innerHTML = `<div class="container view-error">
        <div class="empty-state">
          <span class="empty-state__icon">!</span>
          <h1>Nie udało się wczytać danych</h1>
          <p>Pliki JSON nie zostały pobrane. Uruchom stronę przez serwer HTTP (np. <code>python3 -m http.server</code>), a nie bezpośrednio z pliku. Szczegóły: <code>${String(error.message || error)}</code></p>
          <div class="empty-state__actions"><button type="button" class="btn btn--primary" data-retry>Ponów</button></div>
        </div>
      </div>`;
      main.querySelector('[data-retry]')?.addEventListener('click', () => window.location.reload());
    }
    return;
  }

  renderCustomizerShell();
  renderShells(parseRoute());

  onRoute((route) => renderRoute(route));
  startRouter();

  document.documentElement.dataset.initial = 'done';
  updateFavoritesBadge();
  registerOfflineSupport();
  window.__KOCIEWIE_READY__ = { events: baseEvents().length, site: getConfig().name };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
