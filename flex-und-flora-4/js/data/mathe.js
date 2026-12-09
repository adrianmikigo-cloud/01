// Mathematik 4 (Grundschule Klasse 4 · orientiert an Flex und Flo 4)
// 7 Einheiten (Themen 1–6 + Prüfung/Mathearbeit) · 43 Aufgaben (Niveau I–III), w tym czyste diagramy SVG!

const svgRect = (w, h, cols, rows, labelW, labelH) => `
  <svg viewBox="0 0 260 135" class="math-svg" role="img" aria-label="Rechteck ${labelW} mal ${labelH}">
    <g transform="translate(50, 22)">
      ${Array.from({ length: rows }, (_, r) =>
        Array.from({ length: cols }, (__, c) =>
          `<rect x="${c * (w / cols)}" y="${r * (h / rows)}" width="${w / cols}" height="${h / rows}" fill="#e6f7fa" stroke="#0d7a8c" stroke-width="1.4"/>`
        ).join('')
      ).join('')}
      <rect x="0" y="0" width="${w}" height="${h}" fill="none" stroke="#085866" stroke-width="2.6" rx="2"/>
      <text x="${w / 2}" y="-6" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="13" font-weight="700" fill="#085866">${labelW}</text>
      <text x="${w + 10}" y="${h / 2 + 4}" text-anchor="start" font-family="Fredoka,sans-serif" font-size="13" font-weight="700" fill="#085866">${labelH}</text>
    </g>
  </svg>
`;

const svgLinesParallel = `
  <svg viewBox="0 0 260 110" class="math-svg" role="img" aria-label="Zwei parallele Geraden g und h">
    <line x1="25" y1="36" x2="235" y2="36" stroke="#0d7a8c" stroke-width="3.2" stroke-linecap="round"/>
    <line x1="25" y1="74" x2="235" y2="74" stroke="#2463d1" stroke-width="3.2" stroke-linecap="round"/>
    <line x1="120" y1="36" x2="120" y2="74" stroke="#cf4336" stroke-width="1.8" stroke-dasharray="4 3"/>
    <text x="242" y="40" font-family="Fredoka,sans-serif" font-size="14" font-weight="700" fill="#085866">g</text>
    <text x="242" y="78" font-family="Fredoka,sans-serif" font-size="14" font-weight="700" fill="#1b4ba3">h</text>
    <text x="128" y="60" font-family="Nunito,sans-serif" font-size="11" font-weight="800" fill="#cf4336">immer gleicher Abstand</text>
  </svg>
`;

const svgRightAngle = `
  <svg viewBox="0 0 260 118" class="math-svg" role="img" aria-label="Senkrechte Linien mit rechtem Winkel">
    <line x1="40" y1="86" x2="220" y2="86" stroke="#085866" stroke-width="3.2" stroke-linecap="round"/>
    <line x1="115" y1="18" x2="115" y2="86" stroke="#0d7a8c" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M115 62 A24 24 0 0 1 139 86" fill="#e6f7fa" stroke="#cf4336" stroke-width="2.2"/>
    <circle cx="124" cy="77" r="2.6" fill="#cf4336"/>
    <text x="148" y="66" font-family="Fredoka,sans-serif" font-size="14" font-weight="700" fill="#cf4336">90°</text>
  </svg>
`;

const svgCube = `
  <svg viewBox="0 0 220 130" class="math-svg" role="img" aria-label="Würfel mit Ecken, Kanten und Flächen">
    <g transform="translate(55, 16)">
      <polygon points="0,30 68,30 68,98 0,98" fill="#e6f7fa" stroke="#085866" stroke-width="2.4"/>
      <polygon points="0,30 34,4 102,4 68,30" fill="#c7eef5" stroke="#085866" stroke-width="2.4"/>
      <polygon points="68,30 102,4 102,72 68,98" fill="#9bdde8" stroke="#085866" stroke-width="2.4"/>
      <line x1="34" y1="4" x2="34" y2="72" stroke="#085866" stroke-width="1.5" stroke-dasharray="4 4"/>
      <line x1="0" y1="98" x2="34" y2="72" stroke="#085866" stroke-width="1.5" stroke-dasharray="4 4"/>
      <line x1="34" y1="72" x2="102" y2="72" stroke="#085866" stroke-width="1.5" stroke-dasharray="4 4"/>
      <circle cx="0" cy="30" r="3.5" fill="#cf4336"/>
      <circle cx="68" cy="30" r="3.5" fill="#cf4336"/>
      <circle cx="0" cy="98" r="3.5" fill="#cf4336"/>
      <circle cx="68" cy="98" r="3.5" fill="#cf4336"/>
      <circle cx="34" cy="4" r="3.5" fill="#cf4336"/>
      <circle cx="102" cy="4" r="3.5" fill="#cf4336"/>
      <circle cx="102" cy="72" r="3.5" fill="#cf4336"/>
      <circle cx="34" cy="72" r="3" fill="#cf4336" opacity="0.6"/>
    </g>
  </svg>
`;

const svgFraction34 = `
  <svg viewBox="0 0 180 120" class="math-svg" role="img" aria-label="Kreis mit 3 von 4 Teilen gefärbt">
    <g transform="translate(90, 60)">
      <circle r="46" fill="#fff" stroke="#085866" stroke-width="2.4"/>
      <path d="M0,0 L0,-46 A46,46 0 1,1 -46,0 Z" fill="#0d7a8c" opacity="0.82"/>
      <line x1="-46" y1="0" x2="46" y2="0" stroke="#085866" stroke-width="2.2"/>
      <line x1="0" y1="-46" x2="0" y2="46" stroke="#085866" stroke-width="2.2"/>
      <circle r="46" fill="none" stroke="#085866" stroke-width="2.6"/>
    </g>
  </svg>
`;

const svgBarChart = `
  <svg viewBox="0 0 300 142" class="math-svg" role="img" aria-label="Säulendiagramm Lieblingssport der Klasse 4a">
    <line x1="36" y1="18" x2="36" y2="112" stroke="#57605a" stroke-width="2"/>
    <line x1="36" y1="112" x2="282" y2="112" stroke="#57605a" stroke-width="2"/>
    <line x1="36" y1="88" x2="282" y2="88" stroke="#e4dbc5" stroke-dasharray="3 3"/>
    <line x1="36" y1="64" x2="282" y2="64" stroke="#e4dbc5" stroke-dasharray="3 3"/>
    <line x1="36" y1="40" x2="282" y2="40" stroke="#e4dbc5" stroke-dasharray="3 3"/>
    <text x="28" y="115" text-anchor="end" font-size="10" fill="#57605a">0</text>
    <text x="28" y="91" text-anchor="end" font-size="10" fill="#57605a">3</text>
    <text x="28" y="67" text-anchor="end" font-size="10" fill="#57605a">6</text>
    <text x="28" y="43" text-anchor="end" font-size="10" fill="#57605a">9</text>
    <!-- Fußball: 9 -->
    <rect x="52" y="40" width="38" height="72" rx="4" fill="#2463d1"/>
    <text x="71" y="34" text-anchor="middle" font-size="11" font-weight="800" fill="#1b4ba3">9</text>
    <text x="71" y="128" text-anchor="middle" font-size="10" font-weight="700" fill="#1f2622">Fußball</text>
    <!-- Schwimmen: 7 -->
    <rect x="112" y="56" width="38" height="56" rx="4" fill="#0d7a8c"/>
    <text x="131" y="50" text-anchor="middle" font-size="11" font-weight="800" fill="#085866">7</text>
    <text x="131" y="128" text-anchor="middle" font-size="10" font-weight="700" fill="#1f2622">Schwim.</text>
    <!-- Radfahren: 5 -->
    <rect x="172" y="72" width="38" height="40" rx="4" fill="#1c8556"/>
    <text x="191" y="66" text-anchor="middle" font-size="11" font-weight="800" fill="#146340">5</text>
    <text x="191" y="128" text-anchor="middle" font-size="10" font-weight="700" fill="#1f2622">Rad</text>
    <!-- Turnen: 4 -->
    <rect x="232" y="80" width="38" height="32" rx="4" fill="#c27208"/>
    <text x="251" y="74" text-anchor="middle" font-size="11" font-weight="800" fill="#945504">4</text>
    <text x="251" y="128" text-anchor="middle" font-size="10" font-weight="700" fill="#1f2622">Turnen</text>
  </svg>
`;

