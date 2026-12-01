// audio.js — dostęp do analizy utworu: siatka rytmiczna, uderzenia, sekcje, obwiednie.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { clamp, lerp } from "./core.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const A = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "build", "analysis.json"), "utf8"));

const kickTimes = A.kicks.map((k) => k.t);
const kickVel = A.kicks.map((k) => k.v);
const snareTimes = A.snares.map((k) => k.t);
const hatTimes = A.hats.map((k) => k.t);

// GdF: impuls z wykładniczym zanikiem, liczony po liście czasów (szybko, z pamięcią indeksu)
function impulse(t, times, decay, cache) {
  // wyszukiwanie binarne ostatniego zdarzenia <= t
  let lo = 0, hi = times.length - 1, idx = -1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (times[m] <= t) { idx = m; lo = m + 1; } else hi = m - 1; }
  if (idx < 0) return 0;
  let best = 0;
  for (let i = idx; i >= 0 && t - times[i] < 1.2; i--) {
    const v = Math.exp(-decay * (t - times[i]));
    if (v > best) best = v;
  }
  return best;
}

export const audio = {
  data: A,
  duration: A.duration,
  fps: A.fps,
  frames: A.frames,
  bpm: A.bpm,
  beatPeriod: A.beatPeriod,
  beats: A.beats,
  sections: A.sections,
  kicks: A.kicks,
  hats: A.hats,
  snares: A.snares,
  kickTimes,
  kickVel,

  // puls stopy (0..1) — do uderzeń światła, skoków kamery, tła
  kick(t, decay = 7) { return impulse(t, kickTimes, decay); },
  hat(t, decay = 18) { return impulse(t, hatTimes, decay); },
  snare(t, decay = 9) { return impulse(t, snareTimes, decay); },
  beat(t, decay = 6) { return impulse(t, A.beats, decay); },

  // indeks taktu (4 uderzenia) i faza w takcie 0..1
  bar(t) { return Math.floor((t - A.gridPhase) / (A.beatPeriod * 4)); },
  beatPhase(t) { const p = A.beatPeriod; return (((t - A.gridPhase) / p) % 1 + 1) % 1; },
  barPhase(t) { const p = A.beatPeriod * 4; return (((t - A.gridPhase) / p) % 1 + 1) % 1; },

  curve(name, t) {
    const c = A.curves[name];
    const i = clamp(Math.floor(t * A.fps), 0, c.length - 2);
    const f = clamp(t * A.fps - i, 0, 1);
    return lerp(c[i], c[i + 1], f);
  },
  low(t) { return this.curve("low", t); },
  mid(t) { return this.curve("mid", t); },
  high(t) { return this.curve("high", t); },
  rms(t) { return this.curve("rms", t); },
  centroid(t) { return this.curve("centroid", t); },

  sectionAt(t) {
    for (const s of A.sections) if (t >= s.start && t < s.end) return s;
    return A.sections[A.sections.length - 1];
  },
  // sila energetyczna 0..1 dla całego utworu (normalizacja RMS)
  energy(t) {
    const r = this.rms(t);
    return clamp((r - 0.05) / 0.30);
  },
};
export default audio;
