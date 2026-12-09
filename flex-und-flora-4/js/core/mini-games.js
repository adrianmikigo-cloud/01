// Dynamic mini-game generators for the Klasse 4 maths test topics.
// Every run creates fresh, bounded questions so the games can be replayed.

import { formatDeNumber, numberToGerman } from './math-utils.js';

const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function makeOptions(answer, wrongAnswers) {
  const correct = String(answer);
  const wrong = [...new Set(wrongAnswers.map(String).filter((item) => item !== correct))];
  let nudge = 1;
  while (wrong.length < 3) {
    const candidate = String(Number(correct.replace(/[^\d-]/g, '')) + nudge * 137);
    if (candidate !== correct && !wrong.includes(candidate)) wrong.push(candidate);
    nudge += 1;
  }
  return { answer: correct, options: shuffle([correct, ...wrong.slice(0, 3)]) };
}

function numericOptions(answer, step = 1_000, max = 1_000_000) {
  const wrong = [];
  for (const multiplier of [1, -1, 2, -2, 5, -5, 10, -10]) {
    const value = answer + step * multiplier;
    if (value >= 0 && value <= max && value !== answer && !wrong.includes(value)) wrong.push(value);
    if (wrong.length === 3) break;
  }
  // All generators keep answers well inside bounds, but retain a safe fallback
  // if a future topic produces an edge value.
  for (let value = 1; wrong.length < 3; value += 1) {
    const candidate = answer + (answer + value <= max ? value : -value);
    if (candidate >= 0 && candidate <= max && candidate !== answer && !wrong.includes(candidate)) wrong.push(candidate);
  }
  return makeOptions(formatDeNumber(answer), wrong.map(formatDeNumber));
}

function decomposeNumber(value) {
  const digits = String(value).padStart(6, '0');
  const terms = [...digits].map((digit, index) => {
    const place = 10 ** (digits.length - index - 1);
    const part = Number(digit) * place;
    return part ? formatDeNumber(part) : null;
  }).filter(Boolean);
  return `${formatDeNumber(value)} = ${terms.join(' + ')}`;
}

function formatEuro(cents) {
  const euros = Math.floor(cents / 100);
  const remainder = String(Math.abs(cents % 100)).padStart(2, '0');
  return `${formatDeNumber(euros)},${remainder} €`;
}

export function parseEuroCents(raw) {
  let value = String(raw ?? '').trim().replace(/[€\s]/g, '');
  if (!value) return Number.NaN;

  // Accept German grouping/decimals (1.234,50), plain decimal comma,
  // decimal point, or ungrouped whole euros. Reject malformed money values
  // instead of letting Number() accept inputs such as scientific notation.
  if (value.includes(',') && value.includes('.')) {
    if (!/^\d{1,3}(?:\.\d{3})+,\d{1,2}$/.test(value)) return Number.NaN;
    value = value.replace(/\./g, '');
  }

  let separator = '';
  if (value.includes(',')) {
    if (!/^\d+(?:,\d{1,2})?$/.test(value)) return Number.NaN;
    separator = ',';
  } else if (value.includes('.')) {
    if (/^\d{1,3}(?:\.\d{3})+$/.test(value)) value = value.replace(/\./g, '');
    else if (/^\d+\.\d{1,2}$/.test(value)) separator = '.';
    else return Number.NaN;
  } else if (!/^\d+$/.test(value)) {
    return Number.NaN;
  }

  const [eurosText, centsText = ''] = separator ? value.split(separator) : [value, ''];
  const cents = Number(eurosText) * 100 + Number(centsText.padEnd(2, '0') || 0);
  return Number.isSafeInteger(cents) ? cents : Number.NaN;
}

/** Build a two-step word problem that explicitly practises the German answer sentence. */
export function createTravelChallenge() {
  const familySize = randInt(2, 5);
  const fareCents = randInt(7, 35) * 50;
  const oneWayTotalCents = familySize * fareCents;
  const roundTripCents = oneWayTotalCents * 2;
  const fareText = formatEuro(fareCents);
  const oneWayTotalText = formatEuro(oneWayTotalCents);
  const roundTripText = formatEuro(roundTripCents);
  const answerSentence = `Die Familie bezahlt insgesamt ${roundTripText}.`;
  const amountOptions = makeOptions(roundTripText, [
    oneWayTotalText,
    formatEuro(roundTripCents - fareCents),
    formatEuro(roundTripCents + fareCents),
  ]).options;
  const sentenceOptions = shuffle([
    answerSentence,
    `Die Familie bezahlt für eine Fahrt insgesamt ${oneWayTotalText}.`,
    `Jede Person bezahlt für Hin- und Rückfahrt ${formatEuro(fareCents * 2)}.`,
    `Die Familie bezahlt für Hin- und Rückfahrt insgesamt ${formatEuro(roundTripCents - fareCents)}.`,
  ]);

  return {
    familySize,
    fareCents,
    fareText,
    oneWayTotalCents,
    oneWayTotalText,
    roundTripCents,
    roundTripText,
    amountOptions,
    answerSentence,
    sentenceOptions,
    promptDe: `Eine Familie mit ${familySize} Personen fährt mit dem Zug. Eine Hin- oder Rückfahrt kostet pro Person ${fareText}. Wie viel kosten Hin- und Rückfahrt für alle zusammen?`,
    promptPl: `Rodzina ${familySize}-osobowa jedzie pociągiem. Jeden przejazd kosztuje ${fareText} od osoby. Oblicz koszt tam i z powrotem, a potem wybierz pełne zdanie z odpowiedzią.`,
    expression: `${familySize} Personen · ${fareText} · 2 Fahrten`,
    explainDe: `Eine Fahrt für die Familie: ${familySize} · ${fareText} = ${oneWayTotalText}. Hin und zurück: ${oneWayTotalText} · 2 = ${roundTripText}. Antwortsatz: „${answerSentence}“`,
    explainPl: `W jedną stronę: ${familySize} · ${fareText} = ${oneWayTotalText}. Tam i z powrotem: ${oneWayTotalText} · 2 = ${roundTripText}. Odpowiedź pełnym zdaniem: „Rodzina zapłaci łącznie ${roundTripText}.“`,
  };
}

