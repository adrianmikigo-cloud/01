/* ==========================================================================
   www34 — Stan aplikacji (multi-branżowy v2), localStorage, selektory, akcje
   Każda z 6 dziedzin ma własną, niezależną przestrzeń roboczą w localStorage.
   ========================================================================== */

import {
  DEFAULT_DOMAIN_ID, DOMAINS, DOMAIN_LIST,
  createDomainSeedState, createEmptyDomainState, getDomain,
} from './domains.js';
import {
  addDays, addMinutesToHM, diffDays, formatPLN, fromISODate, monthKey,
  optimizeRouteOrder, roadKm, todayISO, uid,
} from './utils.js';
import {
  buildDayPlan, countIssuesBySeverity, detectPlanIssues, getPlanSettings,
  hmToMin, minToHM, planOptimizedOrder,
} from './route-plan.js';

const LEGACY_KEY = 'www34.salesrep.v1';
const ACTIVE_DOMAIN_KEY = 'www34.activeDomain.v2';
const domainKey = (id) => `www34.salesrep.v2.${id}`;

export { DEFAULT_DOMAIN_ID, DOMAINS, DOMAIN_LIST, getDomain };

export const STAGES = [
  { id: 'lead', label: 'Nowy kontakt', probability: 10, color: '#64748b' },
  { id: 'meeting', label: 'Wizyta / Rozmowy', probability: 30, color: '#0ea5e9' },
  { id: 'quote', label: 'Oferta wysłana', probability: 50, color: '#8b5cf6' },
  { id: 'negotiation', label: 'Negocjacje', probability: 75, color: '#f59e0b' },
  { id: 'won', label: 'Wygrana', probability: 100, color: '#10b981' },
];

export const STAGE_LOST = { id: 'lost', label: 'Przegrana', probability: 0, color: '#ef4444' };

export function stageInfo(id) {
  return STAGES.find((s) => s.id === id) || (id === 'lost' ? STAGE_LOST : STAGES[0]);
}

export const OUTCOMES = {
  order: { label: 'Zamówienie', tone: 'success', icon: 'orders' },
  offer: { label: 'Oferta / wycena', tone: 'violet', icon: 'file' },
  followup: { label: 'Kolejny kontakt', tone: 'info', icon: 'phone' },
  info: { label: 'Wizyta informacyjna', tone: 'accent', icon: 'info' },
  no_interest: { label: 'Brak zainteresowania', tone: 'muted', icon: 'x' },
};

export const TASK_TYPES = {
  call: { label: 'Telefon', icon: 'phone' },
  email: { label: 'E-mail', icon: 'mail' },
  offer: { label: 'Oferta', icon: 'file' },
  visit: { label: 'Wizyta', icon: 'route' },
  other: { label: 'Zadanie', icon: 'tasks' },
};

export const ORDER_STATUSES = {
  new: { label: 'Nowe', tone: 'info' },
  processing: { label: 'W realizacji', tone: 'warning' },
  completed: { label: 'Zrealizowane', tone: 'success' },
  cancelled: { label: 'Anulowane', tone: 'danger' },
};

export const CLIENT_STATUSES = {
  active: { label: 'Aktywny', tone: 'success' },
  prospect: { label: 'Prospekt', tone: 'info' },
  dormant: { label: 'Uśpiony', tone: 'warning' },
};

export const EXPENSE_CATEGORIES = {
  mileage: { label: 'Kilometrówka', color: '#2563eb', icon: 'car' },
  fuel: { label: 'Paliwo', color: '#0ea5e9', icon: 'zap' },
  parking: { label: 'Parkingi', color: '#f59e0b', icon: 'pin' },
  highway: { label: 'Autostrady / opłaty', color: '#8b5cf6', icon: 'route' },
  posm: { label: 'Materiały / próbki', color: '#10b981', icon: 'box' },
  meal: { label: 'Dieta / spotkanie', color: '#ec4899', icon: 'coffee' },
  other: { label: 'Inne koszty', color: '#64748b', icon: 'file' },
};

export const THREAT_LEVELS = {
  low: { label: 'Niskie', tone: 'info' },
  med: { label: 'Średnie', tone: 'warning' },
  high: { label: 'Wysokie', tone: 'danger' },
};

const listeners = new Set();
let activeDomainId = loadActiveDomainId();
let state = loadDomainState(activeDomainId);
let clientsMap = new Map();
let cart = createEmptyCart();
rebuildIndex();
applyDocumentAttributes();

function createEmptyCart(clientId = '') {
  return {
    clientId,
    discountPct: 0,
    paymentDays: 14,
    validDays: 14,
    note: '',
    items: [], // { productId, qty, discountPct, unitPrice }
  };
}

function isValidBaseState(s) {
  return Boolean(
    s && typeof s === 'object'
    && s.settings && typeof s.settings === 'object'
    && Array.isArray(s.clients) && Array.isArray(s.visits)
    && Array.isArray(s.deals) && Array.isArray(s.orders)
    && Array.isArray(s.tasks) && Array.isArray(s.activities),
  );
}

function normalizeState(s, fallbackDomainId = DEFAULT_DOMAIN_ID) {
  const domId = DOMAINS[s.domainId] ? s.domainId : fallbackDomainId;
  const dom = getDomain(domId);
  s.version = 2;
  s.domainId = dom.id;
  s.meta = s.meta || { createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  s.settings = {
    repName: 'Przedstawiciel Handlowy',
    company: dom.name,
    territory: 'Pomorze',
    monthlyTarget: 50000,
    commissionRate: 5,
    unitBonus: dom.unitMetric.bonusDefault,
    unitTarget: dom.unitMetric.targetDefault,
    mileageRate: 1.15,
    vehicleType: 'car_over_900',
    theme: 'light',
    accent: dom.defaultAccent,
    density: 'modern',
    routeStartCity: dom.startCoords.city,
    dayStart: '08:30',
    dayEnd: '17:00',
    avgSpeedKmh: 42,
    gapMin: 0,
    maxLegKm: 35,
    returnToStart: true,
    lateToleranceMin: 10,
    demoMode: false,
    ...s.settings,
  };
  if (!Array.isArray(s.products)) s.products = [];
  if (!Array.isArray(s.audits)) s.audits = [];
  if (!Array.isArray(s.posmStock)) s.posmStock = [];
  if (!Array.isArray(s.campaigns)) s.campaigns = [];
  if (!Array.isArray(s.competitors)) s.competitors = [];
  if (!Array.isArray(s.expenses)) s.expenses = [];
  return s;
}

function loadActiveDomainId() {
  try {
    const saved = localStorage.getItem(ACTIVE_DOMAIN_KEY);
    if (saved && DOMAINS[saved]) return saved;
  } catch { /* ignore */ }
  return DEFAULT_DOMAIN_ID;
}

function loadDomainState(domId) {
  const safeId = DOMAINS[domId] ? domId : DEFAULT_DOMAIN_ID;
  try {
    const raw = localStorage.getItem(domainKey(safeId));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (isValidBaseState(parsed)) return normalizeState(parsed, safeId);
    }
    // Migracja z v1 dla profilu b2b-pack (jeśli użytkownik miał zapisane dane)
    if (safeId === 'b2b-pack') {
      const legacy = localStorage.getItem(LEGACY_KEY);
      if (legacy) {
        const parsedLegacy = JSON.parse(legacy);
        if (isValidBaseState(parsedLegacy)) {
          const base = createDomainSeedState('b2b-pack', {});
          const merged = normalizeState({
            ...parsedLegacy,
            domainId: 'b2b-pack',
            products: base.products,
            posmStock: base.posmStock,
            campaigns: base.campaigns,
          }, 'b2b-pack');
          persist(merged, 'b2b-pack');
          return merged;
        }
      }
    }
  } catch (err) {
    console.warn('[www34] Nie udało się odczytać localStorage:', err);
  }
  const docTheme = typeof document !== 'undefined' ? document.documentElement.getAttribute('data-theme') : 'light';
  const docDensity = typeof document !== 'undefined' ? document.documentElement.getAttribute('data-density') : 'modern';
  const seed = createDomainSeedState(safeId, { theme: docTheme || 'light', density: docDensity || 'modern' });
  persist(seed, safeId);
  return seed;
}

