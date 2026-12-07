// German number-to-words (0..1_000_000) + Kopfrechnen-Blitz problem generator + numeric answer normalizer

const ONES = [
  'null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun',
  'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn',
];

const TENS = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];

function under100(n) {
  if (n < 20) return ONES[n];
  const t = Math.floor(n / 10);
  const o = n % 10;
  if (o === 0) return TENS[t];
  const oneWord = o === 1 ? 'ein' : ONES[o];
  return `${oneWord}und${TENS[t]}`;
}

function under1000(n) {
  if (n < 100) return under100(n);
  const h = Math.floor(n / 100);
  const rest = n % 100;
  const head = `${h === 1 ? 'ein' : ONES[h]}hundert`;
  return rest === 0 ? head : `${head}${under100(rest)}`;
}

export function numberToGerman(n) {
  const num = Math.floor(Number(n));
  if (!Number.isFinite(num) || num < 0) return 'null';
  if (num === 0) return 'null';
  if (num === 1_000_000) return 'eine Million';
  if (num > 1_000_000) {
    const m = Math.floor(num / 1_000_000);
    const r = num % 1_000_000;
    const head = m === 1 ? 'eine Million' : `${under1000(m)} Millionen`;
    return r === 0 ? head : `${head} ${numberToGerman(r)}`;
  }
  const t = Math.floor(num / 1000);
  const rest = num % 1000;
  if (t === 0) return under1000(rest);
  const tWord = t === 1 ? 'eintausend' : `${under1000(t)}tausend`;
  return rest === 0 ? tWord : `${tWord}${under1000(rest)}`;
}

