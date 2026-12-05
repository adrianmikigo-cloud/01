import { state } from '../state.js';
import { SOURCE_MAP } from '../data/index.js';
import { emptyState, icon, pageHeader, resultCard, sectionHeader, toast } from '../ui.js';
import { downloadFile, escapeHtml, normalizeText, truncate } from '../utils.js';

const RULES = [
  { id: 'game', words: ['gra', 'gre', 'gry', 'gier', 'game', 'silnik', 'miasto', 'miast', 'budynki 3d', 'tekstury'], sources: ['threejs', 'pixijs', 'phaser', 'matterjs', 'howler', 'tonejs', 'osm', 'natural-earth', 'freesound', 'openverse'], categories: ['programming', 'geo', 'audio'] },
  { id: 'animation', words: ['animacja', 'anime', '2d', 'motion', 'lottie', 'rive'], sources: ['pixijs', 'gsap', 'animejs', 'motion', 'lottie', 'rive'], categories: ['programming', 'design'] },
  { id: 'history', words: ['historia', 'historyczny', 'dokument', 'dokumentalny', 'archiwum', 'wojen', 'mapa historyczna'], sources: ['europeana', 'internet-archive', 'loc', 'commons', 'wikisource', 'national-archives', 'filmarchives-online'], categories: ['archives', 'books', 'images'] },
  { id: 'photo', words: ['zdjecie', 'zdjęcia', 'foto', 'fotografia', 'ilustracja', 'grafika', 'obraz'], sources: ['commons', 'openverse', 'unsplash', 'pexels', 'met', 'cleveland', 'smithsonian', 'pixabay'], categories: ['images'] },
  { id: 'video', words: ['film', 'wideo', 'video', 'animacja', 'stock'], sources: ['pexels', 'pixabay', 'commons', 'internet-archive', 'nasa', 'filmarchives-online'], categories: ['video', 'images'] },
  { id: 'audio', words: ['audio', 'muzyka', 'music', 'dzwiek', 'dźwięk', 'sound', 'ambient', 'efekt'], sources: ['freesound', 'pixabay', 'incompetech', 'commons', 'internet-archive', 'howler', 'tonejs'], categories: ['audio'] },
  { id: 'geo', words: ['mapa', 'mapy', 'geo', 'geografic', 'miasta', 'miast', 'lokalizac', 'polski', 'poland', 'dane o miastach'], sources: ['osm', 'natural-earth', 'geonames', 'eurostat-gisco', 'geoportal-gov-pl', 'dane-gov-pl', 'gus', 'wikidata'], categories: ['geo', 'data'] },
  { id: 'ai', words: ['ai', 'model', 'modele', 'lokaln', 'embedding', 'ocr', 'llm', 'sztuczna inteligencja'], sources: ['huggingface', 'ollama', 'onnx-model-zoo', 'tensorflow-hub', 'pytorch-hub', 'modelscope', 'github-ai'], categories: ['ai'] },
  { id: 'fonts', words: ['font', 'fonty', 'typografia', 'ikona', 'ikony', 'icon'], sources: ['google-fonts', 'lucide', 'iconify', 'heroicons', 'bootstrap-icons', 'material-symbols', 'simple-icons', 'svg-repo'], categories: ['design'] },
  { id: 'website', words: ['strona', 'strony', 'website', 'portal', 'web', 'dashboard', 'crm', 'aplikacja'], sources: ['lucide', 'google-fonts', 'chartjs', 'd3', 'gsap', 'motion', 'unsplash', 'threejs'], categories: ['programming', 'design', 'images'] },
  { id: 'science', words: ['nauka', 'naukowe', 'badanie', 'publikacja', 'preprint', 'fizyka', 'medycyna', 'biologia'], sources: ['openalex', 'crossref', 'arxiv', 'europe-pmc', 'pubmed', 'zenodo', 'cern-open-data', 'doaj'], categories: ['science'] },
  { id: 'data', words: ['dane', 'data', 'statystyk', 'dataset', 'gospodark', 'demograf', 'open data'], sources: ['data-europa', 'eurostat', 'world-bank', 'oecd', 'owid', 'un-data', 'dane-gov-pl', 'govdata-de', 'destatis', 'gus'], categories: ['data'] },
  { id: 'education', words: ['edukac', 'kurs', 'podrecznik', 'podręcznik', 'nauka', 'szkola', 'szkoła'], sources: ['openstax', 'mit-ocw', 'wikibooks', 'wikipedia', 'sep', 'iep'], categories: ['knowledge', 'science', 'books'] }
];

