import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { parseHTML } from 'linkedom';

const root = new URL('../', import.meta.url);
const html = await readFile(new URL('zatwierdzanie.html', root), 'utf8');
const script = await readFile(new URL('js/zatwierdzanie.js', root), 'utf8');
const catalog = JSON.parse(await readFile(new URL('data/events.json', root), 'utf8'));

assert.match(html, /data\/events\.json|events\.json/, 'the separate page uses the event catalog as its source');
assert.match(html, /Multimedia/);
assert.match(html, /Treści i multimedia/);
assert.match(script, /localStorage/);
assert.match(script, /autoPublish: false/);
assert.match(script, /kociewie-content-approval-v1/);

const fixture = [
  {
    id: 'one', slug: 'one', title: 'Pierwsze wydarzenie', shortDescription: 'Krótki opis',
    description: 'Pełny opis wydarzenia', startDate: '2027-01-02', endDate: '2027-01-02',
    startTime: '18:00', endTime: '20:00', city: 'Tczew', venue: 'CKiS', category: 'koncerty',
    categories: ['koncerty', 'muzyka'], sourceUrl: 'https://example.com/one', sourceName: 'Źródło',
    image: { jpg: 'assets/images/jpg/one.jpg', webp: 'assets/images/webp/one.webp', avif: 'assets/images/avif/one.avif' },
    gallery: [
      { jpg: 'assets/images/jpg/one.jpg', webp: 'assets/images/webp/one.webp', avif: 'assets/images/avif/one.avif' },
      { jpg: 'assets/images/jpg/two.jpg', webp: 'assets/images/webp/two.webp', avif: 'assets/images/avif/two.avif' },
    ],
  },
  {
    id: 'two', slug: 'two', title: 'Drugie wydarzenie', shortDescription: 'Inny opis',
    description: 'Opis drugi', startDate: '2027-01-01', city: 'Świecie', venue: 'CKS',
    category: 'teatr', categories: ['teatr'], sourceUrl: 'https://example.com/two',
    image: { jpg: 'assets/images/jpg/three.jpg' }, gallery: [],
  },
];

async function mount(memory = new Map(), options = {}) {
  const { document, window } = parseHTML(html);
  const data = options.events || fixture;
  let blob = null;
  let fetchCount = 0;
  const localStorage = {
    getItem: (key) => memory.get(key) ?? null,
    setItem: (key, value) => {
      if (options.quota) throw new Error('quota');
      memory.set(key, String(value));
    },
  };
  const fetch = async (url) => {
    fetchCount += 1;
    const name = String(url).split('/').at(-1).split('?')[0];
    assert.equal(name, 'events.json');
    if (options.failFirst && fetchCount === 1) return { ok: true, json: async () => { throw new Error('empty'); } };
    return { ok: true, json: async () => structuredClone(data) };
  };
  class FakeURL extends URL {}
  FakeURL.createObjectURL = (value) => { blob = value; return 'blob:approval-test'; };
  FakeURL.revokeObjectURL = () => {};
  const context = {
    document,
    window,
    localStorage,
    fetch,
    URL: FakeURL,
    Blob,
    Date,
    Set,
    Map,
    Promise,
    console,
    location: { href: 'https://example.com/www32/zatwierdzanie.html' },
    navigator: {},
    matchMedia: () => ({ matches: false }),
    confirm: () => true,
    setTimeout,
  };
  vm.runInNewContext(script, context);
  await new Promise((resolve) => setTimeout(resolve, 25));
  const click = (element) => element.dispatchEvent(new window.Event('click', { bubbles: true }));
  const input = (element, value, type = 'input') => {
    if (element.tagName === 'SELECT') {
      for (const option of element.querySelectorAll('option')) option.removeAttribute('selected');
      const option = element.querySelector(`option[value="${value}"]`);
      if (option) option.setAttribute('selected', '');
    } else {
      element.value = value;
    }
    element.dispatchEvent(new window.Event(type, { bubbles: true }));
  };
  return { document, window, memory, click, input, getBlob: () => blob, fetchCount: () => fetchCount };
}

function stored(app, id = 'one') {
  return JSON.parse(app.memory.get('kociewie.content-approval.v1')).events[id];
}

// Real catalog: separate queue, search/filter, content + media + details decisions and export.
let app = await mount(new Map(), { events: catalog, failFirst: true });
let { document, click, input } = app;
assert.equal(app.fetchCount(), 2, 'invalid first response is retried');
assert.equal(document.querySelectorAll('[data-event-id]').length, catalog.length, 'all current catalog events are in the separate queue');
assert.equal(document.querySelector('#workspace').hidden, false);
assert.equal(document.querySelector('#statTotal').textContent, String(catalog.length));
const realId = catalog[0].id;
const realMediaCount = new Set([
  catalog[0].image?.jpg,
  ...(catalog[0].gallery || []).map((image) => image.jpg),
].filter(Boolean)).size;
assert.equal(document.querySelectorAll('#reviewPanel .media-card').length, realMediaCount, 'main image and gallery are deduplicated');
assert.doesNotMatch(document.querySelector('#reviewPanel').textContent, /undefined|null|\[object Object\]/, 'review renders complete human-readable values');
assert.equal(document.querySelectorAll('#reviewPanel a[href^="javascript:"]').length, 0, 'unsafe source and media URLs are not rendered as links');
click(document.querySelector('[data-section="content"][data-decision="approved"]'));
click(document.querySelector('[data-section="details"][data-decision="approved"]'));
for (const select of [...document.querySelectorAll('select[data-media-key]')]) input(select, 'approved', 'change');
assert.equal(stored(app, realId).content.status, 'approved');
assert.equal(stored(app, realId).details.status, 'approved');
assert.equal(document.querySelector('#reviewPanel .status-badge').className.includes('approved'), true, 'fully approved event gets approved badge');
assert.equal(document.querySelector('#statApproved').textContent, '1');
assert.equal(document.querySelector('#exportButton').disabled, false);
click(document.querySelector('#exportButton'));
let report = JSON.parse(await app.getBlob().text());
assert.equal(report.format, 'kociewie-content-approval-v1');
assert.equal(report.autoPublish, false);
assert.equal(report.source, 'data/events.json');
assert.equal(report.events.length, 1);
assert.equal(report.events[0].id, realId);
assert.equal(report.events[0].status, 'approved');
assert.ok(report.events[0].content.fields.title);
assert.ok(report.events[0].media.items.length > 0);
assert.ok(report.events[0].media.items.every((item) => item.status === 'approved'));

