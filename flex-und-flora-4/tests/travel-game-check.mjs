import assert from 'node:assert/strict';

import { createTravelChallenge } from '../js/core/mini-games.js';
import { getState } from '../js/core/store.js';
import { mountFahrkartenFox } from '../js/views/math-games.js';

class FakeNode {
  constructor(properties = {}) {
    Object.assign(this, properties);
    this.handlers = {};
  }

  addEventListener(type, handler) {
    this.handlers[type] = handler;
  }

  emit(type, event = {}) {
    this.handlers[type]?.(event);
  }
}

class FakeContainer {
  set innerHTML(value) {
    this.html = value;
    this.nodes = new Map();
    this.sentenceButtons = null;
  }

  get innerHTML() {
    return this.html;
  }

  querySelector(selector) {
    if (!this.nodes.has(selector)) this.nodes.set(selector, new FakeNode({ value: '' }));
    return this.nodes.get(selector);
  }

  querySelectorAll(selector) {
    if (selector !== '[data-travel-sentence]') return [];
    if (this.sentenceButtons) return this.sentenceButtons;

    this.sentenceButtons = [...this.html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)]
      .flatMap(([, attributes, content]) => {
        const choice = attributes.match(/data-travel-sentence="(\d+)"/);
        if (!choice) return [];
        return [new FakeNode({
          dataset: { travelSentence: choice[1] },
          className: attributes.match(/class="([^"]*)"/)?.[1] || '',
          textContent: content.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&'),
          disabled: /\sdisabled(?:\s|$)/.test(attributes),
        })];
      });
    return this.sentenceButtons;
  }
}

function mountGame(container, callbacks = {}) {
  return mountFahrkartenFox(container, {
    shell: (html) => html,
    onBack() {},
    onConfetti: callbacks.onConfetti,
    onToast: callbacks.onToast,
  });
}

function submitAmount(container, value) {
  container.querySelector('#travelAmount').value = value;
  let prevented = false;
  container.querySelector('#travelAmountForm').emit('submit', {
    preventDefault() { prevented = true; },
  });
  assert.ok(prevented, 'Amount submission must prevent a page reload');
}

const previousRandom = Math.random;
let confettiCount = 0;
let toastCount = 0;
try {
  // Keep the generated task stable so the rendered UI can be checked end-to-end.
  Math.random = () => 0.5;
  const challenge = createTravelChallenge();
  const beforePoints = getState().stats.points;
  const perfectRun = new FakeContainer();
  mountGame(perfectRun, {
    onConfetti() { confettiCount += 1; },
    onToast() { toastCount += 1; },
  });

  for (let round = 0; round < 5; round += 1) {
    submitAmount(perfectRun, challenge.roundTripText);
    const correctSentence = perfectRun.querySelectorAll('[data-travel-sentence]')
      .find((button) => button.textContent === challenge.answerSentence);
    assert.ok(correctSentence, 'Each round must offer the correct complete German sentence');
    correctSentence.emit('click');
    assert.match(perfectRun.innerHTML, /travel-sentence-option is-correct/);
    perfectRun.querySelector('#btnTravelNext').emit('click');
  }

  assert.match(perfectRun.innerHTML, /Kwoty: 5\/5/);
  assert.equal(getState().stats.points, beforePoints + 100, 'A perfect game awards 100 points across both steps');
  assert.equal(toastCount, 10, 'Each correct step displays a points toast');
  assert.equal(confettiCount, 1, 'A perfect game triggers confetti once');

  // Wrong amounts still move to the sentence stage and reveal the total; wrong
  // sentences are marked, but the run awards no points or confetti.
  const wrongRun = new FakeContainer();
  mountGame(wrongRun, { onConfetti() { confettiCount += 1; } });
  for (let round = 0; round < 5; round += 1) {
    submitAmount(wrongRun, '0');
    assert.ok(wrongRun.innerHTML.includes(challenge.roundTripText), 'A wrong amount reveals the correct total');
    const wrongSentence = wrongRun.querySelectorAll('[data-travel-sentence]')
      .find((button) => button.textContent !== challenge.answerSentence);
    assert.ok(wrongSentence, 'Each round must contain a distractor sentence');
    wrongSentence.emit('click');
    assert.match(wrongRun.innerHTML, /travel-sentence-option[^\"]*is-wrong/);
    wrongRun.querySelector('#btnTravelNext').emit('click');
  }

  assert.match(wrongRun.innerHTML, /Kwoty: 0\/5/);
  assert.equal(getState().stats.points, beforePoints + 100, 'Wrong answers do not award points');
  assert.equal(confettiCount, 1, 'A non-perfect game does not trigger confetti');
  console.log('✓ Fahrkarten-Fuchs flow, scoring, feedback, and summary checks passed.');
} finally {
  Math.random = previousRandom;
}
