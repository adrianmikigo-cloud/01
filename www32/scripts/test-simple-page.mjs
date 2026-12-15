import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { parseHTML } from 'linkedom';

const html = await readFile(new URL('../prosty.html', import.meta.url), 'utf8');
const script = await readFile(new URL('../js/simple.js', import.meta.url), 'utf8');
const css = await readFile(new URL('../css/simple.css', import.meta.url), 'utf8');
const eventDetailCss = await readFile(new URL('../css/views.css', import.meta.url), 'utf8');
const home = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const header = await readFile(new URL('../js/components/header.js', import.meta.url), 'utf8');
const serviceWorker = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
const catalog = JSON.parse(await readFile(new URL('../data/events.json', import.meta.url), 'utf8'));
const polishLocale = await readFile(new URL('../assets/vendor/fullcalendar/pl.global.min.js', import.meta.url), 'utf8');
const eventIcons = await readFile(new URL('../assets/icons/event-icons.svg', import.meta.url), 'utf8');

assert.match(html, /matchMedia\('\(max-width: 720px\)'\)\.matches\s*;[\s\S]*?mobile\s*\?\s*'mobile'/, 'the mobile layout is selected automatically before first paint');
assert.match(html, /data-view-choice="cards"/);
assert.match(html, /<footer class="simple-footer"[\s\S]*?id="simpleFooterNav"/, 'the full site navigation is placed in the footer');
assert.doesNotMatch(html, /simple-top-nav|simple-menu-toggle|mobile-dock|id="simpleMenu"/, 'navigation controls are removed from the header and fixed mobile dock');
assert.match(script, /id="footerLocationSelect"/, 'miejscowości are available from the footer');
assert.match(script, /function renderMenu\(navigation\)/, 'footer menu items are built from the same site navigation data');
assert.match(script, /function renderSection\(/, 'menu routes are rendered by the simple interface instead of the old portal');
assert.match(html, /data-view-choice="list"/, 'desktop users can choose between two layouts');
assert.equal((script.match(/data-mobile-view-choice="(?:compact|photos|list)"/g) || []).length, 3, 'mobile users get three distinct layout choices');
assert.match(script, /kl_simple_mobile_view/, 'the selected phone layout is stored between visits');
assert.match(css, /data-mobile-layout="photos"/, 'the photo-forward phone layout has a distinct style');
assert.match(css, /data-mobile-layout="list"/, 'the text-list phone layout has a distinct style');
assert.match(html, /id="eventSearch"/);
assert.match(html, /id="eventRange"/);
assert.doesNotMatch(html, />Nadchodzące</, 'the redundant upcoming option is removed from the static page');
assert.doesNotMatch(script, />Nadchodzące</, 'the dynamically rendered page does not restore the upcoming option');
assert.match(script, /baseEvents\(\)\.filter\(\(event\) => event\.startDate >= todayISO\(\)\)/, 'only upcoming events are loaded into the simple view');
assert.match(css, /\.event-card__image img \{[^}]*object-position: center top/s, 'card crops keep the top of the image visible');
assert.match(css, /object-position: 50% 0 !important/, 'thumbnail crops stay anchored to the top even with inline crop metadata');
assert.match(script, /approvedEventThumbnail\(event\)/, 'the simplified page uses only approved event-specific images');
assert.match(script, /baseEvents\(\)/, 'the same public event catalog powers the simplified page');
assert.match(script, /prosty\.html\?event=\$\{encodeURIComponent\(event\.slug\)\}/, 'event cards open details in the simplified design');
assert.match(script, /function renderDetail\(event\)/, 'the new page includes an event detail view in the same simple template');
assert.doesNotMatch(script, /Otwórz oryginalną grafikę/, 'the original-image link label is removed');
assert.doesNotMatch(script, /Grafika wydarzenia/, 'the source caption under the artwork is removed');
assert.match(script, /event\.image\?\.jpg \|\| event\.sourceArticleImages\?\.\[0\]/, 'the main event artwork is shown before falling back to approved source artwork');
assert.match(css, /\.simple-detail__hero-image picture, \.simple-detail__hero-image img \{[^}]*height: auto;[^}]*object-fit: contain/s, 'the full event artwork keeps its natural aspect ratio');
assert.match(css, /\.simple-detail__article-media \.simple-detail__hero-image \{[^}]*width: 100%;[^}]*margin: 0/s, 'the main event artwork spans the full article width');
assert.match(css, /\.simple-detail__content\.simple-detail__article \{[^}]*padding: 0/s, 'the artwork is placed inside the article card');
assert.match(eventDetailCss, /\.detail-hero__media img \{[^}]*width: 100%;[^}]*height: auto;[^}]*object-fit: contain/s, 'the full portal detail hero displays the complete graphic at natural height');
assert.match(eventDetailCss, /\.detail-hero__media \{[^}]*width: 100vw;[^}]*margin-left: calc\(50% - 50vw\)/s, 'the full portal detail graphic is full bleed');
assert.match(script, /sourceArticleText/, 'the simple detail view includes approved long-form source text');
assert.match(css, /@media \(max-width: 720px\)/, 'the compact phone layout uses a mobile breakpoint');
assert.match(css, /env\(safe-area-inset-bottom\)/, 'the responsive footer respects the device safe area');
assert.match(css, /simple-detail__story p \{[^}]*font-size: 16px/s, 'event body text is larger and comfortable to read');
assert.match(css, /--simple-reading-font: 'Manrope'/, 'the whole simple site uses the modern reading typeface');
assert.match(css, /--simple-display-font: 'Plus Jakarta Sans'/, 'all page headings use a distinct modern display typeface');
assert.match(css, /--simple-copy-leading: 1\.78/, 'the site uses a generous global reading rhythm');
assert.match(css, /text-wrap: pretty/, 'paragraphs use balanced modern text wrapping');
assert.match(css, /\.simple-detail__info-lead p,[\s\S]*?text-align: justify;/, 'the article lead and body copy are justified');
assert.match(css, /text-indent: 1\.15em/, 'article paragraphs have book-style indentation');
assert.match(css, /simple-detail__bullet-list:not\(\.simple-detail__fact-list\)/, 'source lists get visible bullets and indentation');
assert.match(script, /https:\/\/wa\.me\/\?text=/, 'WhatsApp sharing uses the official link endpoint');
assert.match(script, /data-share-messenger/, 'the detail view has a Messenger share button');
assert.match(script, /fb-messenger:\/\//, 'Messenger opens its native share target on mobile');
assert.match(script, /navigator\.clipboard/, 'Messenger sharing can copy the bare event link');
assert.match(css, /\.simple-detail__share-actions/, 'share buttons are styled as a separate action group');
assert.match(css, /--simple-green: #2858e8/, 'the refreshed page uses the reference cobalt palette');
assert.match(css, /simple-hero h1 span \{[\s\S]*?linear-gradient\(100deg, #235de9[\s\S]*?background-clip: text/s, 'the main hero uses the blue-to-violet display accent');
assert.match(css, /simple-detail__facts dt \{[^}]*font-weight: 900/s, 'important event labels are printed in bold uppercase');
assert.match(css, /@media print/, 'event details have a clean print stylesheet');
assert.doesNotMatch(script, /class="simple-detail__title-label"/, 'the redundant event-name label is removed from the detail view');
assert.match(script, /redundantNameLabel/, 'a legacy source-text name label is also removed');
for (const name of ['calendar', 'clock', 'pin', 'map', 'ticket', 'building', 'info', 'image', 'sparkle']) {
  assert.match(eventIcons, new RegExp(`id="${name}"`), `the pastel icon pack contains the ${name} icon`);
}
assert.match(html, /assets\/icons\/event-icons\.svg/, 'the simple page preloads the icon pack');
assert.match(script, /assets\/icons\/event-icons\.svg#/, 'the detail view renders icons from the SVG pack');
assert.match(css, /simple-detail__fact--calendar/, 'fact icons have larger pastel badges');
assert.match(home, /location\.replace\('prosty\.html'\)/, 'the Pages home opens the simplified version automatically on phones');
assert.match(header, /assetRoot\(\)\}prosty\.html/, 'desktop site navigation links to the simplified page');
assert.match(serviceWorker, /kl-www32-v19/);
assert.match(serviceWorker, /'\.\/prosty\.html'/, 'the simplified page is included in the offline cache');
assert.match(serviceWorker, /assets\/vendor\/fullcalendar\/index\.global\.min\.js/, 'FullCalendar is available offline');
assert.match(serviceWorker, /source-event-media\.json[\s\S]*source-event-text\.json/, 'approved image and text data are cached for offline use');
assert.match(html, /assets\/vendor\/fullcalendar\/index\.global\.min\.js/, 'the simple page loads the local FullCalendar bundle');
assert.match(html, /assets\/vendor\/fullcalendar\/pl\.global\.min\.js/, 'the simple page loads the Polish FullCalendar locale');
assert.match(polishLocale, /code:"pl"/, 'the Polish locale is bundled locally');
assert.match(html, /href="prosty\.html\?section=kalendarz"/, 'the header links directly to the event calendar');
assert.match(script, /new CalendarClass\(mount, \{/, 'the calendar section initializes FullCalendar');
assert.match(script, /locale: 'pl'/, 'FullCalendar uses Polish labels');
assert.match(script, /dayGridMonth,timeGridWeek,listMonth/, 'the calendar offers month, week and list views');
assert.match(script, /prosty\.html\?event=\$\{encodeURIComponent\(slug\)\}/, 'calendar events open the matching simple event details');
assert.match(css, /\.fullcalendar \.fc-toolbar-title/, 'FullCalendar is styled to match the simple page');

const originalFetch = globalThis.fetch;
const setupBrowser = (search = '', mobile = true) => {
  const { document, window } = parseHTML(html);
  const media = { matches: mobile, addEventListener() {} };
  window.matchMedia = () => media;
  window.__KOCIEWIE_ROOT__ = '';
  window.__calendarInstances = [];
  window.FullCalendar = {
    Calendar: class {
      constructor(element, options) {
        this.element = element;
        this.options = options;
        this.addedEvents = null;
        window.__calendarInstances.push(this);
      }
      render() { this.rendered = true; this.element.innerHTML = '<div class="fc-test-calendar"></div>'; }
      removeAllEvents() { this.options.events = []; }
      addEventSource(events) { this.addedEvents = events; }
      getDate() { return new Date(2026, 11, 1); }
    },
  };
  if (window.history) window.history.replaceState = () => {};
  globalThis.document = document;
  globalThis.window = window;
  globalThis.location = { hostname: 'adrianmikigo-cloud.github.io', origin: 'https://adrianmikigo-cloud.github.io', pathname: '/01/www32/prosty.html', href: `https://adrianmikigo-cloud.github.io/01/www32/prosty.html${search}`, search };
  const storage = new Map();
  globalThis.localStorage = { getItem: (key) => storage.get(key) || null, setItem: (key, value) => storage.set(key, String(value)), removeItem: (key) => storage.delete(key) };
  return { document, window, media, storage };
};

globalThis.fetch = async (resource) => {
  const filename = String(resource).split('/').at(-1);
  const body = await readFile(new URL(`../data/${filename}`, import.meta.url), 'utf8');
  return new Response(body, { status: 200, headers: { 'content-type': 'application/json' } });
};

try {
  const mobile = setupBrowser();
  await import('../js/simple.js?mobile-test');
  assert.equal(document.documentElement.dataset.view, 'mobile', 'phone width forces the mobile layout regardless of saved desktop mode');
  assert.equal(document.documentElement.dataset.mobileLayout, 'compact', 'the compact layout is the mobile default');
  assert.equal(document.querySelectorAll('[data-mobile-view-choice]').length, 3, 'three mobile layout options are shown');
  mobile.document.querySelector('[data-mobile-view-choice="photos"]').click();
  assert.equal(document.documentElement.dataset.mobileLayout, 'photos', 'selecting the photo layout updates the page immediately');
  assert.equal(mobile.storage.get('kl_simple_mobile_view'), 'photos', 'the selected mobile layout is remembered');
  assert.equal(mobile.document.querySelector('[data-mobile-view-choice="photos"]').getAttribute('aria-pressed'), 'true', 'the selected layout is announced accessibly');
  assert.ok(document.querySelectorAll('.event-card').length > 0, 'the simplified listing renders events from the real catalog');
  const today = new Date().toISOString().slice(0, 10);
  const upcomingTitles = new Set(catalog.filter((event) => event.startDate >= today).map((event) => event.title));
  assert.ok([...document.querySelectorAll('.event-card h3')].every((title) => upcomingTitles.has(title.textContent)), 'the listing contains only upcoming events');
  assert.ok([...document.querySelectorAll('#eventRange option')].every((option) => option.value !== 'upcoming'), 'there is no redundant upcoming-only choice');
  assert.ok(document.querySelector('#categoryStrip [data-category]'), 'the listing provides working category filters');
  assert.ok(document.querySelectorAll('#simpleFooterNav a').length >= 11, 'the footer includes site sections plus useful shortcuts');
  assert.ok(document.querySelectorAll('#footerLocationSelect option').length > 1, 'the footer location dropdown is populated with real locations');
  for (const section of ['kalendarz', 'mapa', 'kategorie', 'miejscowosci', 'aktualnosci', 'o-portalu', 'kontakt', 'zrodla', 'planer', 'powiadomienia', 'zglos-wydarzenie']) {
    setupBrowser(`?section=${section}`);
    await import(`../js/simple.js?section-${section}`);
    assert.ok(document.querySelector('#main .simple-subpage'), `${section} opens inside the simple template`);
  }

  const calendarPage = setupBrowser('?section=kalendarz&month=2026-12', false);
  await import('../js/simple.js?fullcalendar-test');
  const calendar = calendarPage.window.__calendarInstances.at(-1);
  assert.ok(calendar?.rendered, 'FullCalendar is initialized and rendered inside the simple template');
  assert.equal(calendar.options.locale, 'pl', 'the visible calendar uses Polish localization');
  assert.equal(calendar.options.initialView, 'dayGridMonth', 'desktop opens the month view');
  assert.equal(calendar.options.events.length, catalog.filter((event) => event.startDate >= today).length, 'the calendar receives upcoming catalog events only');
  assert.ok(calendar.options.events.every((event) => /^\d{4}-\d{2}-\d{2}/.test(event.start)), 'every calendar entry has a valid start date');
  assert.ok(calendar.options.events.some((event) => event.extendedProps?.slug === 'kayah-i-harcerska-orkiestra-deta-ckis-tczew-2027'), 'real event slugs are retained for detail links');
  assert.match(calendarPage.document.querySelector('#calendarResultsCount').textContent, /wydarzeń|wydarzenia|wydarzenie/);
  const allCalendarEvents = calendar.options.events.length;
  const categoryField = calendarPage.document.querySelector('#calendarCategory');
  categoryField.querySelectorAll('option').forEach((option) => {
    if (option.getAttribute('value') === 'koncerty') option.setAttribute('selected', '');
    else option.removeAttribute('selected');
  });
  categoryField.dispatchEvent(new calendarPage.window.Event('change'));
  assert.ok(calendar.addedEvents.length > 0 && calendar.addedEvents.length < allCalendarEvents, 'category filters update FullCalendar events');
  assert.ok(calendar.addedEvents.every((event) => event.extendedProps.categoryIds.includes('koncerty')), 'only events tagged with the selected category remain after filtering');

  const mobileCalendarPage = setupBrowser('?section=kalendarz');
  await import('../js/simple.js?fullcalendar-mobile-test');
  const mobileCalendar = mobileCalendarPage.window.__calendarInstances.at(-1);
  assert.equal(mobileCalendar?.options.initialView, 'listMonth', 'phones open a readable event list instead of a cramped month grid');

  setupBrowser('?event=fleak-futrzak-i-ja-poranek-filmowy-tczew-2027');
  await import('../js/simple.js?detail-test');
  assert.ok(document.querySelector('.simple-detail'), 'event details stay in the simplified template');
  assert.ok(document.querySelector('.simple-detail__hero-image img')?.getAttribute('src')?.includes('270124-spektal-sensoryczny'), 'the detail image still uses the approved original photo');
  assert.equal(document.querySelector('.simple-detail__hero-image')?.getAttribute('href'), null, 'the artwork is no longer a link to the original graphic');
  assert.ok(document.querySelector('#simpleFooterNav a[href*=\"section=wydarzenia\"]'), 'the footer menu links back to the event list');

  setupBrowser('?event=kayah-i-harcerska-orkiestra-deta-ckis-tczew-2027');
  await import('../js/simple.js?kayah-detail-test');
  const kayahDetail = document.querySelector('.simple-detail');
  const kayahText = kayahDetail.textContent;
  assert.ok(kayahText.includes('Tczew') && kayahText.includes('17:00') && kayahText.includes('Kayah'), 'the event page shows all available Tczew facts and the matched editorial text');
  assert.doesNotMatch(kayahText, /Pelplin|Kiszewski|Starej Kiszewie/, 'a source-text record for a different town is not shown on this event');
  assert.ok(kayahDetail.querySelector('.simple-detail__article > .simple-detail__article-media .simple-detail__hero-image'), 'the main event graphic is loaded inside the article');
  assert.equal(kayahDetail.querySelector('.simple-detail__article-media figcaption'), null, 'the graphic has no source caption');
  assert.doesNotMatch(kayahText, /Grafika wydarzenia/, 'the source caption text is gone');
  assert.ok(kayahDetail.querySelector('.simple-detail__article-body .simple-detail__facts'), 'event facts follow the graphic inside the article');
  assert.ok(kayahDetail.querySelector('.simple-detail__story--info'), 'the editorial description and full source text share one info section');
  assert.doesNotMatch(kayahText, /O wydarzeniu|Pełne informacje/, 'the old duplicate section labels are removed');
  assert.equal(kayahDetail.querySelector('details'), null, 'event information is visible without a collapsed text disclosure');
  assert.ok(kayahDetail.querySelector('.simple-detail__facts dt svg.simple-icon'), 'event facts use the new SVG icon pack');
  assert.ok(kayahDetail.querySelector('.simple-detail__fact--clock'), 'hours have a dedicated icon and emphasized value');
  assert.ok(kayahDetail.querySelector('.simple-detail__fact--pin'), 'venues have a dedicated icon and emphasized value');
  assert.equal(kayahDetail.querySelector('.simple-detail__title-label'), null, 'the NAZWA WYDARZENIA label is gone');
  assert.ok([...kayahDetail.querySelectorAll('.simple-detail__facts dt')].some((label) => label.textContent.includes('Data')), 'date is clearly labeled');
  assert.ok([...kayahDetail.querySelectorAll('.simple-detail__facts dt')].some((label) => label.textContent.includes('Gdzie')), 'location is clearly labeled');

  setupBrowser('?event=staszek-z-gor-goralski-wieczor-koled-w-tczewie-2026');
  await import('../js/simple.js?staszek-detail-test');
  const staszekDetail = document.querySelector('.simple-detail');
  const info = staszekDetail.querySelector('.simple-detail__story--info');
  assert.ok(info, 'the info section is present');
  assert.match(info.querySelector('h2').textContent, /info/, 'the merged section is labelled info');
  assert.ok(info.querySelector('.simple-detail__info-lead'), 'the former O wydarzeniu text is moved into info as its lead');
  assert.match(info.textContent, /Przedświąteczny koncert/, 'the editorial description is inside info');
  assert.match(info.textContent, /Góralska tradycja/, 'the complete source article remains in info');
  assert.ok(info.querySelector('h3'), 'article subheadings are formatted as headings');
  assert.ok(info.querySelector('.simple-detail__fact-list'), 'date, place and ticket lines are formatted as a fact list');
  assert.ok(info.querySelector('strong'), 'important labels are bold in the article');
  const boldText = [...info.querySelectorAll('strong')].map((node) => node.textContent);
  assert.ok(boldText.some((value) => /Staszek z Gór/i.test(value)), 'performer names are bold in the article');
  assert.ok(boldText.some((value) => /18:00/.test(value)), 'event hours are bold in the article');
  assert.equal(staszekDetail.querySelectorAll('.simple-detail__story').length, 1, 'there is only one article-text section');
  const share = staszekDetail.querySelector('.simple-detail__share');
  assert.ok(share, 'the event has share controls');
  const whatsappHref = share.querySelector('.simple-share--whatsapp').getAttribute('href');
  assert.match(whatsappHref, /^https:\/\/wa\.me\/\?text=https%3A%2F%2F/, 'WhatsApp receives the canonical event URL');
  assert.equal(new URL(whatsappHref).searchParams.get('text'), 'https://adrianmikigo-cloud.github.io/01/www32/wydarzenia/staszek-z-gor-goralski-wieczor-koled-w-tczewie-2026.html', 'WhatsApp receives only the bare event link, with no added text');
  assert.ok(share.querySelector('[data-share-messenger]'), 'Messenger sharing is available as a button');
  assert.equal(share.querySelector('.simple-share--facebook'), null, 'the old Facebook button is removed');
  assert.equal(share.querySelector('.simple-share--instagram'), null, 'the old Instagram button is removed');

  setupBrowser('?event=pubquiz-w-swieciu-grudzien-2026');
  await import('../js/simple.js?pubquiz-format-test');
  const pubquizDetail = document.querySelector('.simple-detail');
  assert.ok(pubquizDetail.querySelector('.simple-detail__bullet-list:not(.simple-detail__fact-list)'), 'short source lines are rendered as a readable bullet list');
  assert.match(pubquizDetail.textContent, /nagrody pieniężne/, 'list content is preserved');
  assert.ok(pubquizDetail.querySelector('.simple-detail__key-line strong'), 'organizer and other practical labels are bold');
  console.log('OK: simplified event pages combine clean full-width artwork, justified and structured text, plus WhatsApp and Messenger link sharing.');
} finally {
  globalThis.fetch = originalFetch;
}
