/* ==========================================================================
   www34 — Główny punkt wejścia, router (11 widoków), timer wizyt, SW, Ctrl+K
   ========================================================================== */

import {
  DOMAIN_LIST, getActiveDomain, getCart, getClient, getMonthStats, getState,
  getTaskBuckets, getVisitsByDate, subscribe, switchDomain, updateSettings,
} from './store.js';
import {
  clamp, escapeHtml, formatCompactPLN, formatDateLong, formatElapsed,
  formatMonthYear, formatPLN, formatPct, icon, initials, normalizeSearch,
  todayISO,
} from './utils.js';
import { isModalOpen, showToast } from './modals.js';
import {
  openClientDetail, openClientForm, openCompetitorForm, openDealForm,
  openDomainSwitcherModal, openExpenseForm, openNoteForm, openOrderForm,
  openProductForm, openQuickAdd, openTaskForm, openVisitForm,
} from './forms.js';
import { renderDashboard } from './views/dashboard.js';
import { renderRoute } from './views/route.js';
import { refreshAudit, renderAudit } from './views/audit.js';
import { renderClients } from './views/clients.js';
import { refreshCatalog, renderCatalog } from './views/catalog.js';
import { renderPipeline } from './views/pipeline.js';
import { renderOrders } from './views/orders.js';
import { renderTasks } from './views/tasks.js';
import { renderMap } from './views/map.js';
import { renderReports } from './views/reports.js';
import { renderSettings } from './views/settings.js';

const THEME_COLORS = {
  plus: '#007a3b',
  cobalt: '#1d4ed8',
  emerald: '#047857',
  copper: '#c2410c',
  violet: '#6d28d9',
  crimson: '#be123c',
};

const ROUTES = {
  pulpit: {
    title: () => 'Pulpit dnia',
    subtitle: () => `${formatDateLong(todayISO())} · ${getActiveDomain().shortName}`,
    render: renderDashboard,
  },
  trasa: {
    title: () => 'Trasa i wizyty',
    subtitle: () => `Planowanie, optymalizacja GPS i check-in · ${getActiveDomain().shortName}`,
    render: renderRoute,
  },
  audyt: {
    title: () => 'Audyt & POSM',
    subtitle: () => `Perfect Store, braki OOS, bagażnik i konkurencja`,
    render: renderAudit,
  },
  klienci: {
    title: () => getActiveDomain().terminology.clientLabel,
    subtitle: () => `Segmentacja A/B/C, audyty i historia 360°`,
    render: renderClients,
  },
  katalog: {
    title: () => 'Katalog SKU & oferty',
    subtitle: () => `Cennik, koszyk z rabatami, prowizja i eksport PDF`,
    render: renderCatalog,
  },
  lejek: {
    title: () => 'Lejek i oferty',
    subtitle: () => `Szanse sprzedażowe i prognoza ważona`,
    render: renderPipeline,
  },
  zamowienia: {
    title: () => 'Zamówienia',
    subtitle: () => `Sprzedaż netto, ${getActiveDomain().unitMetric.shortLabel.toLowerCase()} i wydruk PDF`,
    render: renderOrders,
  },
  zadania: {
    title: () => 'Zadania i follow-upy',
    subtitle: () => `Zaległe, dzisiejsze i zaplanowane działania`,
    render: renderTasks,
  },
  mapa: {
    title: () => 'Mapa & kilometrówka 2026',
    subtitle: () => `Terytorium offline, trasa GPS i rozliczenia 1,15 / 0,89 zł/km`,
    render: renderMap,
  },
  raporty: {
    title: () => 'Raporty i cele',
    subtitle: () => `Podsumowanie za ${formatMonthYear(todayISO())}`,
    render: renderReports,
  },
  ustawienia: {
    title: () => 'Ustawienia',
    subtitle: () => `Dziedziny, wygląd, cele, stawki i kopia JSON`,
    render: renderSettings,
  },
};

