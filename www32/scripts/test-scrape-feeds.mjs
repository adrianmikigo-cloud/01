import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { isAllowedByRobots, parseICalendar, parseRss, runScrape } from './scrape-feeds.mjs';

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

const originalFetch = globalThis.fetch;
const requests = [];
const tempDir = await mkdtemp(path.join(os.tmpdir(), 'kociewie-scraper-test-'));
const outputPath = path.join(tempDir, 'inbox.json');
try {
  globalThis.fetch = async (url) => {
    const requested = new URL(url);
    requests.push(requested.href);
    if (requested.pathname === '/robots.txt') return new Response('User-agent: *\\nAllow: /\\n', { status: 200 });
    if (requested.searchParams.get('ical') === '1') return new Response(ics, { status: 200, headers: { 'content-type': 'text/calendar' } });
    throw new Error(`Unexpected test request: ${requested.href}`);
  };
  assert.equal(await runScrape(['--source', 'owidz', '--out', outputPath]), 0);
  const inbox = JSON.parse(await readFile(outputPath, 'utf8'));
  assert.equal(inbox.autoPublish, false);
  assert.equal(inbox.reviewRequired, true);
  assert.equal(inbox.candidates.length, 2);
  assert.ok(inbox.candidates.every((item) => item.reviewStatus === 'pending'));
  assert.equal(requests.length, 2);
  assert.ok(requests.every((url) => new URL(url).hostname === 'owidz.pl'));
} finally {
  globalThis.fetch = originalFetch;
  await rm(tempDir, { recursive: true, force: true });
}

console.log('OK: RSS/iCal parsing, robots rules, same-host fetch, private inbox and manual-review-only flow.');
