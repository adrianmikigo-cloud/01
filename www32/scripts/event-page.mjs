import { parseHTML } from 'linkedom';

const clean = (value) => typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';
const first = (value) => Array.isArray(value) ? value[0] : value;
const name = (value) => clean(first(value)?.name || first(value));
function absolute(value, base) {
  if (!clean(value)) return '';
  try {
    const url = new URL(value, base);
    if (url.protocol === 'http:' && url.hostname === new URL(base).hostname) url.protocol = 'https:';
    if (url.protocol !== 'https:' || url.username || url.password || url.href.length > 2048) return '';
    url.hash = '';
    return url.href;
  } catch { return ''; }
}

export function calendarLinks(html, base, options = {}) {
  const { document } = parseHTML(html);
  const events = new Map();
  let next = '';
  let eventMatcher;
  let nextMatcher;
  let titleMatcher;
  try { eventMatcher = new RegExp(options.eventPathPattern || '^/wydarzenie/[^/]+/?$'); } catch { eventMatcher = /^\/wydarzenie\/[^/]+\/?$/; }
  try { nextMatcher = options.nextPathPattern ? new RegExp(options.nextPathPattern) : null; } catch { nextMatcher = null; }
  try { titleMatcher = options.eventTitlePattern ? new RegExp(options.eventTitlePattern, 'i') : null; } catch { titleMatcher = null; }
  for (const anchor of document.querySelectorAll('a[href]')) {
    const url = absolute(anchor.getAttribute('href'), base);
    if (!url || new URL(url).origin !== new URL(base).origin) continue;
    const { pathname } = new URL(url);
    const nextText = clean(anchor.textContent);
    const nextLink = anchor.matches('[rel=next], .next, [aria-label*=\"następ\" i], [title*=\"następ\" i]')
      || /^(?:następ\w*|zobacz więcej|więcej wydarzeń)$/i.test(nextText)
      || /\b(?:następ\w*\s+(?:stron\w*|wydarzen\w*|miesiąc\w*)|zobacz więcej|więcej wydarzeń)\b/i.test(nextText);
    if (nextLink && (nextMatcher ? nextMatcher.test(pathname) : /^\/kalendarz-wydarzen\/page\/\d+\/?$/.test(pathname))) next = url;
    if (!eventMatcher.test(pathname)) continue;
    const title = clean(anchor.getAttribute('title') || anchor.textContent || anchor.querySelector('img')?.getAttribute('alt'));
    if (titleMatcher && !titleMatcher.test(title)) continue;
    if (!events.has(url) || !events.get(url)) events.set(url, title);
  }
  return { events, next };
}

function schemaEvent(document, base) {
  const events = [];
  for (const script of document.querySelectorAll('script[type="application/ld+json"]')) {
    let data;
    try { data = JSON.parse(script.textContent); } catch { continue; }
    for (const node of [data].flat()) {
      for (const item of [node, ...[node?.['@graph'], node?.mainEntity].flat()]) {
        if ([item?.['@type']].flat().some(type => /Event$/.test(type))) events.push(item);
      }
    }
  }
  return events.find(event => absolute(event.url, base) === base) || (events.length === 1 ? events[0] : {});
}

