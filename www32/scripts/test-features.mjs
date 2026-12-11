import assert from 'node:assert/strict';
import { buildEventsICS, googleCalendarUrl } from '../js/core/calendar-export.js';
import { findEventDuplicates } from '../js/core/duplicates.js';
import { reminderTimestamp } from '../js/core/notifications.js';
import { freshnessInfo } from '../js/core/freshness.js';
import { clearWeekendPlan, DEFAULT_LAYOUT, getReminders, getSubmissions, getWeekendPlan, LAYOUTS, removeReminder, removeSubmission, saveReminder, saveSubmission, toggleWeekendPlan } from '../js/core/store.js';

globalThis.localStorage = (() => {
  const values = new Map();
  return { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)) };
})();
globalThis.window = { dispatchEvent: () => true };

const duplicateRecords = [
  { slug: 'festyn-publiczny', title: 'Festyn Świąteczny', startDate: '2027-12-12', sourceUrl: 'https://example.org/festyn?utm_source=feed', city: 'Pelplin' },
  { slug: 'inny-dzien', title: 'Festyn Świąteczny', startDate: '2027-12-13', sourceUrl: 'https://example.org/inny', city: 'Pelplin' },
];
assert.deepEqual(findEventDuplicates({ title: 'festyn swiateczny', startDate: '2027-12-12', sourceUrl: 'https://example.org/new' }, duplicateRecords).map((event) => event.slug), ['festyn-publiczny']);
assert.deepEqual(findEventDuplicates({ title: 'Inna nazwa', startDate: '2027-12-13', sourceUrl: 'https://example.org/inny/?ref=feed' }, duplicateRecords).map((event) => event.slug), ['inny-dzien']);
assert.deepEqual(findEventDuplicates({ title: 'Brak daty', sourceUrl: 'https://example.org/new' }, duplicateRecords), []);

const allDay = {
  slug: 'jarmark-pl',
  title: 'Jarmark, koncert; finał',
  shortDescription: 'Opis wydarzenia\nDrugi wiersz',
  startDate: '2026-12-20',
  endDate: '2026-12-21',
  city: 'Starogard Gdański',
  venue: 'Rynek',
  sourceUrl: 'https://example.org/event',
};
const ics = buildEventsICS([allDay]);
assert.match(ics, /BEGIN:VCALENDAR/);
assert.match(ics, /DTSTART;VALUE=DATE:20261220/);
assert.match(ics, /DTEND;VALUE=DATE:20261222/); // ICS all-day end is exclusive.
assert.match(ics, /SUMMARY:Jarmark\\, koncert\\; finał/);
assert.match(ics, /Opis wydarzenia\\nDrugi wiersz/);

const timed = { ...allDay, title: 'Koncert nocny', startDate: '2026-12-20', endDate: '2026-12-20', startTime: '23:30' };
const timedICS = buildEventsICS([timed]);
assert.match(timedICS, /DTSTART;TZID=Europe\/Warsaw:20261220T233000/);
assert.match(timedICS, /TZID=Europe\/Warsaw/);
assert.match(timedICS, /DTEND;TZID=Europe\/Warsaw:20261221T013000/);
const google = new URL(googleCalendarUrl(timed));
assert.equal(google.searchParams.get('action'), 'TEMPLATE');
assert.equal(google.searchParams.get('ctz'), 'Europe/Warsaw');
assert.equal(google.searchParams.get('dates'), '20261220T233000/20261221T013000');

const winter = reminderTimestamp({ startDate: '2026-12-20', startTime: '18:00' }, 60);
assert.equal(new Date(winter).toISOString(), '2026-12-20T16:00:00.000Z');
const summer = reminderTimestamp({ startDate: '2026-07-20', startTime: '18:00' }, 60);
assert.equal(new Date(summer).toISOString(), '2026-07-20T15:00:00.000Z');
assert.equal(freshnessInfo({ verifiedAt: '2026-12-09' }, '2026-12-10').state, 'fresh');
assert.equal(freshnessInfo({ verifiedAt: '2026-10-01' }, '2026-12-10').state, 'stale');
assert.equal(freshnessInfo({}, '2026-12-10').state, 'unknown');

assert.equal(DEFAULT_LAYOUT, 'slider-showcase');
assert.ok(LAYOUTS.some(({ id }) => id === 'slider-showcase'));
assert.equal(LAYOUTS.length, 10);
assert.ok(LAYOUTS.some(({ id }) => id === 'slider-center-stage'));
assert.deepEqual(toggleWeekendPlan('event-a'), ['event-a']);
assert.deepEqual(toggleWeekendPlan('event-b'), ['event-a', 'event-b']);
assert.deepEqual(toggleWeekendPlan('event-a'), ['event-b']);
clearWeekendPlan();
assert.deepEqual(getWeekendPlan(), []);
assert.equal(saveReminder('event-b', { triggerAt: Date.now() + 1000, sent: false }), true);
assert.equal(getReminders()['event-b'].sent, false);
removeReminder('event-b');
assert.equal(getReminders()['event-b'], undefined);
assert.equal(saveSubmission({ id: 'proposal-1', title: 'Spotkanie' }), true);
assert.equal(getSubmissions()[0].id, 'proposal-1');
removeSubmission('proposal-1');
assert.equal(getSubmissions().length, 0);

console.log('OK: ICS/Google Calendar, Warsaw reminders, local planner/submissions and freshness labels.');
