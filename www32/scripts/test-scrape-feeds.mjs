import { calendarLinks, eventDetails } from './event-page.mjs';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { catalogDetailSource, isAllowedByRobots, parseICalendar, parseRss, runScrape } from './scrape-feeds.mjs';

const owidz = {
  id: 'owidz', name: 'GOKiS Grodzisko Owidz',
  url: 'https://owidz.pl/wydarzenia/',
  scrape: { url: 'https://owidz.pl/?post_type=tribe_events&ical=1' },
};
const ics = [
  'BEGIN:VCALENDAR',
  'BEGIN:VEVENT',
  'UID:fest-2027@owidz.pl',
  'DTSTAMP:20261210T100000Z',
  'DTSTART;VALUE=DATE:20270410',
  'DTEND;VALUE=DATE:20270412',
  'SUMMARY:Wiosenny festiwal\\, edycja 2',
  'DESCRIPTION:Program\\nWarsztaty i koncerty',
  'LOCATION:Grodzisko Owidz',
  'URL:https://owidz.pl/wydarzenia/festiwal-2027/',
  'END:VEVENT',
  'BEGIN:VEVENT',
  'UID:koncert-1@owidz.pl',
  'DTSTART;TZID=Europe/Warsaw:20270410T183000',
  'DTEND;TZID=Europe/Warsaw:20270410T203000',
  'SUMMARY:Koncert wieczorny',
  'URL:https://owidz.pl/wydarzenia/koncert/',
  'END:VEVENT',
  'END:VCALENDAR',
].join('\r\n');
const icalCandidates = parseICalendar(ics, owidz);
assert.equal(icalCandidates.length, 2);
assert.equal(icalCandidates[0].title, 'Wiosenny festiwal, edycja 2');
assert.equal(icalCandidates[0].startDate, '2027-04-10');
assert.equal(icalCandidates[0].endDate, '2027-04-11'); // DTEND is exclusive in all-day iCalendar events.
assert.equal(icalCandidates[0].venue, 'Grodzisko Owidz');
assert.equal(icalCandidates[0].reviewStatus, 'pending');
assert.ok(icalCandidates[0].missing.includes('startDate') === false);
assert.equal(icalCandidates[1].startTime, '18:30');
assert.equal(icalCandidates[1].endTime, '20:30');

const mok = {
  id: 'mok-pelplin', name: 'Miejski Ośrodek Kultury w Pelplinie',
  url: 'https://mok.pelplin.pl/',
  scrape: { url: 'https://mok.pelplin.pl/aktualnosci.xml' },
};
const rss = `<?xml version="1.0"?><rss><channel>
  <item><title>Warsztaty teatralne</title><link>https://mok.pelplin.pl/warsztaty/</link>
  <guid>mok-abc</guid><pubDate>Fri, 11 Dec 2026 10:00:00 +0100</pubDate>
  <description><![CDATA[<p>Zapisy na zajęcia.</p>]]></description></item>
  <item><title>Ogłoszenie bez adresu wydarzenia</title><description>Krótka informacja</description></item>
</channel></rss>`;
const rssCandidates = parseRss(rss, mok);
assert.equal(rssCandidates.length, 1);
assert.equal(rssCandidates[0].sourceUrl, 'https://mok.pelplin.pl/warsztaty/');
assert.equal(rssCandidates[0].description, 'Zapisy na zajęcia.');
assert.equal(rssCandidates[0].publishedAt, '2026-12-11T09:00:00.000Z');
assert.ok(rssCandidates[0].missing.includes('startDate'));

const rules = `User-agent: *\nDisallow: /private\nAllow: /private/public\n`;
assert.equal(isAllowedByRobots(rules, 'https://example.test/events/'), true);
assert.equal(isAllowedByRobots(rules, 'https://example.test/private/page'), false);
assert.equal(isAllowedByRobots(rules, 'https://example.test/private/public/list'), true);
assert.equal(isAllowedByRobots(`User-agent: *\nDisallow: /files/*.pdf$`, 'https://example.test/files/flyer.pdf'), false);
assert.equal(isAllowedByRobots(`User-agent: *\nDisallow: /files/*.pdf$`, 'https://example.test/files/flyer.jpg'), true);

