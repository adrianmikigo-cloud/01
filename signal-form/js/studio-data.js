/**
 * SIGNAL / FORM — Minimalistyczny model danych wizualnych i narracyjnych
 * Zasada przewodnia: Minimalna ilość treści — maksymalny efekt wizualny i Motion Design.
 */

export const STYLE_VARIANTS = [
  {
    id: 'dark-future',
    index: 1,
    name: 'Dark Future',
    badge: '01 · Domyślny',
    tagline: 'Chłodne światło i kontrastowy wygląd.',
    heroImage: 'assets/images/it-detail.svg',
    secondaryImage: 'assets/images/hardware-detail.svg',
    accentLabel: 'Cyber Cyan & Electric Violet'
  },
  {
    id: 'creative-studio',
    index: 2,
    name: 'Creative Studio',
    badge: '02 · Editorial',
    tagline: 'Galeryjna kość słoniowa, monumentalny szeryf i artystyczne maski.',
    heroImage: 'assets/images/software-detail.svg',
    secondaryImage: 'assets/images/music-detail.svg',
    accentLabel: 'Warm Ivory & Vermilion Ink'
  },
  {
    id: 'premium-motion',
    index: 3,
    name: 'Premium Motion',
    badge: '03 · Monolith',
    tagline: 'Obsydian, szampańskie złoto i jedwabista bezwładność sprężyn.',
    heroImage: 'assets/images/hardware-detail.svg',
    secondaryImage: 'assets/images/animation-detail.svg',
    accentLabel: 'Obsidian & Champagne Gold'
  }
];

export const STUDIO_WORKS = [
  {
    "id": "01",
    "slug": "it",
    "title": "Puls sieci",
    "category": "it",
    "categoryLabel": "IT",
    "year": "01 / DEMO",
    "role": "IT · Studium koncepcyjne",
    "summary": "Mapa połączeń pokazująca, jak niewidoczna infrastruktura spina narzędzia i stanowiska pracy.",
    "image": "assets/images/it.svg",
    "detailImage": "assets/images/it-detail.svg",
    "metrics": [
      "Topologia",
      "Monitoring"
    ]
  },
  {
    "id": "02",
    "slug": "hardware",
    "title": "Warstwy sprzętu",
    "category": "hardware",
    "categoryLabel": "Hardware",
    "year": "01 / DEMO",
    "role": "Hardware · Studium koncepcyjne",
    "summary": "Ilustrowane studium płyty i ścieżek, które łączą poszczególne części urządzenia.",
    "image": "assets/images/hardware.svg",
    "detailImage": "assets/images/hardware-detail.svg",
    "metrics": [
      "Elektronika",
      "Konstrukcja"
    ]
  },
  {
    "id": "03",
    "slug": "software",
    "title": "Panel sygnałów",
    "category": "software",
    "categoryLabel": "Software",
    "year": "01 / DEMO",
    "role": "Software · Studium koncepcyjne",
    "summary": "Koncepcja interfejsu, który zamienia rozproszone dane w jeden czytelny widok.",
    "image": "assets/images/software.svg",
    "detailImage": "assets/images/software-detail.svg",
    "metrics": [
      "Interfejs",
      "Dane"
    ]
  },
  {
    "id": "04",
    "slug": "music",
    "title": "Ślad dźwięku",
    "category": "music",
    "categoryLabel": "Music Studio",
    "year": "01 / DEMO",
    "role": "Music Studio · Studium koncepcyjne",
    "summary": "Wizualny zapis pracy z dźwiękiem: od surowego sygnału do ułożonych warstw.",
    "image": "assets/images/music.svg",
    "detailImage": "assets/images/music-detail.svg",
    "metrics": [
      "Brzmienie",
      "Produkcja"
    ]
  },
  {
    "id": "05",
    "slug": "animation",
    "title": "Klatki w ruchu",
    "category": "animation",
    "categoryLabel": "Animation Studio",
    "year": "01 / DEMO",
    "role": "Animation Studio · Studium koncepcyjne",
    "summary": "Studium trajektorii, rytmu i światła zatrzymane w jednej kompozycji.",
    "image": "assets/images/animation.svg",
    "detailImage": "assets/images/animation-detail.svg",
    "metrics": [
      "Motion",
      "Światło"
    ]
  }
];

export const HORIZONTAL_REEL = [
  {
    "num": "01",
    "title": "IT",
    "caption": "Mapa połączeń pokazująca, jak niewidoczna infrastruktura spina narzędzia i stanowiska pracy.",
    "image": "assets/images/it-detail.svg"
  },
  {
    "num": "02",
    "title": "Hardware",
    "caption": "Ilustrowane studium płyty i ścieżek, które łączą poszczególne części urządzenia.",
    "image": "assets/images/hardware-detail.svg"
  },
  {
    "num": "03",
    "title": "Software",
    "caption": "Koncepcja interfejsu, który zamienia rozproszone dane w jeden czytelny widok.",
    "image": "assets/images/software-detail.svg"
  },
  {
    "num": "04",
    "title": "Music Studio",
    "caption": "Wizualny zapis pracy z dźwiękiem: od surowego sygnału do ułożonych warstw.",
    "image": "assets/images/music-detail.svg"
  },
  {
    "num": "05",
    "title": "Animation Studio",
    "caption": "Studium trajektorii, rytmu i światła zatrzymane w jednej kompozycji.",
    "image": "assets/images/animation-detail.svg"
  }
];

