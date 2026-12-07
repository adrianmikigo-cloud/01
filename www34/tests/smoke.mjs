/* ==========================================================================
   www34 — Rozbudowany test integracyjny i audyt statyczny (jsdom, ESM)
   Uruchomienie: cd www34 && npm install && npm test
   ========================================================================== */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

let passed = 0;
let failed = 0;
const failures = [];

function check(cond, msg) {
  if (cond) {
    passed += 1;
  } else {
    failed += 1;
    failures.push(msg);
    console.error(`  [FAIL] ${msg}`);
  }
}

function section(name) {
  console.log(`\n▸ ${name}`);
}

const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

/* --------------------------------------------------------------------------
   1. Audyt statyczny: pliki, ikony SVG, CSS, Service Worker, ścieżki względne
   -------------------------------------------------------------------------- */
section('1. Audyt statyczny (HTML, CSS, SVG sprite, SW, brak localhost)');

const html = read('index.html');
check(html.includes('lang="pl"'), 'index.html ma lang="pl"');
check(html.includes('data-accent="plus"'), 'domyślny akcent to "plus"');
check(html.includes('data-domain="plus-retail"'), 'domyślna dziedzina to "plus-retail"');
check(html.includes('manifest.webmanifest'), 'podpięty manifest PWA');
check(html.includes('js/early.js'), 'podpięty skrypt pre-paint early.js');

const symbolIds = new Set([...html.matchAll(/<symbol\s+id="i-([^"]+)"/g)].map((m) => m[1]));
check(symbolIds.size >= 60, `sprite SVG ma >= 60 symboli (jest ${symbolIds.size})`);

const collectFiles = (dir, ext) => {
  const out = [];
  for (const entry of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const rel = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectFiles(rel, ext));
    else if (entry.name.endsWith(ext)) out.push(rel);
  }
  return out;
};

const jsFiles = collectFiles('js', '.js');
const cssFiles = collectFiles('css', '.css');

// Sprawdzenie wszystkich ikon SVG w HTML i JS
const htmlRefs = [...html.matchAll(/href="#i-([^"]+)"/g)].map((m) => m[1]);
for (const ref of htmlRefs) {
  check(symbolIds.has(ref), `HTML używa zdefiniowanej ikony #i-${ref}`);
}

for (const jf of jsFiles) {
  const src = read(jf);
  check(!/https?:\/\/(localhost|127\.0\.0\.1)/.test(src), `${jf}: brak hardcoded localhost`);
  for (const m of src.matchAll(/\bicon\(\s*'([a-z0-9-]+)'/g)) {
    check(symbolIds.has(m[1]), `${jf}: icon('${m[1]}') istnieje w sprite SVG`);
  }
}

// Kontrola CSS: bilans nawiasów, brak transition: all, brak hardcoded localhost
for (const cf of cssFiles) {
  const src = read(cf);
  const opens = (src.match(/\{/g) || []).length;
  const closes = (src.match(/\}/g) || []).length;
  check(opens === closes, `${cf}: zbalansowane nawiasy klamrowe (${opens} == ${closes})`);
  check(!/transition\s*:[^;]*\ball\b/i.test(src), `${cf}: brak zakazanego transition: all`);
  check(!/https?:\/\/(localhost|127\.0\.0\.1)/.test(src), `${cf}: brak hardcoded localhost`);
}

// Service Worker — wszystkie pliki w ASSETS istnieją w www34/
const swSrc = read('sw.js');
const swAssets = [...swSrc.matchAll(/'\.\/([^']*)'/g)].map((m) => m[1]).filter(Boolean);
check(swAssets.length >= 20, `sw.js cachuje >= 20 zasobów (jest ${swAssets.length})`);
for (const asset of swAssets) {
  check(fs.existsSync(path.join(ROOT, asset)), `sw.js zasób istnieje: ./${asset}`);
}

// Manifest JSON poprawny
const manifest = JSON.parse(read('manifest.webmanifest'));
check(manifest.start_url === './' && manifest.scope === './', 'manifest ma względne start_url i scope');

/* --------------------------------------------------------------------------
   2. Środowisko jsdom + mocki
   -------------------------------------------------------------------------- */
const dom = new JSDOM(html, {
  url: 'https://example.test/www34/#/pulpit',
  pretendToBeVisual: true,
});

const consoleErrors = [];
const origErr = console.error;
console.error = (...args) => {
  const msg = args.map(String).join(' ');
  if (!msg.includes('[FAIL]')) consoleErrors.push(msg);
  origErr(...args);
};

globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.localStorage = dom.window.localStorage;
globalThis.location = dom.window.location;
globalThis.history = dom.window.history;
Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.Element = dom.window.Element;
globalThis.Node = dom.window.Node;
globalThis.Event = dom.window.Event;
globalThis.CustomEvent = dom.window.CustomEvent;
globalThis.KeyboardEvent = dom.window.KeyboardEvent;
globalThis.FormData = dom.window.FormData;
globalThis.URLSearchParams = dom.window.URLSearchParams;
globalThis.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 0);
globalThis.cancelAnimationFrame = (id) => clearTimeout(id);
globalThis.window.print = () => {};
globalThis.window.scrollTo = () => {};
globalThis.window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
dom.window.Element.prototype.scrollIntoView = () => {};
globalThis.URL.createObjectURL = () => 'blob:mock';
globalThis.URL.revokeObjectURL = () => {};