const page = `<html><head>
  <meta property="og:image" content="/poster-300x200.jpg">
  <script type="application/ld+json">bad json</script>
  <script type="application/ld+json">{"@graph":[{"@type":"TheaterEvent", "name":"Spektakl",
    "startDate":"2026-12-12T18:00:00Z", "image":{"url":"/poster.jpg"},
    "location":{"name":"CKiS", "address":{"addressLocality":"Tczew"}},
    "organizer":{"name":"Teatr"},"offers":{"price":0,"priceCurrency":"PLN","url":"/bilety"}}]}</script>
  </head><body><article><div class="entry-content"><p>Pełny opis spektaklu.</p><p>Obsada i program.</p>
  <img src="/logo.png"><img data-src="/foto.webp" src="data:,">
  <img srcset="small.png 200w, full.png 1200w"><img src="javascript:void(0)">
  <aside><img src="/reklama.jpg"></aside></div></article></body></html>`;
const base = 'https://kociewie24.eu/wydarzenie/test/';
const details = eventDetails(page, base);
assert.deepEqual(details.images, ['https://kociewie24.eu/poster.jpg','https://kociewie24.eu/foto.webp',base + 'full.png','https://kociewie24.eu/reklama.jpg']);
assert.equal(details.startTime, '19:00');
assert.equal(details.venue, 'CKiS');
assert.equal(details.price, '0 PLN');
assert.equal(details.address, 'Tczew');
assert.equal(details.ticketUrl, 'https://kociewie24.eu/bilety');
assert.match(details.description, /Obsada/);
assert.doesNotMatch(details.description, /reklama/i, 'source text should exclude sidebar and peripheral ad copy');
const sourceEvent = eventDetails(`<html><head><meta property="og:image" content="/wp-content/uploads/260614-poster.jpg"></head><body><article>
  <h1>VI Maraton MTB „Lisim Tropem” w Skórczu 2026</h1><div class="entry-content"><p>Skórcz ponownie stanie się rowerowym sercem Kociewia.</p>
  <h2>Trasa</h2><ul><li>Malownicze kociewskie lasy</li><li>Wymagające odcinki terenowe</li></ul></div></article></body></html>`,
  'https://kociewie24.eu/wydarzenie/vi-maraton-mtb-lisim-tropem-w-skorczu-2026/');
assert.equal(sourceEvent.title, 'VI Maraton MTB „Lisim Tropem” w Skórczu 2026');
assert.ok(sourceEvent.description.includes('Trasa') && sourceEvent.description.includes('Malownicze kociewskie lasy'));
assert.deepEqual(sourceEvent.images, ['https://kociewie24.eu/wp-content/uploads/260614-poster.jpg']);
const filteredPage = eventDetails(`<html><body><div class="breadcrumbs"><p>Strona główna</p></div><div class="site-menu"><h2>O Kociewiu</h2><p>Położenie Miejscowości Historia Haft Kociewski</p></div><main><h1>Wydarzenie</h1><div class="article-content"><p>Właściwy opis wydarzenia zawiera pełne informacje dla uczestników.</p><h2>Program wydarzenia</h2><p>Na uczestników czekają koncerty i atrakcje rodzinne.</p></div><aside><p>Polecane artykuły reklamowe.</p></aside></main></body></html>`, 'https://kociewie24.eu/wydarzenie/filtered/');
assert.match(filteredPage.description, /Właściwy opis wydarzenia/);
assert.match(filteredPage.description, /Program wydarzenia/);
assert.doesNotMatch(filteredPage.description, /Strona główna|O Kociewiu|Polecane artykuły/);
const longArticleText = `Wprowadzenie wydarzenia. ${'Szczegółowe informacje organizacyjne i program dla uczestników. '.repeat(130)} ZAKOŃCZENIE PEŁNEGO ARTYKUŁU.`;
const longArticle = eventDetails(`<html><body><article><div class="entry-content"><p>${longArticleText}</p></div></article></body></html>`, base);
assert.ok(longArticle.description.length > 6000, 'the entire source article is kept without a 6000-character cutoff');
assert.ok(longArticle.description.endsWith('ZAKOŃCZENIE PEŁNEGO ARTYKUŁU.'));
const listing = calendarLinks(`<a href="/wydarzenie/test/"></a><a href="/wydarzenie/test/">Spektakl</a>
  <a href="https://example.org/wydarzenie/obce/">Obce</a><a rel="next" href="/kalendarz-wydarzen/page/2/">Dalej</a>`,base);
