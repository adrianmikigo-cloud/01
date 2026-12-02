export const STORAGE_KEYS = {
  layout: 'mp_layout_v1',
  theme: 'mp_theme_v1',
};

export const DEFAULT_CONFIG = {
  layout: 'creative-premium',
  theme: 'dark',
};

export const LAYOUTS = [
  {
    id: 'creative-premium',
    code: '01',
    name: 'CREATIVE PREMIUM',
    subtitle: 'Kinowe Hero · Kompozycja kuratorska · Duże podglądy',
    thumbSvg: `
      <svg viewBox="0 0 120 74" fill="none" aria-hidden="true">
        <rect x="4" y="4" width="112" height="28" rx="4" fill="currentColor" fill-opacity="0.22"/>
        <rect x="10" y="11" width="44" height="5" rx="2" fill="currentColor"/>
        <rect x="10" y="19" width="28" height="4" rx="2" fill="currentColor" fill-opacity="0.55"/>
        <rect x="74" y="8" width="36" height="20" rx="3" fill="currentColor" fill-opacity="0.42"/>
        <rect x="4" y="37" width="72" height="33" rx="4" fill="currentColor" fill-opacity="0.30"/>
        <rect x="80" y="37" width="36" height="33" rx="4" fill="currentColor" fill-opacity="0.18"/>
      </svg>`,
  },
  {
    id: 'dark-studio',
    code: '02',
    name: 'DARK STUDIO',
    subtitle: 'Głęboki kontrast · Siatka studyjna 1px · Duże plansze',
    thumbSvg: `
      <svg viewBox="0 0 120 74" fill="none" aria-hidden="true">
        <rect x="4" y="4" width="112" height="14" fill="currentColor" fill-opacity="0.18"/>
        <rect x="4" y="21" width="55" height="24" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.5"/>
        <rect x="61" y="21" width="55" height="24" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.5"/>
        <rect x="4" y="47" width="55" height="23" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.5"/>
        <rect x="61" y="47" width="55" height="23" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.5"/>
      </svg>`,
  },
  {
    id: 'masonry-gallery',
    code: '03',
    name: 'MASONRY GALLERY',
    subtitle: 'Układ kolumnowy Masonry · Naturalne proporcje kadrów',
    thumbSvg: `
      <svg viewBox="0 0 120 74" fill="none" aria-hidden="true">
        <rect x="4" y="5" width="34" height="38" rx="3" fill="currentColor" fill-opacity="0.34"/>
        <rect x="4" y="47" width="34" height="22" rx="3" fill="currentColor" fill-opacity="0.18"/>
        <rect x="43" y="5" width="34" height="22" rx="3" fill="currentColor" fill-opacity="0.22"/>
        <rect x="43" y="31" width="34" height="38" rx="3" fill="currentColor" fill-opacity="0.38"/>
        <rect x="82" y="5" width="34" height="30" rx="3" fill="currentColor" fill-opacity="0.28"/>
        <rect x="82" y="39" width="34" height="30" rx="3" fill="currentColor" fill-opacity="0.20"/>
      </svg>`,
  },
  {
    id: 'minimal-grid',
    code: '04',
    name: 'MINIMAL GRID',
    subtitle: 'Czysta siatka 4:3 · Jednolite karty · Szwajcarski ład',
    thumbSvg: `
      <svg viewBox="0 0 120 74" fill="none" aria-hidden="true">
        <rect x="5" y="6" width="33" height="26" rx="2" fill="currentColor" fill-opacity="0.25"/>
        <rect x="43.5" y="6" width="33" height="26" rx="2" fill="currentColor" fill-opacity="0.25"/>
        <rect x="82" y="6" width="33" height="26" rx="2" fill="currentColor" fill-opacity="0.25"/>
        <rect x="5" y="40" width="33" height="26" rx="2" fill="currentColor" fill-opacity="0.25"/>
        <rect x="43.5" y="40" width="33" height="26" rx="2" fill="currentColor" fill-opacity="0.25"/>
        <rect x="82" y="40" width="33" height="26" rx="2" fill="currentColor" fill-opacity="0.25"/>
      </svg>`,
  },
  {
    id: 'cinematic-showcase',
    code: '05',
    name: 'CINEMATIC SHOWCASE',
    subtitle: 'Pełnoszerokie panoramy 21:9 · Imersyjna prezentacja',
    thumbSvg: `
      <svg viewBox="0 0 120 74" fill="none" aria-hidden="true">
        <rect x="4" y="4" width="112" height="32" rx="4" fill="currentColor" fill-opacity="0.38"/>
        <polygon points="56,15 68,20 56,25" fill="currentColor"/>
        <rect x="4" y="40" width="112" height="14" rx="3" fill="currentColor" fill-opacity="0.24"/>
        <rect x="4" y="57" width="54" height="13" rx="3" fill="currentColor" fill-opacity="0.18"/>
        <rect x="62" y="57" width="54" height="13" rx="3" fill="currentColor" fill-opacity="0.18"/>
      </svg>`,
  },
  {
    id: 'editorial-magazine',
    code: '06',
    name: 'EDITORIAL MAGAZINE',
    subtitle: 'Asymetryczne łamy · Duże nagłówki · Magazyn wizualny',
    thumbSvg: `
      <svg viewBox="0 0 120 74" fill="none" aria-hidden="true">
        <rect x="5" y="5" width="76" height="8" rx="2" fill="currentColor"/>
        <rect x="5" y="18" width="66" height="48" rx="3" fill="currentColor" fill-opacity="0.32"/>
        <rect x="76" y="18" width="39" height="21" rx="3" fill="currentColor" fill-opacity="0.20"/>
        <rect x="76" y="45" width="39" height="21" rx="3" fill="currentColor" fill-opacity="0.26"/>
      </svg>`,
  },
  {
    id: 'media-wall',
    code: '07',
    name: 'MEDIA WALL',
    subtitle: 'Gęsta ściana wizualna · Kompaktowe kafelki · Szybki przegląd',
    thumbSvg: `
      <svg viewBox="0 0 120 74" fill="none" aria-hidden="true">
        <g fill="currentColor" fill-opacity="0.30">
          <rect x="4" y="6" width="20" height="18" rx="2"/>
          <rect x="27" y="6" width="20" height="18" rx="2"/>
          <rect x="50" y="6" width="20" height="18" rx="2"/>
          <rect x="73" y="6" width="20" height="18" rx="2"/>
          <rect x="96" y="6" width="20" height="18" rx="2"/>
          <rect x="4" y="28" width="20" height="18" rx="2"/>
          <rect x="27" y="28" width="20" height="18" rx="2"/>
          <rect x="50" y="28" width="20" height="18" rx="2"/>
          <rect x="73" y="28" width="20" height="18" rx="2"/>
          <rect x="96" y="28" width="20" height="18" rx="2"/>
          <rect x="4" y="50" width="20" height="18" rx="2"/>
          <rect x="27" y="50" width="20" height="18" rx="2"/>
          <rect x="50" y="50" width="20" height="18" rx="2"/>
          <rect x="73" y="50" width="20" height="18" rx="2"/>
          <rect x="96" y="50" width="20" height="18" rx="2"/>
        </g>
      </svg>`,
  },
  {
    id: 'large-showcase',
    code: '08',
    name: 'LARGE SHOWCASE',
    subtitle: 'Monograficzne karty · Pełne opisy · Lista plików na karcie',
    thumbSvg: `
      <svg viewBox="0 0 120 74" fill="none" aria-hidden="true">
        <rect x="4" y="5" width="112" height="30" rx="4" fill="currentColor" fill-opacity="0.26"/>
        <rect x="8" y="9" width="54" height="22" rx="3" fill="currentColor" fill-opacity="0.45"/>
        <rect x="68" y="11" width="38" height="5" rx="2" fill="currentColor"/>
        <rect x="68" y="20" width="28" height="4" rx="2" fill="currentColor" fill-opacity="0.55"/>
        <rect x="4" y="39" width="112" height="30" rx="4" fill="currentColor" fill-opacity="0.20"/>
        <rect x="8" y="43" width="54" height="22" rx="3" fill="currentColor" fill-opacity="0.38"/>
        <rect x="68" y="45" width="38" height="5" rx="2" fill="currentColor"/>
        <rect x="68" y="54" width="28" height="4" rx="2" fill="currentColor" fill-opacity="0.55"/>
      </svg>`,
  },
];

