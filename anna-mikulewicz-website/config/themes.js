/**
 * THEMES — 7 Farbschemata
 * Die Farbwerte werden doppelt gepflegt: hier für die Studio-Swatches und in
 * css/themes.css als CSS-Variablen. Beide Dateien zusammen sind die Wahrheit.
 */
export const THEMES = [
  {
    id: 'black-gold',
    name: 'Black & Gold',
    desc: 'Schwarz, Gold, elegant',
    swatch: ['#0b0b0c', '#161617', '#d9b36c', '#f5f2ea']
  },
  {
    id: 'white-graphite',
    name: 'White & Graphite',
    desc: 'Weiß, graphit, minimalistisch',
    swatch: ['#ffffff', '#eeeeef', '#2f3237', '#17181a']
  },
  {
    id: 'navy-silver',
    name: 'Navy & Silver',
    desc: 'Marine, silber, professionell',
    swatch: ['#0d1b2a', '#142a41', '#c0c8d2', '#eef3f8']
  },
  {
    id: 'forest-green',
    name: 'Forest Green',
    desc: 'Dunkelgrün, Beige, natürlich',
    swatch: ['#10241c', '#183529', '#d8c9a3', '#f2efe4']
  },
  {
    id: 'modern-blue',
    name: 'Modern Blue',
    desc: 'Blau, Weiß, modern',
    swatch: ['#ffffff', '#e6efff', '#1f5fd6', '#0e1b2e']
  },
  {
    id: 'warm-beige',
    name: 'Warm Beige',
    desc: 'Beige, Creme, Braun',
    swatch: ['#f7f1e7', '#e9ddc9', '#a6642f', '#2d2620']
  },
  {
    id: 'dark-premium',
    name: 'Dark Premium',
    desc: 'Dunkel, heller Text, kräftige Akzente',
    swatch: ['#0a0a0f', '#1c1c28', '#ff4d3d', '#f6f6fb']
  }
];

export const DEFAULT_THEME = 'black-gold';

export const getTheme = (id) => THEMES.find((t) => t.id === id) || THEMES[0];