function persist(s = state, domId = activeDomainId) {
  s.meta = s.meta || {};
  s.meta.updatedAt = new Date().toISOString();
  try {
    localStorage.setItem(ACTIVE_DOMAIN_KEY, domId);
    localStorage.setItem(domainKey(domId), JSON.stringify(s));
    return true;
  } catch (err) {
    console.warn('[www34] Zapis w localStorage nie powiódł się:', err);
    return false;
  }
}

function applyDocumentAttributes() {
  if (typeof document === 'undefined') return;
  const el = document.documentElement;
  el.setAttribute('data-theme', state.settings.theme || 'light');
  el.setAttribute('data-accent', state.settings.accent || getActiveDomain().defaultAccent);
  el.setAttribute('data-density', state.settings.density || 'modern');
  el.setAttribute('data-domain', activeDomainId);
}

function rebuildIndex() {
  clientsMap = new Map(state.clients.map((c) => [c.id, c]));
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function commit(type = 'update', detail = {}) {
  rebuildIndex();
  const saved = persist();
  listeners.forEach((fn) => fn(state, { type, detail, saved }));
  return saved;
}

export function getState() {
  return state;
}

export function getActiveDomain() {
  return getDomain(activeDomainId);
}

export function getDomainOverview(domId) {
  try {
    if (domId === activeDomainId) {
      return {
        initialized: true,
        clients: state.clients.length,
        products: state.products.length,
        orders: state.orders.length,
        demoMode: Boolean(state.settings.demoMode),
      };
    }
    const raw = localStorage.getItem(domainKey(domId));
    if (raw) {
      const p = JSON.parse(raw);
      return {
        initialized: true,
        clients: Array.isArray(p.clients) ? p.clients.length : 0,
        products: Array.isArray(p.products) ? p.products.length : 0,
        orders: Array.isArray(p.orders) ? p.orders.length : 0,
        demoMode: Boolean(p.settings?.demoMode),
      };
    }
  } catch { /* ignore */ }
  return { initialized: false, clients: null, products: null, orders: null, demoMode: true };
}

export function switchDomain(newDomainId) {
  if (!DOMAINS[newDomainId] || newDomainId === activeDomainId) return state;
  // Zapisz bieżący obszar roboczy przed przełączeniem
  const currentTheme = state.settings.theme;
  const currentDensity = state.settings.density;
  persist(state, activeDomainId);

  activeDomainId = newDomainId;
  state = loadDomainState(newDomainId);
  // Zachowaj wybrany motyw i gęstość ekranu (np. ciemny w aucie), akcent dopasuj do dziedziny
  state.settings.theme = currentTheme;
  state.settings.density = currentDensity;
  cart = createEmptyCart();
  applyDocumentAttributes();
  commit('domain:switch', { domainId: newDomainId });
  return state;
}

export function getClientsMap() {
  return clientsMap;
}

export function getClient(id) {
  return clientsMap.get(id) || null;
}

export function getProduct(id) {
  return state.products.find((p) => p.id === id) || null;
}

export function clientName(id) {
  return clientsMap.get(id)?.name || 'Punkt usunięty / nieznany';
}

export function clientAddress(c, fallback = '') {
  if (!c) return fallback;
  return [c.street, [c.postal, c.city].filter(Boolean).join(' ')].filter(Boolean).join(', ');
}

function logActivity(type, text, clientId = null) {
  state.activities.unshift({
    id: uid('act'),
    at: new Date().toISOString(),
    type,
    text,
    clientId,
  });
  if (state.activities.length > 350) state.activities.length = 350;
}

/* --------------------------------------------------------------------------
   Selektory i analityka
   -------------------------------------------------------------------------- */

export function getVisitsByDate(dateISO) {
  return state.visits
    .filter((v) => v.date === dateISO)
    .sort((a, b) => (a.time || '').localeCompare(b.time || '') || (a.order ?? 0) - (b.order ?? 0));
}

export function getNextVisit() {
  const today = todayISO();
  const active = state.visits
    .filter((v) => v.status === 'in_progress')
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))[0];
  if (active) return active;
  return state.visits
    .filter((v) => v.status === 'planned' && v.date >= today)
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))[0] || null;
}

/** Ustawienia planowania dnia (godziny pracy, prędkość, postoje, powrót). */
export function getRouteSettings() {
  return getPlanSettings(state.settings);
}

/**
 * Pełny plan dnia trasy: harmonogram przystanków (przyjazd / start / koniec),
 * sumy (km, dojazd, oczekiwanie, powrót do bazy) i diagnostyka problemów.
 */
export function getRoutePlan(dateISO, { ignorePlannedTime = false, includeCancelled = false } = {}) {
  const planSettings = getRouteSettings();
  const visits = getVisitsByDate(dateISO).filter((v) => includeCancelled || v.status !== 'cancelled');
  const result = buildDayPlan({
    visits,
    clients: clientsMap,
    startCoords: getActiveDomain().startCoords,
    plan: planSettings,
    mileageRate: Number(state.settings.mileageRate) || 1.15,
    ignorePlannedTime,
  });
  const issues = detectPlanIssues(result);
  return {
    ...result,
    date: dateISO,
    settings: planSettings,
    visits,
    issues,
    severities: countIssuesBySeverity(issues),
  };
}

export function getLatestClientAudit(clientId) {
  return state.audits
    .filter((a) => a.clientId === clientId)
    .sort((a, b) => b.date.localeCompare(a.date))[0] || null;
}

export function getAuditStats(mk = null) {
  const list = mk ? state.audits.filter((a) => a.date.startsWith(mk)) : state.audits;
  const avgScore = list.length
    ? list.reduce((s, a) => s + (Number(a.score) || 0), 0) / list.length
    : null;
  const perfectCount = list.filter((a) => (Number(a.score) || 0) >= 85).length;
  const oosTotal = list.reduce((s, a) => s + (a.oosIds?.length || 0), 0);
  const simFromAudits = list.reduce((s, a) => s + (Number(a.simActivations) || 0), 0);
  const posmIssuedCount = list.reduce(
    (s, a) => s + Object.values(a.posmIssued || {}).reduce((x, y) => x + (Number(y) || 0), 0),
    0,
  );
  return { count: list.length, avgScore, perfectCount, oosTotal, simFromAudits, posmIssuedCount };
}

export function getMileageSummary(monthISO = todayISO()) {
  const mk = monthKey(monthISO);
  const rate = Number(state.settings.mileageRate) || 1.15;
  const visitKm = state.visits
    .filter((v) => v.date.startsWith(mk) && v.status === 'done')
    .reduce((s, v) => s + (Number(v.km) || 0), 0);
  const plannedKm = state.visits
    .filter((v) => v.date.startsWith(mk) && ['planned', 'in_progress'].includes(v.status))
    .reduce((s, v) => s + (Number(v.km) || 0), 0);
  const monthExpenses = state.expenses.filter((e) => e.date.startsWith(mk));
  const loggedMileageKm = monthExpenses
    .filter((e) => e.category === 'mileage')
    .reduce((s, e) => s + (Number(e.km) || 0), 0);
  const totalKm = Math.max(visitKm, loggedMileageKm);
  const mileageReimbursement = Math.round(totalKm * rate * 100) / 100;
  const otherExpenses = monthExpenses
    .filter((e) => e.category !== 'mileage')
    .reduce((s, e) => s + (Number(e.amount) || 0), 0);
  return {
    monthKey: mk,
    rate,
    visitKm,
    plannedKm,
    loggedMileageKm,
    totalKm,
    mileageReimbursement,
    otherExpenses,
    totalCost: Math.round((mileageReimbursement + otherExpenses) * 100) / 100,
    expensesCount: monthExpenses.length,
  };
}

