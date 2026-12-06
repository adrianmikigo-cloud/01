/* ==========================================================================
   www34 — Stan aplikacji, trwałość w localStorage, selektory i akcje
   ========================================================================== */

import { createSeedState, createEmptyState } from './seed.js';
import {
  addDays, diffDays, formatPLN, monthKey, todayISO, uid,
} from './utils.js';

const STORAGE_KEY = 'www34.salesrep.v1';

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

const listeners = new Set();
let state = loadState();
let clientsMap = new Map();
rebuildIndex();

function isValidState(s) {
  return Boolean(
    s && typeof s === 'object'
    && s.settings && typeof s.settings === 'object'
    && Array.isArray(s.clients) && Array.isArray(s.visits)
    && Array.isArray(s.deals) && Array.isArray(s.orders)
    && Array.isArray(s.tasks) && Array.isArray(s.activities),
  );
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (isValidState(parsed)) return parsed;
    }
  } catch (err) {
    console.warn('[www34] Nie udało się odczytać localStorage:', err);
  }
  const seed = createSeedState();
  persist(seed);
  return seed;
}

function persist(s = state) {
  s.meta = s.meta || {};
  s.meta.updatedAt = new Date().toISOString();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    return true;
  } catch (err) {
    console.warn('[www34] Zapis w localStorage nie powiódł się:', err);
    return false;
  }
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

export function getClientsMap() {
  return clientsMap;
}

export function getClient(id) {
  return clientsMap.get(id) || null;
}

export function clientName(id) {
  return clientsMap.get(id)?.name || 'Klient usunięty / nieznany';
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
  if (state.activities.length > 300) state.activities.length = 300;
}

/* --------------------------------------------------------------------------
   Selektory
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
    .filter((v) => v.status === 'planned' && (v.date > today || (v.date === today)))
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))[0] || null;
}

export function getMonthStats(monthISO = todayISO()) {
  const mk = monthKey(monthISO);
  const orders = state.orders.filter((o) => o.date.startsWith(mk) && o.status !== 'cancelled');
  const sales = orders.reduce((sum, o) => sum + (Number(o.valueNet) || 0), 0);
  const target = Number(state.settings.monthlyTarget) || 0;
  const pct = target > 0 ? (sales / target) * 100 : 0;
  const commission = sales * ((Number(state.settings.commissionRate) || 0) / 100);

  const monthVisits = state.visits.filter((v) => v.date.startsWith(mk));
  const visitsDone = monthVisits.filter((v) => v.status === 'done');
  const withOrder = visitsDone.filter((v) => v.report?.outcome === 'order').length;

  const openDeals = state.deals.filter((d) => !['won', 'lost'].includes(d.stage));
  const openPipeline = openDeals.reduce((s, d) => s + (Number(d.value) || 0), 0);
  const weightedPipeline = openDeals.reduce((s, d) => s + ((Number(d.value) || 0) * (Number(d.probability) || 0)) / 100, 0);

  return {
    monthKey: mk,
    sales,
    ordersCount: orders.length,
    target,
    pct,
    commission,
    visitsTotal: monthVisits.length,
    visitsDone: visitsDone.length,
    visitsPlanned: monthVisits.filter((v) => v.status === 'planned' || v.status === 'in_progress').length,
    visitConversion: visitsDone.length ? (withOrder / visitsDone.length) * 100 : 0,
    openDealsCount: openDeals.length,
    openPipeline,
    weightedPipeline,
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
  return {
    ordersCount: orders.length,
    totalSales,
    monthSales,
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
  };
}

export function getClientTimeline(clientId, limit = 30) {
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
        v.report.nextStep ? `Następny krok: ${v.report.nextStep}${v.report.nextDate ? ` (${v.report.nextDate})` : ''}` : '',
      ].filter(Boolean).join(' · '),
      refId: v.id,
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
  if (patch.theme) document.documentElement.setAttribute('data-theme', patch.theme);
  if (patch.accent) document.documentElement.setAttribute('data-accent', patch.accent);
  commit('settings');
}

export function resetDemo() {
  const { theme, accent } = state.settings;
  state = createSeedState();
  state.settings.theme = theme;
  state.settings.accent = accent;
  commit('reset');
}

export function clearAllData() {
  state = createEmptyState(state.settings);
  commit('clear');
}

export function exportJSON() {
  return JSON.stringify(state, null, 2);
}

export function importJSON(jsonText) {
  const parsed = JSON.parse(jsonText);
  if (!isValidState(parsed)) {
    throw new Error('Plik nie ma struktury kopii zapasowej pulpitu (www34).');
  }
  parsed.version = 1;
  state = parsed;
  if (state.settings.theme) document.documentElement.setAttribute('data-theme', state.settings.theme);
  if (state.settings.accent) document.documentElement.setAttribute('data-accent', state.settings.accent);
  commit('import');
}

/* --------------------------------------------------------------------------
   Akcje — klienci
   -------------------------------------------------------------------------- */

export function saveClient(data, id = null) {
  const today = todayISO();
  if (id) {
    const c = getClient(id);
    if (!c) return null;
    Object.assign(c, data);
    commit('client:update', { id });
    return c;
  }
  const c = {
    id: uid('cli'),
    name: '', nip: '', segment: 'B', status: 'prospect', industry: '',
    city: '', street: '', postal: '', phone: '', email: '',
    contactPerson: '', contactRole: '', notes: '',
    lastContactAt: null,
    createdAt: new Date().toISOString(),
    ...data,
  };
  state.clients.unshift(c);
  logActivity('client_added', `Dodano klienta: ${c.name}`, c.id);
  if (!c.lastContactAt) c.lastContactAt = c.status === 'active' ? today : null;
  commit('client:add', { id: c.id });
  return c;
}

export function deleteClient(id) {
  const hasOrders = state.orders.some((o) => o.clientId === id);
  if (hasOrders) {
    return { ok: false, reason: 'Klient ma powiązane zamówienia. Zmień jego status na „Uśpiony”, aby zachować historię sprzedaży.' };
  }
  state.clients = state.clients.filter((c) => c.id !== id);
  state.visits = state.visits.filter((v) => v.clientId !== id);
  state.deals = state.deals.filter((d) => d.clientId !== id);
  state.tasks = state.tasks.filter((t) => t.clientId !== id);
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
   Akcje — wizyty i trasa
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
    durationMin: 45,
    clientId: '',
    purpose: 'Spotkanie handlowe',
    status: 'planned',
    checkInAt: null,
    checkOutAt: null,
    km: null,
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
    // Przy identycznej godzinie zmieniamy kolejność w obrębie tego samego slotu
    dayVisits.forEach((item, i) => { item.order = i; });
    const tmpOrder = v.order;
    v.order = swap.order;
    swap.order = tmpOrder;
  }
  commit('visit:reorder', { id });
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
    Object.assign(o, data, { valueNet: Number(data.valueNet) || 0 });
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
    status: data.status || 'new',
    source: data.source || 'visit',
    visitId: data.visitId || null,
    dealId: data.dealId || null,
    note: data.note || '',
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
    if (e.key !== STORAGE_KEY || !e.newValue) return;
    try {
      const parsed = JSON.parse(e.newValue);
      if (isValidState(parsed)) {
        state = parsed;
        rebuildIndex();
        listeners.forEach((fn) => fn(state, { type: 'external', detail: {}, saved: true }));
      }
    } catch {
      /* ignoruj uszkodzone wpisy z innych kart */
    }
  });
}