// Uruchomienie early.js
dom.window.eval(read('js/early.js'));
check(!document.documentElement.classList.contains('no-js'), 'early.js usuwa klasę .no-js');
check(document.documentElement.getAttribute('data-domain') === 'plus-retail', 'early.js ustawia domyślnie data-domain="plus-retail"');

/* --------------------------------------------------------------------------
   3. Import modułów ES (domains, utils, store, app)
   -------------------------------------------------------------------------- */
const domains = await import('../js/domains.js');
const utils = await import('../js/utils.js');
const store = await import('../js/store.js');
const forms = await import('../js/forms.js');

section('2. Testy jednostkowe 6 dziedzin i generatorów DEMO');
check(domains.DOMAIN_LIST.length === 6, `dokładnie 6 dziedzin (jest ${domains.DOMAIN_LIST.length})`);
for (const d of domains.DOMAIN_LIST) {
  check(symbolIds.has(d.icon), `dziedzina ${d.id}: ikona '${d.icon}' istnieje w SVG sprite`);
  const wSum = d.checklist.reduce((s, i) => s + i.weight, 0);
  check(wSum === 100, `dziedzina ${d.id}: suma wag checklisty = 100 (jest ${wSum})`);
  const seed = domains.createDomainSeedState(d.id);
  check(seed.clients.length >= 3, `dziedzina ${d.id}: ma >= 3 klientów DEMO (${seed.clients.length})`);
  check(seed.products.length >= 5, `dziedzina ${d.id}: ma >= 5 SKU DEMO (${seed.products.length})`);
  check(seed.orders.length >= 6, `dziedzina ${d.id}: ma >= 6 zamówień DEMO z historią (${seed.orders.length})`);
  check(seed.posmStock.length >= 2, `dziedzina ${d.id}: ma pozycje w bagażniku POSM (${seed.posmStock.length})`);
  check(seed.clients.every((c) => typeof c.lat === 'number' && typeof c.lng === 'number'), `dziedzina ${d.id}: wszyscy klienci mają GPS`);
}

// Weryfikacja kluczowych danych Plus 2026
const plusSeed = domains.createDomainSeedState('plus-retail');
check(plusSeed.products.length >= 14, `plus-retail ma >= 14 SKU (${plusSeed.products.length})`);
check(plusSeed.products.some((p) => /10 GB|1 zł/i.test(`${p.name} ${p.promoText} ${p.description}`)), 'plus-retail zawiera ofertę 1 zł = 1 dzień i 10 GB');
check(plusSeed.products.some((p) => /Plush|Milion Giga/i.test(`${p.name} ${p.promoText}`)), 'plus-retail zawiera Plush Milion Giga');
check(plusSeed.products.some((p) => /3G/i.test(`${p.name} ${p.description}`)), 'plus-retail zawiera wymianę 3G→LTE/5G');

