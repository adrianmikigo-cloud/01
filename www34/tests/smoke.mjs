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
check(swSrc.includes("handlowiec-pro-www34-v3"), 'zmiana planera podbija wersję cache Service Workera');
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

const autoSlots = utils.buildAutoVisitSchedule(
  ['Adres 1', '', 'Adres 2', 'Adres 3', 'Adres 4', 'Adres 5'],
  { startTime: '09:00', durationMin: 45, travelBufferMin: 20 },
);
check(autoSlots.length === 5, 'planer pomija puste wiersze i tworzy 5 terminów');
check(autoSlots.map((slot) => slot.time).join(',') === '09:00,10:05,11:10,12:15,13:20', 'planer automatycznie rozstawia wizyty z buforem dojazdu');
check(autoSlots[4].endTime === '14:05', 'planer pokazuje godzinę zakończenia ostatniej wizyty');
let scheduleOverflowRejected = false;
try {
  utils.buildAutoVisitSchedule(['Adres 1', 'Adres 2'], { startTime: '23:00', durationMin: 60, travelBufferMin: 20 });
} catch (error) {
  scheduleOverflowRejected = error instanceof RangeError;
}
check(scheduleOverflowRejected, 'planer odrzuca serię, która wykracza poza koniec dnia');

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

section('4a. Planowanie serii adresów i automatyczne sloty');
await navigate('#/trasa');
main.querySelector('[data-act="bulk-plan"]')?.click();
const bulkForm = document.querySelector('#bulk-route-form');
check(Boolean(bulkForm), 'przycisk „Zaplanuj serię” otwiera planer adresów');
if (bulkForm) {
  const batchDate = utils.addDays(utils.todayISO(), 30);
  bulkForm.elements.addresses.value = [1, 2, 3, 4, 5].map((n) => `Testowa ${n}, 00-00${n} Nowe Miasto`).join('\n');
  bulkForm.elements.date.value = batchDate;
  bulkForm.elements.startTime.value = '09:00';
  bulkForm.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  check(document.querySelector('#br-preview')?.textContent.includes('13:20'), 'podgląd pokazuje automatyczne terminy dla pięciu adresów');
  bulkForm.dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }));
  const plannedBatch = store.getVisitsByDate(batchDate);
  check(plannedBatch.length === 5, `zapisano pięć przystanków (jest ${plannedBatch.length})`);
  check(plannedBatch.map((visit) => visit.time).join(',') === '09:00,10:05,11:10,12:15,13:20', 'zapisane przystanki dostały kolejne automatyczne godziny');
  check(plannedBatch.every((visit) => visit.address && !visit.clientId), 'ręcznie wklejone adresy są przechowane jako przystanki bez klienta');
  await navigate('#/trasa');
  const routeDate = main.querySelector('#route-date-pick');
  routeDate.value = batchDate;
  routeDate.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  check(main.textContent.includes('Przystanek 1') && main.textContent.includes('Testowa 5'), 'widok trasy czytelnie pokazuje zapisane adresy niezależne od klienta');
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