export function getMonthStats(monthISO = todayISO()) {
  const mk = monthKey(monthISO);
  const orders = state.orders.filter((o) => o.date.startsWith(mk) && o.status !== 'cancelled');
  const sales = orders.reduce((sum, o) => sum + (Number(o.valueNet) || 0), 0);
  const target = Number(state.settings.monthlyTarget) || 0;
  const pct = target > 0 ? (sales / target) * 100 : 0;
  const commission = sales * ((Number(state.settings.commissionRate) || 0) / 100);

  const simUnits = orders.reduce((sum, o) => sum + (Number(o.simUnits) || 0), 0);
  const unitBonus = Number(state.settings.unitBonus) || 0;
  const unitTarget = Number(state.settings.unitTarget) || 0;
  const unitPct = unitTarget > 0 ? (simUnits / unitTarget) * 100 : 0;
  const bonusEarnings = simUnits * unitBonus;
  const totalEarnings = commission + bonusEarnings;

  const monthVisits = state.visits.filter((v) => v.date.startsWith(mk));
  const visitsDone = monthVisits.filter((v) => v.status === 'done');
  const withOrder = visitsDone.filter((v) => v.report?.outcome === 'order').length;

  const openDeals = state.deals.filter((d) => !['won', 'lost'].includes(d.stage));
  const openPipeline = openDeals.reduce((s, d) => s + (Number(d.value) || 0), 0);
  const weightedPipeline = openDeals.reduce((s, d) => s + ((Number(d.value) || 0) * (Number(d.probability) || 0)) / 100, 0);

  const activeClients = state.clients.filter((c) => c.status === 'active').length;
  const orderingClients = new Set(orders.map((o) => o.clientId)).size;
  const distributionPct = activeClients ? Math.min(100, (orderingClients / activeClients) * 100) : 0;

  const auditInfo = getAuditStats();
  const mileage = getMileageSummary(monthISO);
  const lowPosmCount = state.posmStock.filter((p) => p.qty <= p.minQty).length;

  return {
    monthKey: mk,
    sales,
    ordersCount: orders.length,
    target,
    pct,
    commission,
    simUnits,
    unitTarget,
    unitPct,
    bonusEarnings,
    totalEarnings,
    visitsTotal: monthVisits.length,
    visitsDone: visitsDone.length,
    visitsPlanned: monthVisits.filter((v) => v.status === 'planned' || v.status === 'in_progress').length,
    visitConversion: visitsDone.length ? (withOrder / visitsDone.length) * 100 : 0,
    openDealsCount: openDeals.length,
    openPipeline,
    weightedPipeline,
    activeClients,
    orderingClients,
    distributionPct,
    avgAuditScore: auditInfo.avgScore,
    auditsCount: auditInfo.count,
    oosTotal: auditInfo.oosTotal,
    totalKm: mileage.totalKm,
    mileageReimbursement: mileage.mileageReimbursement,
    lowPosmCount,
  };
}

export function getTaskBuckets() {
  const today = todayISO();
  const open = state.tasks.filter((t) => !t.done);
  const overdue = open.filter((t) => t.dueDate < today);
  const dueToday = open.filter((t) => t.dueDate === today);
  const upcoming = open.filter((t) => t.dueDate > today);
  const done = state.tasks.filter((t) => t.done);
  return { open, overdue, today: dueToday, upcoming, done, urgentCount: overdue.length + dueToday.length };
}

export function getClientStats(clientId) {
  const today = todayISO();
  const mk = monthKey(today);
  const c = getClient(clientId);
  const orders = state.orders.filter((o) => o.clientId === clientId && o.status !== 'cancelled');
  const totalSales = orders.reduce((s, o) => s + (Number(o.valueNet) || 0), 0);
  const monthSales = orders.filter((o) => o.date.startsWith(mk)).reduce((s, o) => s + (Number(o.valueNet) || 0), 0);
  const monthUnits = orders.filter((o) => o.date.startsWith(mk)).reduce((s, o) => s + (Number(o.simUnits) || 0), 0);
  const deals = state.deals.filter((d) => d.clientId === clientId);
  const openDeals = deals.filter((d) => !['won', 'lost'].includes(d.stage));
  const openTasks = state.tasks.filter((t) => t.clientId === clientId && !t.done);
  const visits = state.visits
    .filter((v) => v.clientId === clientId)
    .sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));
  const lastVisit = visits.find((v) => v.status === 'done') || null;
  const nextVisit = visits.find((v) => ['planned', 'in_progress'].includes(v.status) && v.date >= today) || null;
  const lastContact = c?.lastContactAt || lastVisit?.date || null;
  const daysSinceContact = lastContact ? diffDays(today, lastContact) : null;
  const staleLimit = c?.segment === 'A' ? 14 : c?.segment === 'B' ? 21 : 35;
  const isStale = !nextVisit && (daysSinceContact === null || daysSinceContact > staleLimit);
  const latestAudit = getLatestClientAudit(clientId);
  const auditsCount = state.audits.filter((a) => a.clientId === clientId).length;
  return {
    ordersCount: orders.length,
    totalSales,
    monthSales,
    monthUnits,
    dealsCount: deals.length,
    openDeals,
    openDealsValue: openDeals.reduce((s, d) => s + (Number(d.value) || 0), 0),
    openTasks,
    visits,
    lastVisit,
    nextVisit,
    lastContact,
    daysSinceContact,
    isStale,
    staleLimit,
    latestAudit,
    auditScore: latestAudit ? latestAudit.score : null,
    auditsCount,
  };
}

/**
 * Rekomendacje „Kogo odwiedzić” (scoring EMIGO-style: segment, przeterminowanie,
 * niski wynik audytu, wykryte braki OOS, otwarta oferta, brak wizyty w planie).
 */
export function getSmartVisitRecommendations(limit = 4) {
  const scored = state.clients.map((c) => {
    const s = getClientStats(c.id);
    if (s.nextVisit && s.nextVisit.date === todayISO()) return null;
    let score = c.segment === 'A' ? 35 : c.segment === 'B' ? 22 : 12;
    const reasons = [];
    if (s.isStale) {
      score += 32;
      reasons.push(s.daysSinceContact != null ? `${s.daysSinceContact} dni bez kontaktu` : 'brak kontaktu');
    } else if (s.daysSinceContact != null && s.daysSinceContact >= Math.round(s.staleLimit * 0.65)) {
      score += 14;
      reasons.push(`kontakt ${s.daysSinceContact} dni temu`);
    }
    if (s.latestAudit && s.latestAudit.score < 80) {
      score += 24;
      reasons.push(`audyt ${s.latestAudit.score}%`);
    }
    if (s.latestAudit?.oosIds?.length) {
      score += 20;
      reasons.push(`${s.latestAudit.oosIds.length} braki SKU (OOS)`);
    }
    if (s.openDeals.length) {
      score += 15;
      reasons.push(`otwarta oferta`);
    }
    if (c.status === 'prospect') {
      score += 10;
      reasons.push('nowy prospekt');
    }
    if (s.nextVisit) score -= 25;
    if (!reasons.length) reasons.push(`segment ${c.segment} · rutynowa wizyta`);
    return { client: c, stats: s, score, reason: reasons.slice(0, 2).join(' · ') };
  }).filter(Boolean);

  return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}

export function getClientTimeline(clientId, limit = 35) {
  const items = [];
  state.visits
    .filter((v) => v.clientId === clientId && v.status === 'done' && v.report)
    .forEach((v) => items.push({
      sortKey: `${v.date}T${v.checkOutAt ? new Date(v.checkOutAt).toTimeString().slice(0, 5) : v.time}`,
      kind: 'visit',
      date: v.date,
      time: v.time,
      outcome: v.report.outcome,
      title: v.purpose || 'Wizyta handlowa',
      text: v.report.summary,
      extra: [
        v.report.orderValue ? `Zamówienie: ${formatPLN(v.report.orderValue)}` : '',
        v.auditScore != null ? `Audyt: ${v.auditScore}%` : '',
        v.report.nextStep ? `Następny krok: ${v.report.nextStep}${v.report.nextDate ? ` (${v.report.nextDate})` : ''}` : '',
      ].filter(Boolean).join(' · '),
      refId: v.id,
    }));

  state.audits
    .filter((a) => a.clientId === clientId)
    .forEach((a) => items.push({
      sortKey: `${a.date}T12:00`,
      kind: 'audit',
      date: a.date,
      time: '',
      title: `Audyt Perfect Store — ${a.score}%`,
      text: a.notes || 'Wykonano kontrolę standardów i dostępności.',
      extra: [
        a.oosIds?.length ? `Braki OOS: ${a.oosIds.length}` : 'Pełna dostępność SKU',
        a.simActivations ? `${getActiveDomain().unitMetric.shortLabel}: ${a.simActivations}` : '',
      ].filter(Boolean).join(' · '),
      refId: a.id,
    }));

  state.activities
    .filter((a) => a.clientId === clientId && ['note', 'call', 'email', 'deal_stage'].includes(a.type))
    .forEach((a) => items.push({
      sortKey: a.at.slice(0, 16),
      kind: a.type,
      date: a.at.slice(0, 10),
      time: '',
      title: a.type === 'note' ? 'Notatka' : a.type === 'call' ? 'Telefon' : a.type === 'email' ? 'E-mail' : 'Lejek sprzedaży',
      text: a.text,
      extra: '',
      refId: a.id,
    }));

  return items.sort((a, b) => b.sortKey.localeCompare(a.sortKey)).slice(0, limit);
}