section('3. Testy utils.js (kilometrówka 2026, TSP, NIP, XSS, poprawiony .ics z Map)');
check(utils.MILEAGE_RATES_2026.find((r) => r.id === 'car_over_900')?.rate === 1.15, 'stawka >900 cm³ = 1.15 zł/km');
check(utils.MILEAGE_RATES_2026.find((r) => r.id === 'car_to_900')?.rate === 0.89, 'stawka <=900 cm³ = 0.89 zł/km');
check(utils.MILEAGE_RATES_2026.find((r) => r.id === 'motorcycle')?.rate === 0.69, 'stawka motocykl = 0.69 zł/km');
check(utils.MILEAGE_RATES_2026.find((r) => r.id === 'moped')?.rate === 0.42, 'stawka motorower = 0.42 zł/km');

const modals = await import('../js/modals.js');
const nipForm = document.createElement('form');
nipForm.innerHTML = '<div class="field"><input name="nip" data-nip="true" value="5261040828"><span class="field__error"></span></div>';
check(modals.validateForm(nipForm) === true, 'poprawny 10-cyfrowy NIP (5261040828) przechodzi walidację');
nipForm.querySelector('input').value = '12345';
check(modals.validateForm(nipForm) === false, 'zbyt krótki NIP jest odrzucany');
check(!utils.escapeHtml('<img src=x onerror=alert(1)>').includes('<img'), 'escapeHtml blokuje wstrzyknięcie HTML');

// Regresja błędu visitsToICS z Map!
const testMap = new Map([['c1', { id: 'c1', name: 'Delikatesy Bursztyn', street: 'ul. Długa 10', postal: '80-827', city: 'Gdańsk', contactPerson: 'Jan Kowalski', phone: '500600700' }]]);
const ics = utils.visitsToICS([{ id: 'v1', clientId: 'c1', date: utils.todayISO(), time: '10:00', durationMin: 30, purpose: 'Audyt POSM' }], testMap, 'Plus');
check(ics.includes('Delikatesy Bursztyn'), 'visitsToICS poprawnie czyta nazwę klienta z ES Map');
check(ics.includes('ul. Długa 10'), 'visitsToICS zawiera adres klienta z ES Map');
check(ics.includes('BEGIN:VCALENDAR') && ics.includes('BEGIN:VALARM'), 'visitsToICS zwraca poprawny format iCalendar z alarmem');

// Test optymalizatora trasy GPS (Nearest-Neighbor)
const optMap = new Map([
  ['far', { lat: 53.96, lng: 18.53 }], // Starogard
  ['near', { lat: 54.36, lng: 18.63 }], // Gdańsk Wrzeszcz
  ['mid', { lat: 54.26, lng: 18.64 }], // Pruszcz
]);
const optRes = utils.optimizeRouteOrder(
  [{ id: '1', clientId: 'far' }, { id: '2', clientId: 'near' }, { id: '3', clientId: 'mid' }],
  optMap,
  { lat: 54.352, lng: 18.6466 },
);
check(optRes.ordered[0].clientId === 'near', 'TSP wybiera najpierw najbliższy punkt (Wrzeszcz)');
check(optRes.ordered[1].clientId === 'mid', 'TSP wybiera jako drugi punkt pośredni (Pruszcz)');
check(optRes.afterKm <= optRes.beforeKm, `TSP skraca lub zachowuje dystans (${optRes.beforeKm} -> ${optRes.afterKm} km)`);

/* --------------------------------------------------------------------------
   4. Uruchomienie pełnej aplikacji i render wszystkich 11 widoków
   -------------------------------------------------------------------------- */
