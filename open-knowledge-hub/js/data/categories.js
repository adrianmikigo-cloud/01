export const CATEGORIES = [
  { id: 'encyclopedias', name: 'Encyklopedie', menu: 'ENCYCLOPEDIAS', icon: 'book', description: 'Wiedza ogólna, Wikipedia, Wikidata i encyklopedie referencyjne.' },
  { id: 'knowledge', name: 'Baza wiedzy', menu: 'KNOWLEDGE BASE', icon: 'layers', description: 'Źródła referencyjne, kursy, dokumentacja i materiały edukacyjne.' },
  { id: 'images', name: 'Fotografie i grafika', menu: 'PHOTO LIBRARIES', icon: 'image', description: 'Otwarte zdjęcia, ilustracje, SVG, ikony i materiały muzealne.' },
  { id: 'video', name: 'Wideo', menu: 'VIDEO LIBRARIES', icon: 'video', description: 'Stock video, archiwalne filmy, animacje i materiały NASA.' },
  { id: 'audio', name: 'Audio i muzyka', menu: 'AUDIO LIBRARIES', icon: 'audio', description: 'Dźwięki, muzyka, ambient i nagrania historyczne.' },
  { id: 'books', name: 'Książki', menu: 'DIGITAL BOOKS', icon: 'library', description: 'Katalogi książek, domena publiczna i biblioteki cyfrowe.' },
  { id: 'archives', name: 'Archiwa i historia', menu: 'HISTORICAL ARCHIVES', icon: 'archive', description: 'Dokumenty, mapy, fotografie, kultura i dziedzictwo.' },
  { id: 'science', name: 'Nauka', menu: 'SCIENCE & RESEARCH', icon: 'flask', description: 'Publikacje, preprinty, dane badawcze i edukacja STEM.' },
  { id: 'data', name: 'Dane publiczne', menu: 'OPEN DATA', icon: 'database', description: 'Statystyki, zbiory otwarte, dane rządowe i gospodarcze.' },
  { id: 'geo', name: 'Mapy i geografia', menu: 'MAPS & GEOGRAPHY', icon: 'map', description: 'OpenStreetMap, GeoJSON, dane przestrzenne i mapy historyczne.' },
  { id: 'programming', name: 'Biblioteki programistyczne', menu: 'PROGRAMMING LIBRARIES', icon: 'code', description: 'Grafika, gry, animacje, mapy, wykresy i dźwięk.' },
  { id: 'design', name: 'Ikony i fonty', menu: 'ICONS & FONTS', icon: 'palette', description: 'Ikony SVG, systemy ikon, fonty i zasoby UI.' },
  { id: 'ai', name: 'Modele AI', menu: 'AI MODELS', icon: 'sparkles', description: 'Modele, datasety, Spaces i narzędzia lokalnego AI.' }
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((category) => [category.id, category]));

export function categoryName(id) {
  return CATEGORY_MAP[id]?.name || id || 'Inne';
}
