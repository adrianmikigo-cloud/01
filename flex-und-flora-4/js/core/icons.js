// Crisp inline SVG icons (Lucide-inspired rounded strokes for Grundschule feel)

import { t } from './i18n.js';

const S = (body, size = 20) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

export const icons = {
  home: (size = 20) => S('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/>', size),
  sprache: (size = 20) => S('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/><path d="M8.5 11h5"/><path d="M11 8.5v5"/>', size),
  schreiben: (size = 20) => S('<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/>', size),
  lesen: (size = 20) => S('<path d="M2 6a3 3 0 0 1 3-3h6v17H5a3 3 0 0 0-3 3Z"/><path d="M22 6a3 3 0 0 0-3-3h-6v17h6a3 3 0 0 1 3 3Z"/>', size),
  texte: (size = 20) => S('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="M8 13h8"/><path d="M8 17h6"/>', size),
  fiszki: (size = 20) => S('<rect x="3" y="6" width="15" height="12" rx="2.5"/><path d="M7 3h12a2 2 0 0 1 2 2v10"/>', size),
  mathe: (size = 20) => S('<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 7h8"/><path d="M8 12h2"/><path d="M14 12h2"/><path d="M8 16h2"/><path d="M14 16h2"/>', size),
  portfolio: (size = 20) => S('<path d="M6 9H4a2 2 0 0 1-2-2V5h4"/><path d="M18 9h2a2 2 0 0 0 2-2V5h-4"/><path d="M6 3h12v7a6 6 0 0 1-12 0Z"/><path d="M12 16v5"/><path d="M8 21h8"/>', size),
  speaker: (size = 18) => S('<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.8 5.5a9 9 0 0 1 0 13"/>', size),
  speakerOff: (size = 18) => S('<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/>', size),
  snail: (size = 17) => S('<path d="M12 12a3 3 0 1 0-3 3"/><circle cx="12" cy="12" r="6"/><path d="M2 18h16a4 4 0 0 0 4-4v-1"/>', size),
  spark: (size = 18) => S('<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z"/>', size),
  check: (size = 18) => S('<polyline points="20 6 9 17 4 12"/>', size),
  arrowRight: (size = 18) => S('<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>', size),
  arrowLeft: (size = 18) => S('<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>', size),
  bulb: (size = 18) => S('<path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.7.6 1 1.4 1 2.3h6c0-.9.3-1.7 1-2.3A7 7 0 0 0 12 2Z"/>', size),
  print: (size = 18) => S('<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>', size),
  download: (size = 18) => S('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>', size),
  trash: (size = 16) => S('<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>', size),
  up: (size = 16) => S('<polyline points="18 15 12 9 6 15"/>', size),
  down: (size = 16) => S('<polyline points="6 9 12 15 18 9"/>', size),
  fan: (size = 20) => S('<path d="M12 20 4 9a10 10 0 0 1 16 0Z"/><path d="M12 20V5"/><path d="M12 20 8 6"/><path d="M12 20l4-14"/>', size),
  flame: (size = 18) => S('<path d="M12 2c.7 3.5-2 5.4-2 8a4 4 0 0 0 8 0c0-3.2-2.2-6-6-8Z"/><path d="M12 22a7 7 0 0 1-7-7c0-2.7 1.3-4.6 3-6.2 0 2.2 1 3.7 2.5 4.2"/>', size),
  rotate: (size = 18) => S('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>', size),
  shield: (size = 20) => S('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><polyline points="9 12 11 14 15 10"/>', size),
};

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderNiveau(level) {
  const labels = { 1: t('common.niveauIBasis'), 2: t('common.niveauIStandard'), 3: t('common.niveauIIKnobel') };
  const dots = [1, 2, 3]
    .map((n) => `<i class="${n <= level ? '' : 'is-empty'}"></i>`)
    .join('');
  return `<span class="niveau-badge niveau-badge--${level}" title="${escapeHtml(t('common.niveauBadgeTitle'))} ${escapeHtml(labels[level] || String(level))}"><span class="niveau-dots" aria-hidden="true">${dots}</span>${labels[level] || 'I'}</span>`;
}

export function renderPlHint(plText, block = true) {
  if (!plText) return '';
  const cls = block ? 'pl-hint pl-hint--block' : 'pl-hint';
  return `<span class="pl-peek"><button type="button" class="pl-peek__btn" data-action="peek-pl">PL?</button><span class="${cls}">${escapeHtml(plText)}</span></span>`;
}
