export const COLLECTION_SEEDS = [
  { id: 'collection-website', name: 'WEBSITE DEVELOPMENT', description: 'Biblioteki, fonty, ikony i źródła dla stron oraz portali.', color: '#6ee7b7', resourceIds: ['threejs', 'lucide', 'google-fonts', 'unsplash', 'chartjs', 'gsap'] },
  { id: 'collection-anime', name: 'ANIME & ANIMATION', description: 'Animacje 2D, efekty i narzędzia motion design.', color: '#c084fc', resourceIds: ['pixijs', 'gsap', 'animejs', 'motion', 'lottie', 'rive'] },
  { id: 'collection-mma', name: 'MMA & SPORTS', description: 'Materiały wideo, dźwięki i grafika sportowa.', color: '#fb7185', resourceIds: ['pexels', 'pixabay', 'freesound', 'incompetech'] },
  { id: 'collection-game', name: 'GAME DEVELOPMENT', description: 'Silniki, fizyka, audio i assety do gier.', color: '#60a5fa', resourceIds: ['threejs', 'pixijs', 'phaser', 'matterjs', 'howler', 'tonejs', 'freesound'] },
  { id: 'collection-history', name: 'HISTORY & DOCUMENTARY', description: 'Archiwa, dokumenty, mapy i nagrania historyczne.', color: '#fbbf24', resourceIds: ['europeana', 'internet-archive', 'loc', 'commons', 'wikisource', 'national-archives'] },
  { id: 'collection-education', name: 'EDUCATION', description: 'Podręczniki, kursy i encyklopedie.', color: '#34d399', resourceIds: ['openstax', 'mit-ocw', 'wikibooks', 'wikipedia', 'sep', 'iep'] },
  { id: 'collection-science', name: 'SCIENCE', description: 'Publikacje, preprinty i dane badawcze.', color: '#22d3ee', resourceIds: ['openalex', 'crossref', 'arxiv', 'europe-pmc', 'zenodo', 'cern-open-data'] },
  { id: 'collection-photo', name: 'PHOTOGRAPHY', description: 'Otwarte zdjęcia i kolekcje muzealne.', color: '#a3e635', resourceIds: ['commons', 'openverse', 'unsplash', 'pexels', 'met', 'cleveland', 'smithsonian'] },
  { id: 'collection-video', name: 'VIDEO PRODUCTION', description: 'Stock video, archiwa i materiały NASA.', color: '#f472b6', resourceIds: ['pexels', 'pixabay', 'commons', 'internet-archive', 'nasa', 'filmarchives-online'] },
  { id: 'collection-audio', name: 'AUDIO & MUSIC', description: 'Muzyka, efekty i nagrania.', color: '#818cf8', resourceIds: ['freesound', 'pixabay', 'incompetech', 'commons', 'internet-archive', 'howler', 'tonejs'] },
  { id: 'collection-ai', name: 'AI MODELS', description: 'Modele, datasety i lokalne narzędzia AI.', color: '#e879f9', resourceIds: ['huggingface', 'ollama', 'onnx-model-zoo', 'tensorflow-hub', 'pytorch-hub', 'modelscope'] },
  { id: 'collection-data', name: 'OPEN DATA', description: 'Statystyki i zbiory otwarte.', color: '#2dd4bf', resourceIds: ['data-europa', 'eurostat', 'world-bank', 'dane-gov-pl', 'govdata-de', 'gus', 'hamburg-transparenz'] },
  { id: 'collection-business', name: 'BUSINESS & CRM', description: 'Wykresy, dashboardy, dane i ikony.', color: '#f59e0b', resourceIds: ['chartjs', 'd3', 'lucide', 'eurostat', 'world-bank', 'google-fonts'] }
];

export const PROJECT_SEEDS = [
  { id: 'project-natan', name: 'NATAN STUDIO ANIME', description: 'Studio animacji i produkcji audiovizualnej.', category: 'Animacja', status: 'Aktywny', resourceIds: ['pixijs', 'gsap', 'animejs', 'lottie', 'freesound', 'incompetech'], notes: 'Rejestr źródeł i licencji dla produkcji anime.' },
  { id: 'project-prime-mma', name: 'PRIME MMA', description: 'Strona i materiały promocyjne klubu MMA.', category: 'Sport', status: 'Aktywny', resourceIds: ['pexels', 'pixabay', 'howler', 'lucide'], notes: 'Sprawdź prawa do wizerunku sportowców i zdjęć.' },
  { id: 'project-reksio', name: 'REKSIO TEAM', description: 'Portal klubu i portfolio walk.', category: 'Sport', status: 'Aktywny', resourceIds: ['unsplash', 'lucide', 'google-fonts'], notes: 'Zasoby stockowe nie zastępują zgód osób.' },
  { id: 'project-precision', name: 'PRECIZION2026', description: 'Kanał i strona twórcy video.', category: 'Wideo', status: 'Aktywny', resourceIds: ['pixabay', 'incompetech', 'freesound'], notes: 'Atrybucje muzyki i efektów.' },
  { id: 'project-kociewie', name: 'KOCIEWIE PORTAL', description: 'Regionalny portal wydarzeń i danych.', category: 'Portal', status: 'Aktywny', resourceIds: ['leaflet', 'chartjs', 'gus', 'osm', 'dane-gov-pl'], notes: 'Dane regionalne i mapy.' },
  { id: 'project-builder', name: 'WEBSITE BUILDER', description: 'Narzędzie do budowania stron.', category: 'Programowanie', status: 'Planowany', resourceIds: ['lucide', 'google-fonts', 'heroicons'], notes: 'Komponenty UI i typografia.' },
  { id: 'project-game', name: 'BROWSER GAME', description: 'Gra przeglądarkowa z realistycznym miastem.', category: 'Gry', status: 'Planowany', resourceIds: ['threejs', 'pixijs', 'phaser', 'osm', 'natural-earth', 'freesound'], notes: 'Modele budynków i tekstury wymagają osobnej weryfikacji licencji.' },
  { id: 'project-crm', name: 'SALES CRM', description: 'Dashboard sprzedażowy i analityka.', category: 'Biznes', status: 'Planowany', resourceIds: ['chartjs', 'd3', 'lucide'], notes: 'Brak danych klientów w repozytorium.' },
  { id: 'project-portfolio', name: 'PERSONAL PORTFOLIO', description: 'Portfolio i prezentacja projektów.', category: 'Portfolio', status: 'Aktywny', resourceIds: ['google-fonts', 'lucide', 'motion'], notes: 'Własne obrazy i miniatureki projektów.' }
];
