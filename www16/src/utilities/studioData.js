export const THEME_VARIANTS = [
  {
    id: 'dark-future',
    index: '01',
    keyHint: '1',
    name: 'DARK FUTURE',
    subtitle: 'Spatial Computing & Bioluminescent Obsidian',
    description:
      'Głęboki obsydian #05070D, elektryczny cyjan i ultrafiolet, ostre krawędzie świetlne 1px, techniczna typografia Syne + Space Grotesk oraz plazmowa poświata Aurora.',
    fontLabel: 'Syne 800 + Space Grotesk',
    accentHex: '#38F2FF',
    secondaryHex: '#8B5CF6',
    auroraStops: [
      [56, 242, 255],
      [124, 92, 255],
      [16, 185, 129]
    ],
    previewBg: 'linear-gradient(135deg, #05070d 0%, #0f172a 55%, #162447 100%)'
  },
  {
    id: 'creative-studio',
    index: '02',
    keyHint: '2',
    name: 'CREATIVE STUDIO',
    subtitle: 'Avant-Garde Paper, Vermilion & Cobalt',
    description:
      'Ciepły papier architektoniczny #F4F0E8, odważny cynober #FF3B1F i kobalt #1E40AF, ekspresyjna kompozycja studyjna inspirowana europejskimi domami kreacji.',
    fontLabel: 'Syne 800 + Plus Jakarta Sans',
    accentHex: '#FF3B1F',
    secondaryHex: '#1E40AF',
    auroraStops: [
      [255, 59, 31],
      [30, 64, 175],
      [245, 158, 11]
    ],
    previewBg: 'linear-gradient(135deg, #f4f0e8 0%, #eae3d5 60%, #dfd5c3 100%)'
  },
  {
    id: 'premium-editorial',
    index: '03',
    keyHint: '3',
    name: 'PREMIUM EDITORIAL',
    subtitle: 'Gallery Monochrome, Ivory & Burnished Gold',
    description:
      'Monumentalny szeryf Instrument Serif w zestawieniu z ciepłym grafitem #12100E, kością słoniową i szczotkowanym złotem #D6B278. Rytm luksusowego albumu.',
    fontLabel: 'Instrument Serif + Plus Jakarta Sans',
    accentHex: '#D6B278',
    secondaryHex: '#A67C52',
    auroraStops: [
      [214, 178, 120],
      [166, 124, 82],
      [120, 113, 108]
    ],
    previewBg: 'linear-gradient(135deg, #12100e 0%, #1f1b17 58%, #2d261e 100%)'
  }
];

