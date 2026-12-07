/* ==========================================================================
   www34 — Re-eksport generatorów danych DEMO (kompatybilność wsteczna)
   Pełne definicje 6 dziedzin znajdują się w js/domains.js
   ========================================================================== */

import {
  DEFAULT_DOMAIN_ID,
  createDomainSeedState,
  createEmptyDomainState,
} from './domains.js';

export function createSeedState(domainId = DEFAULT_DOMAIN_ID, appearance = {}) {
  const docTheme = typeof document !== 'undefined' ? document.documentElement.getAttribute('data-theme') : null;
  const docDensity = typeof document !== 'undefined' ? document.documentElement.getAttribute('data-density') : null;
  return createDomainSeedState(domainId, {
    theme: appearance.theme || docTheme || 'light',
    accent: appearance.accent || undefined,
    density: appearance.density || docDensity || 'modern',
  });
}

export function createEmptyState(prevSettings = {}, domainId = DEFAULT_DOMAIN_ID) {
  return createEmptyDomainState(domainId, prevSettings);
}