/* --------------------------------------------------------------------------
   Akcje — ustawienia i dane
   -------------------------------------------------------------------------- */

export function updateSettings(patch) {
  Object.assign(state.settings, patch);
  applyDocumentAttributes();
  commit('settings');
}

export function resetDemo(targetDomainId = activeDomainId) {
  const { theme, accent, density } = state.settings;
  activeDomainId = DOMAINS[targetDomainId] ? targetDomainId : activeDomainId;
  state = createDomainSeedState(activeDomainId, { theme, accent, density });
  cart = createEmptyCart();
  applyDocumentAttributes();
  commit('reset');
}

export function clearAllData() {
  state = createEmptyDomainState(activeDomainId, state.settings);
  cart = createEmptyCart();
  applyDocumentAttributes();
  commit('clear');
}

export function exportJSON() {
  return JSON.stringify(state, null, 2);
}

export function importJSON(jsonText) {
  const parsed = JSON.parse(jsonText);
  if (!isValidBaseState(parsed)) {
    throw new Error('Plik nie ma struktury kopii zapasowej pulpitu (www34).');
  }
  const normalized = normalizeState(parsed, activeDomainId);
  activeDomainId = normalized.domainId;
  state = normalized;
  cart = createEmptyCart();
  applyDocumentAttributes();
  commit('import');
}

/* --------------------------------------------------------------------------
   Akcje — klienci / punkty sprzedaży
   -------------------------------------------------------------------------- */

export function saveClient(data, id = null) {
  const today = todayISO();
  const coords = getActiveDomain().startCoords;
  if (id) {
    const c = getClient(id);
    if (!c) return null;
    Object.assign(c, data);
    commit('client:update', { id });
    return c;
  }
  const lat = data.lat != null && data.lat !== '' ? Number(data.lat) : Number((coords.lat + (Math.random() - 0.5) * 0.16).toFixed(4));
  const lng = data.lng != null && data.lng !== '' ? Number(data.lng) : Number((coords.lng + (Math.random() - 0.5) * 0.22).toFixed(4));
  const c = {
    id: uid('cli'),
    name: '', nip: '', segment: 'B', status: 'prospect', industry: '',
    city: '', street: '', postal: '', phone: '', email: '',
    contactPerson: '', contactRole: '', notes: '',
    meta: {},
    lastContactAt: null,
    createdAt: new Date().toISOString(),
    ...data,
    lat: Number.isNaN(lat) ? coords.lat : lat,
    lng: Number.isNaN(lng) ? coords.lng : lng,
  };
  state.clients.unshift(c);
  logActivity('client_added', `Dodano: ${c.name}`, c.id);
  if (!c.lastContactAt) c.lastContactAt = c.status === 'active' ? today : null;
  commit('client:add', { id: c.id });
  return c;
}

export function deleteClient(id) {
  const hasOrders = state.orders.some((o) => o.clientId === id);
  if (hasOrders) {
    return { ok: false, reason: 'Ten punkt ma powiązane zamówienia. Zmień status na „Uśpiony”, aby zachować historię sprzedaży.' };
  }
  state.clients = state.clients.filter((c) => c.id !== id);
  state.visits = state.visits.filter((v) => v.clientId !== id);
  state.deals = state.deals.filter((d) => d.clientId !== id);
  state.tasks = state.tasks.filter((t) => t.clientId !== id);
  state.audits = state.audits.filter((a) => a.clientId !== id);
  state.competitors = state.competitors.filter((a) => a.clientId !== id);
  state.activities = state.activities.filter((a) => a.clientId !== id);
  commit('client:delete', { id });
  return { ok: true };
}

export function addClientNote(clientId, text, touchContact = true, kind = 'note') {
  const type = ['note', 'call', 'email'].includes(kind) ? kind : 'note';
  logActivity(type, text, clientId);
  const c = getClient(clientId);
  if (c && touchContact) c.lastContactAt = todayISO();
  commit('note:add', { clientId });
}

/* --------------------------------------------------------------------------
   Akcje — wizyty, trasa i optymalizacja GPS
   -------------------------------------------------------------------------- */

export function saveVisit(data, id = null) {
  if (id) {
    const v = state.visits.find((x) => x.id === id);
    if (!v) return null;
    Object.assign(v, data);
    commit('visit:update', { id });
    return v;
  }
  const v = {
    id: uid('vis'),
    date: todayISO(),
    time: '09:00',
    durationMin: 35,
    clientId: '',
    purpose: getActiveDomain().visitPurposes[0] || 'Spotkanie handlowe',
    status: 'planned',
    checkInAt: null,
    checkOutAt: null,
    km: null,
    auditScore: null,
    report: null,
    createdAt: new Date().toISOString(),
    ...data,
  };
  state.visits.push(v);
  commit('visit:add', { id: v.id });
  return v;
}

export function deleteVisit(id) {
  state.visits = state.visits.filter((v) => v.id !== id);
  commit('visit:delete', { id });
}

export function moveVisit(id, direction) {
  const v = state.visits.find((x) => x.id === id);
  if (!v) return;
  const dayVisits = getVisitsByDate(v.date);
  const idx = dayVisits.findIndex((x) => x.id === id);
  const swap = dayVisits[idx + direction];
  if (!swap) return;
  if (v.time !== swap.time) {
    const t = v.time;
    v.time = swap.time;
    swap.time = t;
  } else {
    dayVisits.forEach((item, i) => { item.order = i; });
    const tmpOrder = v.order;
    v.order = swap.order;
    swap.order = tmpOrder;
  }
  commit('visit:reorder', { id });
}

export function applyOptimizedRoute(dateISO) {
  const day = getVisitsByDate(dateISO).filter((v) => v.status !== 'cancelled');
  const planned = day.filter((v) => v.status === 'planned');
  if (planned.length < 2) return { changed: false, beforeKm: 0, afterKm: 0, savedKm: 0 };
  const times = planned.map((v) => v.time);
  const startCoords = getActiveDomain().startCoords;
  const settings = getRouteSettings();
  const res = planOptimizedOrder(day, clientsMap, startCoords, settings, {
    fixedIds: day.filter((v) => v.status !== 'planned').map((v) => v.id),
  });

  const plannedInOrder = res.ordered.filter((v) => v.status === 'planned');
  const sortedTimes = [...times].sort();
  plannedInOrder.forEach((v, i) => {
    v.time = sortedTimes[i] || v.time;
  });
  res.ordered.forEach((v, i) => { v.order = i; });

  // Kilometrówka: odcinki liczone w nowej kolejności (z uwzględnieniem powrotu).
  // Zakończonych wizyt nie ruszamy — mają już zapisany rzeczywisty przebieg.
  const legs = routeLegsFor(res.ordered, clientsMap, startCoords, settings.returnToStart);
  res.ordered.forEach((v, i) => {
    if (v.status === 'planned' && typeof legs[i] === 'number') v.km = legs[i];
  });

  logActivity('route', `Zoptymalizowano trasę na ${dateISO}: ${res.beforeKm} km → ${res.afterKm} km (oszczędność ${res.savedKm} km)`);
  commit('visit:optimize', {
    dateISO, beforeKm: res.beforeKm, afterKm: res.afterKm, savedKm: res.savedKm,
  });
  return { changed: true, beforeKm: res.beforeKm, afterKm: res.afterKm, savedKm: res.savedKm };
}