assert.deepEqual([...listing.events], [[base, 'Spektakl']]);
assert.equal(listing.next, 'https://kociewie24.eu/kalendarz-wydarzen/page/2/');
const genericCalendar = `<main>
  <a href="/wydarzenia/10062/cysterski-jarmark-bozonarodzeniowy-2026">Cysterski Jarmark</a>
  <a href="/wydarzenia/10139/urodziny">Urodziny</a>
  <a href="/aktualnosci/komunikat">Komunikat gminy</a>
  <a href="/wydarzenia/lista/strona/2?limit=15">Zobacz więcej</a>
</main>`;
const generic = calendarLinks(genericCalendar, 'https://czarna-woda.pl/wydarzenia/lista', {
  eventPathPattern: '^/wydarzenia/\\d+/[^/]+$',
  nextPathPattern: '^/wydarzenia/lista/strona/\\d+/?$',
});
assert.deepEqual([...generic.events.keys()], [
  'https://czarna-woda.pl/wydarzenia/10062/cysterski-jarmark-bozonarodzeniowy-2026',
  'https://czarna-woda.pl/wydarzenia/10139/urodziny',
]);
assert.equal(generic.next, 'https://czarna-woda.pl/wydarzenia/lista/strona/2?limit=15');
const starogard = calendarLinks('<a href="/kalendarz-wydarzen/6960-dzien-seniora.html">Dzień Seniora</a><a href="/aktualnosci/6960-dzien-seniora.html">nie event</a>', 'https://starogard.pl/kalendarz-wydarzen/?view=list', { eventPathPattern: '^/kalendarz-wydarzen/[^/]+\\.html$' });
assert.equal(starogard.events.size, 1);
assert.equal([...starogard.events.keys()][0], 'https://starogard.pl/kalendarz-wydarzen/6960-dzien-seniora.html');
const pelplin = calendarLinks('<a href="/wydarzenia/10062/cysterski-jarmark-bozonarodzeniowy-2026">Cysterski Jarmark 2026</a><a href="https://outside.example/wydarzenia/9/outside">Obce</a><a href="/wydarzenia/strona/2">Następny</a>', 'https://pelplin.pl/wydarzenia', { eventPathPattern: '^/wydarzenia/\\d+/[^/]+$', nextPathPattern: '^/wydarzenia/strona/\\d+/?$' });
assert.equal(pelplin.events.size, 1);
assert.equal(pelplin.next, 'https://pelplin.pl/wydarzenia/strona/2');
const gmina = calendarLinks('<a href="/kalendarz-wydarzen/turniej.html">Turniej</a><a href="/kalendarz-wydarzen/strona-2/?date_start=2026">Kliknij aby przejść do następnej strony.</a>', 'https://gmina-tczew.pl/kalendarz-wydarzen/', { eventPathPattern: '^/kalendarz-wydarzen/[^/]+\\.html$', nextPathPattern: '^/kalendarz-wydarzen/strona-\\d+/?$' });
assert.equal(gmina.events.size, 1);
assert.equal(gmina.next, 'https://gmina-tczew.pl/kalendarz-wydarzen/strona-2/?date_start=2026');
const filteredCalendar = calendarLinks('<a href="/koncert/">Koncert jazzowy</a><a href="/promocja/">Nowa kolekcja w sklepie</a><a href="/spotkanie-z-mikolajem/">Mikołaj idzie w gości</a>', 'https://example.test/kategoria/aktualnosci/', { eventPathPattern: '^/[^/]+/$', eventTitlePattern: 'koncert|mikołaj' });
assert.deepEqual([...filteredCalendar.events.values()], ['Koncert jazzowy', 'Mikołaj idzie w gości']);
const gallerySource = JSON.parse(await readFile(new URL('../data/sources.json', import.meta.url), 'utf8')).find(source => source.id === 'galeria-neptun');
const galleryListing = calendarLinks('<a href="/grudzien-z-trzaskiem-igly/">Grudzień z trzaskiem igły</a><a href="/promocja/">Świąteczna kolekcja sklepu</a><a href="/mikolaj-idzie-w-gosci/">Mikołaj idzie w gości</a>', gallerySource.scrape.url, gallerySource.scrape);
assert.deepEqual([...galleryListing.events.values()], ['Grudzień z trzaskiem igły', 'Mikołaj idzie w gości']);
const biletynaSources = JSON.parse(await readFile(new URL('../data/sources.json', import.meta.url), 'utf8')).filter(source => source.id.startsWith('biletyna-'));
for (const source of biletynaSources) {
  const listing = calendarLinks('<a href="/kabaret/Kabaret-Neo-Nowka/IQ/Starogard-Gdanski">Kabaret</a><a href="/koncert/Ich-Troje/Michal-Wisniewski/Tczew">Koncert</a><a href="/koncert/Tczew">Kategoria miasta</a>', source.scrape.url, source.scrape);
  const suffix = source.id.endsWith('tczew') ? '/Tczew' : '/Starogard-Gdanski';
  assert.deepEqual([...listing.events.keys()], [new URL(source.id.endsWith('tczew') ? `/koncert/Ich-Troje/Michal-Wisniewski${suffix}` : `/kabaret/Kabaret-Neo-Nowka/IQ${suffix}`, source.scrape.url).href]);
}
const biletynaRobots = 'User-agent: *\nDisallow: /event/view/\nDisallow: /order/\n';
assert.equal(isAllowedByRobots(biletynaRobots, 'https://biletyna.pl/Starogard-Gdanski'), true);
assert.equal(isAllowedByRobots(biletynaRobots, 'https://biletyna.pl/kabaret/Kabaret-Neo-Nowka/IQ/Starogard-Gdanski'), true);
assert.equal(isAllowedByRobots(biletynaRobots, 'https://biletyna.pl/event/view/id/667524'), false);

