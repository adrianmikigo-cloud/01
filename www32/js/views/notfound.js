/** KOCIEWIE LIVE — 404 i trasa nieznana. */

import { icon } from '../core/icons.js';
import { link, setDocumentMeta } from '../core/router.js';
import { featuredEvents, getSiteUrl } from '../core/data.js';
import { eventCard } from '../components/cards.js';
import { pageHead } from '../components/pagehead.js';
import { refreshReveals } from '../core/motion.js';

export function render(root, ctx) {
  const suggestions = featuredEvents(3);
  const page = document.createElement('div');
  page.className = 'view view--notfound';
  root.replaceChildren(page);

  page.innerHTML = `
    ${pageHead({
      eyebrow: '404',
      title: 'Ta strona nie istnieje',
      lead: 'Adres mógł się zmienić, wydarzenie mogło zostać zarchiwizowane albo w linku jest literówka. Sprawdź kalendarz lub wróć na stronę główną.',
      breadcrumbs: [{ label: 'Start', route: '/' }],
      actions: `<a class="btn btn--primary" href="${link('/wydarzenia')}">Przejdź do wydarzeń ${icon('arrow-right')}</a>
        <a class="btn btn--outline" href="${link('/')}">Strona główna</a>`,
    })}
    <div class="container">
      <div class="notfound-panel">
        <span class="notfound-panel__code">404</span>
        <p>Jeśli trafiłeś tu z linku do wydarzenia, wróć do <a href="${link('/wydarzenia')}">listy wydarzeń</a> lub skorzystaj z wyszukiwarki w nagłówku. Adresy wydarzeń mają postać <code>#/wydarzenie/nazwa-wydarzenia</code>.</p>
      </div>
      <section class="section" aria-labelledby="suggestionsTitle">
        <div class="section-head section-head--compact">
          <div class="section-head__text">
            <span class="eyebrow">Może Cię zainteresuje</span>
            <h2 id="suggestionsTitle">Wyróżnione wydarzenia</h2>
          </div>
        </div>
        <div class="card-grid card-grid--3">${suggestions.map((event) => eventCard(event)).join('')}</div>
      </section>
    </div>`;

  setDocumentMeta({
    title: 'Nie znaleziono strony — KOCIEWIE LIVE',
    description: 'Strona nie istnieje. Wróć do kalendarza wydarzeń w Kociewiu.',
    canonical: `${getSiteUrl()}index.html#/404`,
  });
  refreshReveals(page);
  return undefined;
}
