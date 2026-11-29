// Mathematically smooth closed cubic Bézier paths centered on a 200x200 viewBox
// Used by GSAP MorphSVGPlugin for seamless, artifact-free vector morphing.
export const MORPH_EMBLEM_STATES = [
  {
    id: 'torus',
    code: '01 / PRECISION',
    title: 'Orbita Precyzji',
    caption: 'Krzywe Beziera dobrane pod mikro-reakcje poniżej 200 ms.',
    outerPath:
      'M100,18 C146,18 182,54 182,100 C182,146 146,182 100,182 C54,182 18,146 18,100 C18,54 54,18 100,18 Z',
    innerPath:
      'M100,48 C134,48 158,72 158,100 C158,128 134,152 100,152 C66,152 42,128 42,100 C42,72 66,48 100,48 Z'
  },
  {
    id: 'kinetic-star',
    code: '02 / IMPULSE',
    title: 'Impuls Kinetyczny',
    caption: 'Sprężyny zachowujące prędkość gestu i natychmiastowe przerwanie.',
    outerPath:
      'M100,14 C120,62 138,80 186,100 C138,120 120,138 100,186 C80,138 62,120 14,100 C62,80 80,62 100,14 Z',
    innerPath:
      'M100,46 C114,76 124,86 154,100 C124,114 114,124 100,154 C86,124 76,114 46,100 C76,86 86,76 100,46 Z'
  },
  {
    id: 'editorial-prism',
    code: '03 / ARCHITECTURE',
    title: 'Rama Przestrzenna',
    caption: 'Maskowanie clip-path i wspólna geometria layoutId między widokami.',
    outerPath:
      'M44,24 C82,20 118,20 156,24 C176,44 180,80 176,156 C138,180 62,180 24,156 C20,80 24,44 44,24 Z',
    innerPath:
      'M64,54 C88,50 112,50 136,54 C148,72 148,112 136,144 C112,150 88,150 64,144 C52,112 52,72 64,54 Z'
  },
  {
    id: 'harmonic-wave',
    code: '04 / FLUIDITY',
    title: 'Równowaga Ruchu',
    caption: 'Synchronizacja Lenis + GSAP Ticker w budżecie 8.3 ms (120 Hz).',
    outerPath:
      'M100,22 C154,16 188,58 174,104 C160,150 144,184 96,178 C48,172 14,142 26,96 C38,50 46,28 100,22 Z',
    innerPath:
      'M102,52 C136,46 154,76 144,104 C134,132 122,152 94,148 C66,144 48,124 56,96 C64,68 68,58 102,52 Z'
  }
];

// Orbital telemetry path for StorytellingSection (viewBox 0 0 360 360)
export const STORY_ORBIT_PATH =
  'M 54 180 C 54 92, 134 38, 212 56 C 292 74, 322 152, 294 224 C 266 296, 178 326, 108 292 C 58 268, 54 224, 54 180 Z';