section('4. Bootstrap app.js i render wszystkich 11 widoków');
await import('../js/app.js');

const main = document.getElementById('main-content');
check(main.innerHTML.trim().length > 1000, `pierwszy render #/pulpit bez hashchange (${main.innerHTML.length} znaków)`);

const waitTick = () => new Promise((r) => setTimeout(r, 15));
const navigate = async (hash) => {
  dom.window.location.hash = hash;
  dom.window.dispatchEvent(new dom.window.HashChangeEvent('hashchange'));
  await waitTick();
};

const routes = [
  'pulpit', 'trasa', 'audyt', 'mapa', 'zadania',
  'klienci', 'katalog', 'lejek', 'zamowienia', 'raporty', 'ustawienia',
];

for (const r of routes) {
  await navigate(`#/${r}`);
  check(main.innerHTML.trim().length > 200, `widok #/${r} wyrenderował treść (${main.innerHTML.length} znaków)`);
  check(!main.textContent.includes('NaN'), `widok #/${r} nie zawiera NaN`);
  check(!main.textContent.includes('undefined'), `widok #/${r} nie zawiera undefined`);
}

/* --------------------------------------------------------------------------
   5. Przełączanie dziedzin i niezależna persystencja localStorage
   -------------------------------------------------------------------------- */
section('5. Multi-dziedziny i niezależna persystencja localStorage');

const xssName = 'Sklep <script>alert(1)</script> Test';
const addedPlus = store.saveClient({ name: xssName, city: 'Gdańsk', segment: 'A', status: 'active' });
await navigate('#/klienci');
check(!main.querySelector('script'), 'brak wstrzykniętego <script> w tabeli klientów (XSS safe)');
check(main.textContent.includes('Sklep <script>alert(1)</script> Test'), 'escapowana nazwa widoczna jako tekst');

// Przełącz kolejno na każdą z pozostałych 5 dziedzin i sprawdź render pulpitu
for (const d of domains.DOMAIN_LIST.filter((x) => x.id !== 'plus-retail')) {
  store.switchDomain(d.id);
  await navigate('#/pulpit');
  check(document.documentElement.getAttribute('data-domain') === d.id, `data-domain ustawiony na ${d.id}`);
  check(!store.getState().clients.some((c) => c.id === addedPlus.id), `dziedzina ${d.id} jest odizolowana od plus-retail`);
  check(!main.textContent.includes('NaN'), `pulpit ${d.id} bez NaN`);
}

// Powrót do plus-retail — dodany klient musi być zachowany!
store.switchDomain('plus-retail');
check(store.getState().clients.some((c) => c.id === addedPlus.id), 'powrót do plus-retail zachowuje zapisanego klienta');

/* --------------------------------------------------------------------------
   6. Katalog SKU, koszyk z rabatem, zamówienie i podgląd oferty PDF A4
   -------------------------------------------------------------------------- */
section('6. Katalog SKU, koszyk, rabat, checkout i oferta PDF');

const firstClient = store.getState().clients[0];
const firstProd = store.getState().products.find((p) => p.priceNet > 0);
store.setCartMeta({ clientId: firstClient.id, discountPct: 10, paymentDays: 14, note: 'Test PDF' });
store.addToCart(firstProd.id, 4);
const totals = store.computeCartTotals();
check(totals.lines.length === 1, 'koszyk ma 1 pozycję');
check(totals.discountAmount > 0, `naliczono rabat 10% (${totals.discountAmount} zł)`);
check(totals.totalGross > totals.totalNet, 'kwota brutto > netto');

// Otwórz podgląd PDF A4
forms.openQuotePreviewModal({
  type: 'OFERTA HANDLOWA',
  number: 'OFE/TEST/001',
  date: utils.todayISO(),
  client: firstClient,
  lines: totals.lines,
  totalNet: totals.totalNet,
  totalVat: totals.totalVat,
  totalGross: totals.totalGross,
});
check(Boolean(document.querySelector('#printable-quote')), 'modal oferty PDF A4 (#printable-quote) wyrenderowany');
document.querySelector('[data-modal-close]')?.click();

