/**
 * KOCIEWIE LIVE — warstwa językowa.
 * Polski jest językiem domyślnym i jedynym w pełni przetłumaczonym.
 * Moduł przygotowuje strukturę pod kolejne języki: teksty interfejsu mają
 * klucze, a treści danych pozostają w plikach JSON (można dodać warianty
 * events.en.json / treści redakcyjne w przyszłości).
 */

const DICT = {
  pl: {
    'nav.events': 'Wydarzenia',
    'nav.calendar': 'Kalendarz',
    'nav.map': 'Mapa',
    'nav.categories': 'Kategorie',
    'nav.locations': 'Miejscowości',
    'nav.news': 'Aktualności',
    'nav.about': 'O portalu',
    'nav.contact': 'Kontakt',
    'nav.sources': 'Źródła danych',
    'nav.admin': 'Panel wydarzeń',
    'action.search': 'Szukaj wydarzeń',
    'action.browse': 'Przeglądaj wydarzenia',
    'action.more': 'Zobacz wszystkie',
    'action.details': 'Szczegóły wydarzenia',
    'action.clear': 'Wyczyść filtry',
    'action.share': 'Udostępnij',
    'action.favorite': 'Dodaj do ulubionych',
    'label.free': 'Wstęp wolny',
    'label.family': 'Dla rodzin',
    'label.featured': 'Wyróżnione',
    'label.organizer': 'Organizator',
    'label.source': 'Źródło',
    'label.price': 'Cena',
    'label.date': 'Data',
    'label.venue': 'Miejsce',
    'label.city': 'Miejscowość',
  },
  en: {
    'nav.events': 'Events',
    'nav.calendar': 'Calendar',
    'nav.map': 'Map',
    'nav.categories': 'Categories',
    'nav.locations': 'Towns',
    'nav.news': 'News',
    'nav.about': 'About',
    'nav.contact': 'Contact',
    'nav.sources': 'Data sources',
    'nav.admin': 'Event manager',
    'action.search': 'Search events',
    'action.browse': 'Browse events',
    'action.more': 'See all',
    'action.details': 'Event details',
    'action.clear': 'Clear filters',
    'action.share': 'Share',
    'action.favorite': 'Add to favorites',
    'label.free': 'Free entry',
    'label.family': 'Family friendly',
    'label.featured': 'Featured',
    'label.organizer': 'Organizer',
    'label.source': 'Source',
    'label.price': 'Price',
    'label.date': 'Date',
    'label.venue': 'Venue',
    'label.city': 'Town',
  },
};

const LANG_KEY = 'kl_lang_v1';

export function supportedLanguages() {
  return Object.keys(DICT);
}

export function getLanguage() {
  try {
    const stored = localStorage.getItem(LANG_KEY);
    if (stored && DICT[stored]) return stored;
  } catch {
    /* noop */
  }
  return 'pl';
}

export function setLanguage(lang) {
  if (!DICT[lang]) return getLanguage();
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    /* noop */
  }
  document.documentElement.setAttribute('lang', lang);
  return lang;
}

export function t(key, fallback = '') {
  const lang = getLanguage();
  return DICT[lang]?.[key] || DICT.pl[key] || fallback || key;
}

export function locale() {
  return getLanguage() === 'en' ? 'en-GB' : 'pl-PL';
}