function routeLegsFor(orderedVisits, clients, startCoords, returnToStart = false) {
  let prev = startCoords && typeof startCoords.lat === 'number' ? { lat: startCoords.lat, lng: startCoords.lng } : null;
  const legs = orderedVisits.map((v) => {
    const c = clients instanceof Map ? clients.get(v.clientId) : clients?.[v.clientId];
    const point = c && typeof c.lat === 'number' && typeof c.lng === 'number' ? { lat: c.lat, lng: c.lng } : null;
    const km = point && prev ? roadKm(prev, point) : null;
    if (point) prev = point;
    return km;
  });
  if (returnToStart && prev && startCoords) legs.push(roadKm(prev, startCoords));
  return legs;
}

export function autoGenerateDayRoute(dateISO, maxStops = 4) {
  const existing = getVisitsByDate(dateISO).filter((v) => v.status !== 'cancelled');
  const existingClientIds = new Set(existing.map((v) => v.clientId));
  const candidates = getSmartVisitRecommendations(12)
    .filter((r) => !existingClientIds.has(r.client.id))
    .slice(0, maxStops);
  if (!candidates.length) return 0;

  let startTime = existing.length
    ? addMinutesToHM(existing[existing.length - 1].time, (existing[existing.length - 1].durationMin || 35) + 30)
    : '09:00';
  let prevPt = getActiveDomain().startCoords;
  const purpose = getActiveDomain().visitPurposes[0] || 'Wizyta handlowa';

  const ordered = optimizeRouteOrder(
    candidates.map((r) => ({ clientId: r.client.id, reason: r.reason })),
    clientsMap,
    prevPt,
  ).ordered;

  ordered.forEach((item, idx) => {
    const c = getClient(item.clientId);
    const pt = c && typeof c.lat === 'number' ? { lat: c.lat, lng: c.lng } : null;
    const km = pt ? roadKm(prevPt, pt) : 12;
    if (pt) prevPt = pt;
    state.visits.push({
      id: uid('vis'),
      date: dateISO,
      time: startTime,
      durationMin: 35,
      clientId: item.clientId,
      purpose: item.reason ? `${purpose} (${item.reason})` : purpose,
      status: 'planned',
      checkInAt: null,
      checkOutAt: null,
      km,
      order: existing.length + idx,
      auditScore: null,
      report: null,
      createdAt: new Date().toISOString(),
    });
    startTime = addMinutesToHM(startTime, 75);
  });

  logActivity('route', `Wygenerowano trasę (${ordered.length} przystanków) na ${dateISO}`);
  commit('visit:autogenerate', { dateISO, count: ordered.length });
  return ordered.length;
}

export function checkInVisit(id) {
  const v = state.visits.find((x) => x.id === id);
  if (!v) return null;
  state.visits.forEach((other) => {
    if (other.id !== id && other.status === 'in_progress') other.status = 'planned';
  });
  v.status = 'in_progress';
  v.checkInAt = new Date().toISOString();
  commit('visit:checkin', { id });
  return v;
}

export function completeVisit(id, report, options = {}) {
  const v = state.visits.find((x) => x.id === id);
  if (!v) return { visit: null };
  v.status = 'done';
  v.checkOutAt = new Date().toISOString();
  if (!v.checkInAt) v.checkInAt = new Date().toISOString();
  if (typeof options.km === 'number' && !Number.isNaN(options.km)) v.km = options.km;
  v.report = {
    outcome: report.outcome || 'info',
    summary: report.summary || '',
    orderValue: report.orderValue ? Number(report.orderValue) : null,
    simUnits: report.simUnits ? Number(report.simUnits) : null,
    nextStep: report.nextStep || '',
    nextDate: report.nextDate || null,
  };

  const c = getClient(v.clientId);
  if (c && (!c.lastContactAt || v.date >= c.lastContactAt)) {
    c.lastContactAt = v.date;
    if (c.status === 'prospect' && (report.outcome === 'order' || options.createOrder)) c.status = 'active';
  }

  let createdOrder = null;
  let createdDeal = null;
  let createdTask = null;

  const orderValue = Number(options.orderValue ?? report.orderValue) || 0;
  if (options.createOrder && orderValue > 0) {
    createdOrder = saveOrder({
      clientId: v.clientId,
      date: v.date,
      valueNet: orderValue,
      simUnits: Number(options.simUnits ?? report.simUnits) || 0,
      status: 'new',
      source: 'visit',
      visitId: v.id,
      note: options.orderNote || v.purpose || 'Zamówienie z wizyty',
    }, { silent: true });
  }

  if (options.createDeal && Number(options.dealValue) > 0) {
    createdDeal = saveDeal({
      clientId: v.clientId,
      title: options.dealTitle || `Oferta po wizycie — ${c?.name || 'klient'}`,
      value: Number(options.dealValue),
      stage: 'quote',
      probability: 50,
      expectedClose: report.nextDate || addDays(v.date, 7),
      notes: report.summary || '',
    }, { silent: true });
  }

  if (options.createTask && report.nextStep) {
    createdTask = saveTask({
      title: report.nextStep,
      type: options.taskType || 'call',
      clientId: v.clientId,
      dealId: createdDeal?.id || null,
      dueDate: report.nextDate || addDays(todayISO(), 2),
      dueTime: '09:00',
      priority: 'medium',
      notes: `Po wizycie ${v.date}: ${report.summary || v.purpose || ''}`.trim(),
    }, { silent: true });
  }

  const outcomeLabel = OUTCOMES[v.report.outcome]?.label || 'Zakończona';
  logActivity('visit_done', `Wizyta u ${c?.name || 'klienta'} — ${outcomeLabel}${createdOrder ? ` (${formatPLN(orderValue)})` : ''}`, v.clientId);
  commit('visit:complete', { id });
  return { visit: v, createdOrder, createdDeal, createdTask };
}

export function setVisitStatus(id, status) {
  const v = state.visits.find((x) => x.id === id);
  if (!v) return;
  v.status = status;
  if (status === 'planned') {
    v.checkInAt = null;
    v.checkOutAt = null;
    v.report = null;
  }
  commit('visit:status', { id });
}

/* --------------------------------------------------------------------------
   Akcje — plan dnia: kolejność, godziny, kopiowanie i porządki w trasie
   -------------------------------------------------------------------------- */

/** Zapisuje nową kolejność przystanków (tablicę ID) danego dnia. */
export function reorderVisits(dateISO, orderedIds) {
  const day = getVisitsByDate(dateISO);
  const pos = new Map();
  orderedIds.forEach((id, idx) => pos.set(id, idx));
  day.forEach((v, idx) => {
    v.order = pos.has(v.id) ? pos.get(v.id) : day.length + idx;
  });
  commit('visit:reorder', { dateISO });
  return getVisitsByDate(dateISO);
}

/**
 * Ustala harmonogram dnia: dla nieukończonych wizyt nadpisuje godzinę
 * wyliczoną przez silnik planu (przyjazd + start), usuwając kolizje.
 */
export function syncDaySchedule(dateISO) {
  const plan = getRoutePlan(dateISO, { ignorePlannedTime: true });
  let changed = 0;
  plan.stops.forEach((stop, idx) => {
    const v = state.visits.find((x) => x.id === stop.visitId);
    if (!v) return;
    v.order = idx;
    if (stop.isFixed) return;
    const newTime = minToHM(stop.startMin);
    if (v.time !== newTime) changed += 1;
    v.time = newTime;
    if (typeof stop.legKm === 'number') v.km = stop.legKm;
  });
  if (changed) {
    logActivity('route', `Przeliczono godziny trasy na ${dateISO} (${changed} przystanków)`);
    commit('visit:schedule', { dateISO, changed });
  }
  return { changed, plan: getRoutePlan(dateISO) };
}

/** Przesuwa wszystkie planowane wizyty dnia o wskazaną liczbę minut. */
export function shiftDayTimes(dateISO, minutes) {
  const delta = Math.round(Number(minutes) || 0);
  if (!delta) return 0;
  const targets = getVisitsByDate(dateISO).filter((v) => v.status === 'planned');
  targets.forEach((v) => {
    v.time = minToHM(hmToMin(v.time) + delta);
  });
  if (targets.length) {
    logActivity('route', `Przesunięto trasę na ${dateISO} o ${delta} min`);
    commit('visit:shift', { dateISO, minutes: delta });
  }
  return targets.length;
}