let currentRoute = null;
let currentParams = {};
const mainEl = document.getElementById('main-content');
const titleEl = document.getElementById('view-title');
const subtitleEl = document.getElementById('view-subtitle');
const sidebarEl = document.getElementById('sidebar');
const backdropEl = document.getElementById('sidebar-backdrop');
const sidebarOpenBtn = document.getElementById('sidebar-open');
const paletteRoot = document.getElementById('palette-root');
let paletteOpen = false;
let paletteIndex = 0;

function parseHash() {
  const raw = (location.hash || '#/pulpit').replace(/^#\/?/, '');
  const [pathPart, queryPart] = raw.split('?');
  const key = (pathPart || 'pulpit').toLowerCase().trim();
  const route = ROUTES[key] ? key : 'pulpit';
  const params = {};
  if (queryPart) {
    new URLSearchParams(queryPart).forEach((v, k) => { params[k] = v; });
  }
  return { route, params };
}

function updateChrome() {
  const state = getState();
  const dom = getActiveDomain();
  const s = state.settings;
  const stats = getMonthStats();
  const buckets = getTaskBuckets();
  const todayVisits = getVisitsByDate(todayISO()).filter((v) => ['planned', 'in_progress'].includes(v.status));
  const cartItems = getCart().items.length;

  // Meta theme-color
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', s.theme === 'dark' ? '#0b1220' : (THEME_COLORS[s.accent] || '#007a3b'));
  }

  // Przełącznik dziedziny w sidebarze i topbarze
  const dIcon = document.getElementById('sidebar-domain-icon');
  const dName = document.getElementById('sidebar-domain-name');
  const dTag = document.getElementById('sidebar-domain-tag');
  const topD = document.getElementById('topbar-domain-label');
  const brandSub = document.getElementById('sidebar-brand-sub');
  const navCliLabel = document.getElementById('nav-label-klienci');
  if (dIcon) dIcon.innerHTML = icon(dom.icon);
  if (dName) dName.textContent = dom.shortName;
  if (dTag) dTag.textContent = dom.tagline;
  if (topD) topD.textContent = dom.shortName;
  if (brandSub) brandSub.textContent = `${dom.shortName} · v2.0`;
  if (navCliLabel) navCliLabel.textContent = dom.terminology.clientLabel;

  // Cel miesiąca w stopce sidebara
  const pctEl = document.getElementById('sidebar-goal-pct');
  const barEl = document.getElementById('sidebar-goal-bar');
  const metaEl = document.getElementById('sidebar-goal-meta');
  if (pctEl) pctEl.textContent = formatPct(stats.pct, 0);
  if (barEl) barEl.style.transform = `scaleX(${clamp(stats.pct / 100, 0, 1).toFixed(3)})`;
  if (metaEl) metaEl.textContent = `${formatCompactPLN(stats.sales)} / ${formatCompactPLN(stats.target)}`;

  // Profil handlowca
  const avEl = document.getElementById('sidebar-avatar');
  const nameEl = document.getElementById('sidebar-rep-name');
  const terEl = document.getElementById('sidebar-rep-territory');
  const demoEl = document.getElementById('demo-pill');
  if (avEl) avEl.textContent = initials(s.repName || 'PH');
  if (nameEl) nameEl.textContent = s.repName || 'Przedstawiciel';
  if (terEl) terEl.textContent = s.territory || 'Region';
  if (demoEl) demoEl.hidden = !s.demoMode;

  // Liczniki w menu
  const cTrasa = document.getElementById('nav-count-trasa');
  const cZad = document.getElementById('nav-count-zadania');
  const cCli = document.getElementById('nav-count-klienci');
  const cPosm = document.getElementById('nav-count-posm');
  const cCart = document.getElementById('nav-count-koszyk');
  const mDot = document.getElementById('mobile-dot-trasa');

  if (cTrasa) { cTrasa.textContent = String(todayVisits.length); cTrasa.hidden = todayVisits.length === 0; }
  if (cZad) { cZad.textContent = String(buckets.urgentCount); cZad.hidden = buckets.urgentCount === 0; }
  if (cCli) cCli.textContent = String(state.clients.length);
  if (cPosm) { cPosm.textContent = String(stats.lowPosmCount); cPosm.hidden = stats.lowPosmCount === 0; }
  if (cCart) { cCart.textContent = String(cartItems); cCart.hidden = cartItems === 0; }
  if (mDot) mDot.hidden = todayVisits.length === 0;

  // Aktywny link w nawigacji
  document.querySelectorAll('[data-route]').forEach((a) => {
    const active = a.dataset.route === currentRoute;
    a.classList.toggle('is-active', active);
    if (active) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });

  // Nagłówek widoku
  const def = ROUTES[currentRoute];
  const t = def.title();
  if (titleEl) titleEl.textContent = t;
  if (subtitleEl) subtitleEl.textContent = def.subtitle();
  document.title = `${t} · ${dom.shortName} — Handlowiec PRO`;
}