const ordersBefore = store.getState().orders.length;
const createdOrd = store.checkoutCartAsOrder();
check(Boolean(createdOrd) && store.getState().orders.length === ordersBefore + 1, 'checkoutCartAsOrder tworzy nowe zamówienie');
check(store.getCart().items.length === 0, 'koszyk wyczyszczony po checkout');

/* --------------------------------------------------------------------------
   7. Audyt Perfect Store, odejmowanie POSM z bagażnika, OOS → koszyk, konkurencja
   -------------------------------------------------------------------------- */
section('7. Audyt POSM, Perfect Store Score, OOS -> sugerowane zamówienie');

const posmBefore = store.getState().posmStock[0];
const startPosmQty = posmBefore.qty;
const allChecks = Object.fromEntries(store.getActiveDomain().checklist.map((i) => [i.id, true]));
const savedAudit = store.saveAudit({
  clientId: firstClient.id,
  checks: allChecks,
  oosIds: [firstProd.id],
  posmIssued: { [posmBefore.id]: 2 },
  simActivations: 12,
  competitorBrand: 'Orange',
  competitorNote: 'Testowy stand przy kasie',
  notes: 'Pełna zgodność ze standardem Plus',
});
check(savedAudit.score === 100, `zaznaczenie wszystkich pkt daje 100% (jest ${savedAudit.score}%)`);
check(store.getState().posmStock[0].qty === Math.max(0, startPosmQty - 2), 'zapis audytu odejmuje wydane POSM z bagażnika');
check(store.getState().competitors[0].brand === 'Orange', 'obserwacja konkurencji z audytu trafia do rejestru konkurencji');

store.loadSuggestedOrderToCart(firstClient.id, savedAudit.oosIds);
check(store.getCart().items.length === 1 && store.getCart().items[0].productId === firstProd.id, 'OOS z audytu ładuje sugerowane zamówienie do koszyka');
store.clearCart();

/* --------------------------------------------------------------------------
   8. Mapa, auto-trasa, optymalizacja GPS i kilometrówka 2026
   -------------------------------------------------------------------------- */
section('8. Optymalizacja trasy GPS, auto-trasa i kilometrówka 2026');

const futureDate = utils.addDays(utils.todayISO(), 10);
const genCount = store.autoGenerateDayRoute(futureDate, 3);
check(genCount === 3, `autoGenerateDayRoute dodało 3 przystanki (jest ${genCount})`);
const optRun = store.applyOptimizedRoute(futureDate);
check(optRun.changed === true, 'applyOptimizedRoute optymalizuje zaplanowane przystanki');

const ex = store.saveExpense({ category: 'mileage', title: 'Test trasy 100 km', km: 100, ratePerKm: 1.15 });
check(ex.amount === 115, `kilometrówka 100 km × 1,15 zł = 115 zł (jest ${ex.amount})`);
const exSmall = store.saveExpense({ category: 'mileage', title: 'Małe auto 100 km', km: 100, ratePerKm: 0.89 });
check(exSmall.amount === 89, `kilometrówka 100 km × 0,89 zł = 89 zł (jest ${exSmall.amount})`);

/* --------------------------------------------------------------------------
   8b. Plan dnia trasy: harmonogram, diagnostyka, kopiowanie, tryb prowadzenia
   -------------------------------------------------------------------------- */

