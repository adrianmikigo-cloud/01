/**
 * www34 — Test integracyjny pulpitu przedstawiciela handlowego (jsdom + natywne ESM)
 * Uruchomienie: cd www34 && npm install && npm test
 */
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const APP_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let assertions = 0;
const origAssert = assert.strictEqual;
const countAssert = (...args) => { assertions += 1; return origAssert(...args); };

// 0. Kontrole statyczne: bilans CSS i kompletność sprite'u ikon SVG
const rawHtml = fs.readFileSync(path.join(APP_DIR, 'index.html'), 'utf8');
for (const cssFile of ['tokens.css', 'base.css', 'app.css']) {
  const css = fs.readFileSync(path.join(APP_DIR, 'css', cssFile), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  countAssert(css.split('{').length, css.split('}').length, `Niezbalansowane nawiasy w ${cssFile}`);
  assert(!/transition:\s*all\b/.test(css), `transition: all w ${cssFile}`);
}
const definedIcons = new Set([...rawHtml.matchAll(/<symbol id="(i-[a-z0-9-]+)"/g)].map((m) => m[1]));
function collectIconRefs(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectIconRefs(full);
    else if (entry.name.endsWith('.js')) {
      const src = fs.readFileSync(full, 'utf8');
      for (const m of src.matchAll(/icon\(\s*'([a-z0-9-]+)'/g)) countAssert(definedIcons.has(`i-${m[1]}`), true, `Brak ikony i-${m[1]} w ${entry.name}`);
      for (const m of src.matchAll(/icon:\s*'([a-z0-9-]+)'/g)) countAssert(definedIcons.has(`i-${m[1]}`), true, `Brak ikony słownikowej i-${m[1]} w ${entry.name}`);
    }
  }
}
collectIconRefs(path.join(APP_DIR, 'js'));
for (const m of rawHtml.matchAll(/href="#(i-[a-z0-9-]+)"/g)) countAssert(definedIcons.has(m[1]), true);

const html = rawHtml
  .replace(/<script[^>]*><\/script>/g, '')
  .replace(/<script[^>]*src="js\/app\.js"><\/script>/, '');

const vc = new VirtualConsole();
vc.on('jsdomError', (err) => {
  if (!/Not implemented/.test(String(err.message))) {
    console.error('JSDOM ERROR:', err.stack || err);
  }
});

const dom = new JSDOM(html, {
  url: 'http://localhost:8000/www34/#/pulpit',
  pretendToBeVisual: true,
  virtualConsole: vc,
});

const { window } = dom;
const storage = new Map();
Object.defineProperty(window, 'localStorage', {
  value: {
    getItem: (k) => (storage.has(k) ? storage.get(k) : null),
    setItem: (k, v) => storage.set(k, String(v)),
    removeItem: (k) => storage.delete(k),
    clear: () => storage.clear(),
  },
});

window.matchMedia = (q) => ({
  matches: false,
  media: q,
  addEventListener() {},
  removeEventListener() {},
  addListener() {},
  removeListener() {},
});
window.HTMLElement.prototype.scrollIntoView = function () {};
window.scrollTo = function () {};
window.URL.createObjectURL = () => 'blob:test';
window.URL.revokeObjectURL = () => {};
if (!window.CSS) window.CSS = {};
if (!window.CSS.escape) window.CSS.escape = (s) => String(s).replace(/[^a-zA-Z0-9_-]/g, '\\$&');

for (const k of [
  'window', 'document', 'localStorage', 'HTMLElement', 'Node', 'Element',
  'FormData', 'CustomEvent', 'Event', 'KeyboardEvent', 'MouseEvent',
  'requestAnimationFrame', 'cancelAnimationFrame', 'CSS', 'location', 'history', 'navigator',
]) {
  Object.defineProperty(globalThis, k, { value: window[k], configurable: true, writable: true });
}
globalThis.requestAnimationFrame = (fn) => setTimeout(fn, 0);
globalThis.cancelAnimationFrame = (id) => clearTimeout(id);

const errors = [];
window.addEventListener('error', (e) => errors.push(e.error || e.message));
const origErr = console.error;
console.error = (...args) => { errors.push(args.join(' ')); origErr(...args); };

const sleep = (ms = 20) => new Promise((r) => setTimeout(r, ms));
const store = await import(`file://${path.join(APP_DIR, 'js', 'store.js')}`);
const utils = await import(`file://${path.join(APP_DIR, 'js', 'utils.js')}`);
const forms = await import(`file://${path.join(APP_DIR, 'js', 'forms.js')}`);
const modals = await import(`file://${path.join(APP_DIR, 'js', 'modals.js')}`);
await import(`file://${path.join(APP_DIR, 'js', 'app.js')}`);
await sleep(40);

const main = document.getElementById('main-content');
const today = utils.todayISO();

function assertNoGarbage(where) {
  const txt = main.textContent;
  assert(!/\bNaN\b/.test(txt), `NaN widoczne w ${where}`);
  assert(!/\bundefined\b/.test(txt), `undefined widoczne w ${where}`);
  assert(!/\[object Object\]/.test(txt), `[object Object] w ${where}`);
}

async function go(hash) {
  if (window.location.hash === hash) {
    window.dispatchEvent(new window.HashChangeEvent('hashchange'));
  } else {
    window.location.hash = hash;
  }
  await sleep(50);
  assertNoGarbage(hash);
}

console.log('1. Pulpit — start i KPI');
assert(main.textContent.includes('Dzisiejsza trasa'));
const stats0 = store.getMonthStats();
assert(stats0.sales > 0, 'Sprzedaż w miesiącu > 0');
assert(stats0.target === 185000);
assert.equal(store.getState().clients.length, 12);

console.log('2. Nawigacja po wszystkich 8 modułach');
for (const r of ['trasa', 'klienci', 'lejek', 'zamowienia', 'zadania', 'raporty', 'ustawienia', 'pulpit']) {
  await go(`#/${r}`);
  assert.equal(document.getElementById('view-title').textContent.length > 0, true);
  console.log(`   ✓ #/${r}`);
}

console.log('3. Trasa: check-in i raport z wizyty (zamówienie + oferta + follow-up)');
await go('#/trasa');
const planned = store.getVisitsByDate(today).find((v) => v.status === 'planned');
assert(planned, 'Jest zaplanowana wizyta dziś');
const startBtn = main.querySelector(`[data-act="start"][data-id="${planned.id}"]`);
assert(startBtn, 'Przycisk Rozpocznij istnieje');
startBtn.click();
await sleep(30);
assert.equal(store.getState().visits.find((v) => v.id === planned.id).status, 'in_progress');

const reportBtn = main.querySelector(`[data-act="report"][data-id="${planned.id}"]`);
reportBtn.click();
await sleep(30);
const rForm = document.querySelector('#report-form');
assert(rForm, 'Formularz raportu otwarty');
rForm.elements.summary.value = 'Test integracyjny: zamówiono folię i poproszono o wycenę etykiet.';
rForm.elements.orderValue.value = '5000';
rForm.elements.createOrder.checked = true;
rForm.elements.createOrder.dispatchEvent(new window.Event('change'));
// dodatkowo oferta
rForm.elements.createDeal.checked = true;
rForm.elements.createDeal.dispatchEvent(new window.Event('change'));
rForm.elements.dealValue.value = '15000';
rForm.elements.nextStep.value = 'Przesłać wycenę etykiet';
rForm.elements.km.value = '24';
rForm.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
await sleep(40);
const vAfter = store.getState().visits.find((v) => v.id === planned.id);
assert.equal(vAfter.status, 'done');
assert.equal(vAfter.km, 24);
assert.equal(store.getMonthStats().sales, stats0.sales + 5000, 'Sprzedaż wzrosła o 5000');
assert(store.getState().deals.some((d) => d.value === 15000 && d.clientId === planned.clientId), 'Utworzono szansę 15000');
assert(store.getState().tasks.some((t) => t.title === 'Przesłać wycenę etykiet'), 'Utworzono follow-up');

console.log('4. Klienci: walidacja pustego formularza + dodanie klienta z ochroną XSS');
forms.openClientForm();
await sleep(30);
const cForm = document.querySelector('#client-form');
cForm.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
await sleep(20);
assert(cForm.isConnected, 'Pusty formularz nie przechodzi walidacji');
assert(cForm.querySelector('.field__error').textContent.length > 0, 'Komunikat błędu walidacji widoczny');

cForm.elements.name.value = 'Test <img src=x onerror=alert(1)> Sp. z o.o.';
cForm.elements.city.value = 'Tczew';
cForm.elements.phone.value = '+48 500 100 200';
cForm.elements.nip.value = '12345';
cForm.elements.nip.dispatchEvent(new window.Event('blur'));
assert(cForm.querySelector('#cf-nip').getAttribute('aria-invalid') === 'true', 'Błędny NIP odrzucony');
cForm.elements.nip.value = '5921234567';
cForm.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
await sleep(40);
const newClient = store.getState().clients[0];
assert.equal(newClient.city, 'Tczew');
assert.equal(document.querySelectorAll('#modal-root img[onerror]').length, 0, 'Brak wstrzykniętego HTML');

await go('#/klienci');
assert.equal(document.querySelector('#clients-list img[onerror]'), null, 'XSS wyescapowany na karcie klienta');
assert(main.textContent.includes('Test <img src=x onerror=alert(1)>'), 'Nazwa wyświetlona jako tekst');

console.log('5. Szczegóły klienta + notatka inline');
forms.openClientDetail(newClient.id);
await sleep(30);
const noteForm = document.querySelector('#inline-note-form');
assert(noteForm, 'Formularz notatki w szufladzie');
noteForm.elements.text.value = 'Ustalono termin prezentacji próbek.';
noteForm.elements.kind.value = 'call';
noteForm.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
await sleep(30);
assert.equal(store.getClient(newClient.id).lastContactAt, today);
assert.equal(store.getState().activities[0].type, 'call');
modals.closeAllModals();

console.log('6. Lejek: przeniesienie do Wygranej → propozycja zamówienia');
await go('#/lejek');
const openDeal = store.getState().deals.find((d) => !['won', 'lost'].includes(d.stage));
store.moveDeal(openDeal.id, 'negotiation');
await sleep(30);
const nextStageBtn = main.querySelector(`[data-act="stage"][data-id="${openDeal.id}"][data-stage="won"]`);
assert(nextStageBtn, 'Strzałka przeniesienia do Wygranej na karcie Kanban');
nextStageBtn.click();
await sleep(30);
const wonBtn = document.querySelector('#won-add');
assert(wonBtn, 'Modal wygranej szansy się pojawił');
wonBtn.click();
await sleep(30);
const oForm = document.querySelector('#order-form');
assert(oForm, 'Formularz zamówienia otwarty z danymi szansy');
assert.equal(Number(oForm.elements.valueNet.value), openDeal.value);
oForm.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
await sleep(40);
assert(store.getState().orders.some((o) => o.dealId === openDeal.id), 'Zamówienie z wygranej szansy zapisane');

console.log('7. Zadania: szybkie dodanie i odhaczenie z zachowaniem stanu');
await go('#/zadania');
const qt = document.querySelector('#quick-task-form');
qt.elements.title.value = 'Szybki telefon testowy';
qt.elements.clientId.value = newClient.id;
qt.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
await sleep(30);
const addedTask = store.getState().tasks[0];
assert.equal(addedTask.title, 'Szybki telefon testowy');
const chk = main.querySelector(`[data-act="toggle"][data-id="${addedTask.id}"]`);
assert(chk, 'Checkbox zadania widoczny');
chk.click();
await sleep(30);
assert.equal(store.getState().tasks.find((t) => t.id === addedTask.id).done, true);

console.log('8. Zamówienia: zmiana statusu i eksport CSV/ICS');
await go('#/zamowienia');
const anyOrder = store.getState().orders.find((o) => o.date.startsWith(today.slice(0, 7)));
const statusSel = main.querySelector(`[data-order-status="${anyOrder.id}"]`);
assert(statusSel, 'Select statusu zamówienia');
statusSel.value = 'completed';
statusSel.dispatchEvent(new window.Event('change', { bubbles: true }));
await sleep(30);
assert.equal(store.getState().orders.find((o) => o.id === anyOrder.id).status, 'completed');

const ics = utils.visitsToICS(store.getVisitsByDate(today), store.getClientsMap(), 'Test');
assert(ics.startsWith('BEGIN:VCALENDAR') && ics.trim().endsWith('END:VCALENDAR'));
assert(ics.includes('BEGIN:VALARM'));
const csv = utils.toCSV(['A', 'B'], [['cena;netto', 'opis "x"']]);
assert(csv.includes('"cena;netto"') && csv.includes('"opis ""x"""'));

console.log('9. Ustawienia: motyw, akcent, kopia JSON, walidacja importu');
await go('#/ustawienia');
document.getElementById('theme-toggle').click();
await sleep(30);
assert.equal(document.documentElement.getAttribute('data-theme'), 'dark');
const accentBtn = main.querySelector('[data-accent-opt="emerald"]');
accentBtn.click();
await sleep(30);
assert.equal(document.documentElement.getAttribute('data-accent'), 'emerald');
assert.equal(main.querySelector('[data-accent-opt="emerald"]').getAttribute('aria-pressed'), 'true', 'aria-pressed akcentu po rerenderze');
assert.equal(main.querySelector('[data-theme-opt="dark"]').getAttribute('aria-pressed'), 'true', 'aria-pressed motywu po rerenderze');

const backup = store.exportJSON();
assert.throws(() => store.importJSON('{"foo":1}'), /struktury/);
store.importJSON(backup);
await sleep(30);
assert.equal(store.getState().clients.length, 13);

console.log('10. Paleta Ctrl+K i skrót N');
document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
await sleep(30);
const pInput = document.querySelector('#palette-input');
assert(pInput, 'Paleta otwarta');
pInput.value = 'Tczew';
pInput.dispatchEvent(new window.Event('input', { bubbles: true }));
await sleep(20);
assert(document.querySelectorAll('#palette-results .palette__item').length > 0, 'Wyniki w palecie dla Tczew');
pInput.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
await sleep(50);
assert(document.querySelector('#inline-note-form'), 'Enter w palecie otwiera szufladę klienta');
document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
await sleep(30);
assert.equal(modals.isModalOpen(), false, 'Esc zamyka szufladę');

console.log('10b. Przesuwanie wizyt o identycznej godzinie + paleta do rekordu w innym module');
const sameDay = utils.addDays(today, 7);
const vA = store.saveVisit({ clientId: newClient.id, date: sameDay, time: '10:00', purpose: 'A' });
const vB = store.saveVisit({ clientId: newClient.id, date: sameDay, time: '10:00', purpose: 'B' });
store.moveVisit(vB.id, -1);
const orderIds = store.getVisitsByDate(sameDay).map((v) => v.id);
assert(orderIds.indexOf(vB.id) < orderIds.indexOf(vA.id), 'Wizyty o tej samej godzinie zamieniają się kolejnością');

console.log('11. Czyszczenie bazy → puste stany bez błędów');
store.clearAllData();
await sleep(30);
for (const r of ['pulpit', 'trasa', 'klienci', 'lejek', 'zamowienia', 'zadania', 'raporty']) {
  await go(`#/${r}`);
}
store.resetDemo();
await go('#/pulpit');

assert.deepEqual(errors, [], `Błędy konsoli: ${errors.join('\n')}`);
console.log(`\n✅ www34 — wszystkie testy zaliczone (11 scenariuszy + ${assertions} kontroli statycznych ikon/CSS, 0 błędów konsoli)`);
