/* ==========================================================================
   www34 — Główny kontroler: router hash, paleta Ctrl+K, nawigacja, motyw
   ========================================================================== */

import {
  getClient, getMonthStats, getNextVisit, getState, getTaskBuckets, updateSettings,
} from './store.js';
import { subscribe } from './store.js';
import {
  clamp, escapeHtml, formatCompactPLN, formatDateFull, formatPct, icon,
  normalizeSearch, todayISO,
} from './utils.js';
import { closeAllModals, isModalOpen, openModal, showToast } from './modals.js';
import {
  openClientDetail, openClientForm, openDealForm, openOrderForm, openQuickAdd,
  openTaskForm, openVisitForm, promptWonDealToOrder,
} from './forms.js';
import { renderDashboard } from './views/dashboard.js';
import { refreshRoute, renderRoute } from './views/route.js';
import { refreshClients, renderClients } from './views/clients.js';
import { refreshPipeline, renderPipeline } from './views/pipeline.js';
import { refreshOrders, renderOrders } from './views/orders.js';
import { refreshTasks, renderTasks } from './views/tasks.js';
import { renderReports } from './views/reports.js';
import { renderSettings } from './views/settings.js';

const ROUTES = {
  pulpit: { title: 'Pulpit', render: renderDashboard },
  trasa: { title: 'Trasa i wizyty', render: renderRoute, refresh: refreshRoute },
  klienci: { title: 'Klienci B2B', render: renderClients, refresh: refreshClients },
  lejek: { title: 'Lejek i oferty', render: renderPipeline, refresh: refreshPipeline },
  zamowienia: { title: 'Zamówienia', render: renderOrders, refresh: refreshOrders },
  zadania: { title: 'Zadania i follow-upy', render: renderTasks, refresh: refreshTasks },
  raporty: { title: 'Raporty i cele', render: renderReports },
  ustawienia: { title: 'Ustawienia', render: renderSettings },
};

const mainEl = document.getElementById('main-content');
const titleEl = document.getElementById('view-title');
const subtitleEl = document.getElementById('view-subtitle');
const sidebar = document.getElementById('sidebar');
const sidebarBackdrop = document.getElementById('sidebar-backdrop');
const sidebarOpenBtn = document.getElementById('sidebar-open');

let currentRoute = null;
let isRenderingRoute = false;
let pendingAfterNav = null;

function navigateThen(routeName, openFn) {
  const target = `#/${routeName}`;
  if (location.hash === target) {
    openFn();
    return;
  }
  pendingAfterNav = openFn;
  location.hash = target;
}