const sources = JSON.parse(await readFile(new URL('../data/sources.json', import.meta.url), 'utf8'));
const newSources = Object.fromEntries(sources.filter(source => ['gmina-kaliska', 'ck-swiecie', 'csir-swiecie'].includes(source.id)).map(source => [source.id, source]));
assert.equal(Object.keys(newSources).length, 3);
const newListings = {
  'gmina-kaliska': '<a href="/wydarzenia/9703/ii-bieg-kaliski-">II Bieg Kaliski</a><a href="/wydarzenia/kategoria/5/strona/1/sport">Sport</a><a href="/wydarzenia/lista/strona/2?limit=16">zobacz więcej</a>',
  'ck-swiecie': '<a href="/wydarzenia/kalendarz/details/2026-12-20/854-niedzielne-wyklady">Niedzielne wykłady</a><a href="/wydarzenia/kalendarz?city=3">Świecie</a>',
  'csir-swiecie': '<a href="/wydarzenie/iv-memorial/">IV Memoriał</a><a href="/wydarzenia/">Lista</a>',
};
for (const [id, source] of Object.entries(newSources)) {
  assert.equal(source.scrape.enabled, true);
  assert.equal(source.scrape.requiresManualReview, true);
  const listing = calendarLinks(newListings[id], source.scrape.url, source.scrape);
  assert.equal(listing.events.size, 1, `${id}: accept the event and reject category/list links`);
  const eventUrl = [...listing.events.keys()][0];
  assert.equal(catalogDetailSource({ sourceUrl: eventUrl }, sources)?.id, id);
  assert.equal(catalogDetailSource({ sourceUrl: source.scrape.url }, sources), null);
  if (id === 'gmina-kaliska') assert.equal(listing.next, 'https://kaliska.pl/wydarzenia/lista/strona/2?limit=16');
}
const ckUrl = 'https://ckswiecie.eu/wydarzenia/kalendarz/details/2026-12-20/854-niedzielne-wyklady';
const ckPage = '<body><main><h1>Niedzielne wykłady</h1><p>Opis spotkania.</p><h3>20.12.2026 15:00</h3></main></body>';
assert.equal(eventDetails(ckPage, ckUrl).startDate, '2026-12-20');
assert.equal(eventDetails(ckPage, ckUrl).startTime, '15:00');
assert.equal(eventDetails(ckPage.replace('20.12.2026', '21.12.2026'), ckUrl).startDate, undefined, 'do not trust a heading that conflicts with the URL');
assert.equal(eventDetails(ckPage.replace('20.12.2026 15:00', '20.12.2026 - 22.12.2026'), ckUrl).startDate, undefined, 'do not guess dates from a range');
assert.equal(catalogDetailSource({ sourceUrl: 'https://kociewie24.eu/wydarzenie/vi-maraton-mtb-lisim-tropem-w-skorczu-2026/' }, sources)?.id, 'kociewie24');
assert.equal(catalogDetailSource({ sourceUrl: 'https://kociewie24.eu/kalendarz-wydarzen/' }, sources), null);
assert.equal(catalogDetailSource({ sourceUrl: 'https://osir.com.pl/wp-content/uploads/2026/02/kalendarz-OSIR-2026-1.pdf' }, sources), null);
assert.equal(catalogDetailSource({ sourceUrl: 'https://kociewie24.eu.evil.test/wydarzenie/test/' }, sources), null);
assert.equal(catalogDetailSource({ sourceUrl: 'https://www.galeria-neptun.eu/kalendarz.pdf' }, sources), null);

