import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { HEFTE, STRATEGIES, BADGES, SELF_CHECK_ITEMS } from '../js/data/hefte.js';
import { SPRACHE_UNITS } from '../js/data/sprache.js';
import { SCHREIBEN_UNITS, DIKTAT_ITEMS } from '../js/data/schreiben.js';
import { LESEN_TEXTS } from '../js/data/lesen.js';
import { HAIKU_EXAMPLES, ANLEITUNG_CHALLENGE } from '../js/data/texte.js';
import { FLASHCARD_DECKS, FLASHCARDS } from '../js/data/fiszki.js';
import { countWordSyllables, countLineSyllables } from '../js/core/syllables.js';
import { computeSpellingDiff, normalizeAnswer } from '../js/core/diff.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

// 1. Metadata sanity
assert.equal(HEFTE.length, 4, 'Expected 4 Themenhefte');
assert.equal(STRATEGIES.length, 5, 'Expected 5 Rechtschreib-Fächer strategies');
assert.ok(BADGES.length >= 8, 'Expected at least 8 badges');
assert.equal(SELF_CHECK_ITEMS.length, 12, 'Expected 12 self-check items');

// 2. Units & Exercises integrity
const allUnits = [...SPRACHE_UNITS, ...SCHREIBEN_UNITS];
const seenUnitIds = new Set();
const seenExIds = new Set();
let totalExercises = 0;

for (const u of allUnits) {
  assert.ok(!seenUnitIds.has(u.id), `Duplicate unit id: ${u.id}`);
  seenUnitIds.add(u.id);
  assert.ok(u.rule && u.rule.points.length >= 2, `Missing rule points in ${u.id}`);
  assert.ok(u.exercises.length >= 5, `Too few exercises in ${u.id}`);

  for (const ex of u.exercises) {
    totalExercises += 1;
    assert.ok(!seenExIds.has(ex.id), `Duplicate exercise id: ${ex.id}`);
    seenExIds.add(ex.id);
    assert.ok([1, 2, 3].includes(ex.niveau), `Invalid niveau in ${ex.id}`);
    assert.ok(ex.promptDe && ex.promptPl, `Missing prompts in ${ex.id}`);
    assert.ok(ex.explainDe && ex.explainPl, `Missing explanations in ${ex.id}`);

    if (ex.type === 'mc') {
      assert.ok(Array.isArray(ex.options) && ex.options.length >= 2, `Invalid options in ${ex.id}`);
      assert.ok(ex.options.includes(ex.answer), `Answer "${ex.answer}" not in options for ${ex.id}`);
      assert.equal(new Set(ex.options).size, ex.options.length, `Duplicate options in ${ex.id}`);
    } else if (ex.type === 'input') {
      assert.ok(typeof ex.answer === 'string' && ex.answer.trim().length > 0, `Invalid input answer in ${ex.id}`);
    } else if (ex.type === 'tiles') {
      assert.ok(Array.isArray(ex.tiles) && ex.tiles.length >= 3, `Invalid tiles in ${ex.id}`);
      assert.ok(Array.isArray(ex.answers) && ex.answers.length >= 1, `Invalid tile answers in ${ex.id}`);
      const sortedTiles = [...ex.tiles].map((t) => t.replace(/[.?!]$/, '')).sort().join('|');
      for (const ans of ex.answers) {
        // Verify exact tile tokens exist in answer
        let rem = ans;
        if (ex.punctuation && rem.endsWith(ex.punctuation)) rem = rem.slice(0, -ex.punctuation.length);
        for (const t of ex.tiles) {
          const cleanT = t;
          assert.ok(
            rem.includes(cleanT) || ans.includes(cleanT),
            `Tile "${cleanT}" missing in answer "${ans}" for ${ex.id}`
          );
        }
      }
      assert.ok(sortedTiles.length > 0);
    } else {
      assert.fail(`Unknown exercise type "${ex.type}" in ${ex.id}`);
    }
  }
}

// 3. Hör-Diktat items
const seenDk = new Set();
for (const d of DIKTAT_ITEMS) {
  assert.ok(!seenDk.has(d.id), `Duplicate diktat id: ${d.id}`);
  seenDk.add(d.id);
  assert.ok([1, 2, 3].includes(d.niveau), `Invalid diktat niveau in ${d.id}`);
  assert.ok(d.text && d.hintPl && d.silben, `Missing diktat fields in ${d.id}`);
}
assert.equal(DIKTAT_ITEMS.length, 18, 'Expected 18 diktat items');