function parseHash() {
  const raw = (location.hash || '#/pulpit').replace(/^#\/?/, '');
  const [pathPart, queryPart = ''] = raw.split('?');
  const route = ROUTES[pathPart] ? pathPart : 'pulpit';
  const params = {};
  if (queryPart) {
    const sp = new URLSearchParams(queryPart);
    sp.forEach((v, k) => { params[k] = v; });
  }
  return { route, params };
}

function defaultSubtitle(route) {
  const { settings } = getState();
  if (route === 'pulpit') return `${formatDateFull(todayISO())}${settings.territory ? ` · ${settings.territory}` : ''}`;
  if (route === 'klienci') return `${settings.company || 'Baza kontrahentów'} · segmentacja A/B/C i cykl kontaktu`;
  if (route === 'lejek') return 'Szanse sprzedażowe od pierwszego kontaktu do wygranej umowy';
  if (route === 'zamowienia') return 'Sprzedaż netto, realizacja celu i szacowana prowizja';
  if (route === 'zadania') return 'Obietnice złożone klientom i kolejne kroki zawsze na czas';
  if (route === 'raporty') return 'Konwersje wizyt, dynamika sprzedaży i najlepsi klienci';
  if (route === 'ustawienia') return 'Profil przedstawiciela, cele, wygląd i kopia zapasowa danych';
  return `Plan dnia: ${formatDateFull(todayISO())}`;
}

function renderCurrentRoute({ fromStore = false, event = null } = {}) {
  const { route, params } = parseHash();
  const def = ROUTES[route];
  const routeChanged = route !== currentRoute || (!fromStore && !isRenderingRoute);

  // Zachowaj fokus przy aktualizacji danych w widoku (np. checkbox zadania)
  const active = document.activeElement;
  let focusSelector = null;
  if (fromStore && active && mainEl.contains(active)) {
    if (active.id) focusSelector = `#${CSS.escape(active.id)}`;
    else if (active.dataset.act && active.dataset.id) {
      focusSelector = `[data-act="${CSS.escape(active.dataset.act)}"][data-id="${CSS.escape(active.dataset.id)}"]`;
    }
  }

  currentRoute = route;
  isRenderingRoute = true;

  titleEl.textContent = def.title;
  subtitleEl.textContent = defaultSubtitle(route);
  document.title = `${def.title} — Handlowiec w Terenie`;

  document.querySelectorAll('[data-route]').forEach((link) => {
    if (link.dataset.route === route) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });

  if (fromStore && !routeChanged && typeof def.refresh === 'function') {
    // Odświeżenie przy zachowaniu delegacji zdarzeń (onclick / onchange) i filtrów widoku
    def.refresh(mainEl);
  } else {
    mainEl.onclick = null;
    mainEl.onchange = null;
    def.render(mainEl, params);
  }

  isRenderingRoute = false;

  if (focusSelector) {
    const nextFocus = mainEl.querySelector(focusSelector);
    if (nextFocus) nextFocus.focus({ preventScroll: true });
  }

  // Szansa przeniesiona do „Wygrana” → zaproponuj zaksięgowanie zamówienia
  if (fromStore && event?.type === 'deal:move' && event.detail?.stage === 'won') {
    promptWonDealToOrder(event.detail.id);
  }
}

/* --------------------------------------------------------------------------
   Pasek boczny i liczniki globalne
   -------------------------------------------------------------------------- */

function syncGlobalChrome() {
  const state = getState();
  const stats = getMonthStats();
  const buckets = getTaskBuckets();
  const todayVisits = state.visits.filter((v) => v.date === todayISO() && ['planned', 'in_progress'].includes(v.status));

  const pctEl = document.getElementById('sidebar-goal-pct');
  const barEl = document.getElementById('sidebar-goal-bar');
  const metaEl = document.getElementById('sidebar-goal-meta');
  if (pctEl) pctEl.textContent = formatPct(stats.pct, 0);
  if (barEl) barEl.style.transform = `scaleX(${clamp(stats.pct / 100, 0, 1).toFixed(3)})`;
  if (metaEl) metaEl.textContent = `${formatCompactPLN(stats.sales)} / ${formatCompactPLN(stats.target)}`;

  const repName = state.settings.repName || 'Przedstawiciel';
  document.getElementById('sidebar-rep-name').textContent = repName;
  document.getElementById('sidebar-rep-territory').textContent = state.settings.territory || 'Twój region';
  document.getElementById('sidebar-avatar').textContent = repName.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || '').join('') || 'PH';
  document.getElementById('demo-pill').hidden = !state.settings.demoMode;

  const cTrasa = document.getElementById('nav-count-trasa');
  cTrasa.textContent = todayVisits.length;
  cTrasa.hidden = !todayVisits.length;

  const cZadania = document.getElementById('nav-count-zadania');
  cZadania.textContent = buckets.urgentCount;
  cZadania.hidden = !buckets.urgentCount;

  document.getElementById('nav-count-klienci').textContent = state.clients.length;
  document.getElementById('mobile-dot-trasa').hidden = !todayVisits.length;

  document.documentElement.setAttribute('data-theme', state.settings.theme || 'light');
  document.documentElement.setAttribute('data-accent', state.settings.accent || 'cobalt');
}