export const FLAGSHIP_WORKS = [
  {
    id: 'work-01',
    num: '01',
    title: 'PRISM // SPATIAL OS',
    client: 'Lumiere Labs Zurich',
    year: '2026',
    category: 'Spatial Interface · WebGL & Motion',
    metrics: '120 FPS · -42% Latency',
    image: './media/work-spatial-os.jpg',
    summary:
      'System przestrzennej nawigacji dla instalacji muzealnej w Zurychu. Warstwowe maski clip-path, fizyka sprężyn i haptyczne przejścia kamer bez pojedynczego zgubionego kadru.',
    challenge:
      'Zastąpienie statycznych tablic ekspozycyjnych płynnym środowiskiem przestrzennym działającym zarówno na ekranach 4K 120 Hz, jak i urządzeniach mobilnych zwiedzających.',
    architecture: [
      'GSAP ScrollTrigger + zsynchronizowany Lenis do prowadzenia osi czasu wystawy',
      'Motion layoutId dla bezszwowego przejścia od indeksu sal do pełnoekranowego artefaktu',
      'Kompozycja wyłącznie na transform i opacity z budżetem renderowania 6.4 ms / klatkę'
    ]
  },
  {
    id: 'work-02',
    num: '02',
    title: 'KINETIC OPERA // VIENNA',
    client: 'Konzerthaus Digital Stage',
    year: '2026',
    category: 'Stage Choreography · Audio-Reactive SVG',
    metrics: 'Awwwards SOTD · 1.4M Views',
    image: './media/work-kinetic-opera.jpg',
    summary:
      'Cyfrowa scenografia i interaktywny program koncertowy, w którym wstęgi tytanu oraz typografia reagują na prędkość przewijania i gesty kursora.',
    challenge:
      'Przełożenie dynamiki orkiestry symfonicznej na język typografii i ruchu w przeglądarce bez ciężkich plików wideo blokujących pierwsze 3 sekundy wejścia.',
    architecture: [
      'GSAP SplitText z niejednorodnym staggerem falowym dla partytur tekstowych',
      'MorphSVG przekształcający sygnety czterech aktów operowych w czasie rzeczywistym',
      'Asymetryczne krzywe wejścia i wyjścia zgodne z filozofią Emila Kowalskiego'
    ]
  },
  {
    id: 'work-03',
    num: '03',
    title: 'MAISON TRAVERTINE',
    client: 'Atelier Verre Paris',
    year: '2026',
    category: 'Luxury Editorial · Flagship Experience',
    metrics: '+68% Session Depth',
    image: './media/work-editorial-atelier.jpg',
    summary:
      'Wirtualny salon architektoniczny łączący estetykę drukowanego kwartalnika z płynnym przewijaniem poziomym i subtelną paralaksą światła słonecznego.',
    challenge:
      'Zachowanie powagi i oddechu luksusowej publikacji przy pełnej interaktywności kart 3D Tilt oraz ekspozycji detali kamienia i brązu.',
    architecture: [
      'Tryb Premium Editorial z szeryfem Instrument Serif i mikro-trackingiem nagłówków',
      'Płynne maskowanie fotografii clip-path inset() podczas przewijania sekcji',
      'Pełna obsługa prefers-reduced-motion zamieniająca ruch na szlachetne przenikanie'
    ]
  },
  {
    id: 'work-04',
    num: '04',
    title: 'LIQUID MERCURY // CORE',
    client: 'Krono Hardware Tokyo',
    year: '2025',
    category: 'Product Launch · Shader & CAD Reveal',
    metrics: '3.2x Conversion Lift',
    image: './media/hero-aether-prism.jpg',
    summary:
      'Premiera flagowego procesora akustycznego z interaktywnym przejściem od siatki inżynieryjnej CAD do fotorealistycznego odlewu z ciekłego chromu.',
    challenge:
      'Pokazanie precyzji inżynieryjnej w pierwszych 2.5 sekundach sesji bez ekranu ładowania („preloader trap”) blokującego użytkownika.',
    architecture: [
      'Nieblokujące wejście Hero: natychmiastowy dostęp do nawigacji i scrolla od 0 ms',
      'Komponent PixelTransition odsłaniający strukturę CAD pod kursorem',
      'Magnetyczne przyciski CTA z fizyką sprężyn i natychmiastowym :active scale(0.97)'
    ]
  },
  {
    id: 'work-05',
    num: '05',
    title: 'SOLARIS PAVILION',
    client: 'Nordic Architecture Triennale',
    year: '2025',
    category: 'Interactive Exhibition · Flip Archive',
    metrics: '99 Lighthouse Perf',
    image: './media/work-museum-dome.jpg',
    summary:
      'Cyfrowe archiwum 140 pawilonów architektonicznych z natychmiastową reorganizacją siatki za pomocą algorytmu GSAP Flip (First, Last, Invert, Play).',
    challenge:
      'Przełączanie między widokiem kuratorskim, osią czasu i taśmą filmową bez przeskoków layoutu i bez kosztownego przeliczania geometrii co klatkę.',
    architecture: [
      'GSAP Flip animujący zmianę układu na czystych transformacjach GPU',
      'SpotlightCard i BorderBeam prowadzące wzrok po kluczowych obiektach wystawy',
      'Zero wywołań setState w pętlach pointermove i scroll'
    ]
  }
];

export const STORYTELLING_ACTS = [
  {
    id: 'act-01',
    step: '01',
    tag: 'INTENCJA I POWŚCIĄGLIWOŚĆ',
    title: 'Ruch zaczyna się od pytania: czy ten element w ogóle powinien się poruszać?',
    body:
      'Stosujemy rygorystyczny filtr częstotliwości Emila Kowalskiego. Skróty klawiszowe (1, 2, 3, Esc) działają w 0 ms. Budżet zachwytu rezerwujemy dla pierwszego kontaktu, opowieści przestrzennej i dotykowych mikro-interakcji.',
    metric: '0 ms dla akcji klawiatury · <240 ms dla UI',
    image: './media/story-colonnade.jpg'
  },
  {
    id: 'act-02',
    step: '02',
    tag: 'FIZYKA SPRĘŻYN I PRZERWANIE',
    title: 'Prawdziwy świat nie porusza się liniowo i nigdy nie startuje ze skali zero.',
    body:
      'Każdy gest można przechwycić w połowie lotu. Podczas prowadzenia palcem element śledzi wskaźnik 1:1 bez opóźnienia, a w chwili puszczenia sprężyna przejmuje rzeczywisty wektor prędkości.',
    metric: 'scale(0.95 → 1) · Velocity-Seeded Springs',
    image: './media/story-corridor.jpg'
  },
  {
    id: 'act-03',
    step: '03',
    tag: 'CIĄGŁOŚĆ PRZESTRZENNA',
    title: 'Elementy nie teleportują się na ekranie — płynnie zmieniają kontekst.',
    body:
      'Współdzielone animacje layoutu (Motion layoutId) oraz inwersja geometrii GSAP Flip budują mentalną mapę interfejsu. Użytkownik zawsze wie, skąd pojawił się widok i dokąd wraca po zamknięciu.',
    metric: 'Shared layoutId · GSAP Flip Choreography',
    image: './media/story-glass-canopy.jpg'
  },
  {
    id: 'act-04',
    step: '04',
    tag: 'ARCHITEKTURA 120 HZ',
    title: 'Spektakularny Motion Design ma sens wyłącznie wtedy, gdy utrzymuje budżet 8.3 ms.',
    body:
      'Animujemy wyłącznie transform, opacity oraz akcelerowany clip-path. Eliminujemy transition: all, odcinamy efekty kursora na ekranach dotykowych i synchronizujemy Lenis bezpośrednio z zegarem GSAP Ticker.',
    metric: 'GPU Compositor · 0 Layout Thrashing',
    image: './media/story-monolith.jpg'
  }
];

