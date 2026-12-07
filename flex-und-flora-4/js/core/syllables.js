// German syllable counter (heuristic + common Grundschule exceptions)
// Used for the Haiku 5-7-5 Werkstatt in Heft Texte schreiben 4

const EXCEPTIONS = {
  // Common hiatus words & Grundschule nature vocabulary
  familie: 4,
  oase: 3,
  ozean: 3,
  krokodil: 3,
  idee: 2,
  ideen: 3,
  see: 1,
  seen: 2,
  schnee: 1,
  fee: 1,
  feen: 2,
  tee: 1,
  klee: 1,
  meer: 1,
  boot: 1,
  moos: 1,
  haar: 1,
  paar: 1,
  saal: 1,
  poesie: 3,
  piano: 3,
  radio: 3,
  museum: 3,
  abenteuer: 4,
  feuer: 2,
  mauer: 2,
  bauer: 2,
  trauer: 2,
  sauer: 2,
  eule: 2,
  schmetterling: 3,
  eichhörnchen: 3,
  sonnenblume: 4,
  regenbogen: 4,
  löwenzahn: 3,
  marienkäfer: 5,
  glühwürmchen: 3,
  seifenblase: 4,
  gänseblümchen: 4,
  blätter: 2,
  bäume: 2,
  vögel: 2,
  vogel: 2,
  wiese: 2,
  wolken: 2,
  wolke: 2,
  himmel: 2,
  sterne: 2,
  frühling: 2,
  sommer: 2,
  herbst: 1,
  herbstwind: 2,
  winter: 2,
  schneeflocke: 3,
  schneeflocken: 3,
  schneemann: 2,
  wind: 1,
  mond: 1,
  mondlicht: 2,
  sonne: 2,
  sonnenschein: 3,
  morgentau: 3,
  abendrot: 3,
  tau: 1,
  wald: 1,
  bach: 1,
  fluss: 1,
  elbe: 2,
  möwe: 2,
  möwen: 2,
  seehund: 2,
  leuchtturm: 2,
  wellen: 2,
  strand: 1,
  leise: 2,
  sacht: 1,
  still: 1,
  blau: 1,
  grün: 1,
  gold: 1,
  golden: 2,
  gelb: 1,
  rot: 1,
  weiß: 1,
  warm: 1,
  kalt: 1,
  kühl: 1,
  hell: 1,
  bunt: 1,
  neu: 1,
  zwei: 1,
  drei: 1,
  vier: 1,
  neun: 1,
  spiel: 1,
  tier: 1,
  tiere: 2,
  biene: 2,
  bienen: 2,
  fliege: 2,
  fliegen: 2,
  fliegt: 1,
  rauscht: 1,
  tanzen: 2,
  tanzt: 1,
  glänzt: 1,
  blühen: 2,
  blüht: 1,
  singen: 2,
  singt: 1,
  ruhen: 2,
  ruht: 1,
  schwebt: 1,
  schweben: 2,
  ziehen: 2,
  zieht: 1,
  gehen: 2,
  sehen: 2,
  stehen: 2,
  wehen: 2,
  weht: 1,
  traum: 1,
  träume: 2,
  quietschen: 2,
  quaken: 2,
  quelle: 2,
  theater: 3,
  kakaobohne: 5,
  kakao: 3,
  freund: 1,
  freunde: 2,
  freude: 2,
  heute: 2,
  schauen: 2,
  bauen: 2,
  blauen: 2,
  neuen: 2,
  grauen: 2,
  freien: 2,
  eier: 2,
  feier: 2,
  feiern: 2,
  geige: 2,
  treue: 2,
  ruine: 3,
  kreativ: 3,
  duett: 2,
};

export function countWordSyllables(rawWord) {
  const clean = String(rawWord || '')
    .toLowerCase()
    .replace(/[^a-zäöüß]/g, '');

  if (!clean) return 0;
  if (Object.prototype.hasOwnProperty.call(EXCEPTIONS, clean)) {
    return EXCEPTIONS[clean];
  }

  // Handle 'qu' so 'u' after 'q' doesn't act as a separate vowel
  let s = clean.replace(/qu/g, 'kw');

  // Split common hiatus prefixes/patterns that are 2 syllables in German
  // e.g. e-i in geimpft, be-e in beenden, zu-e in zuerst, a-u in museum -> already covered or marked
  s = s.replace(/^(be|ge)(?=[aeiouäöüy])/g, '$1|');
  s = s.replace(/(au|eu|äu|ei|ai|ie)(?=e[nrs]?$)/g, '$1|');
  s = s.replace(/([aouäöü])(?=e[nrs]$)/g, '$1|');

  // Replace valid single-syllable German vowel clusters (diphthongs & double vowels)
  // with a single marker 'V'
  const clusterRegex = /(äu|eu|au|ei|ai|ey|ay|ie|aa|ee|oo|ui|oi|[aeiouäöüy])/g;
  const matches = s.match(clusterRegex);
  return matches ? Math.max(1, matches.length) : 1;
}

export function countLineSyllables(line) {
  const text = String(line || '').trim();
  if (!text) return 0;
  const words = text.split(/[\s\-–—/]+/).filter(Boolean);
  let total = 0;
  for (const w of words) {
    // Handle numeric digits gracefully
    if (/^\d+$/.test(w)) {
      total += w.length;
    } else {
      total += countWordSyllables(w);
    }
  }
  return total;
}
