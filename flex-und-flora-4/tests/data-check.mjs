import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { HEFTE, STRATEGIES, BADGES, SELF_CHECK_ITEMS } from '../js/data/hefte.js';
import { SPRACHE_UNITS } from '../js/data/sprache.js';
import { SCHREIBEN_UNITS, DIKTAT_ITEMS } from '../js/data/schreiben.js';
import { MATHE_UNITS, UNIT_CONVERSIONS } from '../js/data/mathe.js';
import { LESEN_TEXTS } from '../js/data/lesen.js';
import { HAIKU_EXAMPLES, ANLEITUNG_CHALLENGE } from '../js/data/texte.js';
import { FLASHCARD_DECKS, FLASHCARDS } from '../js/data/fiszki.js';
import { countWordSyllables, countLineSyllables } from '../js/core/syllables.js';
import { computeSpellingDiff, normalizeAnswer } from '../js/core/diff.js';
import {
  numberToGerman,
  formatDeNumber,
  normalizeMathAnswer,
  generateKopfrechnen,
} from '../js/core/math-utils.js';
import {
  createMathMissionQuestions,
  createNumberLineRound,
  createTravelChallenge,
  parseEuroCents,
  scoreNumberLinePlacement,
} from '../js/core/mini-games.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

// 1. Metadata sanity
assert.equal(HEFTE.length, 4, 'Expected 4 Deutsch Themenhefte');
assert.equal(STRATEGIES.length, 5, 'Expected 5 Rechtschreib-Fächer strategies');
assert.ok(BADGES.length >= 11, 'Expected at least 11 badges (incl. Mathe)');
assert.equal(SELF_CHECK_ITEMS.length, 16, 'Expected 16 self-check items (12 Deutsch + 4 Mathe)');

// 2. Units & Exercises integrity (Deutsch + Mathe)
const allUnits = [...SPRACHE_UNITS, ...SCHREIBEN_UNITS, ...MATHE_UNITS];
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

// 8. Mathematik 4 units, conversions & math-utils
assert.equal(MATHE_UNITS.length, 7, 'Expected 7 Mathematik 4 units (6 Themen + Prüfung/Mathearbeit)');
assert.equal(UNIT_CONVERSIONS.length, 4, 'Expected 4 unit conversion categories');
for (const cat of UNIT_CONVERSIONS) {
  assert.ok(cat.units.some((u) => u.key === cat.defaultUnit), `Invalid defaultUnit in ${cat.id}`);
  assert.ok(cat.units.every((u) => Number.isFinite(u.factor) && u.factor > 0), `Invalid factor in ${cat.id}`);
}

assert.equal(numberToGerman(0), 'null');
assert.equal(numberToGerman(1), 'eins');
assert.equal(numberToGerman(21), 'einundzwanzig');
assert.equal(numberToGerman(105), 'einhundertfünf');
assert.equal(numberToGerman(1000), 'eintausend');
assert.equal(numberToGerman(1001), 'eintausendeins');
assert.equal(numberToGerman(345208), 'dreihundertfünfundvierzigtausendzweihundertacht');
assert.equal(numberToGerman(1000000), 'eine Million');

assert.equal(formatDeNumber(345208), '345 208');
assert.equal(formatDeNumber(1000000), '1 000 000');

assert.equal(normalizeMathAnswer(' 12 500 '), '12500');
assert.equal(normalizeMathAnswer('12.500'), '12500');
assert.equal(normalizeMathAnswer('1.000.000'), '1000000');
assert.equal(normalizeMathAnswer('3,50'), '3,50');

for (const mode of ['addsub', 'mul', 'div', 'pvs', 'mix']) {
  for (const lvl of [1, 2, 3]) {
    const qs = generateKopfrechnen(mode, lvl, 10);
    assert.equal(qs.length, 10, `Expected 10 questions for ${mode}/${lvl}`);
    for (const q of qs) {
      assert.ok(typeof q.expr === 'string' && q.expr.length > 0, `Empty expr in ${mode}/${lvl}`);
      assert.ok(typeof q.tts === 'string' && q.tts.length > 0, `Empty tts in ${mode}/${lvl}`);
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0, `Non-integer or negative answer ${q.answer} for "${q.expr}"`);
      assert.ok(typeof q.tip === 'string' && q.tip.length > 0, `Empty tip in ${mode}/${lvl}`);
    }
  }
}

