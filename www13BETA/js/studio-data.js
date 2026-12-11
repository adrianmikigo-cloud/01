/**
 * KINETIC / 13 — Minimalistyczny model danych wizualnych i narracyjnych
 * Zasada przewodnia: Minimalna ilość treści — maksymalny efekt wizualny i Motion Design.
 */

export const STYLE_VARIANTS = [
  {
    id: 'dark-future',
    index: 1,
    name: 'Dark Future',
    badge: '01 · Domyślny',
    tagline: 'Światło plazmowe, głęboka czerń i kinetyczna precyzja 120 Hz.',
    heroImage: 'assets/images/future-corridor-blue.jpg',
    secondaryImage: 'assets/images/hero-liquid-metal.jpg',
    accentLabel: 'Cyber Cyan & Electric Violet'
  },
  {
    id: 'creative-studio',
    index: 2,
    name: 'Creative Studio',
    badge: '02 · Editorial',
    tagline: 'Galeryjna kość słoniowa, monumentalny szeryf i artystyczne maski.',
    heroImage: 'assets/images/studio-curved-museum.jpg',
    secondaryImage: 'assets/images/arch-colonnade-shadow.jpg',
    accentLabel: 'Warm Ivory & Vermilion Ink'
  },
  {
    id: 'premium-motion',
    index: 3,
    name: 'Premium Motion',
    badge: '03 · Monolith',
    tagline: 'Obsydian, szampańskie złoto i jedwabista bezwładność sprężyn.',
    heroImage: 'assets/images/hero-liquid-metal.jpg',
    secondaryImage: 'assets/images/luxury-dark-interior.jpg',
    accentLabel: 'Obsidian & Champagne Gold'
  }
];

export const STUDIO_WORKS = [
  {
    id: '01',
    slug: 'horyzont-fotonowy',
    title: 'Horyzont Fotonowy',
    category: 'swiatlo',
    categoryLabel: 'Światło',
    year: '2026',
    role: 'Instalacja Przestrzenna · WebGL / Motion',
    summary: 'Tunel świetlny reagujący na prędkość gestu i akustykę kroków.',
    image: 'assets/images/future-corridor-amber.jpg',
    detailImage: 'assets/images/future-monolith-gold.jpg',
    metrics: ['120 FPS', '0.08s latencji', '8 warstw głębi']
  },
  {
    id: '02',
    slug: 'monolit-ciszy',
    title: 'Monolit i Cień',
    category: 'architektura',
    categoryLabel: 'Architektura',
    year: '2026',
    role: 'Kierunek Artystyczny · Typografia Kinetyczna',
    summary: 'Surowy beton przecięty ruchomym ostrzem naturalnego światła.',
    image: 'assets/images/arch-colonnade-shadow.jpg',
    detailImage: 'assets/images/arch-sunbeam-concrete.jpg',
    metrics: ['Maski Clip-Path', 'Parallax 3-osiowy', 'Skala 1:1']
  },
  {
    id: '03',
    slug: 'ciekly-chrom',
    title: 'Ciekły Chrom',
    category: 'ruch',
    categoryLabel: 'Ruch',
    year: '2026',
    role: 'Fizyka Sprężyn · Interakcja Dotykowa',
    summary: 'Metaliczna powierzchnia zachowująca pęd kursora po przerwaniu ruchu.',
    image: 'assets/images/chrome-sculpture.jpg',
    detailImage: 'assets/images/hero-liquid-metal.jpg',
    metrics: ['Damping 0.82', 'Velocity Sync', 'GPU Composite']
  },
  {
    id: '04',
    slug: 'pryzmat-widma',
    title: 'Pryzmat Widma',
    category: 'swiatlo',
    categoryLabel: 'Światło',
    year: '2026',
    role: 'Refrakcja · Mikrointerakcje 3D',
    summary: 'Rozszczepienie wiązki światła podążające za kątem nachylenia karty.',
    image: 'assets/images/prism-crystal-dark.jpg',
    detailImage: 'assets/images/light-trails-kinetic.jpg',
    metrics: ['3D Tilt ±10°', 'Specular Glare', 'Zero Layout Thrash']
  },
  {
    id: '05',
    slug: 'luk-powietrza',
    title: 'Łuk Powietrza',
    category: 'architektura',
    categoryLabel: 'Architektura',
    year: '2026',
    role: 'Editorial Design · Płynne Przejścia',
    summary: 'Organiczna krzywizna współczesnego muzeum wpisana w rytm przewijania.',
    image: 'assets/images/studio-curved-sky.jpg',
    detailImage: 'assets/images/studio-glass-roof.jpg',
    metrics: ['Scroll Scrub', 'Krzywa Beziera', 'Kontrast AAA']
  },
  {
    id: '06',
    slug: 'zlota-trajektoria',
    title: 'Złota Trajektoria',
    category: 'ruch',
    categoryLabel: 'Ruch',
    year: '2026',
    role: 'Choreografia · Sekwencje Wejścia',
    summary: 'Zapis ruchu ciała i tkaniny w zawieszeniu między impulsem a bezruchem.',
    image: 'assets/images/motion-silk-leap.jpg',
    detailImage: 'assets/images/motion-golden-rays.jpg',
    metrics: ['Niejednorodny Stagger', 'Blur Seam < 8px', '60/120 Hz']
  }
];

