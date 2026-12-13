/** KOCIEWIE LIVE — katalog źródeł danych i polityka weryfikacji. */

import { icon } from '../core/icons.js';
import { esc } from '../core/dom.js';
import { link, setDocumentMeta } from '../core/router.js';
import { sources, getSiteUrl, getConfig } from '../core/data.js';
import { formatDate } from '../core/format.js';
import { pageHead } from '../components/pagehead.js';
import { refreshReveals } from '../core/motion.js';

const RELIABILITY = {
  wysoka: { label: 'wysoka', cls: 'reliability--high' },
  średnia: { label: 'średnia', cls: 'reliability--mid' },
  niska: { label: 'niska', cls: 'reliability--low' },
};

function sourceCard(source) {
  const reliability = RELIABILITY[source.reliability] || RELIABILITY['średnia'];
  return `<article class="source-card" id="zrodlo-${esc(source.id)}">
    <div class="source-card__head">
      <div>
        <span class="eyebrow">${esc(source.type || 'Źródło')}${source.mandatory ? ' · obowiązkowe' : ''}</span>
        <h2><a href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">${esc(source.name)} ${icon('external')}</a></h2>
      </div>
      <span class="source-card__status ${source.status === 'active' ? 'is-active' : ''}">${source.status === 'active' ? 'Bezpośrednie' : 'Pośrednie / ograniczone'}</span>
    </div>
    <dl class="source-card__facts">
      <div><dt>Zasięg</dt><dd>${esc(source.coverage || source.city || '—')}</dd></div>
      <div><dt>Typy wydarzeń</dt><dd>${esc(source.eventTypes || '—')}</dd></div>
      <div><dt>Metoda</dt><dd>${esc(source.method || '—')}</dd></div>
      <div><dt>Zbieranie kandydatów</dt><dd>${source.scrape?.enabled ? `${({ ical: 'iCalendar', rss: 'RSS', calendar: 'Kalendarz HTML' })[source.scrape.adapter] || 'Kanał'} · do ręcznej weryfikacji` : 'ręcznie / monitoring'}</dd></div>
      <div><dt>Ostatnia kontrola</dt><dd>${formatDate(source.lastChecked || source.lastVerified || '')}</dd></div>
      <div><dt>Wiarygodność</dt><dd><span class="reliability ${reliability.cls}">${reliability.label}</span></dd></div>
      <div><dt>Robots.txt</dt><dd>${esc(source.robotsTxtStatus || '—')}</dd></div>
    </dl>
    <p class="source-card__notes">${esc(source.notes || '')}</p>
    <div class="source-card__foot">
      <a class="btn btn--ghost btn--sm" href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">Otwórz kalendarz źródła ${icon('external')}</a>
      ${source.homeUrl ? `<a class="btn btn--ghost btn--sm" href="${esc(source.homeUrl)}" target="_blank" rel="noopener noreferrer">Strona główna</a>` : ''}
    </div>
  </article>`;
}

