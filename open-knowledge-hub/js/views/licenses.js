import { state } from '../state.js';
import { LICENSE_LIST, generateAttribution, getLicense } from '../data/licenses.js';
import { icon, pageHeader, sectionHeader, licenseBadgeList } from '../ui.js';
import { answerLabel, escapeHtml } from '../utils.js';

export const licenseView = { resourceId: 'wikipedia' };

export function renderLicenses() {
  const resource = state.findResource(licenseView.resourceId) || state.allResources()[0];
  const license = resource?.license || getLicense('UNKNOWN');
  return `${pageHeader('LICENSE CHECKER', 'Licencje i legalne użycie', 'Odpowiedzi oparte na jawnych licencjach. Darmowy dostęp nie jest równoznaczny z open license.', `<button class="button button--ghost" data-action="copy-attribution" data-resource-id="${resource.id}">${icon('copy')} Kopiuj atrybucję</button>`)}
    <div class="notice notice--warning">${icon('alert', 18)}<p><strong>Nie jest to porada prawna.</strong> Licencje „Mixed”, „Open Data” i „Custom” wymagają sprawdzenia konkretnego pliku, wydania lub datasetu. Znaki towarowe, prywatność i wizerunek osób są osobnymi kwestiami.</p></div>
    <section class="panel license-workbench">
      <div class="license-workbench__form"><label><span>Zasób do sprawdzenia</span><select data-action="license-select">${state.allResources().map((item) => `<option value="${item.id}" ${item.id === resource.id ? 'selected' : ''}>${escapeHtml(item.name)}</option>`).join('')}</select></label><div><p class="eyebrow">WYNIK DLA ZASOBU</p><h2>${escapeHtml(resource.name)}</h2>${licenseBadgeList(license, false)}</div></div>
      <div class="license-workbench__answers">${[['Użytek prywatny', license.private], ['Użytek komercyjny', license.commercial], ['Modyfikacje', license.modification], ['Wymagana atrybucja', license.attribution], ['Wymagany notice licencji', license.licenseNotice], ['Redystrybucja', license.redistribution]].map(([label, value]) => `<div><span>${label}</span><strong class="answer answer--${value}">${answerLabel(value)}</strong></div>`).join('')}</div>
      <div class="license-workbench__text"><h3>Ograniczenia</h3><p>${escapeHtml(license.restrictions || 'Brak opisanych ograniczeń.')}</p><h3>Wygenerowana atrybucja</h3><textarea class="code-area" readonly>${escapeHtml(generateAttribution(resource))}</textarea>${license.url ? `<a class="text-link" href="${escapeHtml(license.url)}" target="_blank" rel="noopener noreferrer">Oficjalny tekst licencji ${icon('external', 14)}</a>` : ''}</div>
    </section>
    <section>${sectionHeader('Typy licencji', 'Podstawowe reguły; źródłowy tekst licencji jest wiążący.')}<div class="license-grid">${LICENSE_LIST.map((item) => `<article class="license-card"><div class="license-card__head"><h3>${escapeHtml(item.name)}</h3>${licenseBadgeList(item, true)}</div><p>${escapeHtml(item.restrictions)}</p><dl><div><dt>Komercyjnie</dt><dd>${answerLabel(item.commercial)}</dd></div><div><dt>Modyfikacje</dt><dd>${answerLabel(item.modification)}</dd></div><div><dt>Atrybucja</dt><dd>${answerLabel(item.attribution)}</dd></div></dl>${item.url ? `<a class="text-link" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">Licencja ${icon('external', 13)}</a>` : ''}</article>`).join('')}</div></section>`;
}