export function formatDeNumber(n) {
  return String(Math.floor(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function normalizeMathAnswer(raw) {
  // Accept spaces or dot thousand separators inside big integers like "12 500" or "12.500" -> "12500"
  // Preserve comma decimal for Euro/unit values (e.g. "3,50 €" -> "3,50")
  let s = String(raw ?? '').trim().toLowerCase();
  s = s.replace(/\s+/g, '');
  // If digits grouped with dots as thousands (e.g. 12.500 or 1.000.000)
  if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
    s = s.replace(/\./g, '');
  }
  return s;
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Generates an array of fresh Kopfrechnen-Blitz problems.
 * @param {'addsub'|'mul'|'div'|'pvs'|'mix'} mode
 * @param {1|2|3} level
 * @param {number} count
 */
export function generateKopfrechnen(mode = 'mix', level = 1, count = 10) {
  const out = [];
  const modes = mode === 'mix' ? ['addsub', 'mul', 'div', ...(level >= 2 ? ['pvs'] : [])] : [mode];

  for (let i = 0; i < count; i++) {
    const m = modes[i % modes.length];
    let expr = '';
    let answer = 0;
    let tts = '';
    let tip = '';

    if (m === 'addsub') {
      const isAdd = Math.random() < 0.55;
      if (level === 1) {
        const a = randInt(12, 85);
        const b = randInt(8, 65);
        if (isAdd) {
          expr = `${a} + ${b}`;
          answer = a + b;
          tts = `${a} plus ${b}`;
          tip = `Erst Zehner, dann Einer addieren: ${a} + ${Math.floor(b / 10) * 10} + ${b % 10}.`;
        } else {
          const hi = Math.max(a, b) + 10;
          const lo = Math.min(a, b);
          expr = `${hi} − ${lo}`;
          answer = hi - lo;
          tts = `${hi} minus ${lo}`;
          tip = `Erst Zehner, dann Einer abziehen.`;
        }
      } else if (level === 2) {
        const a = randInt(12, 78) * 10 + randInt(1, 9);
        const b = randInt(11, 39) * 10 + randInt(1, 9);
        if (isAdd) {
          expr = `${a} + ${b}`;
          answer = a + b;
          tts = `${a} plus ${b}`;
          tip = `Schrittweise rechnen: Hunderter + Zehner + Einer!`;
        } else {
          const hi = Math.max(a, b) + 100;
          const lo = Math.min(a, b);
          expr = `${hi} − ${lo}`;
          answer = hi - lo;
          tts = `${hi} minus ${lo}`;
          tip = `Prüfe mit der Umkehraufgabe: Ergebnis + ${lo} = ${hi}.`;
        }
      } else {
        const a = randInt(12, 65) * 100 + randInt(1, 9) * 10;
        const b = randInt(11, 34) * 100 + randInt(1, 9) * 10;
        if (isAdd) {
          expr = `${formatDeNumber(a)} + ${formatDeNumber(b)}`;
          answer = a + b;
          tts = `${a} plus ${b}`;
          tip = `Erst Tausender und Hunderter zusammenrechnen!`;
        } else {
          const hi = Math.max(a, b) + 1000;
          const lo = Math.min(a, b);
          expr = `${formatDeNumber(hi)} − ${formatDeNumber(lo)}`;
          answer = hi - lo;
          tts = `${hi} minus ${lo}`;
          tip = `Schrittweise subtrahieren und mit + prüfen.`;
        }
      }
    } else if (m === 'mul') {
      if (level === 1) {
        const a = randInt(2, 9);
        const b = randInt(2, 10);
        expr = `${a} · ${b}`;
        answer = a * b;
        tts = `${a} mal ${b}`;
        tip = `Kleines Einmaleins (${a}er-Reihe).`;
      } else if (level === 2) {
        const a = randInt(3, 9);
        const b = randInt(2, 9) * 10;
        expr = `${a} · ${b}`;
        answer = a * b;
        tts = `${a} mal ${b}`;
        tip = `Erst ${a} · ${b / 10} = ${a * (b / 10)}, dann eine Null anhängen!`;
      } else {
        const variant = Math.random() < 0.5;
        if (variant) {
          const a = randInt(3, 9) * 10;
          const b = randInt(2, 9) * 10;
          expr = `${a} · ${b}`;
          answer = a * b;
          tts = `${a} mal ${b}`;
          tip = `${a / 10} · ${b / 10} = ${(a / 10) * (b / 10)} und zwei Nullen anhängen!`;
        } else {
          const a = randInt(12, 24);
          const b = randInt(3, 7);
          expr = `${a} · ${b}`;
          answer = a * b;
          tts = `${a} mal ${b}`;
          tip = `Zerlege ${a} = ${Math.floor(a / 10) * 10} + ${a % 10}, rechne getrennt mal ${b}!`;
        }
      }
    } else if (m === 'div') {
      if (level === 1) {
        const b = randInt(2, 9);
        const q = randInt(2, 10);
        const a = b * q;
        expr = `${a} : ${b}`;
        answer = q;
        tts = `${a} geteilt durch ${b}`;
        tip = `Umkehraufgabe: ? · ${b} = ${a}.`;
      } else if (level === 2) {
        const b = randInt(2, 9);
        const q = randInt(2, 9) * 10;
        const a = b * q;
        expr = `${a} : ${b}`;
        answer = q;
        tts = `${a} geteilt durch ${b}`;
        tip = `Erst ${a / 10} : ${b} = ${q / 10}, dann eine Null anhängen!`;
      } else {
        const b = randInt(3, 9);
        const q = randInt(12, 35) * (Math.random() < 0.4 ? 10 : 1);
        const a = b * q;
        expr = `${formatDeNumber(a)} : ${b}`;
        answer = q;
        tts = `${a} geteilt durch ${b}`;
        tip = `Halbschriftlich teilen (erst Zehner/Hunderter, dann den Rest)!`;
      }
    } else {
      // Punkt vor Strich!
      const isAdd = Math.random() < 0.65;
      const b = randInt(2, level === 3 ? 9 : 6);
      const c = randInt(2, level === 3 ? 9 : 6);
      const prod = b * c;
      if (isAdd) {
        const a = randInt(5, level === 3 ? 50 : 25);
        expr = `${a} + ${b} · ${c}`;
        answer = a + prod;
        tts = `${a} plus ${b} mal ${c}`;
        tip = `Punkt vor Strich! Erst ${b} · ${c} = ${prod}, dann ${a} + ${prod} = ${answer}.`;
      } else {
        const a = prod + randInt(4, level === 3 ? 45 : 20);
        expr = `${a} − ${b} · ${c}`;
        answer = a - prod;
        tts = `${a} minus ${b} mal ${c}`;
        tip = `Punkt vor Strich! Erst ${b} · ${c} = ${prod}, dann ${a} − ${prod} = ${answer}.`;
      }
    }

    out.push({ id: `kr-${i}`, mode: m, expr, answer, tts, tip });
  }
  return out;
}
