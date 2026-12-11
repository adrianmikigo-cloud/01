/** Pure helpers for human-reviewed duplicate hints. Nothing is auto-merged or published. */

function normaliseTitle(value) {
  return String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function normaliseUrl(value) {
  try {
    const url = new URL(String(value || ''));
    url.hash = '';
    url.search = '';
    return url.href.replace(/\/$/, '').toLowerCase();
  } catch {
    return '';
  }
}

/**
 * Suggest public records that may be the same event as an imported candidate.
 * Exact source URL matches regardless of date; title matches require the same date.
 */
export function findEventDuplicates(candidate, events = []) {
  const title = normaliseTitle(candidate?.title);
  const sourceUrl = normaliseUrl(candidate?.sourceUrl);
  const date = String(candidate?.startDate || '').slice(0, 10);
  if (!title && !sourceUrl) return [];

  return events.filter((event) => {
    const sameSource = sourceUrl && normaliseUrl(event.sourceUrl) === sourceUrl;
    const sameTitleAndDate = title && date && normaliseTitle(event.title) === title && String(event.startDate || '').slice(0, 10) === date;
    return Boolean(sameSource || sameTitleAndDate);
  });
}