/** Usuwa z dnia wszystkie odwołane wizyty (porządki po zmianach planu). */
export function pruneCancelledVisits(dateISO) {
  const before = state.visits.length;
  state.visits = state.visits.filter((v) => !(v.date === dateISO && v.status === 'cancelled'));
  const removed = before - state.visits.length;
  if (removed) {
    logActivity('route', `Usunięto ${removed} odwołanych wizyt z ${dateISO}`);
    commit('visit:prune', { dateISO, removed });
  }
  return removed;
}

/** Odwołuje wszystkie zaplanowane wizyty dnia (np. choroba / awaria auta). */
export function cancelDayVisits(dateISO) {
  const targets = getVisitsByDate(dateISO).filter((v) => v.status === 'planned');
  targets.forEach((v) => {
    v.status = 'cancelled';
    v.report = null;
  });
  if (targets.length) {
    logActivity('route', `Odwołano ${targets.length} wizyt na ${dateISO}`);
    commit('visit:cancel-day', { dateISO, count: targets.length });
  }
  return targets.length;
}

/**
 * Kopiuje plan dnia na inny dzień (domyślnie jutro). Godziny są zachowane,
 * a odwołane wizyty pomijane. Zwraca liczbę skopiowanych przystanków.
 */
export function copyDayRoute(fromISO, toISO = addDays(fromISO, 1)) {
  if (!fromISO || !toISO || fromISO === toISO) return 0;
  const source = getVisitsByDate(fromISO).filter((v) => v.status !== 'cancelled');
  if (!source.length) return 0;
  const existingClientIds = new Set(getVisitsByDate(toISO).map((v) => v.clientId));
  const now = new Date().toISOString();
  let count = 0;
  source.forEach((v, idx) => {
    if (existingClientIds.has(v.clientId)) return;
    state.visits.push({
      ...v,
      id: uid('vis'),
      date: toISO,
      status: 'planned',
      checkInAt: null,
      checkOutAt: null,
      auditScore: null,
      report: null,
      order: idx,
      createdAt: now,
    });
    count += 1;
  });
  if (count) {
    logActivity('route', `Skopiowano trasę ${fromISO} → ${toISO} (${count} przystanków)`);
    commit('visit:copy-day', { fromISO, toISO, count });
  }
  return count;
}

/** Najbliższy dzień z zaplanowanymi wizytami (pomija wskazany). */
export function getNextDayWithVisits(fromISO, { exclude = null, direction = 1 } = {}) {
  const start = fromISODate(fromISO || todayISO());
  for (let i = 1; i <= 60; i += 1) {
    const d = new Date(start.getTime());
    d.setDate(d.getDate() + direction * i);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (iso === exclude) continue;
    if (state.visits.some((v) => v.date === iso && v.status !== 'cancelled')) return iso;
  }
  return null;
}

/* --------------------------------------------------------------------------
   Akcje — katalog produktów (SKU) i koszyk ofertowy
   -------------------------------------------------------------------------- */