function openSidebar() {
  sidebar.classList.add('is-open');
  sidebarOpenBtn.setAttribute('aria-expanded', 'true');
  sidebarBackdrop.hidden = false;
  requestAnimationFrame(() => sidebarBackdrop.classList.add('is-visible'));
}

function closeSidebar() {
  if (!sidebar.classList.contains('is-open')) return;
  sidebar.classList.remove('is-open');
  sidebarOpenBtn.setAttribute('aria-expanded', 'false');
  sidebarBackdrop.classList.remove('is-visible');
  setTimeout(() => { sidebarBackdrop.hidden = true; }, 220);
}

sidebarOpenBtn.addEventListener('click', openSidebar);
document.getElementById('sidebar-close').addEventListener('click', closeSidebar);
sidebarBackdrop.addEventListener('click', closeSidebar);
sidebar.querySelectorAll('.nav-link').forEach((link) => link.addEventListener('click', closeSidebar));

/* --------------------------------------------------------------------------
   Motyw i szybkie dodawanie
   -------------------------------------------------------------------------- */

document.getElementById('theme-toggle').addEventListener('click', () => {
  const current = getState().settings.theme || 'light';
  updateSettings({ theme: current === 'dark' ? 'light' : 'dark' });
});

document.getElementById('quick-add-top').addEventListener('click', openQuickAdd);
document.getElementById('quick-add-fab').addEventListener('click', openQuickAdd);

/* --------------------------------------------------------------------------
   Paleta wyszukiwania (Ctrl+K / /)
   -------------------------------------------------------------------------- */

function buildPaletteItems(query) {
  const state = getState();
  const nq = normalizeSearch(query);
  const items = [];

  const navActions = [
    { id: 'act-visit', group: 'Akcje', icon: 'route', title: 'Zaplanuj wizytę w trasie', sub: 'Dodaj przystanek do planu dnia', run: () => openVisitForm() },
    { id: 'act-order', group: 'Akcje', icon: 'orders', title: 'Dodaj zamówienie', sub: 'Zaksięguj sprzedaż netto', run: () => openOrderForm() },
    { id: 'act-task', group: 'Akcje', icon: 'tasks', title: 'Dodaj zadanie / follow-up', sub: 'Telefon, e-mail lub oferta', run: () => openTaskForm() },
    { id: 'act-client', group: 'Akcje', icon: 'clients', title: 'Dodaj nowego klienta B2B', sub: 'Karta firmy, segment i adres', run: () => openClientForm() },
    { id: 'act-deal', group: 'Akcje', icon: 'pipeline', title: 'Dodaj ofertę do lejka', sub: 'Nowa szansa sprzedażowa', run: () => openDealForm() },
    { id: 'nav-trasa', group: 'Przejdź do', icon: 'route', title: 'Trasa i wizyty', sub: 'Plan dnia i raporty ze spotkań', run: () => { location.hash = '#/trasa'; } },
    { id: 'nav-raporty', group: 'Przejdź do', icon: 'reports', title: 'Raporty i cele', sub: 'Wykresy sprzedaży i konwersji', run: () => { location.hash = '#/raporty'; } },
    { id: 'nav-ustawienia', group: 'Przejdź do', icon: 'settings', title: 'Ustawienia', sub: 'Cel, prowizja, wygląd i kopia zapasowa', run: () => { location.hash = '#/ustawienia'; } },
  ];

  if (!nq) {
    return navActions.slice(0, 6).map((a) => ({ ...a, group: 'Szybkie akcje' }));
  }

  state.clients.forEach((c) => {
    const hay = normalizeSearch([c.name, c.city, c.contactPerson, c.nip, c.industry].join(' '));
    if (hay.includes(nq)) {
      items.push({
        id: `cli-${c.id}`, group: 'Klienci B2B', icon: 'clients',
        title: c.name, sub: `${c.city || ''} · segment ${c.segment}${c.contactPerson ? ` · ${c.contactPerson}` : ''}`,
        run: () => openClientDetail(c.id),
      });
    }
  });

  state.deals.forEach((d) => {
    const c = getClient(d.clientId);
    if (normalizeSearch([d.title, c?.name || ''].join(' ')).includes(nq)) {
      items.push({
        id: `deal-${d.id}`, group: 'Oferty i szanse', icon: 'pipeline',
        title: d.title, sub: `${c?.name || ''} · ${formatCompactPLN(d.value)}`,
        run: () => navigateThen('lejek', () => openDealForm(d.id)),
      });
    }
  });

  state.orders.forEach((o) => {
    const c = getClient(o.clientId);
    if (normalizeSearch([o.number, c?.name || '', o.note || ''].join(' ')).includes(nq)) {
      items.push({
        id: `ord-${o.id}`, group: 'Zamówienia', icon: 'orders',
        title: `${o.number} — ${c?.name || ''}`, sub: `${o.date} · ${formatCompactPLN(o.valueNet)}`,
        run: () => navigateThen('zamowienia', () => openOrderForm(o.id)),
      });
    }
  });

  state.tasks.filter((t) => !t.done).forEach((t) => {
    const c = t.clientId ? getClient(t.clientId) : null;
    if (normalizeSearch([t.title, c?.name || ''].join(' ')).includes(nq)) {
      items.push({
        id: `tsk-${t.id}`, group: 'Otwarte zadania', icon: 'tasks',
        title: t.title, sub: `Termin: ${t.dueDate}${c ? ` · ${c.name}` : ''}`,
        run: () => navigateThen('zadania', () => openTaskForm(t.id)),
      });
    }
  });

  navActions.forEach((a) => {
    if (normalizeSearch(`${a.title} ${a.sub}`).includes(nq)) items.push(a);
  });

  return items.slice(0, 14);
}