function buildQuestion(topic, topicPl, promptDe, promptPl, expression, answer, wrongAnswers, explainDe, explainPl) {
  const choiceSet = makeOptions(answer, wrongAnswers);
  return {
    topic,
    topicPl,
    promptDe,
    promptPl,
    expression,
    answer: choiceSet.answer,
    options: choiceSet.options,
    explainDe,
    explainPl,
  };
}

/** Return one fresh question for each of the seven topics from the Elternbrief. */
export function createMathMissionQuestions() {
  const number = randInt(25_000, 985_000);
  const numberAnswer = formatDeNumber(number);

  const decompose = randInt(200_000, 799_999);
  const decomposeWrong = [decompose + 1_000, decompose - 10_000, decompose + 10_000].map(decomposeNumber);

  const factor = [10, 100, 1_000][randInt(0, 2)];
  const isMultiplication = Math.random() < 0.5;
  const base = randInt(12, Math.floor(900_000 / factor));
  const stepA = isMultiplication ? base : base * factor;
  const stepB = factor;
  const stepAnswer = isMultiplication ? base * factor : base;
  const stepExpression = `${formatDeNumber(stepA)} ${isMultiplication ? '·' : ':'} ${formatDeNumber(stepB)} = ?`;
  const stepExplainDe = isMultiplication
    ? `${formatDeNumber(base)} · ${formatDeNumber(factor)} = ${formatDeNumber(stepAnswer)}. Bei · ${formatDeNumber(factor)} kommen ${String(factor).length - 1} Nullen dazu.`
    : `${formatDeNumber(stepA)} : ${formatDeNumber(factor)} = ${formatDeNumber(stepAnswer)}. Prüfe mit der Umkehraufgabe: ${formatDeNumber(stepAnswer)} · ${formatDeNumber(factor)} = ${formatDeNumber(stepA)}.`;
  const stepExplainPl = isMultiplication
    ? `${formatDeNumber(base)} · ${formatDeNumber(factor)} = ${formatDeNumber(stepAnswer)}. Mnożenie przez ${formatDeNumber(factor)}.`
    : `${formatDeNumber(stepA)} : ${formatDeNumber(factor)} = ${formatDeNumber(stepAnswer)}. Sprawdź działanie odwrotne: ${formatDeNumber(stepAnswer)} · ${formatDeNumber(factor)} = ${formatDeNumber(stepA)}.`;

  const neighborNumber = randInt(10_001, 989_999);
  const lowerThousand = Math.floor(neighborNumber / 1_000) * 1_000;
  const neighborAnswer = `${formatDeNumber(lowerThousand)} und ${formatDeNumber(lowerThousand + 1_000)}`;

  const lineMax = [10_000, 100_000, 1_000_000][randInt(0, 2)];
  const lineStep = lineMax / 10;
  const lineBand = randInt(1, 8);
  const lineNumber = lineBand * lineStep + randInt(1, lineStep - 1);
  const lineLower = Math.floor(lineNumber / lineStep) * lineStep;
  const lineBandOptions = [lineBand - 1, lineBand + 1, lineBand >= 2 ? lineBand - 2 : lineBand + 2];
  const lineWrongIntervals = lineBandOptions.map((band) => {
    const lower = band * lineStep;
    return `${formatDeNumber(lower)}–${formatDeNumber(lower + lineStep)}`;
  });
  const lineAnswer = `${formatDeNumber(lineLower)}–${formatDeNumber(lineLower + lineStep)}`;

  const millionStart = randInt(100, 900) * 1_000;
  const millionGap = 1_000_000 - millionStart;

  const travel = createTravelChallenge();

  const questions = [
    buildQuestion(
      'Zahlen benennen', 'Nazywanie liczb',
      'Welche Zahl ist das?', 'Jaki zapis cyfrowy odpowiada niemieckiej nazwie liczby?',
      numberToGerman(number), numberAnswer,
      [number + 1_000, number - 1_000, number + 10_000, number - 10_000].map(formatDeNumber),
      `${numberToGerman(number)} = ${numberAnswer}. Achte darauf: Im Deutschen kommen Einer vor den Zehnern.`,
      `Zapis liczby to ${numberAnswer}. W niemieckim jedności w nazwie liczby poprzedzają dziesiątki.`
    ),
    buildQuestion(
      'Zahlen zerlegen', 'Rozkładanie liczb',
      'Welche Stellenwert-Zerlegung passt?', 'Który rozkład na rzędy pasuje do tej liczby?',
      formatDeNumber(decompose), decomposeNumber(decompose),
      decomposeWrong,
      `${decomposeNumber(decompose)}. Lies jede Stelle von links nach rechts.`,
      `${decomposeNumber(decompose)}. Czytaj kolejne rzędy od lewej do prawej.`
    ),
    buildQuestion(
      'Stufenzahlen', 'Mnożenie i dzielenie przez 10, 100, 1000',
      'Rechne mit einer Stufenzahl:', 'Pomnóż albo podziel przez 10, 100 lub 1000:',
      stepExpression, formatDeNumber(stepAnswer),
      numericOptions(stepAnswer, Math.max(10, Math.floor(stepAnswer / 10))).options,
      stepExplainDe, stepExplainPl
    ),
    buildQuestion(
      'Nachbartausender', 'Sąsiednie tysiące',
      `Wie heißen die Nachbartausender von ${formatDeNumber(neighborNumber)}?`,
      `Jakie są sąsiednie tysiące liczby ${formatDeNumber(neighborNumber)}?`,
      'unterer Tausender · Zahl · oberer Tausender', neighborAnswer,
      [
        `${formatDeNumber(lowerThousand - 1_000)} und ${formatDeNumber(lowerThousand)}`,
        `${formatDeNumber(lowerThousand + 1_000)} und ${formatDeNumber(lowerThousand + 2_000)}`,
        `${formatDeNumber(lowerThousand - 2_000)} und ${formatDeNumber(lowerThousand - 1_000)}`,
      ],
      `${formatDeNumber(neighborNumber)} liegt zwischen ${neighborAnswer}.`,
      `${formatDeNumber(neighborNumber)} leży między ${neighborAnswer}.`
    ),
    buildQuestion(
      'Rechenstrich', 'Oś liczbowa',
      `Auf dem Rechenstrich von 0 bis ${formatDeNumber(lineMax)}: Zwischen welchen Teilstrichen liegt ${formatDeNumber(lineNumber)}?`,
      `Na osi od 0 do ${formatDeNumber(lineMax)}: między którymi kreskami leży ${formatDeNumber(lineNumber)}?`,
      `0 ───────── ${formatDeNumber(lineMax)}`,
      lineAnswer,
      lineWrongIntervals,
      `${formatDeNumber(lineNumber)} liegt zwischen ${lineAnswer}.`,
      `${formatDeNumber(lineNumber)} leży między ${lineAnswer}.`
    ),
    buildQuestion(
      'Ergänzen bis 1 000 000', 'Dopełnianie do miliona',
      'Ergänze bis zur 1 000 000:', 'Ile brakuje do 1 000 000?',
      `${formatDeNumber(millionStart)} + ___ = 1 000 000`, formatDeNumber(millionGap),
      numericOptions(millionGap, 1_000).options,
      `${formatDeNumber(millionStart)} + ${formatDeNumber(millionGap)} = 1 000 000.`,
      `${formatDeNumber(millionStart)} + ${formatDeNumber(millionGap)} = 1 000 000.`
    ),
    buildQuestion(
      'Hin- und Rückfahrt', 'Przejazd tam i z powrotem',
      travel.promptDe, travel.promptPl, travel.expression, travel.roundTripText,
      travel.amountOptions, travel.explainDe, travel.explainPl
    ),
  ];

  return shuffle(questions);
}

/** A number-line placement round. Slider values use a stable 0–1000 scale. */
export function createNumberLineRound(roundIndex = 0) {
  const maxima = [10_000, 100_000, 1_000_000];
  const max = maxima[Math.abs(Math.floor(Number(roundIndex) || 0)) % maxima.length];
  const step = max / 1_000;
  const target = randInt(75, 925) * step;
  return { max, target };
}

/** Award more points for a closer placement; never negative. */
export function scoreNumberLinePlacement(guess, target, max) {
  if (![guess, target, max].every(Number.isFinite) || max <= 0) return 0;
  const errorRatio = Math.abs(guess - target) / max;
  if (errorRatio <= 0.01) return 30;
  if (errorRatio <= 0.025) return 20;
  if (errorRatio <= 0.05) return 15;
  if (errorRatio <= 0.1) return 10;
  if (errorRatio <= 0.2) return 5;
  return 0;
}
