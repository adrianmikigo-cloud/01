/**
 * ICONS — kleine, einheitliche Inline-SVG-Bibliothek (stroke-basiert).
 * Alle Icons erben die Textfarbe über currentColor.
 */
const svg = (paths, size = 20, extra = '') =>
  `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor"
        stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${paths}</svg>`;

export const ICONS = {
  phone: svg('<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/>'),
  clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  pin: svg('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>'),
  mail: svg('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 7 10 6 10-6"/>'),
  arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  arrowUpRight: svg('<path d="M7 17 17 7M8 7h9v9"/>'),
  check: svg('<path d="m20 6-11 11-5-5"/>', 16),
  star: `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="m12 2 3 6.5 7 .9-5 4.9 1.2 7L12 18l-6.2 3.3L7 14.3l-5-4.9 7-.9Z"/></svg>`,
  halal: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>'),
  flame: svg('<path d="M12 2s5 5 5 9a5 5 0 0 1-10 0c0-1.5.7-2.8 1.5-4C9 9 12 8 12 2Z"/>'),
  leaf: svg('<path d="M4 20c0-8 6-14 16-14 0 10-6 14-16 14Z"/><path d="M4 20c4-6 8-8 12-9"/>'),
  bag: svg('<path d="M6 7h12l1.5 13H4.5L6 7Z"/><path d="M9 7a3 3 0 0 1 6 0"/>'),
  delivery: svg('<path d="M3 7h11v9H3z"/><path d="M14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.8"/><circle cx="17.5" cy="18" r="1.8"/>'),
  menu: svg('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  close: svg('<path d="m6 6 12 12M18 6 6 18"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  sliders: svg('<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>', 18),
  tiktok: `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M16.6 5.8a5.4 5.4 0 0 1-3.2-3.3h-2.8v12.1a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.3a5.4 5.4 0 1 0 4.6 5.3V9.8a8 8 0 0 0 4.4 1.4V8.4a5.3 5.3 0 0 1-1.2-.2Z"/></svg>`,
  instagram: svg('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r="1" fill="currentColor" stroke="none"/>', 18),
  facebook: svg('<path d="M15 3h-3a4 4 0 0 0-4 4v3H5v4h3v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h3Z"/>', 18),
  google: `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 11v2.6h4.3c-.2 1.3-1.6 3.7-4.3 3.7a5.3 5.3 0 0 1 0-10.6c1.6 0 2.7.7 3.3 1.3l2.2-2.1A8.5 8.5 0 0 0 12 3.5 8.5 8.5 0 1 0 12 20.5c4.9 0 8.2-3.4 8.2-8.3 0-.6 0-1-.2-1.2Z"/></svg>`,
  map: svg('<path d="m9 4 6 2 6-2v14l-6 2-6-2-6 2V6l6-2Z"/><path d="M9 4v14M15 6v14"/>'),
  sparkle: svg('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.5 6.5l2.5 2.5M15 15l2.5 2.5M17.5 6.5 15 9M9 15l-2.5 2.5"/>', 18)
};

/** Icon nach Namen holen, mit Fallback. */
export const icon = (name, size) => {
  if (!ICONS[name]) return '';
  return size ? ICONS[name].replace(/width="\d+" height="\d+"/, `width="${size}" height="${size}"`) : ICONS[name];
};