function openPalette() {
  if (isModalOpen()) return;
  closeSidebar();
  let items = [];
  let selectedIdx = 0;
  let entry = null;

  const renderResults = (resultsEl, query) => {
    items = buildPaletteItems(query);
    if (selectedIdx >= items.length) selectedIdx = 0;
    if (!items.length) {
      resultsEl.innerHTML = `<div class="empty-state" style="padding:28px 16px"><strong>Brak wyników</strong><p>Spróbuj nazwy firmy, miasta, numeru zamówienia lub NIP.</p></div>`;
      return;
    }
    let lastGroup = '';
    resultsEl.innerHTML = items.map((item, i) => {
      const groupHeader = item.group !== lastGroup ? `<div class="palette__group">${escapeHtml(item.group)}</div>` : '';
      lastGroup = item.group;
      return `${groupHeader}
        <button type="button" class="palette__item ${i === selectedIdx ? 'is-selected' : ''}" data-idx="${i}" role="option" aria-selected="${i === selectedIdx}">
          <span class="palette__item-icon">${icon(item.icon)}</span>
          <span class="palette__item-text">
            <strong>${escapeHtml(item.title)}</strong>
            <small>${escapeHtml(item.sub)}</small>
          </span>
          ${i === selectedIdx ? icon('arrow-right', 'icon icon--sm') : ''}
        </button>`;
    }).join('');

    resultsEl.querySelectorAll('[data-idx]').forEach((btn) => {
      btn.addEventListener('mouseenter', () => {
        selectedIdx = Number(btn.dataset.idx);
        updateSelection(resultsEl);
      });
      btn.addEventListener('click', () => runItem(selectedIdx = Number(btn.dataset.idx)));
    });
  };

  const updateSelection = (resultsEl) => {
    resultsEl.querySelectorAll('[data-idx]').forEach((btn) => {
      const isSel = Number(btn.dataset.idx) === selectedIdx;
      btn.classList.toggle('is-selected', isSel);
      btn.setAttribute('aria-selected', String(isSel));
      if (isSel) btn.scrollIntoView({ block: 'nearest' });
    });
  };

  const runItem = (idx) => {
    const item = items[idx];
    if (!item || !entry) return;
    entry = null; // blokuje podwójne wywołanie
    closeAllModals();
    item.run();
  };

  openModal({
    variant: 'palette',
    body: `
      <div class="palette" role="dialog" aria-modal="true" aria-label="Wyszukiwarka pulpitu">
        <div class="palette__input-row">
          ${icon('search')}
          <input type="text" class="palette__input" id="palette-input" placeholder="Szukaj klienta, oferty, zamówienia, zadania…" autocomplete="off" role="combobox" aria-expanded="true" aria-controls="palette-results">
          <kbd class="kbd">Esc</kbd>
        </div>
        <div class="palette__results" id="palette-results" role="listbox" aria-label="Wyniki wyszukiwania"></div>
        <div class="palette__foot">
          <span><kbd class="kbd">↑</kbd> <kbd class="kbd">↓</kbd> nawigacja</span>
          <span><kbd class="kbd">Enter</kbd> otwórz</span>
          <span><kbd class="kbd">Esc</kbd> zamknij</span>
        </div>
      </div>`,
    onMount: (panel, createdEntry) => {
      entry = createdEntry;
      const input = panel.querySelector('#palette-input');
      const resultsEl = panel.querySelector('#palette-results');
      renderResults(resultsEl, '');

      input.addEventListener('input', () => {
        selectedIdx = 0;
        renderResults(resultsEl, input.value);
      });

      input.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (items.length) {
            selectedIdx = (selectedIdx + 1) % items.length;
            renderResults(resultsEl, input.value);
          }
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (items.length) {
            selectedIdx = (selectedIdx - 1 + items.length) % items.length;
            renderResults(resultsEl, input.value);
          }
        } else if (e.key === 'Enter') {
          e.preventDefault();
          runItem(selectedIdx);
        }
      });
    },
  });
}