function renderCurrentView(scrollTop = false) {
  if (!mainEl) return;
  mainEl.onclick = null;
  mainEl.onchange = null;
  mainEl.onkeydown = null;
  mainEl.ondragstart = null;
  mainEl.ondragover = null;
  mainEl.ondragleave = null;
  mainEl.ondrop = null;
  mainEl.ondragend = null;

  updateChrome();
  ROUTES[currentRoute].render(mainEl, currentParams);
  if (scrollTop && typeof window.scrollTo === 'function') {
    try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch { /* jsdom */ }
  }
}

function navigateFromHash() {
  const { route, params } = parseHash();
  const changed = route !== currentRoute || JSON.stringify(params) !== JSON.stringify(currentParams);
  currentRoute = route;
  currentParams = params;
  closeSidebar();
  if (changed || !mainEl.innerHTML.trim()) {
    renderCurrentView(true);
  } else {
    updateChrome();
  }
}

/* --------------------------------------------------------------------------
   Sidebar mobilny
   -------------------------------------------------------------------------- */

function openSidebar() {
  if (!sidebarEl || !backdropEl) return;
  sidebarEl.classList.add('is-open');
  backdropEl.hidden = false;
  requestAnimationFrame(() => backdropEl.classList.add('is-open'));
  sidebarOpenBtn?.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
}

function closeSidebar() {
  if (!sidebarEl || !backdropEl) return;
  if (!sidebarEl.classList.contains('is-open')) return;
  sidebarEl.classList.remove('is-open');
  backdropEl.classList.remove('is-open');
  backdropEl.hidden = true;
  sidebarOpenBtn?.setAttribute('aria-expanded', 'false');
  if (!isModalOpen()) document.body.style.overflow = '';
}

/* --------------------------------------------------------------------------
   Status online / offline
   -------------------------------------------------------------------------- */

function updateOnlineBadge() {
  const pill = document.getElementById('net-pill');
  const lbl = document.getElementById('net-pill-label');
  if (!pill || !lbl) return;
  const online = navigator.onLine !== false;
  pill.classList.toggle('is-offline', !online);
  lbl.textContent = online ? 'Online · PWA' : 'Tryb offline';
}

/* --------------------------------------------------------------------------
   Live timer aktywnej wizyty (check-in) — lekki patch DOM co 1 s
   -------------------------------------------------------------------------- */

function tickLiveTimers() {
  const nodes = document.querySelectorAll('[data-live-timer]');
  if (!nodes.length) return;
  nodes.forEach((el) => {
    const start = el.getAttribute('data-live-timer');
    if (start) el.textContent = formatElapsed(start);
  });
}

/* --------------------------------------------------------------------------
   Paleta poleceń Ctrl+K / Cmd+K
   -------------------------------------------------------------------------- */