export function saveProduct(data, id = null) {
  if (id) {
    const p = getProduct(id);
    if (!p) return null;
    Object.assign(p, data, {
      priceNet: Number(data.priceNet) || 0,
      retailPrice: Number(data.retailPrice) || 0,
      vatRate: Number(data.vatRate ?? 23),
      marginPct: Number(data.marginPct) || 0,
      bonusPln: Number(data.bonusPln) || 0,
      minStock: Number(data.minStock) || 0,
      suggestedQty: Math.max(1, Number(data.suggestedQty) || 1),
    });
    commit('product:update', { id });
    return p;
  }
  const p = {
    id: uid('prd'),
    sku: `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
    name: 'Nowy produkt',
    category: 'Ogólne',
    unit: 'szt.',
    priceNet: 0,
    retailPrice: 0,
    vatRate: 23,
    marginPct: 20,
    bonusPln: 0,
    minStock: 1,
    suggestedQty: 5,
    isTop: false,
    isPromo: false,
    promoText: '',
    isSim: false,
    isPosm: false,
    description: '',
    ...data,
  };
  p.priceNet = Number(p.priceNet) || 0;
  p.retailPrice = Number(p.retailPrice) || 0;
  p.vatRate = Number(p.vatRate ?? 23);
  p.marginPct = Number(p.marginPct) || 0;
  p.bonusPln = Number(p.bonusPln) || 0;
  state.products.unshift(p);
  commit('product:add', { id: p.id });
  return p;
}

export function deleteProduct(id) {
  state.products = state.products.filter((p) => p.id !== id);
  cart.items = cart.items.filter((i) => i.productId !== id);
  commit('product:delete', { id });
}

export function getCart() {
  return cart;
}

export function setCartMeta(patch) {
  Object.assign(cart, patch);
  listeners.forEach((fn) => fn(state, { type: 'cart:update', detail: {}, saved: true }));
}

export function addToCart(productId, qty = null) {
  const p = getProduct(productId);
  if (!p) return;
  const addQty = Math.max(1, Number(qty ?? p.suggestedQty) || 1);
  const existing = cart.items.find((i) => i.productId === productId);
  if (existing) existing.qty += addQty;
  else {
    cart.items.push({
      productId: p.id,
      qty: addQty,
      discountPct: 0,
      unitPrice: Number(p.priceNet) || 0,
    });
  }
  listeners.forEach((fn) => fn(state, { type: 'cart:update', detail: { productId }, saved: true }));
}

export function updateCartItem(productId, patch) {
  const item = cart.items.find((i) => i.productId === productId);
  if (!item) return;
  Object.assign(item, patch);
  if (Number(item.qty) <= 0) {
    cart.items = cart.items.filter((i) => i.productId !== productId);
  }
  listeners.forEach((fn) => fn(state, { type: 'cart:update', detail: { productId }, saved: true }));
}

export function removeCartItem(productId) {
  cart.items = cart.items.filter((i) => i.productId !== productId);
  listeners.forEach((fn) => fn(state, { type: 'cart:update', detail: { productId }, saved: true }));
}

export function clearCart() {
  cart = createEmptyCart(cart.clientId);
  listeners.forEach((fn) => fn(state, { type: 'cart:clear', detail: {}, saved: true }));
}

export function loadSuggestedOrderToCart(clientId, productIds = []) {
  cart = createEmptyCart(clientId);
  cart.note = 'Zamówienie sugerowane na podstawie audytu braków (OOS / niski stan)';
  productIds.forEach((pid) => {
    const p = getProduct(pid);
    if (p) {
      cart.items.push({
        productId: p.id,
        qty: Math.max(1, Number(p.suggestedQty) || 1),
        discountPct: 0,
        unitPrice: Number(p.priceNet) || 0,
      });
    }
  });
  listeners.forEach((fn) => fn(state, { type: 'cart:suggested', detail: { clientId }, saved: true }));
}

export function computeCartTotals() {
  const globalDisc = Math.min(50, Math.max(0, Number(cart.discountPct) || 0));
  const commRate = (Number(state.settings.commissionRate) || 0) / 100;
  let subtotalNet = 0;
  let totalNet = 0;
  let totalVat = 0;
  let totalBonus = 0;
  let simUnits = 0;
  let marginSum = 0;

  const lines = cart.items.map((i) => {
    const p = getProduct(i.productId);
    if (!p) return null;
    const qty = Math.max(1, Number(i.qty) || 1);
    const unitPrice = Math.max(0, Number(i.unitPrice ?? p.priceNet) || 0);
    const lineDisc = Math.min(50, Math.max(0, Number(i.discountPct) || 0));
    const rawNet = qty * unitPrice;
    const afterLine = rawNet * (1 - lineDisc / 100);
    const finalNet = afterLine * (1 - globalDisc / 100);
    const vatRate = Number(p.vatRate ?? 23);
    const vat = finalNet * (vatRate / 100);
    const gross = finalNet + vat;
    subtotalNet += rawNet;
    totalNet += finalNet;
    totalVat += vat;
    totalBonus += (Number(p.bonusPln) || 0) * qty;
    if (p.isSim) simUnits += qty * (Number(p.simCount) || 1);
    marginSum += finalNet * ((Number(p.marginPct) || 0) / 100);
    return {
      productId: p.id,
      sku: p.sku,
      name: p.name,
      unit: p.unit,
      qty,
      unitPrice,
      discountPct: lineDisc,
      vatRate,
      lineNet: Math.round(finalNet * 100) / 100,
      lineVat: Math.round(vat * 100) / 100,
      lineGross: Math.round(gross * 100) / 100,
      isPosm: Boolean(p.isPosm),
    };
  }).filter(Boolean);

  const commission = totalNet * commRate;
  const avgMarginPct = totalNet > 0 ? (marginSum / totalNet) * 100 : 0;

  return {
    lines,
    itemCount: lines.reduce((s, l) => s + l.qty, 0),
    subtotalNet: Math.round(subtotalNet * 100) / 100,
    discountAmount: Math.round((subtotalNet - totalNet) * 100) / 100,
    globalDisc,
    totalNet: Math.round(totalNet * 100) / 100,
    totalVat: Math.round(totalVat * 100) / 100,
    totalGross: Math.round((totalNet + totalVat) * 100) / 100,
    commission: Math.round(commission * 100) / 100,
    totalBonus: Math.round(totalBonus * 100) / 100,
    totalRepIncome: Math.round((commission + totalBonus) * 100) / 100,
    simUnits,
    avgMarginPct,
  };
}

export function checkoutCartAsOrder() {
  const totals = computeCartTotals();
  if (!cart.clientId || !totals.lines.length) return null;
  const summary = totals.lines.slice(0, 3).map((l) => `${l.qty}× ${l.sku}`).join(', ')
    + (totals.lines.length > 3 ? ` (+${totals.lines.length - 3})` : '');
  const order = saveOrder({
    clientId: cart.clientId,
    date: todayISO(),
    valueNet: totals.totalNet,
    valueGross: totals.totalGross,
    discountPct: totals.globalDisc,
    paymentDays: Number(cart.paymentDays) || 14,
    simUnits: totals.simUnits,
    status: 'new',
    source: 'visit',
    note: cart.note ? `${cart.note} · ${summary}` : summary,
    items: totals.lines,
  });
  cart = createEmptyCart(cart.clientId);
  return order;
}

export function checkoutCartAsDeal(title = '') {
  const totals = computeCartTotals();
  if (!cart.clientId || !totals.lines.length) return null;
  const c = getClient(cart.clientId);
  const deal = saveDeal({
    clientId: cart.clientId,
    title: title || `Oferta z katalogu — ${c?.name || 'klient'} (${totals.lines.length} poz.)`,
    value: totals.totalNet,
    stage: 'quote',
    probability: 50,
    expectedClose: addDays(todayISO(), Number(cart.validDays) || 14),
    notes: [
      cart.note,
      `Pozycje: ${totals.lines.map((l) => `${l.qty} ${l.unit} ${l.name}`).join('; ')}`,
      totals.globalDisc ? `Rabat globalny: ${totals.globalDisc}%` : '',
    ].filter(Boolean).join(' | '),
    items: totals.lines,
  });
  cart = createEmptyCart(cart.clientId);
  return deal;
}

/* --------------------------------------------------------------------------
   Akcje — audyt POSM / Perfect Store, bagażnik, konkurencja, kampanie
   -------------------------------------------------------------------------- */

export function saveAudit(data) {
  const dom = getActiveDomain();
  const checks = data.checks || {};
  const maxW = dom.checklist.reduce((s, item) => s + item.weight, 0) || 100;
  const gotW = dom.checklist.reduce((s, item) => s + (checks[item.id] ? item.weight : 0), 0);
  const score = Math.round((gotW / maxW) * 100);

  const audit = {
    id: uid('aud'),
    clientId: data.clientId,
    visitId: data.visitId || null,
    date: data.date || todayISO(),
    score,
    checks,
    oosIds: Array.isArray(data.oosIds) ? data.oosIds : [],
    lowStockIds: Array.isArray(data.lowStockIds) ? data.lowStockIds : [],
    posmIssued: data.posmIssued || {},
    simActivations: Math.max(0, Number(data.simActivations) || 0),
    competitorBrand: data.competitorBrand || '',
    competitorNote: data.competitorNote || '',
    photoDataUrl: data.photoDataUrl || '',
    photoCaption: data.photoCaption || '',
    notes: data.notes || '',
    createdAt: new Date().toISOString(),
  };

  state.audits.unshift(audit);

  // Odejmij wydane POSM z bagażnika
  Object.entries(audit.posmIssued).forEach(([pid, qty]) => {
    const n = Math.max(0, Number(qty) || 0);
    if (!n) return;
    const item = state.posmStock.find((x) => x.id === pid);
    if (item) {
      item.qty = Math.max(0, item.qty - n);
      item.issuedTotal = (item.issuedTotal || 0) + n;
    }
  });

  // Powiąż wynik z wizytą i zaktualizuj datę kontaktu
  if (audit.visitId) {
    const v = state.visits.find((x) => x.id === audit.visitId);
    if (v) v.auditScore = score;
  }
  const c = getClient(audit.clientId);
  if (c && (!c.lastContactAt || audit.date >= c.lastContactAt)) {
    c.lastContactAt = audit.date;
  }

  // Jeśli dodano wpis konkurencji, zapisz go też w rejestrze konkurencji
  if (audit.competitorBrand && audit.competitorNote) {
    state.competitors.unshift({
      id: uid('cmp'),
      clientId: audit.clientId,
      date: audit.date,
      brand: audit.competitorBrand,
      activity: audit.competitorNote,
      priceInfo: data.competitorPrice || '',
      threat: data.competitorThreat || 'med',
      notes: 'Zapisano podczas audytu wizyty.',
    });
  }

  // Zaktualizuj postęp pierwszej kampanii jeśli podano aktywacje
  if (audit.simActivations > 0 && state.campaigns[0]) {
    state.campaigns[0].current = (Number(state.campaigns[0].current) || 0) + audit.simActivations;
  }

  logActivity(
    'audit',
    `Audyt ${c?.name || 'punktu'}: wynik ${score}%${audit.oosIds.length ? ` · ${audit.oosIds.length} braki OOS` : ''}`,
    audit.clientId,
  );
  commit('audit:add', { id: audit.id, score });
  return audit;
}

export function deleteAudit(id) {
  state.audits = state.audits.filter((a) => a.id !== id);
  commit('audit:delete', { id });
}

export function adjustPosmStock(id, delta) {
  const item = state.posmStock.find((x) => x.id === id);
  if (!item) return;
  item.qty = Math.max(0, (Number(item.qty) || 0) + Number(delta));
  if (delta < 0) item.issuedTotal = (Number(item.issuedTotal) || 0) + Math.abs(Number(delta));
  commit('posm:update', { id });
}

export function addPosmItem(name, qty = 10, minQty = 4, unit = 'szt.') {
  const item = {
    id: uid('posm'),
    name: String(name || 'Materiał POSM').trim(),
    unit: String(unit || 'szt.').trim(),
    qty: Math.max(0, Number(qty) || 0),
    minQty: Math.max(0, Number(minQty) || 0),
    issuedTotal: 0,
  };
  state.posmStock.push(item);
  commit('posm:add', { id: item.id });
  return item;
}

export function saveCompetitor(data, id = null) {
  if (id) {
    const x = state.competitors.find((c) => c.id === id);
    if (!x) return null;
    Object.assign(x, data);
    commit('competitor:update', { id });
    return x;
  }
  const item = {
    id: uid('co'),
    clientId: data.clientId || null,
    date: data.date || todayISO(),
    brand: data.brand || getActiveDomain().competitorBrands[0] || 'Konkurent',
    activity: data.activity || '',
    priceInfo: data.priceInfo || '',
    threat: data.threat || 'med',
    notes: data.notes || '',
  };
  state.competitors.unshift(item);
  logActivity('competitor', `Konkurencja (${item.brand}): ${item.activity}`, item.clientId);
  commit('competitor:add', { id: item.id });
  return item;
}

export function deleteCompetitor(id) {
  state.competitors = state.competitors.filter((c) => c.id !== id);
  commit('competitor:delete', { id });
}

export function bumpCampaign(id, delta = 1) {
  const cmp = state.campaigns.find((c) => c.id === id);
  if (!cmp) return;
  cmp.current = Math.max(0, (Number(cmp.current) || 0) + Number(delta));
  commit('campaign:update', { id });
}

/* --------------------------------------------------------------------------
   Akcje — kilometrówka 2026 i koszty delegacji
   -------------------------------------------------------------------------- */

export function saveExpense(data, id = null) {
  const isMileage = data.category === 'mileage';
  const km = isMileage ? Math.max(0, Number(data.km) || 0) : 0;
  const rate = isMileage ? (Number(data.ratePerKm) || Number(state.settings.mileageRate) || 1.15) : 0;
  const amount = isMileage
    ? Math.round(km * rate * 100) / 100
    : Math.max(0, Math.round((Number(data.amount) || 0) * 100) / 100);

  if (id) {
    const ex = state.expenses.find((x) => x.id === id);
    if (!ex) return null;
    Object.assign(ex, data, { km, ratePerKm: rate, amount });
    commit('expense:update', { id });
    return ex;
  }
  const ex = {
    id: uid('exp'),
    date: data.date || todayISO(),
    category: data.category || 'mileage',
    title: data.title || 'Przejazd służbowy',
    km,
    ratePerKm: rate,
    amount,
    clientId: data.clientId || null,
    notes: data.notes || '',
  };
  state.expenses.unshift(ex);
  commit('expense:add', { id: ex.id });
  return ex;
}

export function deleteExpense(id) {
  state.expenses = state.expenses.filter((x) => x.id !== id);
  commit('expense:delete', { id });
}

/* --------------------------------------------------------------------------
   Akcje — zamówienia
   -------------------------------------------------------------------------- */

function nextOrderNumber(dateISO) {
  const mk = monthKey(dateISO).replace('-', '/');
  const prefix = `ZAM/${mk}/`;
  let max = 0;
  state.orders.forEach((o) => {
    if (o.number && o.number.startsWith(prefix)) {
      const n = parseInt(o.number.slice(prefix.length), 10);
      if (!Number.isNaN(n) && n > max) max = n;
    }
  });
  return `${prefix}${String(max + 1).padStart(3, '0')}`;
}

export function saveOrder(data, idOrOpts = null, maybeOpts = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : null;
  const opts = (typeof idOrOpts === 'object' && idOrOpts !== null) ? idOrOpts : maybeOpts;
  if (id) {
    const o = state.orders.find((x) => x.id === id);
    if (!o) return null;
    Object.assign(o, data, {
      valueNet: Number(data.valueNet) || 0,
      simUnits: Number(data.simUnits ?? o.simUnits) || 0,
    });
    if (!opts.silent) commit('order:update', { id });
    return o;
  }
  const date = data.date || todayISO();
  const o = {
    id: uid('ord'),
    number: data.number || nextOrderNumber(date),
    clientId: data.clientId || '',
    date,
    valueNet: Number(data.valueNet) || 0,
    valueGross: data.valueGross != null ? Number(data.valueGross) : Math.round((Number(data.valueNet) || 0) * 1.23 * 100) / 100,
    discountPct: Number(data.discountPct) || 0,
    paymentDays: Number(data.paymentDays) || 14,
    simUnits: Number(data.simUnits) || 0,
    status: data.status || 'new',
    source: data.source || 'visit',
    visitId: data.visitId || null,
    dealId: data.dealId || null,
    note: data.note || '',
    items: Array.isArray(data.items) ? data.items : [],
    createdAt: new Date().toISOString(),
  };
  state.orders.unshift(o);
  const c = getClient(o.clientId);
  if (c && c.status === 'prospect') c.status = 'active';
  logActivity('order', `Zamówienie ${formatPLN(o.valueNet)} — ${c?.name || 'klient'}`, o.clientId);
  if (!opts.silent) commit('order:add', { id: o.id });
  return o;
}

export function deleteOrder(id) {
  state.orders = state.orders.filter((o) => o.id !== id);
  commit('order:delete', { id });
}

/* --------------------------------------------------------------------------
   Akcje — lejek i oferty
   -------------------------------------------------------------------------- */

export function saveDeal(data, idOrOpts = null, maybeOpts = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : null;
  const opts = (typeof idOrOpts === 'object' && idOrOpts !== null) ? idOrOpts : maybeOpts;
  const now = new Date().toISOString();
  if (id) {
    const d = state.deals.find((x) => x.id === id);
    if (!d) return null;
    Object.assign(d, data, {
      value: Number(data.value ?? d.value) || 0,
      probability: Number(data.probability ?? d.probability) || 0,
      updatedAt: now,
    });
    if (!opts.silent) commit('deal:update', { id });
    return d;
  }
  const stage = data.stage || 'lead';
  const d = {
    id: uid('deal'),
    clientId: data.clientId || '',
    title: data.title || 'Nowa szansa sprzedażowa',
    value: Number(data.value) || 0,
    stage,
    probability: data.probability != null ? Number(data.probability) : stageInfo(stage).probability,
    expectedClose: data.expectedClose || addDays(todayISO(), 14),
    createdAt: now,
    updatedAt: now,
    notes: data.notes || '',
    lostReason: data.lostReason || '',
    items: Array.isArray(data.items) ? data.items : [],
  };
  state.deals.unshift(d);
  logActivity('deal_stage', `Nowa szansa: ${d.title} (${formatPLN(d.value)})`, d.clientId);
  if (!opts.silent) commit('deal:add', { id: d.id });
  return d;
}

export function moveDeal(id, stage, lostReason = '') {
  const d = state.deals.find((x) => x.id === id);
  if (!d || d.stage === stage) return d;
  d.stage = stage;
  d.probability = stageInfo(stage).probability;
  d.updatedAt = new Date().toISOString();
  if (stage === 'lost') d.lostReason = lostReason || d.lostReason || 'Brak podanego powodu';
  const c = getClient(d.clientId);
  logActivity('deal_stage', `${d.title} (${c?.name || 'klient'}) → ${stageInfo(stage).label}`, d.clientId);
  commit('deal:move', { id, stage });
  return d;
}

export function deleteDeal(id) {
  state.deals = state.deals.filter((d) => d.id !== id);
  commit('deal:delete', { id });
}

/* --------------------------------------------------------------------------
   Akcje — zadania i follow-upy
   -------------------------------------------------------------------------- */

export function saveTask(data, idOrOpts = null, maybeOpts = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : null;
  const opts = (typeof idOrOpts === 'object' && idOrOpts !== null) ? idOrOpts : maybeOpts;
  if (id) {
    const t = state.tasks.find((x) => x.id === id);
    if (!t) return null;
    Object.assign(t, data);
    if (!opts.silent) commit('task:update', { id });
    return t;
  }
  const t = {
    id: uid('tsk'),
    title: data.title || 'Nowe zadanie',
    type: data.type || 'call',
    clientId: data.clientId || null,
    dealId: data.dealId || null,
    dueDate: data.dueDate || todayISO(),
    dueTime: data.dueTime || '',
    priority: data.priority || 'medium',
    done: false,
    doneAt: null,
    createdAt: new Date().toISOString(),
    notes: data.notes || '',
  };
  state.tasks.unshift(t);
  if (!opts.silent) commit('task:add', { id: t.id });
  return t;
}

export function toggleTask(id) {
  const t = state.tasks.find((x) => x.id === id);
  if (!t) return;
  t.done = !t.done;
  t.doneAt = t.done ? new Date().toISOString() : null;
  if (t.done) logActivity('task_done', `Wykonano zadanie: ${t.title}`, t.clientId);
  commit('task:toggle', { id, done: t.done });
}

export function deleteTask(id) {
  state.tasks = state.tasks.filter((t) => t.id !== id);
  commit('task:delete', { id });
}

/* Synchronizacja między kartami przeglądarki */
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === ACTIVE_DOMAIN_KEY && e.newValue && DOMAINS[e.newValue]) {
      activeDomainId = e.newValue;
      state = loadDomainState(activeDomainId);
      rebuildIndex();
      applyDocumentAttributes();
      listeners.forEach((fn) => fn(state, { type: 'external', detail: {}, saved: true }));
      return;
    }
    if (e.key !== domainKey(activeDomainId) || !e.newValue) return;
    try {
      const parsed = JSON.parse(e.newValue);
      if (isValidBaseState(parsed)) {
        state = normalizeState(parsed, activeDomainId);
        rebuildIndex();
        applyDocumentAttributes();
        listeners.forEach((fn) => fn(state, { type: 'external', detail: {}, saved: true }));
      }
    } catch { /* ignore */ }
  });
}