export function render(root, ctx) {
  const list = sources();
  const active = list.filter((source) => source.status === 'active');
  const indirect = list.filter((source) => source.status !== 'active');
  const page = document.createElement('div');
  page.className = 'view view--sources';
  root.replaceChildren(page);

  page.innerHTML = `
    ${pageHead({
      eyebrow: 'Przejrzystość danych',
      title: 'Skąd pochodzą wydarzenia',
      lead: 'Katalog źródeł, z których korzysta portal: instytucje kultury, gminy, organizatorzy i regionalne kalendarze. Każdy rekord wydarzenia wskazuje jedno źródło główne.',
      count: { value: list.length, label: 'źródeł' },
      actions: `<a class="btn btn--primary btn--sm" href="${link('/moderacja')}">${icon('check')} Przegląd kandydatów</a><a class="btn btn--outline btn--sm" href="${link('/admin')}">Jak aktualizować dane ${icon('arrow-right')}</a>`,
    })}
    <div class="container">
      <div class="sources-summary">
        <div><b>${active.length}</b><span>źródeł bezpośrednich</span></div>
        <div><b>${indirect.length}</b><span>źródeł pośrednich</span></div>
        <div><b>${list.filter((source) => source.mandatory).length}</b><span>źródeł obowiązkowych</span></div>
      </div>

      <div class="source-policy">
        <h2>${icon('shield')} Zasady weryfikacji</h2>
        <ul>
          <li><strong>Źródło główne:</strong> oficjalna strona organizatora lub instytucji (np. SCK Starogard, GOKiS Owidz, MOK Pelplin).</li>
          <li><strong>Źródło pośrednie:</strong> regionalny kalendarz (kociewie24.eu), gdy strona organizatora blokuje automatyczny dostęp. Oznaczamy to w danych.</li>
          <li><strong>Brak danych:</strong> jeśli organizator nie podaje godziny, ceny lub adresu, pole zostaje puste, a interfejs pokazuje „Sprawdź u organizatora”.</li>
          <li><strong>Zdjęcia:</strong> korzystamy z plakatów i zdjęć udostępnionych publicznie przez organizatorów oraz archiwum regionalnego; podpisujemy źródło.</li>
          <li><strong>Automatyczne zbieranie:</strong> kalendarze HTML, kanały iCal i RSS dostarczają kandydatów do prywatnej kolejki redakcyjnej; scraper nie publikuje wydarzeń samodzielnie.</li>
          <li><strong>Archiwizacja:</strong> wydarzenia przeszłe zostają w bazie ze statusem <code>past</code> i nie pojawiają się w kalendarzu bieżącym.</li>
          <li><strong>Poprawki:</strong> zgłoszenia przyjmujemy przez <a href="${link('/kontakt')}">formularz kontaktowy</a> lub GitHub Issues.</li>
        </ul>
      </div>

      <section aria-labelledby="activeSourcesTitle">
        <div class="section-head section-head--compact">
          <div class="section-head__text">
            <span class="eyebrow">Bezpośrednie</span>
            <h2 id="activeSourcesTitle">Źródła oficjalne</h2>
          </div>
        </div>
        <div class="source-list">${active.map((source) => sourceCard(source)).join('')}</div>
      </section>

      ${
        indirect.length
          ? `<section aria-labelledby="indirectSourcesTitle">
              <div class="section-head section-head--compact">
                <div class="section-head__text">
                  <span class="eyebrow">Ograniczone</span>
                  <h2 id="indirectSourcesTitle">Źródła pośrednie i wykluczone</h2>
                  <p>Te serwisy blokowały automatyczny dostęp (WAF/TLS) lub nie publikowały kalendarza w formie możliwej do odczytu. Ich wydarzenia trafiają do bazy przez kociewie24.eu, z wyraźnym oznaczeniem.</p>
                </div>
              </div>
              <div class="source-list">${indirect.map((source) => sourceCard(source)).join('')}</div>
            </section>`
          : ''
      }

      <aside class="callout">
        <div>
          <span class="eyebrow">Aktualizacja</span>
          <h2>Nowe wpisy trafiają do kolejki redakcyjnej</h2>
          <p>RSS i iCalendar można pobrać skryptem do prywatnej kolejki kandydatów. Redakcja sprawdza każde wydarzenie przed publikacją; baza witryny nie jest synchronizowana na żywo.</p>
        </div>
        <a class="btn btn--primary" href="${link('/admin')}">Instrukcja edycji ${icon('arrow-right')}</a>
      </aside>
    </div>`;

  setDocumentMeta({
    title: 'Źródła danych — KOCIEWIE LIVE',
    description: 'Katalog źródeł wydarzeń w Kociewiu: instytucje kultury, gminy i regionalne kalendarze. Zasady weryfikacji i oznaczania źródeł pośrednich.',
    canonical: `${getSiteUrl()}index.html#/zrodla`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Źródła danych portalu KOCIEWIE LIVE',
      url: `${getSiteUrl()}index.html#/zrodla`,
      inLanguage: 'pl-PL',
    },
  });
  refreshReveals(page);
  return undefined;
}