function buildPaletteItems(query) {
  const state = getState();
  const dom = getActiveDomain();
  const nq = normalizeSearch(query);
  const items = [];

  const quick = [
    { group: 'Szybkie akcje', icon: 'layers', title: 'Zmień dziedzinę sprzedaży (6 profili)', meta: `Teraz: ${dom.shortName}`, run: () => openDomainSwitcherModal() },
    { group: 'Szybkie akcje', icon: 'route', title: 'Zaplanuj nową wizytę', meta: 'Trasa', run: () => openVisitForm() },
    { group: 'Szybkie akcje', icon: 'audit', title: 'Rozpocznij audyt POSM / Perfect Store', meta: 'Audyt', run: () => { location.hash = '#/audyt'; } },
    { group: 'Szybkie akcje', icon: 'cart', title: 'Otwórz katalog SKU i kalkulator ofert', meta: 'Katalog', run: () => { location.hash = '#/katalog'; } },
    { group: 'Szybkie akcje', icon: 'orders', title: 'Dodaj szybkie zamówienie', meta: 'Sprzedaż', run: () => openOrderForm() },
    { group: 'Szybkie akcje', icon: 'clients', title: `Nowy: ${dom.terminology.clientSingular}`, meta: 'Baza', run: () => openClientForm() },
    { group: 'Szybkie akcje', icon: 'catalog', title: 'Dodaj nowy produkt (SKU)', meta: 'Katalog', run: () => openProductForm() },
    { group: 'Szybkie akcje', icon: 'car', title: 'Dodaj przejazd / kilometrówkę 2026', meta: 'Koszty', run: () => openExpenseForm() },
    { group: 'Szybkie akcje', icon: 'eye', title: 'Zapisz obserwację konkurencji', meta: 'Audyt', run: () => openCompetitorForm() },
    { group: 'Szybkie akcje', icon: 'tasks', title: 'Nowe zadanie / follow-up', meta: 'Zadania', run: () => openTaskForm() },
    { group: 'Szybkie akcje', icon: 'note', title: 'Notatka / rozmowa telefoniczna', meta: 'CRM', run: () => openNoteForm() },
    { group: 'Szybkie akcje', icon: 'pipeline', title: 'Nowa szansa sprzedażowa', meta: 'Lejek', run: () => openDealForm() },
  ];

  // Szybkie przełączanie dziedzin
  if (nq) {
    DOMAIN_LIST.forEach((d) => {
      const hay = normalizeSearch(`${d.shortName} ${d.name} ${d.tagline} dziedzina branza`);
      if (hay.includes(nq) && d.id !== dom.id) {
        items.push({
          group: 'Przełącz dziedzinę',
          icon: d.icon,
          title: d.shortName,
          meta: d.tagline,
          run: () => { switchDomain(d.id); showToast(`Przełączono dziedzinę: ${d.shortName}`); },
        });
      }
    });
  }

  // Klienci / punkty
  state.clients.forEach((c) => {
    const hay = normalizeSearch(`${c.name} ${c.city} ${c.street} ${c.nip} ${c.contactPerson} ${c.industry}`);
    if (!nq || hay.includes(nq)) {
      items.push({
        group: dom.terminology.clientLabel,
        icon: 'clients',
        title: c.name,
        meta: `${c.city || ''} · seg. ${c.segment}`,
        run: () => openClientDetail(c.id),
      });
    }
  });

  // Produkty SKU
  state.products.forEach((p) => {
    const hay = normalizeSearch(`${p.name} ${p.sku} ${p.category} ${p.promoText || ''}`);
    if (nq && hay.includes(nq)) {
      items.push({
        group: 'Katalog SKU',
        icon: 'catalog',
        title: `${p.name} (${p.sku})`,
        meta: p.priceNet > 0 ? `${formatPLN(p.priceNet, p.priceNet < 50)} netto` : 'POSM',
        run: () => { location.hash = '#/katalog'; },
      });
    }
  });

  // Szanse i zamówienia (gdy wpisano frazę)
  if (nq) {
    state.deals.forEach((d) => {
      const c = getClient(d.clientId);
      if (normalizeSearch(`${d.title} ${c?.name || ''}`).includes(nq)) {
        items.push({
          group: 'Lejek i oferty',
          icon: 'pipeline',
          title: d.title,
          meta: `${c?.name || ''} · ${formatCompactPLN(d.value)}`,
          run: () => openDealForm(d.id),
        });
      }
    });
    state.orders.forEach((o) => {
      const c = getClient(o.clientId);
      if (normalizeSearch(`${o.number} ${c?.name || ''} ${o.note || ''}`).includes(nq)) {
        items.push({
          group: 'Zamówienia',
          icon: 'orders',
          title: `${o.number} · ${c?.name || ''}`,
          meta: formatPLN(o.valueNet),
          run: () => openOrderForm(o.id),
        });
      }
    });
    state.tasks.filter((t) => !t.done).forEach((t) => {
      if (normalizeSearch(t.title).includes(nq)) {
        items.push({
          group: 'Zadania',
          icon: 'tasks',
          title: t.title,
          meta: t.dueDate,
          run: () => openTaskForm(t.id),
        });
      }
    });
  }

  const matchedQuick = quick.filter((q) => !nq || normalizeSearch(`${q.title} ${q.meta}`).includes(nq));
  const navItems = Object.entries(ROUTES).map(([key, def]) => ({
    group: 'Widoki',
    icon: key === 'klienci' ? 'clients' : key === 'zadania' ? 'tasks' : key === 'zamowienia' ? 'orders'
      : key === 'lejek' ? 'pipeline' : key === 'raporty' ? 'reports' : key === 'ustawienia' ? 'settings'
      : key === 'trasa' ? 'route' : key === 'katalog' ? 'catalog' : key === 'audyt' ? 'audit'
      : key === 'mapa' ? 'map' : 'pulpit',
    title: def.title(),
    meta: `#/${key}`,
    run: () => { location.hash = `#/${key}`; },
  })).filter((n) => !nq || normalizeSearch(`${n.title} ${n.meta}`).includes(nq));

  if (!nq) {
    return [...matchedQuick.slice(0, 6), ...navItems.slice(0, 6), ...items.slice(0, 5)];
  }
  return [...items.slice(0, 12), ...matchedQuick.slice(0, 5), ...navItems.slice(0, 4)];
}