export const MATHE_UNITS = [
  {
    id: 'ma-1',
    heft: 'mathe',
    code: 'Thema 1',
    titleDe: 'Zahlenraum bis 1 000 000',
    titlePl: 'Liczby do 1 000 000',
    descPl: 'Tabela pozycyjna (M–HT–ZT–T–H–Z–E), czytanie dużych liczb po niemiecku, zaokrąglanie (Runden) i porządkowanie.',
    rule: {
      titleDe: 'Merkkasten: Große Zahlen & Runden',
      titlePl: 'Ściągawka: Duże liczby do miliona i zaokrąglanie',
      audio: 'Bei 0, 1, 2, 3 und 4 runden wir ab. Bei 5, 6, 7, 8 und 9 runden wir auf!',
      points: [
        { de: '<strong>Stellenwerttafel:</strong> <code>M</code> (Million) · <code>HT</code> (Hunderttausender) · <code>ZT</code> (Zehntausender) · <code>T</code> (Tausender) · <code>H</code> · <code>Z</code> · <code>E</code>.', pl: 'Ułatwienie: oddzielaj trójki cyfr od prawej strony (np. 345 208).' },
        { de: '<strong>Abrunden:</strong> Ziffer rechts ist <code>0, 1, 2, 3, 4</code> → bleibt gleich (z. B. 4 320 ≈ 4 000).', pl: 'Cyfra obok to 0–4 → zaokrąglamy w dół.' },
        { de: '<strong>Aufrunden:</strong> Ziffer rechts ist <code>5, 6, 7, 8, 9</code> → +1 (z. B. 4 680 ≈ 5 000).', pl: 'Cyfra obok to 5–9 → zaokrąglamy w górę (+1).' },
        { de: '<strong>Achtung auf Deutsch:</strong> Einer spricht man VOR den Zehnern: <em>24 = <strong>vier</strong>und<strong>zwanzig</strong></em>!', pl: 'W niemieckim najpierw czytamy jedności, potem dziesiątki (24 = cztery-i-dwadzieścia)!' },
      ],
    },
    exercises: [
      {
        id: 'ma-1-1',
        niveau: 1,
        type: 'mc',
        strategy: 'Stellenwert',
        promptDe: 'Welche Zahl ist das? „dreiundvierzigtausendzweihundertfünf“',
        promptPl: 'Która to liczba? Odsłuchaj uważnie po niemiecku!',
        sentence: 'dreiundvierzigtausend · zweihundert · fünf',
        tts: 'dreiundvierzigtausendzweihundertfünf',
        options: ['34 205', '43 205', '43 250', '403 205'],
        answer: '43 205',
        explainDe: 'dreiundvierzig = 43 (Tausender), zweihundert = 200, fünf = 5 → 43 205.',
        explainPl: 'dreiundvierzig = 43 (nie 34!), zweihundertfünf = 205 → 43 205.',
      },
      {
        id: 'ma-1-2',
        niveau: 1,
        type: 'mc',
        strategy: 'Stellenwerttafel',
        promptDe: 'Welchen Wert hat die Ziffer 7 in der Zahl 572 418?',
        promptPl: 'Jaką wartość ma cyfra 7 w liczbie 572 418?',
        sentence: '5 [7] 2 418',
        tts: 'fünfhundertzweiundsiebzigtausendvierhundertachtzehn',
        options: ['700 (7 H)', '7 000 (7 T)', '70 000 (7 ZT)', '700 000 (7 HT)'],
        answer: '70 000 (7 ZT)',
        explainDe: 'Die 7 steht an der Zehntausender-Stelle (ZT) → 70 000.',
        explainPl: 'Cyfra 7 stoi na miejscu dziesiątek tysięcy (ZT) → 70 000.',
      },
      {
        id: 'ma-1-3',
        niveau: 1,
        type: 'tiles',
        strategy: 'Zahlen ordnen',
        promptDe: 'Ordne die Zahlen von KLEIN nach GROSS!',
        promptPl: 'Ułóż liczby od NAJMNIEJSZEJ do NAJWIĘKSZEJ:',
        sentence: 'Vergleiche zuerst die Hunderttausender und Zehntausender:',
        tiles: ['120 400', '98 500', '102 900', '120 040'],
        answers: ['98 500 102 900 120 040 120 400'],
        explainDe: '98 500 (5 Stellen) < 102 900 < 120 040 < 120 400.',
        explainPl: '98 500 ma tylko 5 cyfr! Potem 102 900, 120 040 i na końcu 120 400.',
      },
      {
        id: 'ma-1-4',
        niveau: 2,
        type: 'input',
        numeric: true,
        strategy: 'Runden',
        promptDe: 'Runde 48 640 auf volle Tausender (T):',
        promptPl: 'Zaokrąglij 48 640 do pełnych tysięcy (spójrz na cyfrę setek!):',
        sentence: '48 640 ≈ ___',
        tts: 'Runde achtundvierzigtausendsechshundertvierzig auf volle Tausender.',
        answer: '49000',
        placeholder: 'z. B. 49000',
        explainDe: 'Die Hunderterziffer ist 6 (≥ 5) → wir runden auf: 49 000!',
        explainPl: 'Cyfra setek to 6 (więcej niż 4), więc zaokrąglamy w górę → 49 000!',
      },
      {
        id: 'ma-1-5',
        niveau: 2,
        type: 'input',
        numeric: true,
        strategy: 'Nachbarzahlen',
        promptDe: 'Wie heißt der Vorgänger von 300 000?',
        promptPl: 'Jaka liczba jest bezpośrednio PRZED 300 000 (Vorgänger = liczba − 1)?',
        sentence: '___ ← 300 000 → 300 001',
        tts: 'Wie heißt der Vorgänger von dreihunderttausend?',
        answer: '299999',
        placeholder: '299...',
        explainDe: '300 000 − 1 = 299 999.',
        explainPl: 'Odejmujemy 1: 300 000 − 1 = 299 999.',
      },
      {
        id: 'ma-1-6',
        niveau: 3,
        type: 'mc',
        strategy: 'Ergänzen bis 1 Million',
        promptDe: 'Wie viel fehlt von 635 000 bis 1 000 000?',
        promptPl: 'Ile brakuje od 635 000 do 1 000 000?',
        sentence: '635 000 + ___ = 1 000 000',
        tts: 'Sechshundertfünfunddreißigtausend plus wie viel ist eine Million?',
        options: ['365 000', '375 000', '465 000', '355 000'],
        answer: '365 000',
        explainDe: '635 000 + 5 000 = 640 000; + 60 000 = 700 000; + 300 000 = 1 000 000 → 365 000!',
        explainPl: 'Dopełniamy krokami: +5 tys. (640 tys.) +60 tys. (700 tys.) +300 tys. = 365 000!',
      },
    ],
  },
  {
    id: 'ma-2',
    heft: 'mathe',
    code: 'Thema 2',
    titleDe: 'Addieren & Subtrahieren',
    titlePl: 'Dodawanie i odejmowanie',
    descPl: 'Dodawanie i odejmowanie dużych liczb, szacowanie (Überschlag), Summe, Differenz i działania odwrotne.',
    rule: {
      titleDe: 'Merkkasten: Addieren & Subtrahieren',
      titlePl: 'Ściągawka: Dodawanie i odejmowanie',
      audio: 'Das Ergebnis beim Addieren heißt Summe. Das Ergebnis beim Subtrahieren heißt Differenz. Ein Überschlag hilft beim Prüfen!',
      points: [
        { de: '<code>addieren (+)</code>: Summand + Summand = <strong>Summe</strong>.', pl: 'Dodawanie: składnik + składnik = suma.' },
        { de: '<code>subtrahieren (−)</code>: Minuend − Subtrahend = <strong>Differenz</strong>.', pl: 'Odejmowanie: odjemna − odjemnik = różnica.' },
        { de: '<strong>Überschlag (Schätzen):</strong> Runde beide Zahlen zuerst! <em>3 980 + 2 015 ≈ 4 000 + 2 000 = 6 000</em>.', pl: 'Szacowanie pozwala od razu wykryć duży błąd w rachunku pisemnym.' },
        { de: '<strong>Schriftlich rechnen:</strong> Immer genau stellenwertgerecht (E unter E, Z unter Z…) und <strong>Übertrag</strong> nicht vergessen!', pl: 'W słupku zawsze podpisuj jedności pod jednościami i pamiętaj o przeniesieniu!' },
      ],
    },
    exercises: [
      {
        id: 'ma-2-1',
        niveau: 1,
        type: 'input',
        numeric: true,
        strategy: 'Kopfrechnen',
        promptDe: 'Berechne die Summe:',
        promptPl: 'Oblicz sumę (dodaj w pamięci):',
        sentence: '2 400 + 3 500 = ___',
        tts: 'zweitausendvierhundert plus dreitausendfünfhundert',
        answer: '5900',
        placeholder: 'Ergebnis',
        explainDe: '2 000 + 3 000 = 5 000 und 400 + 500 = 900 → 5 900.',
        explainPl: '24 setki + 35 setek = 59 setek = 5 900.',
      },
      {
        id: 'ma-2-2',
        niveau: 1,
        type: 'mc',
        strategy: 'Fachwörter',
        promptDe: 'Wie heißt das Ergebnis einer Subtraktion (Minusaufgabe)?',
        promptPl: 'Jak po niemiecku nazywa się wynik odejmowania?',
        sentence: '850 − 320 = 530 → 530 ist die ___',
        tts: 'Wie heißt das Ergebnis einer Minusaufgabe?',
        options: ['Summe', 'Differenz', 'Produkt', 'Quotient'],
        answer: 'Differenz',
        explainDe: 'Bei Minus heißt das Ergebnis „die Differenz“ (Plus → Summe, Mal → Produkt, Geteilt → Quotient).',
        explainPl: 'Wynik odejmowania to „die Differenz” (różnica)!',
      },
      {
        id: 'ma-2-3',
        niveau: 1,
        type: 'mc',
        strategy: 'Überschlag',
        promptDe: 'Welcher Überschlag passt am besten zu 4 982 + 3 019?',
        promptPl: 'Które szacowanie (Überschlag) najlepiej pasuje do 4 982 + 3 019?',
        sentence: '4 982 + 3 019 ≈ ___',
        tts: 'viertausendneunhundertzweiundachtzig plus dreitausendneunzehn',
        options: ['7 000', '8 000', '9 000', '10 000'],
        answer: '8 000',
        explainDe: '4 982 ≈ 5 000 und 3 019 ≈ 3 000 → 5 000 + 3 000 = 8 000 (genau: 8 001!).',
        explainPl: '5 000 + 3 000 = 8 000 (dokładny wynik to 8 001!).',
      },
      {
        id: 'ma-2-4',
        niveau: 2,
        type: 'input',
        numeric: true,
        strategy: 'Schriftlich addieren',
        promptDe: 'Addiere (gern mit Zettel und Stift!):',
        promptPl: 'Oblicz pisemnie na kartce (uwaga na przeniesienia!):',
        sentence: '4 785 + 2 648 = ___',
        tts: 'viertausendsiebenhundertfünfundachtzig plus zweitausendsechshundertachtundvierzig',
        answer: '7433',
        placeholder: '7...',
        explainDe: 'E: 5+8=13 (3, Ü1) · Z: 8+4+1=13 (3, Ü1) · H: 7+6+1=14 (4, Ü1) · T: 4+2+1=7 → 7 433!',
        explainPl: '4 785 + 2 648 = 7 433.',
      },
      {
        id: 'ma-2-5',
        niveau: 2,
        type: 'input',
        numeric: true,
        strategy: 'Schriftlich subtrahieren',
        promptDe: 'Berechne die Differenz:',
        promptPl: 'Oblicz różnicę (sprawdź dodawaniem!):',
        sentence: '8 400 − 2 750 = ___',
        tts: 'achttausendvierhundert minus zweitausendsiebenhundertfünfzig',
        answer: '5650',
        placeholder: '5...',
        explainDe: '8 400 − 2 000 = 6 400; − 700 = 5 700; − 50 = 5 650. Probe: 5 650 + 2 750 = 8 400.',
        explainPl: '8 400 − 2 000 = 6 400; − 700 = 5 700; − 50 = 5 650.',
      },
      {
        id: 'ma-2-6',
        niveau: 3,
        type: 'input',
        numeric: true,
        strategy: 'Umkehraufgabe',
        promptDe: 'Knobelaufgabe: Welche Zahl fehlt?',
        promptPl: 'Zagadka: jaka liczba kryje się pod luką?',
        sentence: '___ − 1 480 = 3 720',
        tts: 'Welche Zahl minus eintausendvierhundertachtzig ergibt dreitausendsiebenhundertzwanzig?',
        answer: '5200',
        placeholder: '?',
        explainDe: 'Umkehraufgabe: 3 720 + 1 480 = 5 200!',
        explainPl: 'Używamy działania odwrotnego: 3 720 + 1 480 = 5 200!',
      },
    ],
  },
  {
    id: 'ma-3',
    heft: 'mathe',
    code: 'Thema 3',
    titleDe: 'Multiplizieren & Dividieren',
    titlePl: 'Mnożenie i dzielenie',
    descPl: 'Mnożenie z zerami, mnożenie pisemne, dzielenie z resztą (Rest), kolejność działań (Punkt vor Strich) i dzielniki.',
    rule: {
      titleDe: 'Merkkasten: Mal & Geteilt',
      titlePl: 'Ściągawka: Mnożenie, dzielenie i kolejność działań',
      audio: 'Merkregel: Punkt vor Strich! Zuerst mal und geteilt, danach plus und minus.',
      points: [
        { de: '<code>multiplizieren (·)</code> → Ergebnis: <strong>Produkt</strong> · <code>dividieren (:)</code> → Ergebnis: <strong>Quotient</strong>.', pl: 'W Niemczech znak mnożenia to kropka „·”, a dzielenia dwukropek „:”.' },
        { de: '<strong>Nullen-Trick:</strong> <em>60 · 40</em> → erst <em>6 · 4 = 24</em>, dann 2 Nullen anhängen = <strong>2 400</strong>!', pl: 'Pomnóż cyfry bez zer i dopisz zera z obu czynników!' },
        { de: '<strong>Punkt vor Strich:</strong> <code>·</code> und <code>:</code> IMMER vor <code>+</code> und <code>−</code>! (<em>Klammern zuerst!</em>)', pl: 'Najpierw nawiasy, potem mnożenie/dzielenie („punkty”), na końcu dodawanie/odejmowanie („kreski”).' },
        { de: '<strong>Teilen mit Rest:</strong> Der Rest muss immer <strong>kleiner</strong> als der Teiler sein (<em>29 : 4 = 7 Rest 1</em>).', pl: 'Reszta z dzielenia jest zawsze mniejsza od dzielnika!' },
      ],
    },
    exercises: [
      {
        id: 'ma-3-1',
        niveau: 1,
        type: 'input',
        numeric: true,
        strategy: 'Nullen-Trick',
        promptDe: 'Rechne geschickt mit dem Nullen-Trick:',
        promptPl: 'Pomnóż sprytnie (najpierw 7 · 6, potem dopisz zera!):',
        sentence: '70 · 60 = ___',
        tts: 'siebzig mal sechzig',
        answer: '4200',
        placeholder: 'Ergebnis',
        explainDe: '7 · 6 = 42, plus zwei Nullen → 4 200!',
        explainPl: '7 · 6 = 42 i dopisujemy dwa zera → 4 200!',
      },
      {
        id: 'ma-3-2',
        niveau: 1,
        type: 'mc',
        strategy: 'Punkt vor Strich',
        promptDe: 'Achtung: Punkt vor Strich! Was kommt heraus?',
        promptPl: 'Uwaga na kolejność działań! Co obliczysz najpierw?',
        sentence: '12 + 4 · 5 = ___',
        tts: 'zwölf plus vier mal fünf',
        options: ['80', '32', '21', '28'],
        answer: '32',
        explainDe: 'Zuerst 4 · 5 = 20, dann 12 + 20 = 32! (Nicht 16 · 5!).',
        explainPl: 'Najpierw mnożenie: 4 · 5 = 20, dopiero potem 12 + 20 = 32!',
      },
      {
        id: 'ma-3-3',
        niveau: 1,
        type: 'mc',
        strategy: 'Division mit Rest',
        promptDe: 'Teile mit Rest:',
        promptPl: 'Podziel z resztą (38 cukierków na 5 dzieci):',
        sentence: '38 : 5 = ___',
        tts: 'achtunddreißig geteilt durch fünf',
        options: ['7 Rest 2', '7 Rest 3', '6 Rest 8', '8 Rest 2'],
        answer: '7 Rest 3',
        explainDe: '7 · 5 = 35; 38 − 35 = 3 → 7 Rest 3 (Rest 3 < 5!).',
        explainPl: '7 · 5 = 35 i zostaje 3 reszty → 7 Rest 3.',
      },
      {
        id: 'ma-3-4',
        niveau: 2,
        type: 'input',
        numeric: true,
        strategy: 'Schriftlich multiplizieren',
        promptDe: 'Berechne das Produkt:',
        promptPl: 'Oblicz iloczyn (np. 300·6 + 40·6 + 7·6):',
        sentence: '347 · 6 = ___',
        tts: 'dreihundertsiebenundvierzig mal sechs',
        answer: '2082',
        placeholder: '2...',
        explainDe: '300·6 = 1 800, 40·6 = 240, 7·6 = 42 → 1 800 + 240 + 42 = 2 082!',
        explainPl: '1 800 + 240 + 42 = 2 082.',
      },
      {
        id: 'ma-3-5',
        niveau: 2,
        type: 'input',
        numeric: true,
        strategy: 'Schriftlich dividieren',
        promptDe: 'Berechne den Quotienten:',
        promptPl: 'Podziel (wskazówka: 800:4 + 60:4 + 4:4):',
        sentence: '864 : 4 = ___',
        tts: 'achthundertvierundsechzig geteilt durch vier',
        answer: '216',
        placeholder: '2...',
        explainDe: '800 : 4 = 200, 60 : 4 = 15, 4 : 4 = 1 → 216! Probe: 216 · 4 = 864.',
        explainPl: '200 + 15 + 1 = 216 (sprawdzenie: 216 · 4 = 864).',
      },
      {
        id: 'ma-3-6',
        niveau: 3,
        type: 'mc',
        strategy: 'Teiler & Teilbarkeit',
        promptDe: 'Welche Zahl ist sowohl durch 3 als auch durch 5 teilbar?',
        promptPl: 'Która liczba dzieli się bez reszty jednocześnie przez 3 i przez 5?',
        sentence: 'Tipp: Quersumme (suma cyfr) für 3, Endziffer 0 oder 5 für 5!',
        options: ['35', '42', '45', '50'],
        answer: '45',
        explainDe: '45 endet auf 5 (durch 5 teilbar) und Quersumme 4+5=9 (durch 3 teilbar)! 45 = 3·15 = 5·9.',
        explainPl: '45 kończy się na 5 (dzieli się przez 5), a suma cyfr 4+5=9 dzieli się przez 3!',
      },
    ],
  },
  {
    id: 'ma-4',
    heft: 'mathe',
    code: 'Thema 4',
    titleDe: 'Geometrie & Körper',
    titlePl: 'Geometria, pole, obwód i bryły',
    descPl: 'Proste równoległe i prostopadłe, kąt prosty (90°), symetria, obwód (Umfang), pole (Flächeninhalt) i sześcian.',
    rule: {
      titleDe: 'Merkkasten: Geometrie (Klasse 4)',
      titlePl: 'Ściągawka: Geometria z ekierką (Geodreieck)',
      audio: 'Zwei Geraden sind parallel, wenn sie immer den gleichen Abstand haben. Der Umfang ist der Weg einmal ganz außen herum.',
      points: [
        { de: '<code>parallel (∥)</code>: immer gleicher Abstand (wie Bahnschienen) · <code>senkrecht (⊥)</code>: bildet einen <strong>rechten Winkel (90°)</strong>.', pl: 'parallel = równoległe (tory kolejowe), senkrecht = prostopadłe (kąt prosty 90°).' },
        { de: '<code>Umfang (u)</code> = Zaun außen herum! Rechteck: <strong>u = a + b + a + b</strong>.', pl: 'Obwód to suma wszystkich boków (jak płot wokół ogródka).' },
        { de: '<code>Flächeninhalt (A)</code> = Kästchen innen drin! Rechteck: <strong>A = a · b</strong> (in cm², m²).', pl: 'Pole to liczba kwadracików w środku (długość · szerokość).' },
        { de: '<strong>Würfel (sześcian):</strong> 6 gleich große Flächen, 12 Kanten, 8 Ecken.', pl: 'Sześcian i prostopadłościan (Quader) mają po 6 ścian, 12 krawędzi i 8 wierzchołków!' },
      ],
    },
    exercises: [
      {
        id: 'ma-4-1',
        niveau: 1,
        type: 'mc',
        strategy: 'Geodreieck',
        promptDe: 'Wie liegen die beiden Geraden g und h zueinander?',
        promptPl: 'Jak położone są względem siebie proste g i h?',
        svg: svgLinesParallel,
        tts: 'Wie liegen die beiden Geraden g und h zueinander?',
        options: ['parallel (g ∥ h)', 'senkrecht (g ⊥ h)', 'sie kreuzen sich', 'spitz'],
        answer: 'parallel (g ∥ h)',
        explainDe: 'Sie haben überall denselben Abstand und schneiden sich nie → parallel!',
        explainPl: 'Mają wszędzie taką samą odległość i nigdy się nie przetną → równoległe (parallel)!',
      },
      {
        id: 'ma-4-2',
        niveau: 1,
        type: 'mc',
        strategy: 'Winkel',
        promptDe: 'Wie nennt man diesen 90°-Winkel?',
        promptPl: 'Jak nazywa się ten kąt 90° (zaznaczony łukiem z kropką)?',
        svg: svgRightAngle,
        tts: 'Wie nennt man einen Winkel mit neunzig Grad?',
        options: ['rechter Winkel (senkrecht)', 'runder Winkel', 'paralleler Winkel', 'spitzer Winkel'],
        answer: 'rechter Winkel (senkrecht)',
        explainDe: 'Die beiden Linien stehen senkrecht aufeinander und bilden einen rechten Winkel (90°).',
        explainPl: 'Proste są prostopadłe (senkrecht) i tworzą kąt prosty (rechter Winkel).',
      },
      {
        id: 'ma-4-3',
        niveau: 1,
        type: 'input',
        numeric: true,
        strategy: 'Flächeninhalt',
        promptDe: 'Wie groß ist der Flächeninhalt (in cm²) dieses Rechtecks?',
        promptPl: 'Ile wynosi pole (liczba kwadracików 1 cm²) tego prostokąta?',
        svg: svgRect(150, 90, 5, 3, '5 cm', '3 cm'),
        sentence: 'A = 5 cm · 3 cm = ___ cm²',
        tts: 'Berechne den Flächeninhalt: fünf Zentimeter mal drei Zentimeter.',
        answer: '15',
        placeholder: 'cm²',
        explainDe: '3 Reihen mit je 5 Kästchen → 5 · 3 = 15 cm²!',
        explainPl: '5 · 3 = 15 kwadracików = 15 cm².',
      },
      {
        id: 'ma-4-4',
        niveau: 2,
        type: 'input',
        numeric: true,
        strategy: 'Umfang',
        promptDe: 'Wie lang ist der UMFANG (in cm) dieses Rechtecks?',
        promptPl: 'Ile wynosi OBWÓD (droga dookoła wszystkich 4 boków) w cm?',
        svg: svgRect(154, 66, 7, 3, '7 cm', '3 cm'),
        sentence: 'u = 7 + 3 + 7 + 3 = ___ cm',
        tts: 'Berechne den Umfang eines Rechtecks mit sieben Zentimeter und drei Zentimeter.',
        answer: '20',
        placeholder: 'cm',
        explainDe: 'Einmal ganz außen herum: 7 + 3 + 7 + 3 = 20 cm (nicht 7 · 3 = 21 cm² – das wäre der Flächeninhalt!).',
        explainPl: 'Dodajemy WSZYSTKIE 4 boki: 7 + 3 + 7 + 3 = 20 cm (pole to 7 · 3 = 21 cm²).',
      },
      {
        id: 'ma-4-5',
        niveau: 2,
        type: 'mc',
        strategy: 'Körper',
        promptDe: 'Wie viele Flächen, Kanten und Ecken hat ein Würfel?',
        promptPl: 'Ile ścian (Flächen), krawędzi (Kanten) i wierzchołków (Ecken) ma sześcian?',
        svg: svgCube,
        tts: 'Wie viele Flächen, Kanten und Ecken hat ein Würfel?',
        options: [
          '6 Flächen · 12 Kanten · 8 Ecken',
          '4 Flächen · 8 Kanten · 6 Ecken',
          '6 Flächen · 8 Kanten · 12 Ecken',
          '8 Flächen · 12 Kanten · 6 Ecken',
        ],
        answer: '6 Flächen · 12 Kanten · 8 Ecken',
        explainDe: 'Denk an einen Spielwürfel (Zahlen 1–6 = 6 Flächen!), 4 Kanten oben + 4 unten + 4 seitlich = 12, und 8 rote Ecken!',
        explainPl: 'Kostka do gry ma 6 ścian (oczka 1–6), 12 krawędzi i 8 wierzchołków!',
      },
      {
        id: 'ma-4-6',
        niveau: 3,
        type: 'mc',
        strategy: 'Symmetrie',
        promptDe: 'Wie viele Symmetrieachsen (Spiegelachsen) hat ein QUADRAT?',
        promptPl: 'Ile osi symetrii ma dokładnie KWADRAT (w odróżnieniu od zwykłego prostokąta)?',
        sentence: 'Waagerecht, senkrecht und …?',
        options: ['1 Symmetrieachse', '2 Symmetrieachsen', '4 Symmetrieachsen', '6 Symmetrieachsen'],
        answer: '4 Symmetrieachsen',
        explainDe: 'Ein Quadrat hat 4 Symmetrieachsen: 1 waagerecht, 1 senkrecht und 2 diagonal!',
        explainPl: 'Kwadrat ma 4 osie symetrii (poziomą, pionową i 2 przekątne)! Zwykły prostokąt ma tylko 2.',
      },
    ],
  },
  {
    id: 'ma-5',
    heft: 'mathe',
    code: 'Thema 5',
    titleDe: 'Sachrechnen & Größen',
    titlePl: 'Zadania tekstowe i jednostki',
    descPl: 'Przeliczanie: €, mm/cm/m/km, g/kg/t, ml/l, czas (h/min) oraz skala (Maßstab) w zadaniach z życia.',
    rule: {
      titleDe: 'Merkkasten: Wichtige Umrechnungen',
      titlePl: 'Ściągawka: Najważniejsze przeliczniki (klasa 4)',
      audio: 'Ein Kilometer sind tausend Meter. Ein Kilogramm sind tausend Gramm. Eine Stunde hat sechzig Minuten.',
      points: [
        { de: '<strong>Längen:</strong> <code>1 km = 1 000 m</code> · <code>1 m = 100 cm</code> · <code>1 cm = 10 mm</code>', pl: 'Długość (kilometr, metr, centymetr, milimetr).' },
        { de: '<strong>Gewichte:</strong> <code>1 t = 1 000 kg</code> · <code>1 kg = 1 000 g</code>', pl: 'Masa (tona, kilogram, gram).' },
        { de: '<strong>Hohlmaße:</strong> <code>1 l = 1 000 ml</code> · <code>½ l = 500 ml</code> · <code>¼ l = 250 ml</code>', pl: 'Pojemność (litr, mililitr).' },
        { de: '<strong>Zeit & Geld:</strong> <code>1 h = 60 min</code> · <code>1 min = 60 s</code> · <code>1 € = 100 ct</code>', pl: 'Pamiętaj: w godzinie jest 60 minut, NIE 100!' },
      ],
    },
    exercises: [
      {
        id: 'ma-5-1',
        niveau: 1,
        type: 'input',
        numeric: true,
        strategy: 'Längen',
        promptDe: 'Rechne in Meter (m) um:',
        promptPl: 'Zamień na metry (pamiętaj: 1 km = 1 000 m!):',
        sentence: '3 km 450 m = ___ m',
        tts: 'drei Kilometer vierhundertfünfzig Meter sind wie viele Meter?',
        answer: '3450',
        placeholder: 'Meter',
        explainDe: '3 km = 3 000 m → 3 000 m + 450 m = 3 450 m.',
        explainPl: '3 · 1 000 + 450 = 3 450 m.',
      },
      {
        id: 'ma-5-2',
        niveau: 1,
        type: 'mc',
        strategy: 'Gewichte',
        promptDe: 'Ein kleiner Transporter wiegt 2 t 350 kg. Wie viel ist das in kg?',
        promptPl: 'Mały samochód dostawczy waży 2 t 350 kg. Ile to kilogramów?',
        sentence: '1 t = 1 000 kg',
        tts: 'zwei Tonnen dreihundertfünfzig Kilogramm',
        options: ['235 kg', '2 035 kg', '2 350 kg', '23 500 kg'],
        answer: '2 350 kg',
        explainDe: '2 t = 2 000 kg → 2 000 kg + 350 kg = 2 350 kg.',
        explainPl: '2 tony to 2 000 kg + 350 kg = 2 350 kg.',
      },
      {
        id: 'ma-5-3',
        niveau: 2,
        type: 'mc',
        strategy: 'Zeitspanne',
        promptDe: 'Die Elbfähre fährt um 14:35 Uhr ab und kommt um 15:20 Uhr an. Wie lange dauert die Fahrt?',
        promptPl: 'Prom po Łabie odpływa o 14:35, a przypływa o 15:20. Ile minut trwa rejs?',
        sentence: '14:35 Uhr → 15:00 Uhr → 15:20 Uhr',
        tts: 'Von vierzehn Uhr fünfunddreißig bis fünfzehn Uhr zwanzig.',
        options: ['35 Minuten', '45 Minuten', '55 Minuten', '85 Minuten'],
        answer: '45 Minuten',
        explainDe: 'Von 14:35 bis 15:00 sind es 25 min. Plus 20 min = 45 Minuten!',
        explainPl: 'Do 15:00 brakuje 25 min, plus 20 min po 15:00 = razem 45 minut!',
      },
      {
        id: 'ma-5-4',
        niveau: 2,
        type: 'mc',
        strategy: 'Geld / Rückgeld',
        promptDe: 'Fiete kauft ein Heft für 2,75 € und einen Füller für 6,50 €. Er bezahlt mit einem 10-€-Schein. Wie viel Rückgeld bekommt er?',
        promptPl: 'Fiete kupuje zeszyt (2,75 €) i pióro (6,50 €). Płaci banknotem 10 €. Ile reszty dostanie?',
        sentence: '10,00 € − (2,75 € + 6,50 €) = ___',
        tts: 'Zwei Euro fünfundsiebzig plus sechs Euro fünfzig. Wie viel Rückgeld von zehn Euro?',
        options: ['0,75 € (75 ct)', '1,25 €', '1,75 €', '0,25 € (25 ct)'],
        answer: '0,75 € (75 ct)',
        explainDe: '2,75 € + 6,50 € = 9,25 €. Von 9,25 € bis 10,00 € fehlen 0,75 € (75 Cent)!',
        explainPl: 'Razem 9,25 €. Reszta z 10 € to 0,75 € (75 centów)!',
      },
      {
        id: 'ma-5-5',
        niveau: 2,
        type: 'input',
        numeric: true,
        strategy: 'Hohlmaße (Sachaufgabe)',
        promptDe: 'In einer Flasche sind 2 Liter Apfelsaft. Wie viele Gläser mit je 250 ml kann man füllen?',
        promptPl: 'W butelce są 2 litry soku (2 000 ml). Ile szklanek po 250 ml można napełnić?',
        sentence: '2 l = 2 000 ml → 2 000 : 250 = ___ Gläser',
        tts: 'Wie viele Gläser mit zweihundertfünfzig Milliliter passen in zwei Liter?',
        answer: '8',
        placeholder: 'Anzahl Gläser',
        explainDe: 'In 1 Liter (1 000 ml) passen 4 Gläser à 250 ml → in 2 Liter passen 8 Gläser!',
        explainPl: '1 litr to 4 szklanki po 250 ml → 2 litry to 8 szklanek!',
      },
      {
        id: 'ma-5-6',
        niveau: 3,
        type: 'mc',
        strategy: 'Maßstab',
        promptDe: 'Knobelaufgabe: Auf einem Bauplan im Maßstab 1 : 100 ist das Klassenzimmer 8 cm lang. Wie lang ist es in Wirklichkeit?',
        promptPl: 'Na planie w skali 1 : 100 klasa ma 8 cm długości. Ile ma w rzeczywistości?',
        sentence: '1 cm auf dem Plan = 100 cm (= 1 m) in echt!',
        options: ['80 cm', '8 m', '80 m', '800 m'],
        answer: '8 m',
        explainDe: '8 cm · 100 = 800 cm = 8 Meter!',
        explainPl: '8 cm · 100 = 800 cm = 8 metrów!',
      },
    ],
  },
  {
    id: 'ma-6',
    heft: 'mathe',
    code: 'Thema 6',
    titleDe: 'Brüche, Daten & Knobeln',
    titlePl: 'Ułamki, wykresy i łamigłówki',
    descPl: 'Ułamki (½, ¼, ¾), czytanie wykresu słupkowego, prawdopodobieństwo (Zufall) i zagadki liczbowe.',
    rule: {
      titleDe: 'Merkkasten: Brüche & Daten',
      titlePl: 'Ściągawka: Ułamki, wykresy i prawdopodobieństwo',
      audio: 'Ein Halbes ist eins von zwei gleichen Teilen. Drei Viertel einer Stunde sind fünfundvierzig Minuten.',
      points: [
        { de: '<strong>Brüche im Alltag:</strong> <code>½ h = 30 min</code> · <code>¼ h = 15 min</code> · <code>¾ h = 45 min</code> · <code>¾ l = 750 ml</code>.', pl: 'Ułamki w 4. klasie poznajemy na zegarze, pizzy, litrach i kilogramach!' },
        { de: '<strong>Zähler / Nenner:</strong> Bei <code>¾</code> stehen oben <strong>3</strong> (gefärbte Teile) und unten <strong>4</strong> (alle gleichen Teile).', pl: 'Licznik (góra) = ile części wzięto; mianownik (dół) = na ile równych części podzielono całość.' },
        { de: '<strong>Wahrscheinlichkeit:</strong> <code>sicher</code> (100%) · <code>wahrscheinlich</code> · <code>unwahrscheinlich</code> · <code>unmöglich</code> (0%).', pl: 'Pewne, prawdopodobne, mało prawdopodobne, niemożliwe.' },
      ],
    },
    exercises: [
      {
        id: 'ma-6-1',
        niveau: 1,
        type: 'mc',
        strategy: 'Brüche erkennen',
        promptDe: 'Welcher Bruch ist im Kreis gefärbt?',
        promptPl: 'Jaka część koła jest pokolorowana?',
        svg: svgFraction34,
        tts: 'Welcher Bruch ist im Kreis gefärbt?',
        options: ['1/4 (ein Viertel)', '1/2 (ein Halbes)', '3/4 (drei Viertel)', '2/3 (zwei Drittel)'],
        answer: '3/4 (drei Viertel)',
        explainDe: 'Der Kreis hat 4 gleich große Teile, davon sind 3 gefärbt → 3/4 (drei Viertel)!',
        explainPl: '3 z 4 równych części są zamalowane → ¾ (drei Viertel)!',
      },
      {
        id: 'ma-6-2',
        niveau: 1,
        type: 'input',
        numeric: true,
        strategy: 'Diagramm lesen',
        promptDe: 'Wie viele Kinder der Klasse 4a haben insgesamt abgestimmt?',
        promptPl: 'Policz wszystkie dzieci z wykresu słupkowego (dodaj 4 słupki!):',
        svg: svgBarChart,
        sentence: 'Fußball + Schwimmen + Rad + Turnen = ___ Kinder',
        tts: 'Wie viele Kinder haben insgesamt abgestimmt?',
        answer: '25',
        placeholder: 'Kinder',
        explainDe: '9 + 7 + 5 + 4 = 25 Kinder!',
        explainPl: '9 + 7 + 5 + 4 = 25 dzieci w klasie 4a.',
      },
      {
        id: 'ma-6-3',
        niveau: 1,
        type: 'mc',
        strategy: 'Wahrscheinlichkeit',
        promptDe: 'Du wirfst einen normalen Spielwürfel (Zahlen 1 bis 6). Eine 7 zu würfeln ist …',
        promptPl: 'Rzucasz zwykłą kostką (1–6). Wyrzucenie 7 oczek jest…',
        sentence: 'Wähle das passende Wort:',
        options: ['sicher', 'wahrscheinlich', 'unwahrscheinlich', 'unmöglich'],
        answer: 'unmöglich',
        explainDe: 'Auf einem normalen Würfel gibt es nur 1, 2, 3, 4, 5 und 6 – eine 7 ist unmöglich!',
        explainPl: 'Na zwykłej kostce nie ma siódemki → niemożliwe (unmöglich)!',
      },
      {
        id: 'ma-6-4',
        niveau: 2,
        type: 'input',
        numeric: true,
        strategy: 'Brüche im Alltag',
        promptDe: 'Wie viele Gramm sind ¾ kg Mehl?',
        promptPl: 'Ile gramów waży ¾ kg mąki? (¼ kg = 250 g!)',
        sentence: '¾ kg = ___ g',
        tts: 'Wie viele Gramm sind dreiviertel Kilogramm?',
        answer: '750',
        placeholder: 'Gramm',
        explainDe: '1 kg = 1 000 g → ¼ kg = 250 g → ¾ kg = 3 · 250 g = 750 g!',
        explainPl: '3 · 250 g = 750 g!',
      },
      {
        id: 'ma-6-5',
        niveau: 2,
        type: 'input',
        numeric: true,
        strategy: 'Zahlenfolge',
        promptDe: 'Setze die Zahlenfolge fort! Welche Zahl kommt als Nächstes?',
        promptPl: 'Odkryj regułę ciągu i wpisz kolejną liczbę:',
        sentence: '3 · 6 · 12 · 24 · 48 · ___',
        tts: 'drei, sechs, zwölf, vierundzwanzig, achtundvierzig, wie geht es weiter?',
        answer: '96',
        placeholder: '?',
        explainDe: 'Jede Zahl wird verdoppelt (· 2): 48 · 2 = 96!',
        explainPl: 'Każdą liczbę mnożymy przez 2 (podwajamy): 48 · 2 = 96!',
      },
      {
        id: 'ma-6-6',
        niveau: 3,
        type: 'input',
        numeric: true,
        strategy: 'Zahlenrätsel',
        promptDe: 'Zahlenrätsel: Ich denke mir eine Zahl. Wenn ich sie verdopple und 15 addiere, erhalte ich 55. Wie heißt meine Zahl?',
        promptPl: 'Zagadka (licz od końca!): Pomyślałem o liczbie. Gdy ją podwoję i dodam 15, dostanę 55. Jaka to liczba?',
        sentence: '(? · 2) + 15 = 55',
        tts: 'Ich denke mir eine Zahl. Wenn ich sie verdopple und fünfzehn addiere, erhalte ich fünfundfünfzig.',
        answer: '20',
        placeholder: '?',
        explainDe: 'Rückwärts rechnen: 55 − 15 = 40; 40 : 2 = 20! Probe: 20 · 2 + 15 = 55.',
        explainPl: 'Liczymy wspak: 55 − 15 = 40, potem 40 : 2 = 20!',
      },
    ],
  },
  {
    id: 'ma-7',
    heft: 'mathe',
    code: 'Prüfung',
    titleDe: 'Mathearbeit vorbereiten',
    titlePl: 'Powtórka do sprawdzianu z matmy',
    descPl: 'Zestaw powtórkowy z listu do rodziców (Elternbrief, Kl. 4b): 7 tematów z pracy klasowej — nazywanie liczb, rozkładanie, Stufenzahlen, Nachbartausender, Rechenstrich, dopełnianie do 1 000 000 i zadanie o przejeździe.',
    rule: {
      titleDe: 'Elternbrief: Inhalte der Mathearbeit',
      titlePl: 'List do rodziców: zakres pracy klasowej z matmy',
      audio: 'An die Eltern der Klasse 4b. Wir schreiben am Dienstag, den fünfzehnten Dezember, eine Mathearbeit.',
      points: [
        { de: '<strong>Wie heißen die Zahlen?</strong> – z. B. Buch S. 28, Nr. 1 + 2', pl: 'Nazywanie i czytanie dużych liczb po niemiecku.' },
        { de: '<strong>Zerlege die Zahlen</strong> – z. B. Buch S. 28, Nr. 3', pl: 'Rozkładanie liczb na rzędy (Stellenwerttafel).' },
        { de: '<strong>Multiplikation und Division mit Stufenzahlen</strong> – z. B. Buch S. 32, Nr. 2 + 3', pl: 'Mnożenie i dzielenie przez liczby „schodkowe" (10, 100, 1000…).' },
        { de: '<strong>Schreibe die Nachbartausender</strong> – z. B. Buch S. 25, Nr. 6', pl: 'Zapisywanie sąsiednich tysięcy (Nachbartausender).' },
        { de: '<strong>Trage die Zahlen ungefähr im Rechenstrich ein</strong> – z. B. AH S. 29, Nr. 1', pl: 'Szacowanie i zaznaczanie liczb na osi (Rechenstrich).' },
        { de: '<strong>Ergänze bis zur 1 000 000. Rechne am Rechenstrich</strong> – z. B. Buch S. 37, Nr. 4 + 5, AH S. 23, Nr. 3', pl: 'Dopełnianie do 1 000 000 z pomocą osi liczbowej.' },
        { de: '<strong>Hin- und Rückfahrt:</strong> Wie viel bezahlen die Familien? – z. B. Buch S. 23, Nr. 8, AH S. 13, Nr. 2 (Antwortsatz nicht vergessen!)', pl: 'Zadanie tekstowe o cenie przejazdu tam i z powrotem — i zdanie z odpowiedzią! (Antwortsatz)' },
      ],
    },
    exercises: [
      {
        id: 'ma-7-1',
        niveau: 1,
        type: 'mc',
        strategy: 'Zahlen benennen',
        promptDe: 'Welche Zahl ist das? „zweihundertfünfundvierzigtausendsechshundertachtzig“',
        promptPl: 'Która to liczba? Odsłuchaj uważnie po niemiecku!',
        sentence: 'zweihundertfünfundvierzigtausend · sechshundert · achtzig',
        tts: 'zweihundertfünfundvierzigtausendsechshundertachtzig',
        options: ['245 680', '254 680', '245 608', '254 086'],
        answer: '245 680',
        explainDe: 'zweihundertfünfundvierzig = 245 (Tausender), sechshundert = 600, achtzig = 80 → 245 680.',
        explainPl: 'zweihundertfünfundvierzig = 245 tysięcy, sechshundert = 600, achtzig = 80 → 245 680.',
      },
      {
        id: 'ma-7-2',
        niveau: 1,
        type: 'mc',
        strategy: 'Zerlegen',
        promptDe: 'Wie lautet die Zerlegung (Stellenwerttafel) von 4 208?',
        promptPl: 'Rozłóż liczbę 4 208 na rzędy: tysiące, setki, dziesiątki, jedności.',
        sentence: '4 208 = ___ T + ___ H + ___ Z + ___ E',
        tts: 'Wie zerlegt man die Zahl viertausendzweihundertacht?',
        options: ['4 T, 2 H, 0 Z, 8 E', '4 T, 0 H, 2 Z, 8 E', '42 T, 0 H, 8 E', '4 T, 2 H, 8 Z, 0 E'],
        answer: '4 T, 2 H, 0 Z, 8 E',
        explainDe: '4 208 = 4 Tausend + 2 Hundert + 0 Zehner + 8 Einer.',
        explainPl: '4 208 = 4 tysiące + 2 setki + 0 dziesiątek + 8 jedności.',
      },
      {
        id: 'ma-7-3',
        niveau: 2,
        type: 'input',
        numeric: true,
        strategy: 'Stufenzahlen',
        promptDe: 'Rechne mit Stufenzahlen:',
        promptPl: 'Pomnóż przez liczbę „schodkową" (Stufenzahl = 10, 100, 1000…):',
        sentence: '45 · 100 = ___',
        tts: 'fünfundvierzig mal hundert',
        answer: '4500',
        placeholder: 'Ergebnis',
        explainDe: '45 · 1 = 45, dann zwei Nullen (wegen 100) → 4 500!',
        explainPl: '45 · 100 = 4 500 (dopisujemy dwie zera).',
      },
      {
        id: 'ma-7-4',
        niveau: 1,
        type: 'mc',
        strategy: 'Nachbartausender',
        promptDe: 'Wie heißen die Nachbartausender von 12 800?',
        promptPl: 'Które to „sąsiednie tysiące" (Nachbartausender) liczby 12 800?',
        sentence: 'Der untere Nachbartausender ist kleiner, der obere größer.',
        tts: 'Wie heißen die Nachbartausender von zwölftausendachthundert?',
        options: ['12 000 und 13 000', '11 000 und 12 000', '12 800 und 13 800', '12 000 und 12 900'],
        answer: '12 000 und 13 000',
        explainDe: '12 800 liegt zwischen 12 000 und 13 000 → das sind die Nachbartausender!',
        explainPl: '12 800 leży między 12 000 a 13 000 — to jej sąsiednie tysiące!',
      },
      {
        id: 'ma-7-5',
        niveau: 2,
        type: 'mc',
        strategy: 'Rechenstrich',
        promptDe: 'Auf einem Rechenstrich von 0 bis 10 000 steht die Zahl 7 350 ungefähr …',
        promptPl: 'Gdzie na osi liczbowej (0–10 000) leży mniej więcej 7 350?',
        sentence: 'Teile den Rechenstrich in Tausender ein!',
        tts: 'Wo auf dem Rechenstrich steht ungefähr siebentausenddreihundertfünfzig?',
        options: ['bei 7 000', 'bei 8 000', 'bei 3 500', 'bei 7 500'],
        answer: 'bei 7 000',
        explainDe: '7 350 ist näher an 7 000 als an 8 000 → sie steht ungefähr bei 7 000.',
        explainPl: '7 350 jest bliżej 7 000 niż 8 000 → oszacuj przy 7 000.',
      },
      {
        id: 'ma-7-6',
        niveau: 2,
        type: 'input',
        numeric: true,
        strategy: 'Ergänzen bis 1 Mio.',
        promptDe: 'Ergänze bis zur 1 000 000:',
        promptPl: 'Dopełnij do 1 000 000 (pomóż sobie osią liczbową!):',
        sentence: '642 000 + ___ = 1 000 000',
        tts: 'Sechshundertzweiundvierzigtausend plus wie viel ist eine Million?',
        answer: '358000',
        placeholder: 'fehlender Betrag',
        explainDe: '642 000 + 8 000 = 650 000; + 350 000 = 1 000 000 → 358 000!',
        explainPl: '642 000 + 358 000 = 1 000 000.',
      },
      {
        id: 'ma-7-7',
        niveau: 3,
        type: 'input',
        numeric: true,
        strategy: 'Sachaufgabe',
        promptDe: 'Eine Familie (4 Personen) fährt mit dem Zug. Eine Hin- ODER Rückfahrt kostet pro Person 15,50 €. Wie teuer ist die Hin- UND Rückfahrt für alle zusammen?',
        promptPl: 'Rodzina (4 osoby) jedzie pociągiem. Bilet w jedną stronę kosztuje 15,50 € od osoby. Ile kosztuje przejazd tam I z powrotem dla całej rodziny? (Nie zapomnij o Antwortsatz!)',
        sentence: '4 · 15,50 € = 62,00 € (hin) → × 2 = ___ € (hin + zurück)',
        tts: 'Vier Personen fahren hin und zurück. Eine Fahrt kostet fünfzehn Euro fünfzig pro Person.',
        answer: '124',
        placeholder: 'Gesamtpreis in € (nur die Zahl)',
        explainDe: 'Hin: 4 · 15,50 € = 62,00 €. Hin UND zurück: 62,00 € · 2 = 124,00 €. Antwortsatz: „Die Familie bezahlt insgesamt 124 Euro."',
        explainPl: 'W jedną stronę: 4 · 15,50 € = 62 €. Tam i z powrotem: 62 € · 2 = 124 €. Zdanie z odpowiedzią (Antwortsatz) jest ważne!',
      },
    ],
  },
];