function gallery(document, scope, event, base, { includePeripheral = false } = {}) {
  const images = new Map();
  function add(raw) {
    const url = absolute(raw, base);
    if (!url || /(?:^|[\/_.-])(?:logo|avatar|favicon|icon|placeholder|spinner|pixel|emoji)(?:[\/_.-]|$)|\.svg$|\.gif$/i.test(new URL(url).pathname)) return false;
    const key = url.replace(/-\d+x\d+(?=\.[a-z]+(?:\?|$))/i, '');
    if (!images.has(key) || url === key) images.set(key, url);
    return true;
  }
  for (const image of [event.image].flat()) add(image?.contentUrl || image?.url || image);
  for (const meta of document.querySelectorAll('meta[property="og:image"],meta[name="twitter:image"],meta[property="og:image:secure_url"]')) add(meta.getAttribute('content'));
  for (const node of scope.querySelectorAll('a[href],img,source[srcset],[data-bg],[style*="background"]')) {
    if (!includePeripheral && node.closest('aside,nav,footer,form,[role="complementary"],.related,.related-posts,.advert,.advertisement,[id*="advert"]')) continue;
    if (node.matches('a')) {
      const href = node.getAttribute('href');
      if (/\.(?:jpe?g|png|webp|avif)(?:[?#]|$)/i.test(href)) add(href);
      continue;
    }
    if (node.matches('img') && ['width','height'].some(key => parseInt(node.getAttribute(key), 10) < 100)) continue;
    const srcset = node.getAttribute('data-srcset') || node.getAttribute('srcset') || '';
    const largest = srcset.split(',').map(value => value.trim().split(/\s+/)).sort((a,b) => (parseFloat(b[1]) || 0) - (parseFloat(a[1]) || 0))[0][0];
    [node.getAttribute('data-full-url'), node.getAttribute('data-large_image'), largest,
      node.getAttribute('data-lazy-src'), node.getAttribute('data-original'), node.getAttribute('data-src'),
      node.getAttribute('data-bg'), node.getAttribute('src'),
      node.getAttribute('style')?.match(/background(?:-image)?\s*:[^;]*?url\(["']?([^"')]+)/i)?.[1]].some(add);
  }
  return [...images.values()];
}

function dateParts(value) {
  const polish = clean(value).match(/^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{4})(?:,?\s+(?:godz\.?\s*)?(\d{1,2}:\d\d))?/i);
  if (polish) return { date: `${polish[3]}-${polish[2].padStart(2,'0')}-${polish[1].padStart(2,'0')}`, time: polish[4]?.padStart(5,'0') };
  const match = clean(value).match(/^(\d{4}-\d\d-\d\d)(?:[T ](\d\d:\d\d))?/);
  if (!match) return {};
  if (match[2] && /(?:Z|[+-]\d\d:?\d\d)$/.test(value) && Number.isFinite(Date.parse(value))) {
    const local = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Warsaw', dateStyle: 'short', timeStyle: 'short' }).format(new Date(value));
    const [date, time] = local.split(' ');
    return { date, time };
  }
  return { date: match[1], time: match[2] };
}

export function eventDetails(html, base) {
  const { document } = parseHTML(html);
  const event = schemaEvent(document, base);
  // This queue is for human review, so retain same-page sidebar/recommendation images
  // as candidates. They are never promoted to the public gallery automatically.
  const imageCandidates = gallery(document, document, event, base, { includePeripheral: true });
  document.querySelectorAll('script,style,nav,footer,aside,form,.related,.related-posts,.tribe-related-events,.share-buttons').forEach(el => el.remove());
  const scope = document.querySelector('.entry-content,.event-description,.tribe-events-single-event-description,[itemprop="description"],.post-content,.article-content,.event-content,article,.tribe-events-single,main,#content') || document.querySelector('body') || document;
  const field = selector => {
    const el = document.querySelector(selector);
    return clean(el?.getAttribute('content') || el?.getAttribute('datetime') || el?.textContent);
  };
  const excluded = /breadcrumb|navigation|(^|[-_ ])menu|sidebar|widget|related|recommend|share|social|advert|cookie|banner|pagination|popup|modal|comment|newsletter|sponsor|promo/i;
  const textNodes = [...scope.querySelectorAll('h1,h2,h3,h4,h5,h6,p,li,blockquote,figcaption,dt,dd,address,pre')].filter(el => {
    for (let parent = el; parent && parent !== document; parent = parent.parentElement) {
      const tag = parent.tagName?.toLowerCase();
      const role = parent.getAttribute?.('role') || '';
      const label = `${parent.id || ''} ${parent.getAttribute?.('class') || ''}`;
      if (['nav','header','footer','aside','form'].includes(tag) || /^(navigation|complementary|contentinfo)$/.test(role) || excluded.test(label)) return false;
    }
    const text = clean(el.textContent);
    if (!text) return false;
    const linked = [...el.querySelectorAll('a')].reduce((size, anchor) => size + clean(anchor.textContent).length, 0);
    return !linked || linked / text.length < 0.8;
  });
  const paragraphs = textNodes.map(el => clean(el.textContent)).filter(Boolean).join('\n\n');
  const descriptions = [paragraphs,
    clean(event.description).replace(/<[^>]*>/g, ' '), field('meta[property="og:description"]'), field('meta[name="description"]')];
  const articleText = paragraphs || descriptions.slice(1).sort((a,b) => b.length - a.length)[0] || '';
  const location = first(event.location);
  const address = location?.address;
  const offer = first(event.offers);
  let start = dateParts(event.startDate || field('[itemprop="startDate"],.tribe-event-date-start,.event-date') || field('time[datetime]:not(.published):not(.updated):not([itemprop="datePublished"])'));
  const end = dateParts(event.endDate || field('[itemprop="endDate"],.tribe-event-date-end'));
  // CK Świecie displays its date in an unlabelled heading. Only use an exact
  // single date that agrees with the date in this event's details URL.
  const sourceUrl = new URL(base);
  const ckDate = sourceUrl.hostname === 'ckswiecie.eu' && sourceUrl.pathname.match(/^\/wydarzenia\/kalendarz\/details\/(\d{4}-\d{2}-\d{2})\/\d+-[^/]+\/?$/)?.[1];
  if (!start.date && ckDate) {
    const heading = [...document.querySelectorAll('h3')].map(el => clean(el.textContent))
      .find(value => /^\d{1,2}\.\d{1,2}\.\d{4}(?:\s+\d{1,2}:\d{2})?$/.test(value) && dateParts(value).date === ckDate);
    if (heading) start = dateParts(heading);
  }
  const ticket = [...scope.querySelectorAll('a[href]')].find(a => /^(kup (?:bilet|wejściówk)|bilety|rezerwacja)/i.test(clean(a.textContent)));
  return {
    title: clean(event.name) || field('h1') || field('meta[property="og:title"]'),
    description: articleText,
    startDate: start.date, startTime: start.time, endDate: end.date, endTime: end.time,
    venue: name(location) || field('[itemprop="location"] [itemprop="name"],.tribe-venue,.event-location'),
    address: clean(address) || [address?.streetAddress,address?.postalCode,address?.addressLocality].map(clean).filter(Boolean).join(', '),
    organizer: name(event.organizer) || field('.tribe-organizer,[itemprop="organizer"]'),
    price: offer?.price != null ? clean(`${offer.price} ${offer.priceCurrency || ''}`) : field('.tribe-events-cost'),
    ticketUrl: absolute(offer?.url || ticket?.getAttribute('href'), base),
    images: imageCandidates,
  };
}
