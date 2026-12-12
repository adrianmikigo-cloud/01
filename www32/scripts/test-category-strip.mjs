import assert from 'node:assert/strict';

// Minimal DOM stub: wystarcza do sprawdzenia logiki paska slajdów.
class FakeElement {
  constructor({ tag = 'div', classes = [], dataset = {}, children = {} } = {}) {
    this.tagName = tag.toUpperCase();
    this.classList = { contains: (name) => classes.includes(name) };
    this.dataset = dataset;
    this.children = children;
    this.disabled = false;
    this.textContent = '';
    this.cards = [];
    this.parentElement = null;
    this.scrollByCalls = [];
  }
  closest(selector) {
    if (selector === '.cat-slides') return this.classList.contains('cat-slides') ? this : null;
    if (selector === '[data-cat-scroll]') {
      return this.dataset.catScroll === undefined ? null : this;
    }
    return null;
  }
  querySelector(selector) {
    if (selector === '.cat-slide') return this.children.card || null;
    return null;
  }
  querySelectorAll() { return this.cards; }
  scrollBy(options) { this.scrollByCalls.push(options); }
  scrollTo(options) { this.scrollByCalls.push(options); }
}

function makeStrip({ width = 400, scrollWidth = 2000, scrollLeft = 0, cards = 1 } = {}) {
  const card = new FakeElement();
  card.getBoundingClientRect = () => ({ width });
  const prev = new FakeElement({ dataset: { catScroll: '-1' } });
  const next = new FakeElement({ dataset: { catScroll: '1' } });
  const status = new FakeElement();
  const strip = new FakeElement({ classes: ['cat-slides'], children: { card } });
  strip.cards = Array.from({ length: cards }, () => card);
  strip.scrollWidth = scrollWidth;
  strip.clientWidth = width;
  strip.scrollLeft = scrollLeft;
  strip.parentElement = new FakeElement();
  strip.parentElement.querySelector = (selector) => {
    if (selector === '#cat-slides-status') return status;
    if (selector.includes('-1')) return prev;
    if (selector.includes('1')) return next;
    return null;
  };
  return { strip, prev, next, status };
}

globalThis.Element = FakeElement;
const motionState = { matches: false };
globalThis.window = {
  matchMedia: () => motionState,
  addEventListener: () => {},
};
const listeners = new Map();
globalThis.document = {
  addEventListener: (type, handler) => listeners.set(type, handler),
  querySelectorAll: () => [],
};

const { cardStep, categoryPosition, scrollCategoryStrip, syncCategoryStrip, setupCategoryStrip } = await import('../js/core/category-strip.js');

// 1. Krok = szerokość karty + odstęp.
assert.equal(cardStep(makeStrip({ width: 380 }).strip), 388);

// 2. Przewinięcie w krokach, z zachowaniem ruchu zależnego od preferencji.
{
  const { strip } = makeStrip();
  scrollCategoryStrip(strip, 1);
  assert.equal(strip.scrollByCalls.length, 1);
  assert.equal(strip.scrollByCalls[0].left, 408);
  assert.equal(strip.scrollByCalls[0].behavior, 'smooth');
  scrollCategoryStrip(strip, -2);
  assert.equal(strip.scrollByCalls[1].left, -816);
}

// 3. reduced-motion → bez animacji.
{
  motionState.matches = true;
  const { strip } = makeStrip();
  scrollCategoryStrip(strip, 1);
  assert.equal(strip.scrollByCalls[0].behavior, 'auto');
  motionState.matches = false;
}

// 4. Brak karty = brak ruchu (pasek bez slajdów nie może się „pękać”).
{
  const empty = new FakeElement({ classes: ['cat-slides'] });
  scrollCategoryStrip(empty, 1);
  assert.deepEqual(empty.scrollByCalls, []);
}

// 5. Pozycja karty jest raportowana do komunikatu dla czytników ekranu.
{
  assert.equal(categoryPosition(makeStrip({ cards: 16 }).strip), '1 z 16');
  const moved = makeStrip({ cards: 16, scrollLeft: 408 });
  assert.equal(categoryPosition(moved.strip), '2 z 16');
  assert.equal(categoryPosition(new FakeElement()), '');
}

// 6. Przyciski blokują się na krańcach paska.
{
  const start = makeStrip({ scrollLeft: 0 });
  syncCategoryStrip(start.strip);
  assert.equal(start.status.textContent, '1 z 1');
  assert.equal(start.prev.disabled, true);
  assert.equal(start.next.disabled, false);

  const middle = makeStrip({ scrollLeft: 800 });
  syncCategoryStrip(middle.strip);
  assert.equal(middle.prev.disabled, false);
  assert.equal(middle.next.disabled, false);

  const many = makeStrip({ cards: 16, scrollLeft: 408 });
  syncCategoryStrip(many.strip);
  assert.equal(many.status.textContent, '2 z 16');

  const end = makeStrip({ scrollLeft: 1600 });
  syncCategoryStrip(end.strip);
  assert.equal(end.prev.disabled, false);
  assert.equal(end.next.disabled, true);

  const single = makeStrip({ scrollWidth: 400, scrollLeft: 0 });
  syncCategoryStrip(single.strip);
  assert.equal(single.prev.disabled, true);
  assert.equal(single.next.disabled, true);
}

// 7. Klik w przycisk i klawiatura wywołują to samo przewijanie.
{
  setupCategoryStrip();
  const click = listeners.get('click');
  const keydown = listeners.get('keydown');
  assert.equal(typeof click, 'function');
  assert.equal(typeof keydown, 'function');

  const { strip } = makeStrip();
  const button = new FakeElement({ dataset: { catScroll: '1' } });
  strip.parentElement.querySelector = (selector) => (selector.includes('-1') ? new FakeElement() : button);
  button.closest = (selector) => (selector === '[data-cat-scroll]' ? button : strip);
  button.disabled = false;
  click({ target: button });
  assert.equal(strip.scrollByCalls.at(-1).left, 408);

  const keyEvent = (key) => {
    const event = { key, prevented: false, preventDefault: () => { event.prevented = true; } };
    return event;
  };
  strip.scrollByCalls = [];
  const right = keyEvent('ArrowRight');
  keydown({ target: strip, ...right });
  assert.equal(right.prevented, true);
  assert.equal(strip.scrollByCalls.at(-1).left, 408);

  strip.scrollByCalls = [];
  const left = keyEvent('ArrowLeft');
  keydown({ target: strip, ...left });
  assert.equal(left.prevented, true);
  assert.equal(strip.scrollByCalls.at(-1).left, -408);

  strip.scrollByCalls = [];
  const home = keyEvent('Home');
  keydown({ target: strip, ...home });
  assert.equal(home.prevented, true);
  assert.equal(strip.scrollByCalls.at(-1).left, 0);

  strip.scrollByCalls = [];
  const end = keyEvent('End');
  keydown({ target: strip, ...end });
  assert.equal(end.prevented, true);
  assert.equal(strip.scrollByCalls.at(-1).left, 2000);
}

// 8. Kliknięcie w zwykły link nie rusza paska.
{
  setupCategoryStrip();
  const click = listeners.get('click');
  const { strip } = makeStrip();
  const link = new FakeElement();
  link.closest = () => null;
  click({ target: link });
  assert.deepEqual(strip.scrollByCalls, []);
}

console.log('OK: test-category-strip — krok, reduced-motion, pozycja w pasku, krańce, przyciski i klawiatura.');