// Decisions survive reload and are invalidated only for the changed area.
app = await mount(app.memory, { events: catalog });
({ document, click, input } = app);
click(document.querySelector(`[data-event-id="${realId}"]`));
assert.equal(document.querySelector('#reviewPanel .status-badge').className.includes('approved'), true, 'approval persists after reload');
const changedCatalog = structuredClone(catalog);
changedCatalog[0].title = 'Zmieniony tytuł po akceptacji';
app = await mount(app.memory, { events: changedCatalog });
({ document, click } = app);
click(document.querySelector(`[data-event-id="${realId}"]`));
assert.equal(document.querySelector('#reviewPanel .status-badge').className.includes('outdated'), true, 'changed content invalidates the old decision');
assert.match(document.querySelector('.stale-notice').textContent, /Katalog zmienił się/);
click(document.querySelector('[data-section="content"][data-decision="approved"]'));
assert.equal(document.querySelector('#reviewPanel .status-badge').className.includes('approved'), true, 'reapproving current content restores approval when other areas are current');

// Granular media decisions: one rejected graphic does not block an approved replacement gallery.
app = await mount();
({ document, click, input } = app);
assert.equal(document.querySelectorAll('#reviewPanel .media-card').length, 2, 'duplicate main/gallery image is shown once');
click(document.querySelector('[data-section="content"][data-decision="approved"]'));
click(document.querySelector('[data-section="details"][data-decision="approved"]'));
const mediaSelects = [...document.querySelectorAll('select[data-media-key]')];
input(mediaSelects[0], 'approved', 'change');
input([...document.querySelectorAll('select[data-media-key]')][1], 'rejected', 'change');
assert.equal(document.querySelector('#reviewPanel .status-badge').className.includes('approved'), true, 'approved media plus a rejected extra asset is publishable');
click(document.querySelector('#exportButton'));
report = JSON.parse(await app.getBlob().text());
assert.deepEqual(report.events[0].media.items.map((item) => item.status).sort(), ['approved', 'rejected']);

// Global approval preserves an explicit per-image rejection.
click(document.querySelector('[data-global-decision="approved"]'));
assert.deepEqual([...document.querySelectorAll('select[data-media-key]')].map((select) => select.value).sort(), ['approved', 'rejected']);

// Global rejection, reset and local notes.
click(document.querySelector('[data-global-decision="rejected"]'));
assert.equal(document.querySelector('#reviewPanel .status-badge').className.includes('rejected'), true);
input(document.querySelector('textarea[data-section-note="content"]'), 'Poprawić lead');
assert.equal(stored(app).content.note, 'Poprawić lead');
app = await mount(app.memory);
({ document, click } = app);
click(document.querySelector('[data-event-id="one"]'));
assert.equal(document.querySelector('textarea[data-section-note="content"]').value, 'Poprawić lead', 'note survives reload');
click(document.querySelector('[data-reset-event]'));
assert.equal(stored(app), undefined, 'reset removes only this event review');

// Search, status filters and sorting operate on all events.
app = await mount();
({ document, input } = app);
input(document.querySelector('#searchInput'), 'swiecie');
assert.deepEqual([...document.querySelectorAll('[data-event-id]')].map((item) => item.dataset.eventId), ['two'], 'search ignores Polish diacritics');
input(document.querySelector('#searchInput'), '');
input(document.querySelector('#sortSelect'), 'title', 'change');
assert.deepEqual([...document.querySelectorAll('[data-event-id]')].map((item) => item.dataset.eventId), ['two', 'one']);
input(document.querySelector('#statusFilter'), 'approved', 'change');
assert.equal(document.querySelectorAll('[data-event-id]').length, 0, 'status filter combines with the queue');

// Corrupt storage is never overwritten; quota errors are visible and block export.
const corrupt = new Map([['kociewie.content-approval.v1', 'not JSON']]);
app = await mount(corrupt);
app.click(app.document.querySelector('[data-section="content"][data-decision="approved"]'));
assert.equal(corrupt.get('kociewie.content-approval.v1'), 'not JSON');
assert.match(app.document.querySelector('#statusMessage').textContent, /Nie można odczytać/);
assert.equal(app.document.querySelector('#exportButton').disabled, true);
const quota = await mount(new Map(), { quota: true });
quota.click(quota.document.querySelector('[data-section="content"][data-decision="approved"]'));
assert.match(quota.document.querySelector('#saveState').textContent, /Nie udało się zapisać/);
assert.equal(quota.document.querySelector('#exportButton').disabled, true);

console.log('OK: separate content/media approval queue — catalog, granular decisions, persistence, stale detection, filters and export.');