function closePalette() {
  if (!paletteOpen) return;
  paletteOpen = false;
  paletteRoot.innerHTML = '';
}

function openPalette() {
  if (paletteOpen) { closePalette(); return; }
  paletteOpen = true;
  paletteIndex = 0;
  let currentItems = buildPaletteItems('');

  paletteRoot.innerHTML = `
    <div class="palette-backdrop" id="palette-backdrop">
      <div class="palette" role="dialog" aria-modal="true" aria-label="Szybkie wyszukiwanie i polecenia">
        <div class="palette__input-wrap">
          ${icon('search')}
          <input type="search" id="palette-input" class="palette__input" placeholder="Szukaj punktu, SKU, oferty, komendy lub branży…" autocomplete="off">
          <kbd class="kbd">ESC</kbd>
        </div>
        <div class="palette__list" id="palette-list" role="listbox"></div>
      </div>
    </div>`;

  const input = document.getElementById('palette-input');
  const listEl = document.getElementById('palette-list');

  const draw = () => {
    if (!currentItems.length) {
      listEl.innerHTML = '<div class="empty-state" style="padding:26px"><p class="small">Brak wyników.</p></div>';
      return;
    }
    paletteIndex = clamp(paletteIndex, 0, currentItems.length - 1);
    let lastGroup = '';
    listEl.innerHTML = currentItems.map((it, idx) => {
      const hdr = it.group !== lastGroup
        ? `<div class="palette__group">${escapeHtml(it.group)}</div>`
        : '';
      lastGroup = it.group;
      return `${hdr}
        <button type="button" class="palette__item ${idx === paletteIndex ? 'is-selected' : ''}" role="option" aria-selected="${idx === paletteIndex}" data-pidx="${idx}">
          ${icon(it.icon, 'icon icon--sm')}
          <span class="truncate" style="flex:1;text-align:left">${escapeHtml(it.title)}</span>
          <small class="tiny muted">${escapeHtml(it.meta || '')}</small>
        </button>`;
    }).join('');
  };

  draw();
  input.focus();

  input.addEventListener('input', () => {
    paletteIndex = 0;
    currentItems = buildPaletteItems(input.value);
    draw();
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); paletteIndex = (paletteIndex + 1) % Math.max(1, currentItems.length); draw(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); paletteIndex = (paletteIndex - 1 + currentItems.length) % Math.max(1, currentItems.length); draw(); }
    else if (e.key === 'Enter' && currentItems[paletteIndex]) {
      e.preventDefault();
      const fn = currentItems[paletteIndex].run;
      closePalette();
      fn();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closePalette();
    }
  });

  listEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pidx]');
    if (!btn) return;
    const item = currentItems[Number(btn.dataset.pidx)];
    closePalette();
    item?.run();
  });

  document.getElementById('palette-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'palette-backdrop') closePalette();
  });
}