const routePlan = await import('../js/route-plan.js');
const planClients = new Map([
  ['px1', { id: 'px1', name: 'Sklep Poranny', city: 'Gdańsk', street: 'ul. A 1', postal: '80-001', lat: 54.36, lng: 18.60, meta: { hours: '06:00–21:00' } }],
  ['px2', { id: 'px2', name: 'Kiosk Nocny', city: 'Sopot', street: 'ul. B 2', postal: '81-001', lat: 54.52, lng: 18.53, meta: { hours: '22:00–23:00' } }],
]);
const home = { lat: 54.352, lng: 18.6466 };
const samplePlan = routePlan.buildDayPlan({
  visits: [
    { id: 'sv1', clientId: 'px1', time: '09:00', durationMin: 45, status: 'planned' },
    { id: 'sv2', clientId: 'px2', time: '09:30', durationMin: 30, status: 'planned' },
  ],
  clients: planClients,
  startCoords: home,
  plan: { dayStart: '08:00', dayEnd: '16:00', avgSpeedKmh: 42, returnToStart: true },
  mileageRate: 1.15,
});
check(samplePlan.stops.length === 2, 'buildDayPlan zwraca 2 przystanki');
check(samplePlan.stops[0].startMin >= routePlan.hmToMin('09:00'), 'harmonogram respektuje umówioną godzinę 09:00');
check(samplePlan.stops[0].legKm > 0, 'pierwszy odcinek ma policzone km z GPS');
check(samplePlan.totals.totalKm >= samplePlan.totals.routeKm, 'kilometrówka sumuje trasę i powrót do bazy');
check(samplePlan.totals.mileageCost > 0, 'koszt kilometrówki jest liczony wg stawki 1,15 zł/km');
check(samplePlan.stops[1].arriveAt === routePlan.minToHM(samplePlan.stops[1].arriveMin), 'godzina przyjazdu jest spójna z minutami');

const planIssues = routePlan.detectPlanIssues(samplePlan);
check(planIssues.some((i) => i.type === 'outside-hours'), 'diagnostyka wykrywa wizytę poza godzinami otwarcia');
check(planIssues.some((i) => i.type === 'overlap'), 'diagnostyka wykrywa nachodzące wizyty');

const cleanPlan = routePlan.buildDayPlan({
  visits: [{ id: 'cv1', clientId: 'px1', time: '10:00', durationMin: 30, status: 'planned' }],
  clients: planClients,
  startCoords: home,
  plan: { dayStart: '08:00', dayEnd: '18:00' },
});
check(routePlan.detectPlanIssues(cleanPlan).every((i) => i.severity === 'info'), 'poprawny plan nie generuje ostrzeżeń krytycznych');

check(routePlan.parseOpeningHours('06:30–21:00')?.open === 390, 'parseOpeningHours czyta godziny otwarcia');
check(routePlan.parseOpeningHours('całodobowy') === null, 'parseOpeningHours ignoruje punkty całodobowe');
check(routePlan.driveMinutesFor(42, 42) === 60, 'driveMinutesFor liczy 42 km / 42 km/h = 60 min');
check(routePlan.minToHM(1445) === '00:05', 'minToHM zawija północ');

// Optymalizacja NN + 2-opt (kilometrówka z powrotem do bazy)
const optOrder = routePlan.planOptimizedOrder(
  [
    { id: 'o1', clientId: 'px2', time: '09:00', status: 'planned', km: 20 },
    { id: 'o2', clientId: 'px1', time: '10:00', status: 'planned', km: 20 },
  ],
  planClients,
  home,
  { returnToStart: true },
);
check(optOrder.ordered[0].clientId === 'px1', '2-opt ustawia bliższy punkt jako pierwszy');
check(optOrder.afterKm <= optOrder.beforeKm, `optymalizacja nie wydłuża trasy (${optOrder.beforeKm} → ${optOrder.afterKm})`);

// Integracja ze store: plan dnia + kopiowanie trasy + przeliczenie godzin
const routeDate = utils.addDays(utils.todayISO(), 12);
const planBefore = store.getRoutePlan(routeDate);
check(planBefore.stops.length === 0, 'nowy dzień nie ma jeszcze przystanków');
store.autoGenerateDayRoute(routeDate, 3);
const planAfter = store.getRoutePlan(routeDate);
check(planAfter.stops.length === 3, 'getRoutePlan widzi wygenerowane 3 przystanki');
check(planAfter.totals.totalKm > 0, 'plan dnia wylicza dystans całej trasy');
check(Array.isArray(planAfter.issues), 'plan dnia zawiera listę problemów');