export const ARCHIVE_ITEMS = [
  {
    id: 'arc-1',
    code: 'AE—01',
    title: 'Chromatic Resonator',
    discipline: 'Shaders',
    year: '2026',
    duration: '600ms',
    image: './media/work-light-symphony.jpg'
  },
  {
    id: 'arc-2',
    code: 'AE—02',
    title: 'Monolith Acoustic Hall',
    discipline: 'Spatial',
    year: '2026',
    duration: '480ms',
    image: './media/story-monolith.jpg'
  },
  {
    id: 'arc-3',
    code: 'AE—03',
    title: 'Toroidal CAD Study',
    discipline: 'Kinetic',
    year: '2026',
    duration: '220ms',
    image: './media/pixel-rendered.jpg'
  },
  {
    id: 'arc-4',
    code: 'AE—04',
    title: 'Travertine Lightwell',
    discipline: 'Editorial',
    year: '2025',
    duration: '520ms',
    image: './media/work-editorial-atelier.jpg'
  },
  {
    id: 'arc-5',
    code: 'AE—05',
    title: 'Orbital Glass Atrium',
    discipline: 'Spatial',
    year: '2025',
    duration: '440ms',
    image: './media/story-glass-canopy.jpg'
  },
  {
    id: 'arc-6',
    code: 'AE—06',
    title: 'Vermilion Ribbon Stage',
    discipline: 'Kinetic',
    year: '2025',
    duration: '580ms',
    image: './media/work-kinetic-opera.jpg'
  }
];

export const GESTURE_CARDS = [
  {
    id: 'deck-01',
    badge: 'GESTURE 01 // 1:1 TRACKING',
    title: 'Direct Pointer Coupling',
    detail:
      'Przeciągnij kartę w lewo lub w prawo. W fazie kontaktu pozycja mapuje się 1:1 przez MotionValue bez re-renderu Reacta. Szybki ruch (flick) lub przekroczenie progu 120 px przerzuca kartę na spód talii.',
    spec: 'dragElastic: 0.18 · velocity > 440px/s',
    image: './media/hero-aether-prism.jpg'
  },
  {
    id: 'deck-02',
    badge: 'GESTURE 02 // RUBBER BANDING',
    title: 'Physical Edge Resistance',
    detail:
      'Delikatne pociągnięcie i puszczenie uruchamia sprężynę z zachowaniem aktualnego pędu (duration: 0.5s, bounce: 0.2). Złap kartę w trakcie powrotu — animacja natychmiast oddaje kontrolę.',
    spec: 'Interruptible Spring · Zero Keyframe Jump',
    image: './media/work-spatial-os.jpg'
  },
  {
    id: 'deck-03',
    badge: 'GESTURE 03 // SPECULAR DEPTH',
    title: 'Tactile Surface Response',
    detail:
      'Każda karta posiada wielowarstwową głębię i skaluje się z naturalnego punktu podparcia. Na ekranach dotykowych gesty nie kolidują z przewijaniem pionowym dzięki touch-action: pan-y.',
    spec: 'touch-action: pan-y · 44px+ Hit Targets',
    image: './media/pixel-rendered.jpg'
  },
  {
    id: 'deck-04',
    badge: 'GESTURE 04 // EDITORIAL CALM',
    title: 'Graceful Reduced Motion',
    detail:
      'W trybie ograniczonego ruchu bezpośrednie przeciąganie pozostaje aktywne (bo inicjuje je użytkownik), natomiast bezwładnościowe odbicia ustępują spokojnemu, czytelnej zmianie krycia.',
    spec: 'prefers-reduced-motion Compliant',
    image: './media/work-museum-dome.jpg'
  }
];

export const MARQUEE_ITEMS = [
  'GSAP 3.15 SCROLLTRIGGER',
  'SPLITTEXT WAVE CHOREOGRAPHY',
  'MORPHSVG VECTOR ENGINE',
  'GSAP FLIP LAYOUT INVERSION',
  'MOTION 14.14 SPRINGS & LAYOUTID',
  'LENIS SMOOTH SCROLL SYNC',
  'REACT BITS & MAGIC UI CURATED',
  'EMIL KOWALSKI CRAFT BAR'
];
