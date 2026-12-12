/**
 * KOCIEWIE LIVE — liczba slajdów i kolejność karuzeli na stronie głównej.
 * Uruchomienie: node scripts/test-slider.mjs
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// home.js importuje moduły korzystające z przeglądarki; pod minimalny DOM
// można jednak sprawdzić czysto danych logikę wyboru slajdów.
globalThis.window = {
  matchMedia: () => ({ matches: false }),
  addEventListener() {},
  removeEventListener() {},
  dispatchEvent() {},
};
globalThis.localStorage = {
  getItem: () => null,
  setItem() {},
  removeItem() {},
};
globalThis.document = { createElement: () => ({}) };

const { HOME_SLIDER_LIMIT, HOME_SLIDER_STYLES, homeSliderSlides } = await import('../js/views/home.js');

const makeEvent = (slug, featured = false) => ({
  slug,
  title: `Wydarzenie ${slug}`,
  startDate: '2026-12-13',
  phase: 'upcoming',
  isDraft: false,
  status: 'scheduled',
  featured,
  city: 'Starogard Gdański',
  locationId: 'starogard-gdanski',
  image: {
    jpg: 'assets/images/jpg/przyklad.jpg',
    webp: 'assets/images/webp/przyklad.webp',
    avif: 'assets/images/avif/przyklad.avif',
  },
});

const featured = Array.from({ length: 10 }, (_, index) => makeEvent(`fotografia-${index}`, true));
const upcoming = Array.from({ length: 20 }, (_, index) => makeEvent(`nadchodzace-${index}`));

// Kontekst jak w render(root, ctx) — wszystkie wydarzenia wyróżnione prowadzą karuzelę.
const ctx = { featured, upcoming: upcoming.slice(0, 6) };
const slides = homeSliderSlides(ctx, 'featured', 'all');

assert.equal(HOME_SLIDER_LIMIT, 13, 'karuzela ma 13 slajdów (8 + 5 nowych)');
assert.equal(HOME_SLIDER_STYLES.length, 10, 'pięć układów bazowych + pięć nowych układów');
assert.equal(new Set(HOME_SLIDER_STYLES.map((style) => style.id)).size, 10, 'identyfikatory styli są unikalne');
assert.equal(new Set(HOME_SLIDER_STYLES.map((style) => style.label)).size, 10, 'etykiety styli są unikalne');
for (const id of ['panorama', 'poster', 'cards', 'spotlight', 'split', 'band', 'sheet', 'frame', 'corner', 'columns']) {
  assert.ok(HOME_SLIDER_STYLES.some((style) => style.id === id), `brak stylu ${id}`);
}
const featuresCss = readFileSync(new URL('../css/features.css', import.meta.url), 'utf8');
for (const style of HOME_SLIDER_STYLES) {
  assert.ok(featuresCss.includes(`.home-slider__slide--${style.id}`), `brak reguły CSS dla stylu ${style.id}`);
}
assert.equal(slides.length, 13);
assert.deepEqual(
  slides.slice(0, featured.length).map((event) => event.slug),
  featured.map((event) => event.slug),
  'najpierw wszystkie wydarzenia wyróżnione redakcją',
);
assert.equal(new Set(slides.map((event) => event.slug)).size, slides.length, 'karuzela nie może dublować wydarzeń');
assert.ok(
  slides.slice(featured.length).every((event) => !event.featured),
  'po wydarzeniach wyróżnionych karuzela uzupełnia najbliższe terminy',
);

// Jawny limit nadal działa (np. gdyby inaczej ułożył karuzelę inne widok).
assert.equal(homeSliderSlides(ctx, 'featured', 'all', 5).length, 5);
assert.equal(homeSliderSlides(ctx, 'featured', 'all', 0).length, 16, 'limit 0 zwraca cały zestaw (10 wyróżnionych + 6 najbliższych)');

// Filtr lokalizacji i wykluczenie szkiców/odwołanych nadal działają.
const filtered = homeSliderSlides(ctx, 'featured', 'pelplin');
assert.equal(filtered.length, 0, 'brak wydarzeń dla wybranej miejscowości');
assert.equal(homeSliderSlides(ctx, 'featured', 'starogard-gdanski').length, 13, 'miejscowość domyślna nie zmienia karuzeli');

console.log(`OK: karuzela ma ${HOME_SLIDER_LIMIT} slajdów — najpierw wyróżnione, potem najbliższe terminy.`);
console.log('OK: limit i filtry lokalizacji działają niezależnie od liczby slajdów.');
