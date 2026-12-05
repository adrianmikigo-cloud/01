// wld.js — świat: Słoneczne Wzgórze, 4 obszary i mapa przejść
export const SWIAT = {
  nazwa: 'Słoneczne Wzgórze',
  opis: 'Małe miasteczko nad morzem. Nikomu się nie spieszy.',
  tlo: '#BFE9FF',
};

export const OBSZARY = [
  {
    id: 'dom',
    nazwa: 'Dom',
    emoji: '🏠',
    kolor: '#FF6FB5',
    kolorTla: '#FFE3C7',
    opis: 'Ciepły dom, w którym zawsze coś pachnie.',
    pomieszczenia: ['kuchnia', 'salon', 'sypialnia', 'lazienka'],
    kafla: 'itm/talerz.svg',
  },
  {
    id: 'ogrod',
    nazwa: 'Ogród',
    emoji: '🌳',
    kolor: '#3DD6C4',
    kolorTla: '#9BE07A',
    opis: 'Trawnik, warzywniak i huśtawka pod jabłonką.',
    pomieszczenia: ['trawnik', 'warzywniak', 'hustawka', 'basen'],
    kafla: 'itm/konewka.svg',
  },
  {
    id: 'miasto',
    nazwa: 'Miasteczko',
    emoji: '🏙️',
    kolor: '#FF9147',
    kolorTla: '#FFE3A3',
    opis: 'Piekarnia, sklep, park i przystanek.',
    pomieszczenia: ['piekarnia', 'sklep', 'park', 'przystanek'],
    kafla: 'itm/ciasto.svg',
  },
  {
    id: 'plaza',
    nazwa: 'Plaża',
    emoji: '🏖️',
    kolor: '#9B6BFF',
    kolorTla: '#FFE1A8',
    opis: 'Ciepły piasek, muszle i lody.',
    pomieszczenia: ['piasek', 'woda', 'muszle', 'lody'],
    kafla: 'itm/lody.svg',
  },
];

export const OBSZAR_MAP = Object.fromEntries(OBSZARY.map((o) => [o.id, o]));

export function obszarDlaPomieszczenia(roomId) {
  return OBSZARY.find((o) => o.pomieszczenia.includes(roomId)) || OBSZARY[0];
}