export const assistantView = { description: '', result: null, loading: false };

export function analyzeProject(description = '') {
  const text = normalizeText(description);
  const matched = RULES.filter((rule) => rule.words.some((word) => text.includes(normalizeText(word))));
  if (!matched.length) matched.push(RULES.find((rule) => rule.id === 'website'));
  const scores = new Map();
  matched.forEach((rule) => rule.sources.forEach((id, index) => scores.set(id, (scores.get(id) || 0) + 10 - index * 0.35)));
  const all = state.allResources();
  all.forEach((resource) => {
    let score = scores.get(resource.id) || 0;
    if (matched.some((rule) => rule.categories.includes(resource.categories?.[0]))) score += 1;
    const words = description.split(/\s+/).filter((word) => word.length > 4);
    if (words.some((word) => normalizeText(`${resource.name} ${resource.description} ${(resource.tags || []).join(' ')}`).includes(normalizeText(word)))) score += 2;
    if (score > 0) scores.set(resource.id, score);
  });
  const recommendations = [...scores.entries()].map(([id, score]) => ({ resource: SOURCE_MAP[id] || state.findResource(id), score })).filter((item) => item.resource).sort((a, b) => b.score - a.score).slice(0, 16).map((item) => item.resource);
  const categories = [...new Set(matched.flatMap((rule) => rule.categories))];
  const verified = recommendations.filter((item) => item.license?.verified).length;
  const commercial = recommendations.filter((item) => item.license?.commercial === 'yes').length;
  const needsReview = recommendations.length - verified;
  return { description, matchedRules: matched.map((rule) => rule.id), categories, recommendations, verified, commercial, needsReview, generatedAt: new Date().toISOString() };
}

export function runAssistant() {
  assistantView.loading = true;
  assistantView.result = analyzeProject(assistantView.description);
  assistantView.loading = false;
}

export function assistantReport(result) {
  return `# RAPORT ZASOBÓW — ${result.description}\n\nAsystent lokalny oparty na regułach. Nie jest to odpowiedź modelu LLM i nie wykonuje zewnętrznego wyszukiwania.\n\n- Wygenerowano: ${result.generatedAt}\n- Rozpoznane obszary: ${result.matchedRules.join(', ')}\n- Rekomendacje: ${result.recommendations.length}\n- Potwierdzone licencje: ${result.verified}\n- Komercyjne bez warunków: ${result.commercial}\n- Do weryfikacji: ${result.needsReview}\n\n## Lista materiałów\n\n${result.recommendations.map((item) => `### ${item.name}\n\n- Źródło: ${item.url}\n- Kategoria: ${(item.categories || []).join(', ')}\n- Licencja: ${item.license?.name || 'Nieznana'} (${item.license?.commercial || 'unknown'} komercyjnie)\n- API: ${item.api ? item.apiName || 'Tak' : 'Brak'}\n- Uwagi: ${item.notes || item.license?.restrictions || '—'}\n`).join('\n')}\n\n## Zastrzeżenie\n\nRekomendacje pochodzą wyłącznie z lokalnego katalogu. Przed użyciem potwierdź licencję konkretnego pliku, modelu lub datasetu w oryginalnym źródle.\n`;
}

