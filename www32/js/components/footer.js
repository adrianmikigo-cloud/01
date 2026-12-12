/** KOCIEWIE LIVE — stopka: nawigacja, instytucje, informacje o danych. */

import { icon } from '../core/icons.js';
import { esc, href } from '../core/dom.js';
import { link } from '../core/router.js';
import { locations } from '../core/data.js';

const SOCIAL = [
  {
    label: 'SCK na Facebooku',
    href: 'https://www.facebook.com/sck.stg/',
    icon: 'facebook',
  },
  {
    label: 'Kociewie24 na Facebooku',
    href: 'https://www.facebook.com/kociewie24',
    icon: 'facebook',
  },
  {
    label: 'Grodzisko Owidz na Instagramie',
    href: 'https://www.instagram.com/grodziskoowidz/',
    icon: 'instagram',
  },
  {
    label: 'SCK na YouTube',
    href: 'https://www.youtube.com/channel/UCFKiSJaH0Sd7xZZyWRq_4dw',
    icon: 'youtube',
  },
];

export function renderFooter(state) {
  const nav = state.config?.navigation || [];
  const topLocations = locations().slice(0, 6);
  const favorites = nav.slice(0, 5);

  return `<div class="container">
    <div class="site-footer__top">
      <div class="site-footer__brand">
        <a class="brand" href="${href('/')}" aria-label="KOCIEWIE LIVE — strona główna">
          <span class="brand__mark">${icon('signpost')}</span>
          <span class="brand__text">
            <span class="brand__name">KOCIEWIE<b>·</b>LIVE</span>
            <span class="brand__tag">Wydarzenia, które są obok Ciebie</span>
          </span>
        </a>
        <p class="site-footer__desc">Niezależny portal wydarzeń Kociewia. Zbieramy koncerty, festiwale, teatr, sport, warsztaty, jarmarki i inicjatywy sąsiedzkie — zawsze z linkiem do oficjalnego źródła.</p>
        <div class="social-list" aria-label="Profile instytucji regionalnych">
          ${SOCIAL.map(
            (item) =>
              `<a href="${item.href}" target="_blank" rel="noopener noreferrer">${icon(item.icon)}${esc(item.label)}</a>`,
          ).join('')}
        </div>
      </div>

      <div class="site-footer__col">
        <h3>Odkrywaj</h3>
        <ul>
          ${favorites.map((item) => `<li><a href="${link(`/${item.path}`)}">${esc(item.label)}${icon('arrow-right')}</a></li>`).join('')}
          <li><a href="${link('/mapa')}">Mapa wydarzeń${icon('arrow-right')}</a></li>
          <li><a href="plansze.html">Plansze promocyjne (4K)${icon('arrow-right')}</a></li>
        </ul>
      </div>

      <div class="site-footer__col">
        <h3>Miejscowości</h3>
        <ul>
          ${topLocations
            .map(
              (location) =>
                `<li><a href="${link('/wydarzenia', { miejscowosc: location.id })}">${esc(location.name)}${icon('arrow-right')}</a></li>`,
            )
            .join('')}
          <li><a href="${link('/miejscowosci')}">Wszystkie miejscowości${icon('arrow-right')}</a></li>
        </ul>
      </div>

      <div class="site-footer__col">
        <h3>Informacje</h3>
        <ul>
          <li><a href="${link('/o-portalu')}">O portalu${icon('arrow-right')}</a></li>
          <li><a href="${link('/zrodla')}">Źródła danych${icon('arrow-right')}</a></li>
          <li><a href="${link('/kontakt')}">Kontakt i zgłoszenia${icon('arrow-right')}</a></li>
          <li><a href="${link('/zglos-wydarzenie')}">Zgłoś wydarzenie${icon('arrow-right')}</a></li>
          <li><a href="${link('/planer')}">Planer weekendowy${icon('arrow-right')}</a></li>
          <li><a href="${link('/powiadomienia')}">Przypomnienia${icon('arrow-right')}</a></li>
          <li><a href="${link('/admin')}">Panel redakcyjny${icon('arrow-right')}</a></li>
          <li><a href="${esc(state.config?.repoUrl || 'https://github.com/adrianmikigo-cloud/01')}" target="_blank" rel="noopener noreferrer">Repozytorium${icon('github')}</a></li>
        </ul>
      </div>
    </div>

    <p class="site-footer__note"><strong>Uczciwość danych:</strong> publikujemy wyłącznie wydarzenia z jawnym źródłem. Brak godziny lub ceny w źródle oznaczamy jako „godzina niepodana” / „cena u organizatora” — nie uzupełniamy tych danych domyślnymi wartościami. Portal jest niezależnym projektem regionalnym i nie jest oficjalnym serwisem LOT Kociewie ani żadnej z instytucji wymienionych w rejestrze źródeł.</p>

    <div class="site-footer__bottom">
      <span>© 2026 KOCIEWIE LIVE · Kociewie, Polska · migawka danych: ${esc(state.config?.dataUpdatedAt || '')}</span>
      <div class="site-footer__bottom-links">
        <a href="${link('/zrodla')}">Rejestr źródeł</a>
        <a href="${link('/o-portalu')}">Zasady danych</a>
        <a href="${link('/kontakt')}">Zgłoś poprawkę</a>
        <a href="${esc(state.config?.issuesUrl || 'https://github.com/adrianmikigo-cloud/01/issues')}" target="_blank" rel="noopener noreferrer">GitHub Issues</a>
      </div>
    </div>
  </div>`;
}
