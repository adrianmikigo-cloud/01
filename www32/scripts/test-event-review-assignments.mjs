import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { parseHTML } from 'linkedom';

const root = new URL('../', import.meta.url);
const page = await readFile(new URL('event-review.html', root), 'utf8');
const files = ['source-event-media-review.json', 'source-event-text-review.json', 'source-event-media.json', 'events.json', 'thumbnail-places.json'];
const bodies = Object.fromEntries(await Promise.all(files.map(async name => [name, JSON.parse(await readFile(new URL(`data/${name}`, root), 'utf8'))])));
const memory = new Map();
const localStorage = { getItem: key => memory.get(key) ?? null, setItem: (key, value) => memory.set(key, value) };
const code = page.slice(page.indexOf('<script>') + '<script>'.length, page.indexOf('</script>', page.indexOf('<script>')));
async function loadPage() {
  const { document, window } = parseHTML(page);
  document.querySelector('#export-panel').scrollIntoView = () => {};
  const fetch = async url => {
    const name = String(url).split('/').at(-1);
    assert.ok(files.includes(name), `unexpected request: ${url}`);
    return { ok: true, json: async () => structuredClone(bodies[name]) };
  };
  vm.runInNewContext(code, { document, window, localStorage, fetch, URL, Blob, Date, Set, Map, Promise, console });
  await new Promise(resolve => setTimeout(resolve, 100));
  assert.ok(document.querySelectorAll('.event').length, 'review catalog renders');
  return { document, window };
}
const groupInfo = radio => JSON.parse(decodeURIComponent(radio.dataset.imageRole));
const select = (document, eventId, url, role) => [...document.querySelectorAll('input[data-image-role]')]
  .find(input => { const [id, image, value] = groupInfo(input); return id === eventId && image === url && value === role; });
const fields = document => [...document.querySelectorAll('fieldset.image-roles')];
let { document, window } = await loadPage();
const groups = new Map();
for (const field of fields(document)) {
  const radios = [...field.querySelectorAll('input[data-image-role]')];
  assert.equal(radios.length, 3, 'every photo has all three choices');
  assert.deepEqual(radios.map(input => input.value).sort(), ['event', 'none', 'place']);
  const [id, url] = groupInfo(radios[0]);
  for (const input of radios) {
    assert.deepEqual(groupInfo(input).slice(0,2), [id, url]);
    assert.equal(input.name, radios[0].name);
  }
  assert.ok(!groups.has(radios[0].name), `radio group reused for different controls: ${id} ${url}`);
  groups.set(radios[0].name, [id, url]);
}
assert.ok(groups.size > 50, 'stress-test the actual approved and pending media, not just a synthetic record');

// Existing gallery, existing place photo and a pending photo used to collide
// because each section started its radio indices from zero.
const eventId = 'delulu-spektakl-teatru-naturalnie-w-tczewie-2026';
const approved = bodies['source-event-media.json'].events[eventId];
const pending = 'https://kociewie24.eu/wp-content/uploads/2026/12/pending-review-fixture.jpg';
bodies['source-event-media-review.json'].events[eventId] = { sourceUrl: approved.sourceUrl, images: [pending] };
({ document, window } = await loadPage());
assert.ok(approved.images.length && approved.placeImages.length, 'fixture has all three photo sections');
assert.ok(select(document, eventId, approved.images[0], 'event').hasAttribute('checked'), 'published gallery photo defaults to event');
assert.ok(select(document, eventId, approved.placeImages[0], 'place').hasAttribute('checked'), 'published place photo defaults to place');
let control = select(document, eventId, pending, 'place');
control.checked = true; control.dispatchEvent(new window.Event('change'));
assert.ok(select(document, eventId, pending, 'place').hasAttribute('checked'), 'pending assignment remains selected after rerender');
assert.ok(select(document, eventId, approved.images[0], 'event').hasAttribute('checked'), 'pending assignment does not change the published photo');
assert.ok(select(document, eventId, approved.placeImages[0], 'place').hasAttribute('checked'), 'pending assignment does not change the published place photo');
({ document, window } = await loadPage());
assert.ok(select(document, eventId, pending, 'place').hasAttribute('checked'), 'assignment survives reloading from localStorage');
document.querySelector('#export').dispatchEvent(new window.Event('click'));
let result = JSON.parse(document.querySelector('#media-output').value).events[eventId];
assert.ok(result.images.includes(approved.images[0]), 'export preserves previously approved gallery images');
assert.ok(result.placeImages.includes(approved.placeImages[0]), 'export preserves previously approved place images');
assert.ok(result.placeImages.includes(pending), 'export includes the newly assigned place image');
control = select(document, eventId, pending, 'none'); control.checked = true; control.dispatchEvent(new window.Event('change'));
document.querySelector('#export').dispatchEvent(new window.Event('click'));
result = JSON.parse(document.querySelector('#media-output').value).events[eventId];
assert.ok(!result.images.includes(pending) && !result.placeImages.includes(pending), 'none removes the candidate from the export');
assert.ok(result.images.includes(approved.images[0]), 'removing a candidate does not remove approved gallery images');

// Previously approved CDN images must remain editable and retain their explicit origin.
const cdnId = 'koncert-swiateczny-w-czarnej-wodzie-2026';
const cdnRecord = bodies['source-event-media.json'].events[cdnId];
const cdnImage = cdnRecord.images[0];
assert.ok(select(document, cdnId, cdnImage, 'event'), 'approved CDN image is displayed');
control = select(document, cdnId, cdnImage, 'place'); control.checked = true; control.dispatchEvent(new window.Event('change'));
document.querySelector('#export').dispatchEvent(new window.Event('click'));
result = JSON.parse(document.querySelector('#media-output').value).events[cdnId];
assert.ok(result.placeImages.includes(cdnImage), 'approved CDN image assignment exports');
assert.deepEqual(result.imageOrigins, cdnRecord.imageOrigins, 'explicit CDN origin survives export');
console.log(`OK: ${groups.size} independent image assignments, persistence, approved photos and CDN export.`);