const targetDate = utils.addDays(routeDate, 1);
const copied = store.copyDayRoute(routeDate, targetDate);
check(copied === 3, `copyDayRoute kopiuje 3 przystanki (jest ${copied})`);
const copiedPlan = store.getRoutePlan(targetDate);
check(copiedPlan.stops.every((s) => s.status === 'planned'), 'kopiowane przystanki są zaplanowane');
check(copiedPlan.stops.filter((s) => s.status === 'done').length === 0, 'kopiowany dzień nie dziedziczy statusów');
check(store.copyDayRoute(routeDate, targetDate) === 0, 'ponowne kopiowanie nie duplikuje punktów');

const synced = store.syncDaySchedule(routeDate);
check(typeof synced.changed === 'number', 'syncDaySchedule zwraca liczbę zmian');
const timeBeforeShift = store.getRoutePlan(routeDate).stops[0].plannedStartMin;
const shifted = store.shiftDayTimes(routeDate, 15);
check(shifted === 3, `shiftDayTimes przesuwa 3 wizyty (jest ${shifted})`);
const afterShift = store.getRoutePlan(routeDate);
check(afterShift.stops[0].plannedStartMin === timeBeforeShift + 15, 'po przesunięciu pierwsza wizyta startuje dokładnie +15 min');
check(store.shiftDayTimes(routeDate, -15) === 3, 'shiftDayTimes potrafi też przesunąć dzień wcześniej');

const cancelDate = utils.addDays(routeDate, 2);
store.autoGenerateDayRoute(cancelDate, 2);
check(store.cancelDayVisits(cancelDate) === 2, 'cancelDayVisits odwołuje wszystkie wizyty dnia');
check(store.getRoutePlan(cancelDate).stops.length === 0, 'odwołane wizyty nie trafiają do planu dnia');
check(store.pruneCancelledVisits(cancelDate) === 2, 'pruneCancelledVisits usuwa odwołane wizyty');
check(store.getVisitsByDate(cancelDate).length === 0, 'po czyszczeniu dzień jest pusty');

// Zakończone wizyty nie zmieniają godziny ani przebiegu przy optymalizacji
const lockDate = utils.addDays(utils.todayISO(), 14);
const lockedVisit = store.saveVisit({ date: lockDate, time: '08:15', durationMin: 30, clientId: store.getState().clients[0].id, purpose: 'Lock test', status: 'done', km: 7.7 });
store.autoGenerateDayRoute(lockDate, 2);
store.applyOptimizedRoute(lockDate);
const lockedAfter = store.getState().visits.find((v) => v.id === lockedVisit.id);
check(lockedAfter.time === '08:15', 'optymalizacja nie zmienia godziny zakończonej wizyty');
check(lockedAfter.km === 7.7, 'optymalizacja nie nadpisuje rzeczywistego przebiegu zakończonej wizyty');

const timeValues = store.getRoutePlan(lockDate).stops.filter((x) => x.status === 'planned').map((x) => x.plannedStartMin);
check(timeValues.length === 2 && timeValues[0] < timeValues[1], 'po optymalizacji zaplanowane wizyty trzymają kolejność godzin');

// Widok trasy — wszystkie stany UI renderują się bez błędów
await navigate('#/trasa');
check(main.innerHTML.includes('day-strip'), 'widok trasy renderuje pasek dni');
check(main.innerHTML.includes('Diagnostyka planu') || main.innerHTML.includes('Plan dnia jest spójny'), 'widok trasy pokazuje diagnostykę planu');