export const UNIT_CONVERSIONS = [
  {
    id: 'len',
    titleDe: 'Längen · Długości',
    units: [
      { key: 'km', label: 'km', factor: 1_000_000 },
      { key: 'm', label: 'm', factor: 1_000 },
      { key: 'cm', label: 'cm', factor: 10 },
      { key: 'mm', label: 'mm', factor: 1 },
    ],
    defaultVal: 2.5,
    defaultUnit: 'km',
    tip: '1 km = 1 000 m · 1 m = 100 cm · 1 cm = 10 mm',
  },
  {
    id: 'mass',
    titleDe: 'Gewichte · Masy',
    units: [
      { key: 't', label: 't', factor: 1_000_000 },
      { key: 'kg', label: 'kg', factor: 1_000 },
      { key: 'g', label: 'g', factor: 1 },
    ],
    defaultVal: 1.5,
    defaultUnit: 'kg',
    tip: '1 t = 1 000 kg · 1 kg = 1 000 g',
  },
  {
    id: 'vol',
    titleDe: 'Hohlmaße · Pojemność',
    units: [
      { key: 'l', label: 'l (Liter)', factor: 1_000 },
      { key: 'ml', label: 'ml', factor: 1 },
    ],
    defaultVal: 0.75,
    defaultUnit: 'l',
    tip: '1 l = 1 000 ml · ¾ l = 750 ml · ½ l = 500 ml · ¼ l = 250 ml',
  },
  {
    id: 'time',
    titleDe: 'Zeit · Czas',
    units: [
      { key: 'h', label: 'h (Stunden)', factor: 3_600 },
      { key: 'min', label: 'min (Minuten)', factor: 60 },
      { key: 's', label: 's (Sekunden)', factor: 1 },
    ],
    defaultVal: 1.5,
    defaultUnit: 'h',
    tip: '1 h = 60 min · 1 min = 60 s · ¾ h = 45 min',
  },
];
