import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';

const events = JSON.parse(await readFile(new URL('../data/events.json', import.meta.url), 'utf8'));
const media = JSON.parse(await readFile(new URL('../data/source-event-media.json', import.meta.url), 'utf8'));
const placeThumbnails = JSON.parse(await readFile(new URL('../data/thumbnail-places.json', import.meta.url), 'utf8'));
const placeImagePaths = new Set(placeThumbnails.flatMap(place => place.images.map(image => image.src)));
for (const imagePath of placeImagePaths) await access(new URL(`../${imagePath}`, import.meta.url));
const catalog = new Map(events.map(event => [event.id, event]));
for (const [eventId, record] of Object.entries(media.events || {})) {
  const event = catalog.get(eventId);
  assert.ok(event, `source media must reference an existing event: ${eventId}`);
  assert.equal(record.sourceUrl, event.sourceUrl, `source URL must exactly match catalog for ${eventId}`);
  const hasCuratedPlaceThumbnail = record.thumbnail?.type === 'place' && placeImagePaths.has(record.thumbnail.url);
  const hasSourcePlaceThumbnail = record.thumbnail?.type === 'place-source' && (record.placeImages || []).includes(record.thumbnail.url);
  assert.ok(Array.isArray(record.images) && record.images.length <= 12 && (record.images.length > 0 || hasCuratedPlaceThumbnail || hasSourcePlaceThumbnail), `1–12 manually checked source images or a curated place thumbnail required for ${eventId}`);
  const source = new URL(event.sourceUrl);
  const approvedOrigins = new Set([source.origin]);
  for (const originValue of record.imageOrigins || []) {
    const origin = new URL(originValue);
    assert.equal(origin.protocol, 'https:', `approved image origins must use HTTPS: ${originValue}`);
    assert.equal(origin.origin, originValue, `approved image origins must be origin-only values: ${originValue}`);
    approvedOrigins.add(origin.origin);
  }
  for (const imageUrl of record.images) {
    const image = new URL(imageUrl);
    assert.equal(image.protocol, 'https:', `source images must use HTTPS: ${imageUrl}`);
    assert.ok(approvedOrigins.has(image.origin), `source images must use the source host or a specifically approved CDN: ${imageUrl}`);
  }
  assert.ok((record.images.length + (record.placeImages || []).length) <= 12, `at most 12 reviewed event and place images combined for ${eventId}`);
  for (const imageUrl of record.placeImages || []) {
    const image = new URL(imageUrl);
    assert.equal(image.protocol, 'https:', `place source images must use HTTPS: ${imageUrl}`);
    assert.ok(approvedOrigins.has(image.origin), `place source images must use an approved source host: ${imageUrl}`);
  }
  if (record.thumbnail) {
    assert.ok(['source', 'place', 'place-source'].includes(record.thumbnail.type), `thumbnail type must be source or place: ${eventId}`);
    assert.ok(Number.isFinite(record.thumbnail.x) && record.thumbnail.x >= 0 && record.thumbnail.x <= 100, `thumbnail horizontal crop must be 0–100: ${eventId}`);
    assert.ok(Number.isFinite(record.thumbnail.y) && record.thumbnail.y >= 0 && record.thumbnail.y <= 100, `thumbnail vertical crop must be 0–100: ${eventId}`);
    if (record.thumbnail.type === 'source') assert.ok(record.images.includes(record.thumbnail.url), `source thumbnail must also be approved in the gallery: ${eventId}`);
    if (record.thumbnail.type === 'place-source') assert.ok((record.placeImages || []).includes(record.thumbnail.url), `place source thumbnail must be specifically assigned as a place image: ${eventId}`);
    if (record.thumbnail.type === 'place') {
      assert.ok(placeImagePaths.has(record.thumbnail.url), `place thumbnail must be a curated, location-tagged asset: ${eventId}`);
      const place = placeThumbnails.find(item => item.images.some(image => image.src === record.thumbnail.url));
      const venue = String(event.venue || '').toLocaleLowerCase('pl');
      const sameCity = place.city?.toLocaleLowerCase('pl') === String(event.city || '').toLocaleLowerCase('pl');
      const venueMatch = (place.keywords || []).some(keyword => venue.includes(keyword.toLocaleLowerCase('pl')));
      assert.ok(sameCity || venueMatch, `place thumbnail must match the event city or venue: ${eventId}`);
      await access(new URL(`../${record.thumbnail.url}`, import.meta.url));
    }
  }
}
assert.ok(Object.keys(media.events || {}).length > 0, 'at least one manually reviewed source image is included');
assert.ok(media.events['kayah-i-harcerska-orkiestra-deta-ckis-tczew-2027']?.images?.includes('https://kociewie24.eu/wp-content/uploads/2026/11/270108-koncert-noworoczny-kayah-tczew.jpg'), 'Kayah event poster verified on its original event page must be included');
assert.deepEqual(media.events['koncert-swiateczny-w-czarnej-wodzie-2026']?.imageOrigins, ['https://cms-v2-files.idcom-jst.pl'], 'only the official media host is approved as an external image origin for the Czarna Woda event');
assert.ok(media.events['koncert-swiateczny-w-czarnej-wodzie-2026']?.images?.includes('https://cms-v2-files.idcom-jst.pl/sites/160/wydarzenia/9850/files/koncert_2.png'), 'Czarna Woda event attachment linked from the exact official source page must be included');
for (const [eventId, imageUrl] of Object.entries({
  'kayah-i-harcerska-orkiestra-deta-ckis-tczew-2027': 'https://kociewie24.eu/wp-content/uploads/2026/11/270108-koncert-noworoczny-kayah-tczew.jpg',
  'star-wars-x-wing-gra-figurkowo-planszowa-swiecie-2026': 'https://ckswiecie.eu/media/djevents/images/855-star-wars-x-wing-gra-figurko-planszowa/770x512-crop-80-maj_600_x_600_px_44.png',
})) {
  const event = catalog.get(eventId);
  const page = await readFile(new URL(`../wydarzenia/${event.slug}.html`, import.meta.url), 'utf8');
  assert.ok(page.includes(`<meta property="og:image" content="${imageUrl}">`), `static event page must use the approved source image: ${eventId}`);
}
console.log(`OK: ${Object.keys(media.events).length} curated source-media record(s), exact catalog source URL, HTTPS and explicitly approved image origins, max 12 images.`);