export const HORIZONTAL_REEL = [
  {
    num: 'I',
    title: 'Impuls Pierwszej Klatki',
    caption: 'Ruch zaczyna się w ułamku milisekundy po dotknięciu ekranu.',
    image: 'assets/images/light-trails-kinetic.jpg'
  },
  {
    num: 'II',
    title: 'Geometria Światłocienia',
    caption: 'Maski odsłaniają fotografię niczym kurtyna w ciemni optycznej.',
    image: 'assets/images/arch-geometry-white.jpg'
  },
  {
    num: 'III',
    title: 'Architektura Nieskończoności',
    caption: 'Perspektywa reagująca płynnie na prędkość przewijania.',
    image: 'assets/images/future-monolith-gold.jpg'
  },
  {
    num: 'IV',
    title: 'Ciemnia Minimalizmu',
    caption: 'Cisza wizualna, która nadaje każdemu gestowi ciężar i sens.',
    image: 'assets/images/luxury-dark-interior.jpg'
  }
];

export const LAYOUT_SLIDES = [
  { title: 'Horyzont Fotonowy', category: 'Światło', filter: 'swiatlo', caption: 'Świetlny tunel zamknięty w chłodnym, błękitnym kadrze.', image: 'assets/images/future-corridor-blue.jpg' },
  { title: 'Monolit i Cień', category: 'Architektura', filter: 'architektura', caption: 'Rytm kolumn i ostre światło zapisane w surowym kamieniu.', image: 'assets/images/arch-colonnade-shadow.jpg' },
  { title: 'Ciekły Chrom', category: 'Ruch', filter: 'ruch', caption: 'Płynna, lustrzana materia zatrzymana w półobrocie.', image: 'assets/images/chrome-sculpture.jpg' },
  { title: 'Pryzmat Widma', category: 'Światło', filter: 'swiatlo', caption: 'Kryształ rozdziela światło na ostre, kolorowe refleksy.', image: 'assets/images/prism-crystal-dark.jpg' },
  { title: 'Łuk Powietrza', category: 'Architektura', filter: 'architektura', caption: 'Miękka krzywizna muzeum rozcina błękitne niebo.', image: 'assets/images/studio-curved-sky.jpg' },
  { title: 'Złota Trajektoria', category: 'Ruch', filter: 'ruch', caption: 'Jedwab i ciało zapisują energię jednego gestu.', image: 'assets/images/motion-silk-leap.jpg' },
  { title: 'Zorza Korytarza', category: 'Światło', filter: 'swiatlo', caption: 'Ciepły bursztynowy blask prowadzi wzrok w głąb przestrzeni.', image: 'assets/images/future-corridor-amber.jpg' },
  { title: 'Geometria Światłocienia', category: 'Architektura', filter: 'architektura', caption: 'Czyste płaszczyzny spotykają się na granicy cienia.', image: 'assets/images/arch-geometry-white.jpg' },
  { title: 'Ciemnia Minimalizmu', category: 'Przestrzeń', filter: 'architektura', caption: 'Cisza architektury i pojedynczy punkt światła.', image: 'assets/images/luxury-dark-interior.jpg' },
  { title: 'Promień w Ruchu', category: 'Ruch', filter: 'ruch', caption: 'Złote promienie rozchodzą się jak ślad po impulsie.', image: 'assets/images/motion-golden-rays.jpg' }
];

export const STORY_CHAPTERS = [
  {
    step: '01',
    kicker: 'Rozdział I · Reakcja',
    title: 'Zero opóźnienia między myślą a ruchem.',
    body: 'Każdy przycisk, karta i kursor odpowiada natychmiast — zanim palec opuści powierzchnię szkła.',
    image: 'assets/images/future-corridor-blue.jpg',
    orbScale: 1.0,
    orbRotate: 0
  },
  {
    step: '02',
    kicker: 'Rozdział II · Ciągłość',
    title: 'Żadna animacja nie zamyka drzwi przed gestem.',
    body: 'Sprężyny przejmują aktualną prędkość ruchu. Możesz zatrzymać i odwrócić każdy gest w locie.',
    image: 'assets/images/arch-sunbeam-concrete.jpg',
    orbScale: 1.24,
    orbRotate: 72
  },
  {
    step: '03',
    kicker: 'Rozdział III · Przestrzeń',
    title: 'Warstwy głębi budują fizyczną obecność.',
    body: 'Subtelny parallax, maski clip-path i miękkie przejścia ostrości prowadzą wzrok bez wysiłku.',
    image: 'assets/images/motion-golden-rays.jpg',
    orbScale: 0.92,
    orbRotate: 156
  },
  {
    step: '04',
    kicker: 'Rozdział IV · Powściągliwość',
    title: 'Perfekcja to wszystko, z czego zrezygnowano.',
    body: 'Wyłącznie właściwości kompozytora GPU — transform i opacity — dla nieskazitelnych 120 klatek na sekundę.',
    image: 'assets/images/studio-curved-museum.jpg',
    orbScale: 1.14,
    orbRotate: 240
  }
];

export function getWorkById(id) {
  return STUDIO_WORKS.find((w) => w.id === id || w.slug === id) || STUDIO_WORKS[0];
}
