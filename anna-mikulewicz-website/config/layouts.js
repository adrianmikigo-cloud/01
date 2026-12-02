/**
 * LAYOUTS — 8 eigenständige Seitenkonzepte
 *
 * Jedes Layout definiert:
 *  - hero        : Variante im Hero (split | full | centered | collage | bold | stacked | ticket)
 *  - sections    : Reihenfolge der Sektionen (echte strukturelle Unterschiede)
 *  - menuView    : Darstellung der Speisen (cards | list)
 *  - galleryView : Darstellung der Galerie (masonry | bento | grid)
 *  - topbar      : Utility-Leiste mit Öffnungszeiten/Telefon
 *  - stickyCta   : feste Anruf-Leiste am unteren Rand (Local Business)
 *  - defaultTheme: passendes Farbschema beim Umschalten
 */
export const LAYOUTS = [
  {
    id: 'premium-corporate',
    number: '01',
    name: 'Premium Corporate',
    tag: 'Elegant · minimalistisch · große Bilder',
    hero: 'split',
    sections: ['features', 'about', 'menu', 'gallery', 'reviews', 'faq', 'contact', 'map'],
    menuView: 'cards',
    galleryView: 'masonry',
    topbar: false,
    stickyCta: false,
    defaultTheme: 'black-gold'
  },
  {
    id: 'modern-business',
    number: '02',
    name: 'Modern Business',
    tag: 'Klare Struktur · Services · Zahlen',
    hero: 'ticket',
    sections: ['features', 'menu', 'about', 'reviews', 'faq', 'contact', 'map'],
    menuView: 'list',
    galleryView: 'grid',
    topbar: true,
    stickyCta: false,
    defaultTheme: 'navy-silver'
  },
  {
    id: 'image-story',
    number: '03',
    name: 'Image & Story',
    tag: 'Großformatige Fotos · Storytelling',
    hero: 'full',
    sections: ['story', 'gallery', 'menu', 'reviews', 'contact', 'map', 'faq'],
    menuView: 'cards',
    galleryView: 'bento',
    topbar: false,
    stickyCta: false,
    defaultTheme: 'warm-beige'
  },
  {
    id: 'creative-studio',
    number: '04',
    name: 'Creative Studio',
    tag: 'Asymmetrisch · mutige Typo · Collage',
    hero: 'collage',
    sections: ['menu', 'gallery', 'about', 'reviews', 'faq', 'contact', 'map'],
    menuView: 'cards',
    galleryView: 'bento',
    topbar: false,
    stickyCta: false,
    defaultTheme: 'dark-premium'
  },
  {
    id: 'luxury',
    number: '05',
    name: 'Luxury',
    tag: 'Viel Raum · Serif · edle Details',
    hero: 'centered',
    sections: ['about', 'menu', 'gallery', 'reviews', 'contact', 'map', 'faq'],
    menuView: 'cards',
    galleryView: 'masonry',
    topbar: false,
    stickyCta: false,
    defaultTheme: 'black-gold'
  },
  {
    id: 'modern-minimal',
    number: '06',
    name: 'Modern Minimal',
    tag: 'Hell · reduziert · klar',
    hero: 'stacked',
    sections: ['menu', 'gallery', 'about', 'faq', 'reviews', 'contact', 'map'],
    menuView: 'list',
    galleryView: 'grid',
    topbar: false,
    stickyCta: false,
    defaultTheme: 'white-graphite'
  },
  {
    id: 'bold-dynamic',
    number: '07',
    name: 'Bold & Dynamic',
    tag: 'Große Headlines · Kontrast · Energie',
    hero: 'bold',
    sections: ['features', 'menu', 'gallery', 'reviews', 'contact', 'map', 'faq'],
    menuView: 'cards',
    galleryView: 'bento',
    topbar: true,
    stickyCta: false,
    defaultTheme: 'dark-premium'
  },
  {
    id: 'local-business',
    number: '08',
    name: 'Local Business',
    tag: 'Anruf · Karte · Öffnungszeiten · Vertrauen',
    hero: 'ticket',
    sections: ['features', 'reviews', 'menu', 'gallery', 'faq', 'map', 'contact'],
    menuView: 'cards',
    galleryView: 'grid',
    topbar: true,
    stickyCta: true,
    defaultTheme: 'modern-blue'
  }
];

export const DEFAULT_LAYOUT = 'premium-corporate';

export const getLayout = (id) => LAYOUTS.find((l) => l.id === id) || LAYOUTS[0];

export const SECTION_LABELS = {
  features: 'Vorteile',
  about: 'Über uns',
  story: 'Geschichte',
  menu: 'Speisen',
  gallery: 'Galerie',
  reviews: 'Bewertungen',
  faq: 'FAQ',
  contact: 'Kontakt',
  map: 'Anfahrt'
};
