// chr.js — postacie: wygląd, ubrania, emocje, akcje
// Wszystkie dane w jednym miejscu; grafiki leżą w chr/<id>-<emocja>.svg
export const EMO = ['radosc', 'smiech', 'zdziwienie', 'smutek'];

export const CHR = {
  mila: {
    id: 'mila', imi: 'Mila', tlo: '#FF6FB5',
    opis: 'Wesoła. Najbardziej lubi gotować i śpiewać.',
    glos: 620,
    kolory: ['#3DD6C4', '#FFD447', '#9B6BFF'],
    ubrania: [
      { id: 'sukienka', nazwa: 'Sukienka w grochy' },
      { id: 'spodnie', nazwa: 'Kombinezon' },
      { id: 'pizama', nazwa: 'Piżama w gwiazdki' },
    ],
    start: 'kuchnia',
  },
  bobo: {
    id: 'bobo', imi: 'Bobo', tlo: '#8FD3FF',
    opis: 'Niezdarny, ale zawsze się śmieje. Uwielbia skakać.',
    glos: 440,
    kolory: ['#FFD447', '#FF6FB5', '#3DD6C4'],
    ubrania: [
      { id: 'koszulka', nazwa: 'Koszulka sportowa' },
      { id: 'bluza', nazwa: 'Bluza z kapturem' },
      { id: 'kombinezon', nazwa: 'Kombinezon ogrodnika' },
    ],
    start: 'trawnik',
  },
  kiki: {
    id: 'kiki', imi: 'Kiki', tlo: '#9B6BFF',
    opis: 'Ciekawska. Zna odpowiedź na prawie każde pytanie.',
    glos: 700,
    kolory: ['#FF9147', '#FFD447', '#3DD6C4'],
    ubrania: [
      { id: 'sweter', nazwa: 'Sweter w paski' },
      { id: 'marynarka', nazwa: 'Marynarka' },
      { id: 'fartuch', nazwa: 'Fartuch piekarza' },
    ],
    start: 'piekarnia',
  },
  zek: {
    id: 'zek', imi: 'Zek', tlo: '#7BE07F',
    opis: 'Spokojny miłośnik roślin. Zawsze ma przy sobie konewkę.',
    glos: 300,
    kolory: ['#FF6FB5', '#FFD447', '#9B6BFF'],
    ubrania: [
      { id: 'ogrodniczki', nazwa: 'Ogrodniczki' },
      { id: 'kurtka', nazwa: 'Kurtka przeciwdeszczowa' },
      { id: 'kapielowki', nazwa: 'Kąpielówki' },
    ],
    start: 'warzywniak',
  },
};

export function chrGlow(id, emo = 'radosc') {
  const e = EMO.includes(emo) ? emo : 'radosc';
  return `./chr/${id}-${e}.svg`;
}

// Krótkie kwestie postaci — budują charakter bez rozbudowanych dialogów
export const KWESTIE = {
  mila: ['Mniam! Co dziś ugotujemy?', 'Lubię zapach ciasta.', 'Śpiewaj ze mną!'],
  bobo: ['Hop! Hop!', 'Ups… znowu się przewróciłem.', 'Skaczemy razem?'],
  kiki: ['A dlaczego?', 'Zaraz to sprawdzę.', 'Czytamy razem?'],
  zek: ['Trzeba podlać kwiatki.', 'Rośnij, mała roślinno.', 'Spokojnie, mamy czas.'],
};