export async function saveAssistantCollection() {
  const result = assistantView.result;
  if (!result?.recommendations.length) return;
  const collection = await state.saveCollection({ name: `AI ASSISTANT · ${truncate(result.description, 42)}`, description: `Zestaw wygenerowany lokalnie dla: ${result.description}`, category: 'Asystent', color: '#e879f9', resourceIds: result.recommendations.map((item) => item.id) });
  toast('Kolekcja została utworzona.');
  return collection;
}

export async function saveAssistantProject() {
  const result = assistantView.result;
  if (!result?.recommendations.length) return;
  const project = await state.saveProject({ name: truncate(result.description, 60), description: 'Projekt utworzony przez lokalnego asystenta zasobów.', category: 'Asystent', status: 'Planowany', resourceIds: result.recommendations.map((item) => item.id), notes: assistantReport(result) });
  toast('Projekt został utworzony.');
  return project;
}

export function renderAssistant() {
  const result = assistantView.result;
  return `${pageHeader('AI RESOURCE ASSISTANT', 'Asystent zasobów projektu', 'Lokalny asystent regułowy analizuje opis, dobiera kategorie i porównuje licencje z kuratorowanego katalogu.', `<button class="button button--ghost" data-action="assistant-report" ${result ? '' : 'disabled'}>${icon('download')} Pobierz raport</button>`)}
    <div class="notice notice--info">${icon('bot', 18)}<p><strong>Bez zewnętrznego LLM.</strong> Asystent nie wymyśla źródeł ani wyników API. Dla aktualnych wyników multimedialnych, książek, publikacji i modeli użyj Central Search lub Discover z wybranym publicznym API.</p></div>
    <form class="assistant-console panel" data-form="assistant-form"><label class="search-field search-field--large">${icon('bot', 22)}<textarea name="description" rows="4" placeholder="Np. Tworzę grę przeglądarkową z realistycznym miastem. Potrzebuję map, zdjęć ulic, budynków 3D, tekstur, dźwięków i bibliotek animacji." required>${escapeHtml(assistantView.description)}</textarea></label><button class="button button--primary button--large" type="submit">${icon('sparkles')} Analizuj projekt</button></form>
    <div class="suggestion-row"><span>Przykłady:</span>${['Znajdź 20 darmowych źródeł zdjęć historycznych', 'Znajdź biblioteki do animacji 2D', 'Znajdź darmowe API do danych geograficznych', 'Znajdź materiały do filmu dokumentalnego', 'Znajdź darmowe fonty do gry', 'Znajdź dane o miastach Polski', 'Znajdź otwarte modele AI do lokalnego używania'].map((query) => `<button class="chip" data-action="assistant-example" data-query="${query}">${query}</button>`).join('')}</div>
    ${assistantView.loading ? `<div class="loading-state">${icon('refresh')} Analizowanie opisu…</div>` : ''}
    ${result ? `<section class="assistant-results"><div class="assistant-summary"><div><strong>${result.recommendations.length}</strong><span>rekomendacji</span></div><div><strong>${result.verified}</strong><span>potwierdzonych licencji</span></div><div><strong>${result.commercial}</strong><span>komercyjnych bez warunków</span></div><div><strong>${result.needsReview}</strong><span>do weryfikacji</span></div></div><div class="notice notice--warning">${icon('alert', 18)}<p>Rozpoznane obszary: ${result.matchedRules.join(', ')}. Rekomendacje nie są gwarancją praw do konkretnego pliku. Sprawdź kartę źródła przed użyciem.</p></div><div class="assistant-actions"><button class="button button--primary" data-action="assistant-save-collection">${icon('folder')} Zapisz jako kolekcję</button><button class="button button--ghost" data-action="assistant-save-project">${icon('briefcase')} Utwórz projekt</button></div><div class="result-grid">${result.recommendations.map(resultCard).join('')}</div></section>` : emptyState('Opisz swój projekt', 'Asystent wskaże kategorie, źródła, licencje i ograniczenia.', '', 'bot')}`;
}