const driveBtn = [...main.querySelectorAll('[data-act="toggle-driving"]')][0];
check(Boolean(driveBtn), 'przycisk trybu prowadzenia jest dostępny');
driveBtn.click();
await waitTick();
check(main.innerHTML.includes('driving-card') || main.innerHTML.includes('Trasa wykonana'), 'tryb prowadzenia pokazuje kartę następnego przystanku');

const filterButtons = [...main.querySelectorAll('[data-filter]')];
check(filterButtons.length >= 4, 'widok trasy ma 4 filtry przystanków');
filterButtons.find((b) => b.dataset.filter === 'done')?.click();
await waitTick();
check(!main.textContent.includes('NaN'), 'filtr „Zrobione” nie generuje NaN');

const autoplanBtn = main.querySelector('[data-day]');
autoplanBtn?.click();
await waitTick();
check(!main.textContent.includes('undefined'), 'zmiana dnia na pasku nie generuje „undefined”');

// Ustawienia planu dnia
store.updateSettings({ dayStart: '07:30', dayEnd: '16:30', avgSpeedKmh: 48, gapMin: 10, maxLegKm: 50, returnToStart: false, lateToleranceMin: 5 });
check(store.getRouteSettings().dayStart === '07:30', 'getRouteSettings czyta początek dnia z ustawień');
check(store.getRouteSettings().gapMin === 10, 'getRouteSettings czyta bufor między spotkaniami');
const planNoReturn = store.getRoutePlan(routeDate);
check(planNoReturn.totals.returnKm === 0, 'wyłączenie powrotu do bazy zeruje odcinek powrotny');
store.updateSettings({ returnToStart: true, dayStart: '08:30', dayEnd: '17:00', avgSpeedKmh: 42, gapMin: 0, maxLegKm: 35, lateToleranceMin: 10 });

/* --------------------------------------------------------------------------
   9. Motywy (3), akcenty (6), gęstości (3) i kopia zapasowa JSON
   -------------------------------------------------------------------------- */
section('9. Wygląd (3 motywy × 6 akcentów × 3 gęstości) + eksport/import JSON');

for (const th of ['light', 'dark', 'sun']) {
  store.updateSettings({ theme: th });
  check(document.documentElement.getAttribute('data-theme') === th, `motyw data-theme="${th}"`);
}
for (const ac of ['plus', 'cobalt', 'emerald', 'copper', 'violet', 'crimson']) {
  store.updateSettings({ accent: ac });
  check(document.documentElement.getAttribute('data-accent') === ac, `akcent data-accent="${ac}"`);
}
for (const dn of ['modern', 'compact', 'field']) {
  store.updateSettings({ density: dn });
  check(document.documentElement.getAttribute('data-density') === dn, `gęstość data-density="${dn}"`);
}

const backup = store.exportJSON();
store.clearAllData();
check(store.getState().clients.length === 0, 'clearAllData czyści listę klientów');
store.importJSON(backup);
check(store.getState().clients.length >= 12, 'importJSON przywraca klientów z kopii zapasowej');

// Modal wyboru dziedziny + paleta Ctrl+K
forms.openDomainSwitcherModal();
check(document.querySelectorAll('[data-pick-domain]').length === 6, 'modal wyboru dziedziny pokazuje 6 kart');
document.querySelector('[data-modal-close]')?.click();

document.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
check(Boolean(document.querySelector('#palette-input')), 'skrót Ctrl+K otwiera paletę poleceń');
document.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
check(!document.querySelector('#palette-input'), 'Escape zamyka paletę poleceń');

/* --------------------------------------------------------------------------
   Podsumowanie
   -------------------------------------------------------------------------- */
section('Podsumowanie');
check(consoleErrors.length === 0, `zero błędów console.error (jest ${consoleErrors.length})`);
if (consoleErrors.length) {
  consoleErrors.forEach((e) => console.error('  console.error:', e));
}

console.log(`\nWynik: ${passed} PASS, ${failed} FAIL (łącznie ${passed + failed} asercji).`);
process.exit(failed > 0 ? 1 : 0);