export const THEMES = [
  {
    id: 'dark',
    code: 'T1',
    name: 'DARK',
    subtitle: 'Czerń, grafit i czysta biel',
    swatches: ['#090A0F', '#171923', '#6366F1', '#F8FAFC'],
  },
  {
    id: 'light',
    code: 'T2',
    name: 'LIGHT',
    subtitle: 'Biel, jasna szarość i antracyt',
    swatches: ['#FFFFFF', '#EEF1F6', '#2563EB', '#111827'],
  },
  {
    id: 'midnight',
    code: 'T3',
    name: 'MIDNIGHT',
    subtitle: 'Głęboki granat i elektryczny błękit',
    swatches: ['#060D1B', '#0E1C36', '#38BDF8', '#F0F9FF'],
  },
  {
    id: 'creative',
    code: 'T4',
    name: 'CREATIVE',
    subtitle: 'Fiolet, purpura i ciemne tony studyjne',
    swatches: ['#0F071C', '#1D1033', '#A855F7', '#FAF5FF'],
  },
  {
    id: 'studio',
    code: 'T5',
    name: 'STUDIO',
    subtitle: 'Ciepły krem, piaskowy beż i czerń',
    swatches: ['#F6F1E7', '#EAE2D2', '#C2592B', '#181512'],
  },
  {
    id: 'neon',
    code: 'T6',
    name: 'NEON',
    subtitle: 'Obsydian, neonowa zieleń i cyjan',
    swatches: ['#05090B', '#0D171C', '#00F59B', '#00D4FF'],
  },
  {
    id: 'luxury',
    code: 'T7',
    name: 'LUXURY',
    subtitle: 'Aksamitna czerń, złoto i ciepła biel',
    swatches: ['#0A0907', '#171410', '#D4AF37', '#FAF6EE'],
  },
];

export const TYPE_FILTERS = [
  { id: 'all', label: 'Wszystkie' },
  { id: 'images', label: 'Obrazy' },
  { id: 'videos', label: 'Wideo' },
  { id: 'audio', label: 'Audio' },
  { id: 'documents', label: 'Dokumenty' },
  { id: 'graphics', label: 'Grafika' },
  { id: 'animations', label: 'Animacje' },
  { id: '3d', label: '3D' },
];

export const SORT_OPTIONS = [
  { id: 'newest', label: 'Najnowsze' },
  { id: 'oldest', label: 'Najstarsze' },
  { id: 'alpha', label: 'Alfabetycznie (A–Z)' },
  { id: 'largest', label: 'Największe pliki' },
  { id: 'smallest', label: 'Najmniejsze pliki' },
];