/* --------------------------------------------------------------------------
   Bootstrap aplikacji
   -------------------------------------------------------------------------- */

function init() {
  sidebarOpenBtn?.addEventListener('click', openSidebar);
  document.getElementById('sidebar-close')?.addEventListener('click', closeSidebar);
  backdropEl?.addEventListener('click', closeSidebar);

  document.getElementById('sidebar-domain-btn')?.addEventListener('click', openDomainSwitcherModal);
  document.getElementById('topbar-domain-btn')?.addEventListener('click', openDomainSwitcherModal);
  document.getElementById('search-trigger')?.addEventListener('click', openPalette);
  document.getElementById('quick-add-top')?.addEventListener('click', openQuickAdd);
  document.getElementById('quick-add-fab')?.addEventListener('click', openQuickAdd);

  document.getElementById('theme-toggle')?.addEventListener('click', () => {
    const order = ['light', 'dark', 'sun'];
    const cur = getState().settings.theme || 'light';
    const next = order[(order.indexOf(cur) + 1) % order.length];
    updateSettings({ theme: next });
    const labels = { light: 'Jasny', dark: 'Ciemny (do auta)', sun: 'W słońcu (wysoki kontrast)' };
    showToast(`Motyw: ${labels[next]}`, 'info');
  });

  // Skróty klawiszowe
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openPalette();
      return;
    }
    if (e.key === 'Escape') {
      if (paletteOpen) { closePalette(); return; }
      closeSidebar();
      return;
    }
    if (paletteOpen || isModalOpen()) return;
    const tag = (e.target?.tagName || '').toLowerCase();
    if (['input', 'textarea', 'select'].includes(tag) || e.target?.isContentEditable) return;
    if (e.key === 'n' && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      openQuickAdd();
    } else if (e.key === 'd' && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      openDomainSwitcherModal();
    }
  });

  // Subskrypcja zmian stanu
  subscribe((_state, evt) => {
    updateChrome();
    if (evt.type.startsWith('cart:')) {
      if (currentRoute === 'katalog') refreshCatalog(mainEl);
      return;
    }
    if (currentRoute === 'audyt' && evt.type === 'posm:update') {
      refreshAudit(mainEl);
      return;
    }
    renderCurrentView(evt.type === 'domain:switch');
  });

  window.addEventListener('hashchange', navigateFromHash);
  window.addEventListener('online', updateOnlineBadge);
  window.addEventListener('offline', updateOnlineBadge);
  updateOnlineBadge();

  if (!location.hash) {
    try { history.replaceState(null, '', '#/pulpit'); } catch { location.hash = '#/pulpit'; }
  }
  navigateFromHash();

  // Timer aktywnej wizyty co 1 s
  setInterval(tickLiveTimers, 1000);

  // Rejestracja Service Workera (PWA offline)
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register('./sw.js').catch(() => { /* cichy fallback */ });
  }
}

init();
