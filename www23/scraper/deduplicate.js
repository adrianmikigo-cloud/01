/**
 * WYDARZENIA KOCIEWIE – Deduplikacja wydarzeń z wielu źródeł
 * Wykrywa to samo wydarzenie opublikowane jednocześnie np. na sck.starogard.pl,
 * starogard.pl oraz kociewie24.eu (na podstawie daty, miejscowości i znormalizowanego tytułu).
 * Łączy pola uzupełniające bez nadpisywania zweryfikowanych danych pustymi wartościami.
 */

import { slugifyPl } from './normalize.js';

const STOP_WORDS = new Set([
  'w', 'we', 'na', 'z', 'ze', 'do', 'od', 'dla', 'oraz', 'i', 'o', 'po', 'pod', 'przy',
  'koncert', 'spektakl', 'wydarzenie', 'zapraszamy', 'starogardzie', 'gdanskim',
  'starogard', 'gdanski', 'tczewie', 'tczew', 'pelplinie', 'pelplin', 'gniewie', 'gniew',
  'owidzu', 'owidz', 'swieciu', 'swiecie', 'skarszewach', 'zblewie', '2026', '2027'
]);

export function extractSignatureTokens(title) {
  return slugifyPl(title)
    .split('-')
    .filter((token) => token.length > 2 && !STOP_WORDS.has(token));
}

export function tokenSimilarity(tokensA, tokensB) {
  if (!tokensA.length || !tokensB.length) return 0;
  const setA = new Set(tokensA);
  const setB = new Set(tokensB);
  let overlap = 0;
  for (const t of setA) {
    if (setB.has(t)) overlap++;
  }
  const minSize = Math.min(setA.size, setB.size);
  return minSize > 0 ? overlap / minSize : 0;
}

const LISTING_URL_PATTERNS = [
  /\/kalendarz-wydarzen\/?(\?.*)?$/i,
  /\/wydarzenia\/?(\?.*)?$/i,
  /\.pdf(\?.*)?$/i,
  /\.xml(\?.*)?$/i,
  /^https?:\/\/[^/]+\/?$/i
];

function isSpecificEventUrl(url) {
  if (!url) return false;
  return !LISTING_URL_PATTERNS.some((re) => re.test(url));
}

export function areDuplicateEvents(a, b) {
  if (!a || !b) return false;
  if (a.id === b.id) return true;
  if (
    isSpecificEventUrl(a.sourceUrl) &&
    isSpecificEventUrl(b.sourceUrl) &&
    a.sourceUrl === b.sourceUrl &&
    a.startDate === b.startDate
  ) {
    return true;
  }
  if (a.startDate !== b.startDate) return false;
  if (a.locationId && b.locationId && a.locationId !== b.locationId) return false;

  const tokensA = extractSignatureTokens(a.title);
  const tokensB = extractSignatureTokens(b.title);
  const sim = tokenSimilarity(tokensA, tokensB);
  return sim >= 0.65;
}

export function mergeEventPair(primary, secondary) {
  const merged = { ...primary };
  const fillableFields = [
    'startTime', 'endTime', 'venue', 'address', 'organizer',
    'price', 'ticketUrl', 'posterLocal', 'posterRemote', 'venueImageLocal'
  ];
  for (const key of fillableFields) {
    if (!merged[key] && secondary[key]) {
      merged[key] = secondary[key];
    }
  }
  if ((secondary.description || '').length > (merged.description || '').length) {
    merged.description = secondary.description;
  }
  if ((secondary.shortDescription || '').length > (merged.shortDescription || '').length && !merged.shortDescription) {
    merged.shortDescription = secondary.shortDescription;
  }
  if (merged.isFree === null && secondary.isFree !== null) {
    merged.isFree = secondary.isFree;
  }
  if (secondary.coordinatePrecision === 'venue' && merged.coordinatePrecision !== 'venue') {
    merged.lat = secondary.lat;
    merged.lng = secondary.lng;
    merged.coordinatePrecision = 'venue';
  }
  const extraSources = [...(merged.additionalSources || [])];
  if (secondary.sourceUrl && secondary.sourceUrl !== merged.sourceUrl) {
    if (!extraSources.some((s) => s.url === secondary.sourceUrl)) {
      extraSources.push({ name: secondary.sourceName, url: secondary.sourceUrl });
    }
  }
  merged.additionalSources = extraSources;
  merged.featured = Boolean(merged.featured || secondary.featured);
  return merged;
}

export function deduplicateEvents(events) {
  const result = [];
  for (const candidate of events) {
    if (!candidate) continue;
    const existingIdx = result.findIndex((item) => areDuplicateEvents(item, candidate));
    if (existingIdx === -1) {
      result.push(candidate);
    } else {
      result[existingIdx] = mergeEventPair(result[existingIdx], candidate);
    }
  }
  return result.sort((a, b) => {
    const cmpDate = a.startDate.localeCompare(b.startDate);
    if (cmpDate !== 0) return cmpDate;
    return (a.startTime || '99:99').localeCompare(b.startTime || '99:99');
  });
}
