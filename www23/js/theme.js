/* ==========================================================================
   WYDARZENIA KOCIEWIE – System 5 Wariantów Wyglądu × 4 Palet Kolorystycznych
   Trwały zapis wyboru w localStorage + tryb podglądu na żywo bez przebudowy!
   ========================================================================== */
(function () {
  'use strict';

  const STORAGE_VARIANT_KEY = 'wk_portal_variant_v1';
  const STORAGE_PALETTE_KEY = 'wk_portal_palette_v1';

  const VARIANTS = [
    {
      id: 'v1-portal',
      code: 'WARIANT 1',
      name: 'MODERN EVENT PORTAL',
      tagline: 'Nowoczesny portal wydarzeń regionalnych',
      description: 'Duży panoramiczny HERO ze zdjęciem Kociewia i konsolą wyszukiwania, asymetryczna siatka wyróżnionych plakatów, dynamiczne karty oraz dwupanelowy kalendarz z mapą.'
    },
    {
      id: 'v2-magazine',
      code: 'WARIANT 2',
      name: 'PREMIUM MAGAZINE',
      tagline: 'Styl redakcyjny i magazyn kultury',
      description: 'Winieta wydania regionalnego, wyrazista typografia kondensowana DRUKOWANYMI LITERAMI, ostre linie redakcyjne, szpalty prasowe i minimalistyczna elegancja.'
    },
    {
      id: 'v3-discovery',
      code: 'WARIANT 3',
      name: 'DYNAMIC EVENT DISCOVERY',
      tagline: 'Odkrywanie wydarzeń, kalendarz i mapa na pierwszym planie',
      description: 'Kompaktowy panel wyszukiwania, 16 kategorii i kalendarz połączony z interaktywną mapą oraz sekcją „Wydarzenia w Twojej okolicy” natychmiast po wejściu na stronę.'
    },
    {
      id: 'v4-visual',
      code: 'WARIANT 4',
      name: 'VISUAL EXPERIENCE',
      tagline: 'Pełnoekranowa ekspozycja fotografii i plakatów',
      description: 'Immersyjny pełnoekranowy HERO (100svh), wielkoformatowe karty plakatowe z typografią na ekspozycji fotograficznej oraz rozbudowana galeria regionu.'
    },
    {
      id: 'v5-clean',
      code: 'WARIANT 5',
      name: 'CLEAN MODERN',
      tagline: 'Maksymalna przejrzystość, przestrzeń i ergonomia',
      description: 'Spokojny, wycentrowany układ z dużą ilością białej przestrzeni, miękkimi kartami, czytelną hierarchią informacji i perfekcyjną wygodą na smartfonie.'
    }
  ];

  const PALETTES = [
    {
      id: 'dark-premium',
      code: 'PALETA A',
      name: 'DARK PREMIUM',
      description: 'Ciemny grafit, czysta biel, żywy akcent pomarańczowy i subtelne świetlne gradienty.',
      metaColor: '#0d0f14',
      swatches: ['#0d0f14', '#171c28', '#f97316', '#f8fafc']
    },
    {
      id: 'kociewski-natural',
      code: 'PALETA B',
      name: 'KOCIEWSKI NATURAL',
      description: 'Głęboka zieleń lasu Borów Tucholskich, jasny krem, ciepły beż i bursztynowy akcent.',
      metaColor: '#f4efe3',
      swatches: ['#f4efe3', '#1d6340', '#b96d22', '#14281d']
    },
    {
      id: 'modern-blue',
      code: 'PALETA C',
      name: 'MODERN BLUE',
      description: 'Kociewski chabrowy błękit, głęboki granat, czysta biel i nowoczesny niebieski akcent.',
      metaColor: '#f2f7fd',
      swatches: ['#f2f7fd', '#0b1d3a', '#135bec', '#0284c7']
    },
    {
      id: 'light-editorial',
      code: 'PALETA D',
      name: 'LIGHT EDITORIAL',
      description: 'Papierowa biel, głęboka czerń, chłodne szarości i wyrazisty redakcyjny czerwony akcent.',
      metaColor: '#ffffff',
      swatches: ['#ffffff', '#09090b', '#dc2626', '#71717a']
    }
  ];

  const VALID_VARIANT_IDS = new Set(VARIANTS.map((v) => v.id));
  const VALID_PALETTE_IDS = new Set(PALETTES.map((p) => p.id));
  const subscribers = new Set();

  function safeReadStorage(key, fallback) {
    try {
      const val = window.localStorage.getItem(key);
      return val || fallback;
    } catch {
      return fallback;
    }
  }

  function safeWriteStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // tryb prywatny / zablokowane storage
    }
  }

  const params = new URLSearchParams(window.location.search);
  const urlPreviewVariant = params.get('previewVariant');
  const urlPreviewPalette = params.get('previewPalette');

  let savedVariant = safeReadStorage(STORAGE_VARIANT_KEY, 'v1-portal');
  if (!VALID_VARIANT_IDS.has(savedVariant)) savedVariant = 'v1-portal';

  let savedPalette = safeReadStorage(STORAGE_PALETTE_KEY, 'dark-premium');
  if (!VALID_PALETTE_IDS.has(savedPalette)) savedPalette = 'dark-premium';

  let activeVariant = VALID_VARIANT_IDS.has(urlPreviewVariant) ? urlPreviewVariant : savedVariant;
  let activePalette = VALID_PALETTE_IDS.has(urlPreviewPalette) ? urlPreviewPalette : savedPalette;
  let isPreviewMode = Boolean(
    (urlPreviewVariant && VALID_VARIANT_IDS.has(urlPreviewVariant) && urlPreviewVariant !== savedVariant) ||
    (urlPreviewPalette && VALID_PALETTE_IDS.has(urlPreviewPalette) && urlPreviewPalette !== savedPalette)
  );

  function syncDomTheme() {
    const root = document.documentElement;
    root.setAttribute('data-variant', activeVariant);
    root.setAttribute('data-palette', activePalette);
    const palObj = PALETTES.find((p) => p.id === activePalette) || PALETTES[0];
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', palObj.metaColor);
  }

  function previewAppearance(variantId, paletteId) {
    if (variantId && VALID_VARIANT_IDS.has(variantId)) activeVariant = variantId;
    if (paletteId && VALID_PALETTE_IDS.has(paletteId)) activePalette = paletteId;
    isPreviewMode = activeVariant !== savedVariant || activePalette !== savedPalette;
    syncDomTheme();
    notify();
  }

  function commitAppearance(variantId, paletteId) {
    if (variantId && VALID_VARIANT_IDS.has(variantId)) activeVariant = variantId;
    if (paletteId && VALID_PALETTE_IDS.has(paletteId)) activePalette = paletteId;
    savedVariant = activeVariant;
    savedPalette = activePalette;
    isPreviewMode = false;
    safeWriteStorage(STORAGE_VARIANT_KEY, savedVariant);
    safeWriteStorage(STORAGE_PALETTE_KEY, savedPalette);
    syncDomTheme();
    notify();
  }

  function resetPreview() {
    activeVariant = savedVariant;
    activePalette = savedPalette;
    isPreviewMode = false;
    syncDomTheme();
    notify();
  }

  function notify() {
    const state = getState();
    subscribers.forEach((fn) => fn(state));
  }

  function getState() {
    return {
      variant: activeVariant,
      palette: activePalette,
      savedVariant,
      savedPalette,
      isPreviewMode,
      variantMeta: VARIANTS.find((v) => v.id === activeVariant) || VARIANTS[0],
      paletteMeta: PALETTES.find((p) => p.id === activePalette) || PALETTES[0]
    };
  }

  // Natychmiastowe zastosowanie motywu przy starcie skryptu (bez migotania)
  syncDomTheme();

  window.WKTheme = {
    VARIANTS,
    PALETTES,
    getState,
    previewAppearance,
    commitAppearance,
    resetPreview,
    onChange: (fn) => {
      subscribers.add(fn);
      return () => subscribers.delete(fn);
    }
  };
})();
