const HAS_KEY = Boolean(process.env.OPENAI_API_KEY);

export function aiStatus() {
  return {
    provider: HAS_KEY ? 'openai' : 'local-demo',
    configured: HAS_KEY,
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    note: HAS_KEY
      ? 'Klucz API wykryty. Żądania są wysyłane do OpenAI.'
      : 'Brak OPENAI_API_KEY — generatory używają lokalnego silnika DEMO (bez kosztów). Dodaj klucz w .env, aby włączyć AI.'
  };
}

const tag = (s) => s.toLowerCase().replace(/[^a-ząćęłńóśźż0-9 ]/gi, '').trim();
const words = (s) => tag(s).split(/\s+/).filter((w) => w.length > 2);
const hashTags = (topic, n = 6) => {
  const base = [...new Set(words(topic))].slice(0, 3).map((w) => `#${w}`);
  return [...new Set([...base, '#ŁukaszBielon', '#TikTok', '#MMA', '#PRIME', '#Shorts', '#Live'])].slice(0, n);
};

function localGenerate(tool, topic, tone) {
  const t = topic.trim();
  const T = t.charAt(0).toUpperCase() + t.slice(1);
  const ht = hashTags(t);
  switch (tool) {
    case 'tiktok-title':
      return {
        variants: [
          `${T} — to musisz zobaczyć`,
          `Nie scrolluj: ${t}`,
          `3 sekundy i wiesz, o co chodzi z: ${t}`,
          `${T}? Sprawdź zanim ocenisz`,
          `POV: ${t}`
        ],
        hashtags: ht
      };
    case 'description':
      return {
        description: `${T}. Krótko, konkretnie i bez lania wody. Zostaw opinię w komentarzu i zobacz więcej materiałów na portalu.`,
        hashtags: ht,
        cta: 'Obserwuj, zapisz film i wyślij znajomemu.'
      };
    case 'facebook-post':
      return {
        post: `${T}\n\nCo o tym sądzicie? Napiszcie w komentarzu, a najlepsze odpowiedzi pokażemy w kolejnym materiale.\n\n${ht.join(' ')}`,
        bestTime: '18:00–21:00 (orientacyjnie — sprawdź statystyki swojej strony)'
      };
    case 'quote':
      return {
        quotes: [
          `„${T} zaczyna się od decyzji, nie od idealnych warunków.”`,
          `„Nie czekaj na motywację. ${T} — zrób pierwszy krok.”`,
          `„Dyscyplina > wymówki. ${T}.”`
        ],
        note: 'Cytaty są autorskie/generowane, nie są wypowiedziami realnych osób.'
      };
    case 'poll':
      return {
        question: `Co sądzisz o: ${t}?`,
        options: ['Jestem za', 'Czekam na więcej info', 'Mam mieszane zdanie', 'Zagłosuję w komentarzu'],
        followUp: 'Dodaj ankietę do Stories i przypnij komentarz z kontekstem.'
      };
    case 'quiz':
      return {
        questions: [
          { q: `Pytanie rozgrzewkowe o: ${t}`, answers: ['Opcja A', 'Opcja B', 'Opcja C'], correct: 0, explanation: 'To pytanie DEMO — podmień treść i poprawną odpowiedź.' },
          { q: 'Co jest najważniejsze przed publikacją wyniku?', answers: ['Szybkość', 'Wiarygodne źródło', 'Nagłośnienie'], correct: 1, explanation: 'Najpierw weryfikacja, potem publikacja.' },
          { q: 'Jaki format króluje w social video?', answers: ['9:16', '16:9', '4:3'], correct: 0, explanation: 'Pion 9:16 wypełnia ekran telefonu.' }
        ]
      };
    case 'news':
      return {
        title: `${T} — co wiadomo na teraz`,
        excerpt: `Porządkujemy informacje o temacie „${t}”. Zaznaczamy, co jest potwierdzone, a co wymaga weryfikacji.`,
        content: [
          `To jest szkic DEMO wygenerowany lokalnie na podstawie tematu: ${t}.`,
          'Potwierdzone informacje: [uzupełnij na podstawie dostarczonych materiałów].',
          'Do weryfikacji: [wypisz twierdzenia bez źródła]. Nie publikuj ich jako faktów.',
          'Kontekst: [dodaj tło, datę i linki do źródeł].',
          'Komentarz redakcji: [krótka, rzeczowa puenta].'
        ],
        status: 'draft',
        tags: ht.map((x) => x.slice(1))
      };
    case 'script':
      return {
        title: `Scenariusz: ${T}`,
        duration: '30–45 s',
        scenes: [
          { time: '0–3 s', visual: 'Mocny kadr + napis hook', voiceover: `${T} — zostań na 20 sekund.` },
          { time: '3–12 s', visual: 'Problem / kontekst', voiceover: 'Najpierw kontekst. Bez niego nie ma historii.' },
          { time: '12–28 s', visual: 'Demo / 3 szybkie ujęcia', voiceover: 'Krok pierwszy, drugi, trzeci. Konkretnie i bez ozdobników.' },
          { time: '28–40 s', visual: 'Rezultat + CTA', voiceover: 'Zapisz, sprawdź portal i napisz, co mam nagrać dalej.' }
        ],
        cta: 'Link w bio + przypięty komentarz.'
      };
    case 'live-ideas':
      return {
        ideas: [
          { title: `LIVE: ${T} — pytania i odpowiedzi`, format: 'Q&A 30 min + moderacja', goal: 'Zaangażowanie' },
          { title: `LIVE: ${T} — warsztat na żywo`, format: 'Pokaz + checklista', goal: 'Edukacja' },
          { title: `LIVE: ${T} — reakcje i memy`, format: 'Wspólne oglądanie legalnych materiałów', goal: 'Rozrywka' },
          { title: `LIVE: ${T} — podsumowanie tygodnia`, format: 'Newsy + ankieta + zapowiedź', goal: 'Retencja' }
        ],
        checklist: ['Przetestuj dźwięk i łącze', 'Ustal moderatora', 'Przygotuj 3 pytania startowe', 'Zapisz VOD']
      };
    default:
      return { result: T };
  }
}

export async function generateAI({ tool, topic, tone = 'dynamiczny', language = 'pl' }) {
  if (!HAS_KEY) return { source: 'local-demo', ...localGenerate(tool, topic, tone) };
  const prompt = `Jesteś asystentem polskiego twórcy. Narzędzie: ${tool}. Temat: ${topic}. Ton: ${tone}. Język: ${language}. Zwróć zwięzły JSON bez markdown.`;
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'Odpowiadasz wyłącznie poprawnym JSON. Nie zmyślasz faktów o realnych osobach. Treści niepotwierdzone oznaczasz jako DO WERYFIKACJI.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.8,
      response_format: { type: 'json_object' }
    })
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Błąd API AI (${response.status}): ${text.slice(0, 200)}`);
  }
  const data = await response.json();
  const content = data.choices?.[0]?.message?.content || '{}';
  try { return { source: 'openai', ...JSON.parse(content) }; }
  catch { return { source: 'openai', raw: content }; }
}