// 9. Replayable mini-games cover all seven current math-test topics.
const expectedMissionTopics = new Set([
  'Zahlen benennen', 'Zahlen zerlegen', 'Stufenzahlen', 'Nachbartausender',
  'Rechenstrich', 'Ergänzen bis 1 000 000', 'Hin- und Rückfahrt',
]);
for (let run = 0; run < 25; run += 1) {
  const mission = createMathMissionQuestions();
  assert.equal(mission.length, 7, 'Math Mission must contain seven rounds');
  assert.deepEqual(new Set(mission.map((q) => q.topic)), expectedMissionTopics, 'Math Mission must cover each Elternbrief topic once');
  for (const q of mission) {
    assert.ok(q.promptDe && q.promptPl && q.expression && q.explainDe && q.explainPl, `Incomplete mission question: ${q.topic}`);
    assert.equal(q.options.length, 4, `Expected four choices for ${q.topic}`);
    assert.equal(new Set(q.options).size, 4, `Duplicate choices for ${q.topic}`);
    assert.ok(q.options.includes(q.answer), `Correct option missing for ${q.topic}`);

    const deInt = (value) => Number(String(value).replace(/\s/g, ''));
    if (q.topic === 'Zahlen zerlegen') {
      const [whole, expanded] = q.answer.split(' = ');
      const sum = expanded.split(' + ').map(deInt).reduce((total, part) => total + part, 0);
      assert.equal(sum, deInt(whole), 'Place-value decomposition must sum to the displayed number');
    } else if (q.topic === 'Stufenzahlen') {
      const match = q.expression.match(/^([\d ]+) ([·:]) ([\d ]+) = \?$/);
      assert.ok(match, 'Stufenzahlen expression must be parseable');
      const [, left, operator, right] = match;
      const expected = operator === '·' ? deInt(left) * deInt(right) : deInt(left) / deInt(right);
      assert.equal(deInt(q.answer), expected, 'Stufenzahlen answer must match its operation');
    } else if (q.topic === 'Nachbartausender') {
      const value = deInt(q.promptDe.match(/von ([\d ]+)\?/)[1]);
      const [lower, upper] = q.answer.split(' und ').map(deInt);
      assert.ok(lower <= value && value < upper && upper - lower === 1_000, 'Neighboring thousands must bracket the number');
    } else if (q.topic === 'Rechenstrich') {
      const value = deInt(q.promptDe.match(/liegt ([\d ]+)\?$/)[1]);
      const [lower, upper] = q.answer.split('–').map(deInt);
      assert.ok(lower <= value && value <= upper && upper > lower, 'Number-line interval must contain the target');
    } else if (q.topic === 'Ergänzen bis 1 000 000') {
      const start = deInt(q.expression.match(/^([\d ]+) \+/)[1]);
      assert.equal(start + deInt(q.answer), 1_000_000, 'Complement task must add up to one million');
    } else if (q.topic === 'Hin- und Rückfahrt') {
      const [, persons, fare] = q.expression.match(/^(\d+) Personen · ([\d,]+) € · 2 Fahrten$/);
      const fareCents = Math.round(Number(fare.replace(',', '.')) * 100);
      const answerCents = Math.round(Number(q.answer.replace(/\s/g, '').replace('€', '').replace(',', '.')) * 100);
      assert.equal(answerCents, Number(persons) * fareCents * 2, 'Round-trip fare must count every passenger and both directions');
    }
  }
}
for (let i = 0; i < 6; i += 1) {
  const line = createNumberLineRound(i);
  assert.ok([10_000, 100_000, 1_000_000].includes(line.max), `Unexpected number-line maximum ${line.max}`);
  assert.ok(line.target > 0 && line.target < line.max, 'Number-line target must be inside the scale');
  assert.equal(line.target % (line.max / 1_000), 0, 'Number-line target must align with slider precision');
  assert.equal(scoreNumberLinePlacement(line.target, line.target, line.max), 30, 'Exact placement earns maximum points');
  assert.equal(scoreNumberLinePlacement(Number.NaN, line.target, line.max), 0, 'Invalid placement earns no points');
}
assert.equal(scoreNumberLinePlacement(0, 1_000_000, 1_000_000), 0, 'Very inaccurate placement earns no points');

// 10. Family fare game practises both the calculation and the full answer sentence.
for (let run = 0; run < 100; run += 1) {
  const travel = createTravelChallenge();
  assert.ok(travel.familySize >= 2 && travel.familySize <= 5, 'Family size must stay in the intended range');
  assert.equal(travel.roundTripCents, travel.familySize * travel.fareCents * 2, 'Round trip must count all passengers and both directions');
  assert.equal(parseEuroCents(travel.roundTripText), travel.roundTripCents, 'Formatted family total must parse back to cents');
  assert.ok(travel.amountOptions.includes(travel.roundTripText), 'Amount choices must include the correct total');
  assert.equal(new Set(travel.amountOptions).size, 4, 'Amount choices must be unique');
  assert.ok(travel.sentenceOptions.includes(travel.answerSentence), 'Sentence choices must include the complete correct sentence');
  assert.equal(new Set(travel.sentenceOptions).size, 4, 'Sentence choices must be unique');
}
assert.equal(parseEuroCents('124,00 €'), 12_400, 'Euro parser accepts German decimal comma and currency sign');
assert.equal(parseEuroCents('1.234,50 €'), 123_450, 'Euro parser accepts grouped thousands');
assert.equal(parseEuroCents('124.50'), 12_450, 'Euro parser accepts decimal point');
assert.equal(parseEuroCents('8,5'), 850, 'Euro parser pads a single decimal digit');
assert.ok(Number.isNaN(parseEuroCents('keine Zahl')), 'Euro parser rejects non-numeric input');
assert.ok(Number.isNaN(parseEuroCents('1e2')), 'Euro parser rejects scientific notation');
assert.ok(Number.isNaN(parseEuroCents('-1,00')), 'Euro parser rejects negative fares');
assert.ok(Number.isNaN(parseEuroCents('12,345')), 'Euro parser rejects more than two decimal digits');

const matheFlashcards = FLASHCARDS.filter((c) => c.deck === 'mathe');
assert.ok(matheFlashcards.length >= 16, `Expected >= 16 math flashcards, got ${matheFlashcards.length}`);

console.log(
  `✓ ALL CHECKS PASSED: ${allUnits.length} units (${MATHE_UNITS.length} Mathe), ${totalExercises} exercises, ${DIKTAT_ITEMS.length} diktat items, ${LESEN_TEXTS.length} reading texts (${totalReadingQ} questions), ${FLASHCARDS.length} flashcards (${matheFlashcards.length} Mathe).`
);