export const LAYOUT_SLIDES = [
  {
    "title": "Puls sieci",
    "category": "IT",
    "filter": "it",
    "caption": "Mapa połączeń pokazująca, jak niewidoczna infrastruktura spina narzędzia i stanowiska pracy.",
    "image": "assets/images/it.svg"
  },
  {
    "title": "Puls sieci — detal",
    "category": "IT",
    "filter": "it",
    "caption": "Zbliżenie ilustracji z obszaru IT.",
    "image": "assets/images/it-detail.svg"
  },
  {
    "title": "Warstwy sprzętu",
    "category": "Hardware",
    "filter": "hardware",
    "caption": "Ilustrowane studium płyty i ścieżek, które łączą poszczególne części urządzenia.",
    "image": "assets/images/hardware.svg"
  },
  {
    "title": "Warstwy sprzętu — detal",
    "category": "Hardware",
    "filter": "hardware",
    "caption": "Zbliżenie ilustracji z obszaru Hardware.",
    "image": "assets/images/hardware-detail.svg"
  },
  {
    "title": "Panel sygnałów",
    "category": "Software",
    "filter": "software",
    "caption": "Koncepcja interfejsu, który zamienia rozproszone dane w jeden czytelny widok.",
    "image": "assets/images/software.svg"
  },
  {
    "title": "Panel sygnałów — detal",
    "category": "Software",
    "filter": "software",
    "caption": "Zbliżenie ilustracji z obszaru Software.",
    "image": "assets/images/software-detail.svg"
  },
  {
    "title": "Ślad dźwięku",
    "category": "Music Studio",
    "filter": "music",
    "caption": "Wizualny zapis pracy z dźwiękiem: od surowego sygnału do ułożonych warstw.",
    "image": "assets/images/music.svg"
  },
  {
    "title": "Ślad dźwięku — detal",
    "category": "Music Studio",
    "filter": "music",
    "caption": "Zbliżenie ilustracji z obszaru Music Studio.",
    "image": "assets/images/music-detail.svg"
  },
  {
    "title": "Klatki w ruchu",
    "category": "Animation Studio",
    "filter": "animation",
    "caption": "Studium trajektorii, rytmu i światła zatrzymane w jednej kompozycji.",
    "image": "assets/images/animation.svg"
  },
  {
    "title": "Klatki w ruchu — detal",
    "category": "Animation Studio",
    "filter": "animation",
    "caption": "Zbliżenie ilustracji z obszaru Animation Studio.",
    "image": "assets/images/animation-detail.svg"
  }
];

export const STORY_CHAPTERS = [
  {
    "step": "01",
    "kicker": "Za kulisami · IT",
    "title": "Puls sieci",
    "body": "Mapa połączeń pokazująca, jak niewidoczna infrastruktura spina narzędzia i stanowiska pracy.",
    "image": "assets/images/it-detail.svg",
    "orbScale": 1.045,
    "orbRotate": 0
  },
  {
    "step": "02",
    "kicker": "Za kulisami · Hardware",
    "title": "Warstwy sprzętu",
    "body": "Ilustrowane studium płyty i ścieżek, które łączą poszczególne części urządzenia.",
    "image": "assets/images/hardware-detail.svg",
    "orbScale": 1.09,
    "orbRotate": 62
  },
  {
    "step": "03",
    "kicker": "Za kulisami · Software",
    "title": "Panel sygnałów",
    "body": "Koncepcja interfejsu, który zamienia rozproszone dane w jeden czytelny widok.",
    "image": "assets/images/software-detail.svg",
    "orbScale": 1.135,
    "orbRotate": 124
  },
  {
    "step": "04",
    "kicker": "Za kulisami · Music Studio",
    "title": "Ślad dźwięku",
    "body": "Wizualny zapis pracy z dźwiękiem: od surowego sygnału do ułożonych warstw.",
    "image": "assets/images/music-detail.svg",
    "orbScale": 1.18,
    "orbRotate": 186
  },
  {
    "step": "05",
    "kicker": "Za kulisami · Animation Studio",
    "title": "Klatki w ruchu",
    "body": "Studium trajektorii, rytmu i światła zatrzymane w jednej kompozycji.",
    "image": "assets/images/animation-detail.svg",
    "orbScale": 1.225,
    "orbRotate": 248
  }
];

export function getWorkById(id) {
  return STUDIO_WORKS.find((work) => work.id === id || work.slug === id) || STUDIO_WORKS[0];
}
