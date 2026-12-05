import test from 'node:test';
import assert from 'node:assert/strict';
import { csvParse, csvStringify, escapeHtml, normalizeText, normalizeUrl, slugify, tokenize } from '../js/utils.js';
import { matchesResource, parseSearchQuery, sortResources } from '../js/search.js';
import { generateAttribution, licenseBadges, LICENSES } from '../js/data/licenses.js';
import { SOURCES, SOURCE_MAP, COLLECTION_SEEDS, PROJECT_SEEDS } from '../js/data/index.js';
import { analyzeProject } from '../js/views/assistant.js';
import { buildTestUrl } from '../js/views/apis.js';
import { APIS } from '../js/data/apis.js';
import { state } from '../js/state.js';

test('normalizacja URL usuwa hash i końcowy slash', () => {
  assert.equal(normalizeUrl('https://Example.com/path/#section'), 'https://example.com/path');
  assert.equal(normalizeUrl('https://example.com/CaseSensitive/'), 'https://example.com/CaseSensitive');
  assert.equal(normalizeUrl('javascript:alert(1)'), '');
  assert.equal(normalizeUrl('https://user:secret@example.com'), '');
});

test('HTML jest escapowany', () => {
  assert.equal(escapeHtml('<script>"x" & y</script>'), '&lt;script&gt;&quot;x&quot; &amp; y&lt;/script&gt;');
});

test('tokenizacja obsługuje polskie znaki i ł', () => {
  assert.deepEqual(tokenize('Zażółć gęślą jaźń ŁÓDŹ'), ['zazolc', 'gesla', 'jazn', 'lodz']);
  assert.equal(normalizeText('Łódź'), 'lodz');
});

test('CSV round-trip z przecinkami, cudzysłowami i nowymi liniami', () => {
  const rows = [{ name: 'A, B', note: 'Linia 1\nLinia 2 "cytat"', tags: ['x', 'y'] }];
  const parsed = csvParse(csvStringify(rows, ['name', 'note', 'tags']));
  assert.equal(parsed[0].name, 'A, B');
  assert.equal(parsed[0].note, 'Linia 1\nLinia 2 "cytat"');
  assert.equal(parsed[0].tags, 'x; y');
});

test('fraza w cudzysłowie jest wymagana jako całość', () => {
  const query = parseSearchQuery('"public domain" historia');
  assert.deepEqual(query.phrases, ['public domain']);
  assert.deepEqual(query.terms, ['historia']);
  const resource = { ...SOURCE_MAP.gutenberg, name: 'Public Domain Books', description: 'historia literatury', tags: [] };
  assert.equal(matchesResource(resource, { query: '"public domain" historia' }), true);
  assert.equal(matchesResource(resource, { query: '"domain public"' }), false);
});

test('polskie zapytanie korzysta z synonimów angielskich danych', () => {
  assert.ok(matchesResource(SOURCE_MAP['internet-archive'], { query: 'historia' }));
  assert.ok(matchesResource(SOURCE_MAP['openverse'], { query: 'zdjęcia' }));
});

test('filtry kategorii, licencji i API działają', () => {
  assert.equal(matchesResource(SOURCE_MAP.wikipedia, { category: 'encyclopedias', license: 'CC_BY_SA', api: 'true' }), true);
  assert.equal(matchesResource(SOURCE_MAP.wikipedia, { category: 'images' }), false);
  assert.equal(matchesResource(SOURCE_MAP.met, { license: 'CC0' }), true);
});

test('sortowanie alfabetyczne jest stabilne', () => {
  const sorted = sortResources([SOURCE_MAP.wikipedia, SOURCE_MAP.met], 'name');
  assert.equal(sorted[0].name, 'The Metropolitan Museum of Art');
});

test('atrybucja CC BY zawiera autora, licencję i źródło', () => {
  const text = generateAttribution({ name: 'Test', author: 'Autor', url: 'https://example.com', license: LICENSES.CC_BY });
  assert.match(text, /Autor/);
  assert.match(text, /CC BY 4.0/);
  assert.match(text, /https:\/\/example.com/);
});

test('licencja nieznana nie otrzymuje badge verified', () => {
  assert.deepEqual(licenseBadges(LICENSES.UNKNOWN), [{ label: 'LICENSE UNKNOWN', tone: 'unknown' }]);
  assert.ok(licenseBadges(LICENSES.MIT).some((item) => item.label === 'COMMERCIAL USE ALLOWED'));
});

test('asystent rozpoznaje grę i dobiera Three.js', () => {
  const result = analyzeProject('Tworzę grę przeglądarkową z realistycznym miastem, potrzebuję map i dźwięków.');
  assert.ok(result.matchedRules.includes('game'));
  assert.ok(result.recommendations.some((item) => item.id === 'threejs'));
  assert.ok(result.recommendations.some((item) => item.id === 'osm'));
});

test('asystent rozpoznaje historię i archiwa', () => {
  const result = analyzeProject('Szukam zdjęć historycznych i dokumentów do filmu dokumentalnego.');
  assert.ok(result.matchedRules.includes('history'));
  assert.ok(result.recommendations.some((item) => item.id === 'europeana'));
});

test('seed kolekcji i projektów odwołuje się do istniejących źródeł', () => {
  for (const seed of [...COLLECTION_SEEDS, ...PROJECT_SEEDS]) {
    for (const id of seed.resourceIds) assert.ok(SOURCE_MAP[id], `${seed.id} → ${id}`);
  }
});

test('publiczny tester konstruuje tylko pozwolone URL', () => {
  const api = APIS.find((item) => item.id === 'wikipedia-action');
  const url = buildTestUrl(api, 'test & safe');
  assert.equal(new URL(url).origin, 'https://en.wikipedia.org');
  assert.equal(new URL(url).searchParams.get('gsrsearch'), 'test & safe');
  assert.equal(new URL(url).searchParams.get('origin'), '*');
});

test('katalog zawiera wymagane źródła referencyjne', () => {
  ['wikipedia', 'wikidata', 'openverse', 'europeana', 'internet-archive', 'open-library', 'google-books', 'nasa', 'openalex', 'crossref', 'osm', 'world-bank', 'freesound', 'threejs', 'huggingface'].forEach((id) => assert.ok(SOURCE_MAP[id], id));
  assert.ok(SOURCES.length >= 90);
});

test('slugify tworzy bezpieczne nazwy plików', () => {
  assert.equal(slugify('Zażółć Gęślą — Łódź'), 'zazolc-gesla-lodz');
});

test('wyniki live są dostępne w cache podglądu bez dodawania do katalogu', () => {
  const resource = { id: 'live-test', name: 'Live test', url: 'https://example.com/live', categories: [] };
  state.cachePreview(resource);
  assert.equal(state.findResource(resource.id), resource);
  assert.equal(state.allResources().some((item) => item.id === resource.id), false);
});
