import { normalizeText, tokenize } from './utils.js';

const SYNONYMS = {
  historia: ['history', 'archive', 'archives'], historyczne: ['history', 'historic'], historyczny: ['history', 'historic'],
  zdjecie: ['photo', 'image', 'photography'], zdjecia: ['photo', 'image', 'photography', 'photos'], foto: ['photo', 'image', 'photography'],
  film: ['video', 'movie', 'movies'], wideo: ['video'], dzwiek: ['audio', 'sound'], dzwieki: ['audio', 'sound'],
  muzyka: ['music', 'audio'], ksiazka: ['book'], ksiazki: ['book', 'books'], dane: ['data'], mapa: ['map', 'maps', 'geo'],
  mapy: ['map', 'maps', 'geo'], miasto: ['city', 'urban'], miasta: ['city', 'cities', 'urban'], model: ['model', 'models', 'ai'],
  modele: ['model', 'models', 'ai'], font: ['font', 'fonts', 'typography'], fonty: ['font', 'fonts', 'typography'],
  ikony: ['icon', 'icons'], ikona: ['icon', 'icons'], nauka: ['science', 'research'], edukacja: ['education'],
  podrecznik: ['textbook', 'textbooks'], podreczniki: ['textbook', 'textbooks'], biblioteki: ['library', 'libraries'],
  gra: ['game', 'games'], gry: ['game', 'games'], animacja: ['animation'], animacje: ['animation']
};

function termMatches(haystack, term) {
  const text = normalizeText(haystack);
  const normalized = normalizeText(term);
  return text.includes(normalized) || (SYNONYMS[normalized] || []).some((synonym) => text.includes(normalizeText(synonym)));
}

function includesAll(haystack, needles) {
  return needles.every((needle) => termMatches(haystack, needle));
}

export function parseSearchQuery(query = '') {
  const phrases = [...query.matchAll(/"([^"]+)"/g)].map((match) => match[1].trim()).filter(Boolean);
  const remainder = query.replace(/"[^"]+"/g, ' ');
  return { phrases, terms: tokenize(remainder) };
}

export function matchesResource(resource, filters = {}) {
  const query = filters.query || '';
  const { phrases, terms } = parseSearchQuery(query);
  const haystack = [resource.name, resource.description, resource.author, resource.publisher, resource.subcategory, ...(resource.tags || []), ...(resource.format || []), ...(resource.categories || [])].filter(Boolean).join(' ');
  if (!includesAll(haystack, terms) || !includesAll(haystack, phrases)) return false;
  if (filters.title && !includesAll(resource.name || '', tokenize(filters.title))) return false;
  if (filters.author && !includesAll(resource.author || resource.publisher || '', tokenize(filters.author))) return false;
  if (filters.category && !(resource.categories || []).includes(filters.category)) return false;
  if (filters.license && resource.license?.id !== filters.license) return false;
  if (filters.api && String(resource.api) !== filters.api) return false;
  if (filters.language && normalizeText(resource.language || '') !== normalizeText(filters.language) && !normalizeText(resource.language || '').includes(normalizeText(filters.language))) return false;
  if (filters.source && resource.sourceName !== filters.source && resource.publisher !== filters.source) return false;
  if (filters.tag && !(resource.tags || []).some((tag) => normalizeText(tag) === normalizeText(filters.tag))) return false;
  if (filters.type && normalizeText(resource.type || '') !== normalizeText(filters.type)) return false;
  if (filters.format && !(resource.format || []).some((format) => normalizeText(format).includes(normalizeText(filters.format)))) return false;
  const year = Number(resource.year);
  if (filters.yearFrom && (!year || year < Number(filters.yearFrom))) return false;
  if (filters.yearTo && (!year || year > Number(filters.yearTo))) return false;
  return true;
}

export function sortResources(resources, sort = 'relevance') {
  const items = [...resources];
  if (sort === 'name') items.sort((a, b) => a.name.localeCompare(b.name, 'pl'));
  else if (sort === 'newest') items.sort((a, b) => String(b.year || b.catalogDate || '').localeCompare(String(a.year || a.catalogDate || '')));
  else if (sort === 'oldest') items.sort((a, b) => String(a.year || a.catalogDate || '').localeCompare(String(b.year || b.catalogDate || '')));
  else if (sort === 'license') items.sort((a, b) => Number(Boolean(b.license?.verified)) - Number(Boolean(a.license?.verified)));
  return items;
}