// 4. Lesen texts & assets
const seenText = new Set();
const seenQ = new Set();
let totalReadingQ = 0;
for (const t of LESEN_TEXTS) {
  assert.ok(!seenText.has(t.id), `Duplicate text id: ${t.id}`);
  seenText.add(t.id);
  if (t.imageWebp) assert.ok(fs.existsSync(path.join(root, t.imageWebp)), `Missing asset: ${t.imageWebp}`);
  if (t.imageJpg) assert.ok(fs.existsSync(path.join(root, t.imageJpg)), `Missing asset: ${t.imageJpg}`);
  for (const q of t.questions) {
    totalReadingQ += 1;
    assert.ok(!seenQ.has(q.id), `Duplicate reading Q id: ${q.id}`);
    seenQ.add(q.id);
    assert.ok(q.options.includes(q.answer), `Reading answer missing from options in ${q.id}`);
    assert.ok(q.lineRef >= 1 && q.lineRef <= t.lines.length, `lineRef out of bounds in ${q.id}`);
  }
}
assert.ok(fs.existsSync(path.join(root, 'assets/mascot-duo.webp')), 'Missing mascot-duo.webp');
assert.ok(fs.existsSync(path.join(root, 'assets/mascot-duo.jpg')), 'Missing mascot-duo.jpg');
assert.ok(fs.existsSync(path.join(root, 'assets/favicon.svg')), 'Missing favicon.svg');

// 5. Flashcards
const deckIds = new Set(FLASHCARD_DECKS.map((d) => d.id));
const seenFc = new Set();
for (const c of FLASHCARDS) {
  assert.ok(!seenFc.has(c.id), `Duplicate flashcard id: ${c.id}`);
  seenFc.add(c.id);
  assert.ok(deckIds.has(c.deck), `Unknown flashcard deck "${c.deck}" on ${c.id}`);
  assert.ok(c.de && c.pl && c.ex, `Incomplete flashcard ${c.id}`);
}

// 6. Syllable counter & Haiku 5-7-5 examples
assert.equal(countWordSyllables('Sommer'), 2);
assert.equal(countWordSyllables('Herbstwind'), 2);
assert.equal(countWordSyllables('Regenbogen'), 4);
assert.equal(countWordSyllables('Schnee'), 1);
assert.equal(countWordSyllables('Familie'), 4);
assert.equal(countWordSyllables('Bäume'), 2);
assert.equal(countWordSyllables('Quelle'), 2);

for (const ex of HAIKU_EXAMPLES) {
  assert.equal(countLineSyllables(ex.l1), 5, `Haiku "${ex.title}" L1 expected 5, got ${countLineSyllables(ex.l1)}: "${ex.l1}"`);
  assert.equal(countLineSyllables(ex.l2), 7, `Haiku "${ex.title}" L2 expected 7, got ${countLineSyllables(ex.l2)}: "${ex.l2}"`);
  assert.equal(countLineSyllables(ex.l3), 5, `Haiku "${ex.title}" L3 expected 5, got ${countLineSyllables(ex.l3)}: "${ex.l3}"`);
}
assert.equal(ANLEITUNG_CHALLENGE.correctOrder.length, 5);

// 7. Spelling diff util
const diff = computeSpellingDiff('Strasse', 'Straße');
assert.ok(diff.some((d) => d.type === 'ok' && d.ch === 'S'));
assert.ok(diff.some((d) => d.type === 'miss' && d.ch === 'ß'));
assert.ok(diff.some((d) => d.type === 'bad' && d.ch === 's'));
assert.equal(normalizeAnswer('  Brücke  '), 'Brücke');
assert.equal(normalizeAnswer('  Brücke  ', { caseSensitive: false }), 'brücke');

console.log(
  `✓ ALL CHECKS PASSED: ${allUnits.length} units, ${totalExercises} exercises, ${DIKTAT_ITEMS.length} diktat items, ${LESEN_TEXTS.length} reading texts (${totalReadingQ} questions), ${FLASHCARDS.length} flashcards.`
);