document.getElementById('search-trigger').addEventListener('click', openPalette);

document.addEventListener('keydown', (e) => {
  const tag = (e.target.tagName || '').toLowerCase();
  const typing = ['input', 'textarea', 'select'].includes(tag) || e.target.isContentEditable;

  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (!isModalOpen()) openPalette();
    return;
  }
  if (isModalOpen()) return;
  if (e.key === 'Escape') {
    closeSidebar();
    return;
  }
  if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === '/') {
    e.preventDefault();
    openPalette();
  } else if (e.key.toLowerCase() === 'n') {
    e.preventDefault();
    openQuickAdd();
  }
});

/* --------------------------------------------------------------------------
   Routing i subskrypcja zmian stanu
   -------------------------------------------------------------------------- */

window.addEventListener('hashchange', () => {
  closeAllModals();
  closeSidebar();
  const prev = currentRoute;
  const next = parseHash().route;
  renderCurrentRoute({ fromStore: false });
  if (prev !== next && window.matchMedia('(min-width: 768px)').matches) {
    mainEl.focus({ preventScroll: true });
  }
  window.scrollTo({ top: 0, behavior: 'auto' });
  if (pendingAfterNav) {
    const fn = pendingAfterNav;
    pendingAfterNav = null;
    fn();
  }
});

subscribe((state, event) => {
  syncGlobalChrome();
  if (event.type === 'reset' || event.type === 'clear' || event.type === 'import' || event.type === 'external') {
    closeAllModals();
    // Pełne przerysowanie widoku po imporcie/resecie
    currentRoute = null;
    renderCurrentRoute({ fromStore: false });
    return;
  }
  if (!event.saved) {
    showToast('Nie udało się zapisać zmian w pamięci przeglądarki (localStorage pełny lub zablokowany).', 'error', 5000);
  }
  renderCurrentRoute({ fromStore: true, event });
});

// Start
if (!location.hash) {
  history.replaceState(null, '', '#/pulpit');
}
syncGlobalChrome();
renderCurrentRoute({ fromStore: false });