const originalFetch = globalThis.fetch;
const requests = [];
const tempDir = await mkdtemp(path.join(os.tmpdir(), 'kociewie-scraper-test-'));
const outputPath = path.join(tempDir, 'inbox.json');
try {
  globalThis.fetch = async (url) => {
    const requested = new URL(url);
    requests.push(requested.href);
    if (requested.pathname === '/robots.txt') return new Response(['User-agent: *', 'Disallow: /foto.webp', ''].join(String.fromCharCode(10)), { status: 200 });
    if (requested.searchParams.get('ical') === '1') return new Response(ics, { status: 200, headers: { 'content-type': 'text/calendar' } });
    if (requested.pathname === '/wydarzenia/festiwal-2027/') return new Response(page);
    if (requested.pathname === '/poster.jpg') return new Response('poster', { headers: { 'content-type': 'image/jpeg' } });
    if (requested.pathname === '/wydarzenia/festiwal-2027/full.png') return new Response('full image', { headers: { 'content-type': 'image/png' } });
    if (requested.pathname === '/wydarzenia/koncert/') return Response.redirect('https://example.org/');
    throw new Error(`Unexpected test request: ${requested.href}`);
  };
  assert.equal(await runScrape(['--source', 'owidz', '--out', outputPath]), 0);
  const inbox = JSON.parse(await readFile(outputPath, 'utf8'));
  assert.equal(inbox.autoPublish, false);
  assert.equal(inbox.reviewRequired, true);
  assert.equal(inbox.candidates.length, 2);
  assert.ok(inbox.candidates.every((item) => item.reviewStatus === 'pending'));
  assert.equal(inbox.candidates[0].venue, 'Grodzisko Owidz');
  assert.equal(inbox.candidates[0].images.length, 4, 'the review queue retains peripheral source-page images too');
  assert.equal(inbox.candidates[0].publishedAt, '2026-12-10T10:00:00.000Z');
  assert.match(inbox.candidates[1].detailError, /poza/);
  assert.equal(requests.length, 6);
  assert.ok(requests.every((url) => new URL(url).hostname === 'owidz.pl'));
  const feedDownloads = inbox.candidates[0].downloads;
  assert.equal(feedDownloads.length, 3);
  assert.equal(await readFile(path.join(tempDir, feedDownloads[0].file), 'utf8'), 'poster');
  assert.match(feedDownloads[1].error, /robots/);
  assert.equal(await readFile(path.join(tempDir, feedDownloads[2].file), 'utf8'), 'full image');
  const slug = 'kayah-i-harcerska-orkiestra-deta-ckis-tczew-2027';
  globalThis.fetch = async url => {
    assert.equal(url.origin, 'https://kociewie24.eu');
    if (url.pathname === '/robots.txt') return new Response('User-agent: *\nDisallow: /foto.webp');
    if (url.pathname === '/poster.jpg') return new Response('poster', { headers: { 'content-type': 'image/jpeg' } });
    if (url.pathname.startsWith('/wydarzenie/kayah-i-harcerska-orkiestra-deta-')) return new Response(page.replace('full.png 1200w', 'https://cdn.example.org/full.png 1200w'));
    throw new Error('Unexpected path');
  };
  assert.equal(await runScrape(['--event', `https://adrianmikigo-cloud.github.io/01/www32/#/wydarzenie/${slug}`, '--out', outputPath]), 0);
  const [record] = JSON.parse(await readFile(outputPath, 'utf8')).candidates;
  assert.equal(record.sourceId, 'kociewie24');
  assert.equal(record.eventSlug, slug);
  assert.deepEqual(record.missing, []);
  assert.equal(await readFile(path.join(tempDir, record.downloads[0].file), 'utf8'), 'poster');
  assert.match(record.downloads[1].error, /robots/);
  assert.match(record.downloads[2].error, /poza/);

  const originalNow = Date.now;
  Date.now = (() => { let now = 0; return () => (now += 2_000); })();
  for (const [id, source] of Object.entries(newSources)) {
    const origin = new URL(source.scrape.url).origin;
    const detailsUrl = [...calendarLinks(newListings[id], source.scrape.url, source.scrape).events.keys()][0];
    const calls = [];
    globalThis.fetch = async url => {
      const requested = new URL(url);
      calls.push(requested.href);
      assert.equal(requested.origin, origin);
      if (requested.pathname === '/robots.txt') return new Response('User-agent: *\nDisallow: /private/\n');
      if (requested.href === source.scrape.url) return new Response(newListings[id]);
      if (id === 'gmina-kaliska' && requested.pathname === '/wydarzenia/lista/strona/2') return new Response('<p>Brak kolejnych wydarzeń</p>');
      if (requested.href === detailsUrl) return new Response(id === 'ck-swiecie' ? ckPage : `<body><article><h1>Wydarzenie</h1><p>Opis do ręcznego sprawdzenia.</p><time datetime="2026-10-23T08:00">23 października</time></article></body>`);
      throw new Error(`Unexpected ${id} request: ${requested.href}`);
    };
    assert.equal(await runScrape(['--source', id, '--out', outputPath]), 0);
    const result = JSON.parse(await readFile(outputPath, 'utf8'));
    assert.equal(result.candidates.length, 1);
    assert.equal(result.autoPublish, false);
    assert.equal(result.candidates[0].reviewStatus, 'pending');
    if (id === 'ck-swiecie') assert.equal(result.candidates[0].startDate, '2026-12-20');
    if (id === 'csir-swiecie') {
      assert.equal(result.candidates[0].startDate, null, 'conflicting CSiR dates must not be presented as confirmed');
      assert.ok(result.candidates[0].missing.includes('startDate'));
    }
    assert.ok(calls.some(url => url.endsWith('/robots.txt')));
  }
  const catalogEvents = JSON.parse(await readFile(new URL('../data/events.json', import.meta.url), 'utf8'));
  const eligible = catalogEvents.filter(item => catalogDetailSource(item, sources));
  const catalogHtml = `<html><head><meta property="og:title" content="Szczegóły ze źródła"><meta property="og:image" content="/poster.jpg"></head><body><article><div class="entry-content"><p>Rozszerzony opis pobrany bezpośrednio ze strony wydarzenia.</p><p>Program i ważne informacje organizacyjne.</p></div></article></body></html>`;
  Date.now = (() => { let now = 0; return () => (now += 2_000); })();
  globalThis.fetch = async url => {
    const requested = new URL(url);
    if (requested.pathname === '/robots.txt') return new Response('User-agent: *\n');
    if (requested.pathname === '/poster.jpg') return new Response('catalog poster', { headers: { 'content-type': 'image/jpeg' } });
    return new Response(catalogHtml, { headers: { 'content-type': 'text/html; charset=utf-8' } });
  };
  assert.ok(eligible.length > 0);
  assert.equal(await runScrape(['--catalog-details', '--out', outputPath]), 0);
  const catalogInbox = JSON.parse(await readFile(outputPath, 'utf8'));
  assert.equal(catalogInbox.mode, 'catalog-details');
  assert.equal(catalogInbox.reviewRequired, true);
  assert.equal(catalogInbox.autoPublish, false);
  assert.equal(catalogInbox.eventsScanned, catalogEvents.length);
  assert.equal(catalogInbox.candidates.length, eligible.length);
  assert.ok(catalogInbox.candidates.every(item => item.updateExistingEvent && item.catalogEventId && item.reviewStatus === 'pending'));
  assert.ok(catalogInbox.candidates.every(item => item.description.includes('Rozszerzony opis')));
  assert.ok(catalogInbox.candidates.every(item => item.images.includes(new URL('/poster.jpg', item.sourceUrl).href)));
  assert.ok(catalogInbox.candidates.every(item => item.downloads.some(download => download.file)));
  Date.now = originalNow;
} finally {
  globalThis.fetch = originalFetch;
  await rm(tempDir, { recursive: true, force: true });
}

console.log('OK: RSS/iCal + configurable calendars, robots rules, same-host fetch, private inbox and manual-review-only flow.');
