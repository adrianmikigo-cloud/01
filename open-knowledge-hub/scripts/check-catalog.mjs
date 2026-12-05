#!/usr/bin/env node
import { APIS, CATEGORIES, COLLECTION_SEEDS, LICENSES, PROJECT_SEEDS, SOURCES } from '../js/data/index.js';
import { ADAPTERS } from '../js/adapters.js';

const errors = [];
const warnings = [];
const categoryIds = new Set(CATEGORIES.map((item) => item.id));
const sourceIds = new Set();
const urls = new Map();

function assertUrl(value, label) {
  try {
    const url = new URL(value);
    if (!['https:', 'http:'].includes(url.protocol)) errors.push(`${label}: niedozwolony protokół ${url.protocol}`);
  } catch { errors.push(`${label}: nieprawidłowy URL „${value}”`); }
}

for (const source of SOURCES) {
  if (sourceIds.has(source.id)) errors.push(`Duplikat ID źródła: ${source.id}`);
  sourceIds.add(source.id);
  if (!source.name?.trim()) errors.push(`Źródło ${source.id}: brak nazwy`);
  if (!source.description?.trim()) errors.push(`Źródło ${source.id}: brak opisu`);
  assertUrl(source.url, `Źródło ${source.id}.url`);
  if (source.docs) assertUrl(source.docs, `Źródło ${source.id}.docs`);
  if (source.github) assertUrl(source.github, `Źródło ${source.id}.github`);
  if (!source.categories?.length) errors.push(`Źródło ${source.id}: brak kategorii`);
  source.categories.forEach((category) => { if (!categoryIds.has(category)) errors.push(`Źródło ${source.id}: nieznana kategoria ${category}`); });
  if (!LICENSES[source.license?.id]) errors.push(`Źródło ${source.id}: nieznana licencja ${source.license?.id}`);
  if (source.liveSearch && !ADAPTERS[source.liveSearch]) errors.push(`Źródło ${source.id}: brak adaptera ${source.liveSearch}`);
  const normalized = source.url.toLowerCase().replace(/\/$/, '');
  if (urls.has(normalized)) warnings.push(`Duplikat URL: ${source.id} ↔ ${urls.get(normalized)}`);
  else urls.set(normalized, source.id);
  if (source.license?.id === 'UNKNOWN') warnings.push(`Licencja nieznana: ${source.id}`);
  if (source.license?.id === 'MIXED') warnings.push(`Licencje mieszane wymagają sprawdzenia obiektu: ${source.id}`);
}

const apiIds = new Set();
for (const api of APIS) {
  if (apiIds.has(api.id)) errors.push(`Duplikat ID API: ${api.id}`);
  apiIds.add(api.id);
  if (!api.name || !api.description) errors.push(`API ${api.id}: brak nazwy lub opisu`);
  assertUrl(api.docs, `API ${api.id}.docs`);
  assertUrl(api.baseUrl, `API ${api.id}.baseUrl`);
  if (api.sourceId && !sourceIds.has(api.sourceId)) errors.push(`API ${api.id}: nieznane sourceId ${api.sourceId}`);
  if (api.test) assertUrl(api.test.url, `API ${api.id}.test.url`);
  if (api.keyRequired && api.test) errors.push(`API ${api.id}: tester z kluczem nie może być publiczny`);
}

for (const seed of [...COLLECTION_SEEDS, ...PROJECT_SEEDS]) {
  for (const id of seed.resourceIds || []) if (!sourceIds.has(id)) errors.push(`${seed.id}: nieznany zasób ${id}`);
}

if (SOURCES.length < 90) errors.push(`Katalog za mały: ${SOURCES.length} źródeł (minimum 90).`);
if (APIS.length < 25) errors.push(`Katalog API za mały: ${APIS.length} (minimum 25).`);

if (errors.length) {
  console.error('❌ KATALOG NIE PRZESZŁŁ WALIDACJI');
  errors.forEach((error) => console.error(` - ${error}`));
  process.exit(1);
}

console.log('✅ Katalog przeszedł walidację.');
console.log(`   Źródła: ${SOURCES.length}`);
console.log(`   Kategorie: ${CATEGORIES.length}`);
console.log(`   API: ${APIS.length}`);
console.log(`   Publiczne testery: ${APIS.filter((item) => item.test && !item.keyRequired).length}`);
console.log(`   Adaptery live search: ${Object.keys(ADAPTERS).length}`);
console.log(`   Ostrzeżenia: ${warnings.length}`);
warnings.slice(0, 12).forEach((warning) => console.log(`   ⚠ ${warning}`));
