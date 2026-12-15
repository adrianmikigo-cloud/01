/** KOCIEWIE LIVE — o portalu, regionie i zasadach danych. */

import { icon } from '../core/icons.js';
import { esc } from '../core/dom.js';
import { link, setDocumentMeta } from '../core/router.js';
import { getStats, getConfig, getSiteUrl, categories, sources } from '../core/data.js';
import { pageHead } from '../components/pagehead.js';
import { refreshReveals } from '../core/motion.js';

const FAQ = [
  {
    q: 'Skąd pochodzą wydarzenia?',
    a: 'Z oficjalnych kalendarzy instytucji kultury, gmin i organizatorów z Kociewia. Pełna lista znajduje się w katalogu źródeł. Każdy wpis ma pole sourceUrl prowadzące do oryginalnego ogłoszenia.',
  },
  {
    q: 'Czy dane są aktualne?',
    a: 'Baza jest migawką z 1 grudnia 2026. Każdy rekord ma datę weryfikacji (verifiedAt). Przed wyjściem na wydarzenie sprawdź stronę organizatora — godziny i ceny mogą się zmienić.',
  },
  {
    q: 'Czy portal sprzedaje bilety?',
    a: 'Nie. Jeśli organizator udostępnia link do biletów, przycisk prowadzi bezpośrednio do niego. Nie pośredniczymy w płatnościach i nie pobieramy prowizji.',
  },
  {
    q: 'Dlaczego niektóre wydarzenia nie mają ceny lub godziny?',
    a: 'Bo organizator ich nie podał. Nie uzupełniamy brakujących danych domysłami — w takim przypadku wyświetlamy „Sprawdź szczegóły u organizatora”.',
  },
  {
    q: 'Czy mogę zgłosić wydarzenie lub poprawkę?',
    a: 'Tak. Formularz kontaktowy przygotowuje zgłoszenie do wysłania przez GitHub Issues (portal jest statyczny, bez backendu). Możesz też otworzyć zgłoszenie bezpośrednio w repozytorium.',
  },
  {
    q: 'Czy portal działa w innych regionach?',
    a: 'Architektura jest regionalna: dane, kategorie, miejscowości i konfiguracja są rozdzielone. Nowy region wymaga podmiany plików danych i konfiguracji, bez zmian w kodzie widoków.',
  },
];

export function render(root, ctx) {
  const stats = getStats();
  const config = getConfig();
  const site = getSiteUrl();
  const page = document.createElement('div');
  page.className = 'view view--about';
  root.replaceChildren(page);

  page.innerHTML = `
    ${pageHead({
      eyebrow: 'O portalu',
      title: 'Kociewie widziane przez wydarzenia',
      lead: 'Regionalny, statyczny portal wydarzeń. Bez reklam, bez sprzedaży biletów, bez sztucznie uzupełnianego kalendarza — tylko wydarzenia potwierdzone w źródłach i link do oryginału.',
      breadcrumbs: [{ label: 'Start', route: '/' }, { label: 'O portalu', route: '/o-portalu' }],
      actions: `<a class="btn btn--primary" href="${link('/wydarzenia')}">Przeglądaj wydarzenia ${icon('arrow-right')}</a>`,
    })}
    <div class="container">
      <section class="about-intro">
        <div>
          <span class="eyebrow">Po co to robimy</span>
          <h2>Jeden kalendarz zamiast dziesięciu zakładek</h2>
          <p>W Kociewiu wydarzenia publikują gminy, domy kultury, szkoły, parafie, kluby sportowe i organizacje pozarządowe. Informacje są rozproszone po stronach i Facebooku. Ten portal zbiera je w jednym miejscu, porządkuje i pokazuje — bez przejmowania treści organizatorów.</p>
          <p>Portal jest statyczny: działa na GitHub Pages, nie ma bazy danych ani logowania. Dzięki temu jest szybki, tani w utrzymaniu i odporny na awarie. Ceną jest ręczna aktualizacja danych — pokazujemy ją otwarcie w sekcji <a href="${link('/admin')}">jak edytować dane</a>.</p>
        </div>
        <div class="about-numbers">
          <div><b>${stats.upcoming}</b><span>nadchodzących wydarzeń</span></div>
          <div><b>${stats.locations}</b><span>miejscowości</span></div>
          <div><b>${categories().length}</b><span>kategorii</span></div>
          <div><b>${sources().length}</b><span>źródeł</span></div>
        </div>
      </section>

      <section class="about-grid">
        <article class="feature-card">
          <span class="feature-card__icon">${icon('database')}</span>
          <h3>Dane, nie domysły</h3>
          <p>Każdy rekord ma źródło, datę kontroli i notatkę o ewentualnych niepewnościach. Braki oznaczamy wprost, zamiast wypełniać je przykładowymi wartościami.</p>
        </article>
        <article class="feature-card">
          <span class="feature-card__icon">${icon('layers')}</span>
          <h3>10 układów, 7 motywów</h3>
          <p>Ten sam zestaw wydarzeń można oglądać w dziesięciu kompozycjach i siedmiu paletach. Dwa układy mają slider z pięcioma stylami, w tym nową, wyśrodkowaną scenę. Ustawienie zapisuje się w przeglądarce.</p>
        </article>
        <article class="feature-card">
          <span class="feature-card__icon">${icon('map')}</span>
          <h3>Mapa z potwierdzonymi punktami</h3>
          <p>Znaczniki powstają wyłącznie ze współrzędnych zapisanych w bazie. Wydarzenie bez współrzędnych nie dostaje „przybliżonego” punktu na mapie.</p>
        </article>
        <article class="feature-card">
          <span class="feature-card__icon">${icon('zap')}</span>
          <h3>Bez backendu</h3>
          <p>Wyszukiwarka, filtry i kalendarz działają w przeglądarce. Ulubione i szkice zapisują się lokalnie (localStorage), nie na serwerze.</p>
        </article>
      </section>

      <section class="region-block" aria-labelledby="regionTitle">
        <div class="section-head">
          <div class="section-head__text">
            <span class="eyebrow">Region</span>
            <h2 id="regionTitle">Kociewie — między Wisłą a Borami Tucholskimi</h2>
            <p>Region etnograficzno-kulturowy w północnej Polsce, obejmujący powiaty starogardzki, tczewski i część świeckiego. Portal uwzględnia miejscowości z tych powiatów, m.in. Starogard Gdański, Tczew, Pelplin, Gniew, Skarszewy, Zblewo, Skórcz, Czarną Wodę, Owidz i Stara Kiszewa.</p>
          </div>
        </div>
        <div class="region-facts">
          <div><b>Stolica regionu</b><span>Starogard Gdański</span></div>
          <div><b>Ważne miasta</b><span>Tczew, Pelplin, Gniew</span></div>
          <div><b>Rzeki</b><span>Wierzyca, Wda, Wisła</span></div>
          <div><b>Kuchnia</b><span>m.in. zupa z gęsi, wątróbka z jabłkami</span></div>
        </div>
      </section>

      <section class="faq" aria-labelledby="faqTitle">
        <div class="section-head">
          <div class="section-head__text">
            <span class="eyebrow">FAQ</span>
            <h2 id="faqTitle">Najczęstsze pytania</h2>
          </div>
        </div>
        ${FAQ.map(
          (item) => `<details>
            <summary>${esc(item.q)} ${icon('chevron-down')}</summary>
            <p>${esc(item.a)}</p>
          </details>`,
        ).join('')}
      </section>

      <aside class="callout" id="dane">
        <div>
          <span class="eyebrow">Przejrzystość</span>
          <h2>Wersja demonstracyjna danych</h2>
          <p>Baza zawiera ${stats.upcoming} nadchodzących i trwających wydarzeń (migawka: ${esc(config.dataUpdatedAt || '2026-12-15')}). Treści i grafiki są odświeżane z oryginalnych stron wydarzeń, a nowe propozycje publikowane po akceptacji redakcyjnej. Zakończone wydarzenia są usuwane z aktywnego katalogu.</p>
        </div>
        <div class="callout__actions">
          <a class="btn btn--outline" href="${link('/zrodla')}">Źródła danych</a>
          <a class="btn btn--ghost" href="${esc(config.issuesUrl || site)}" target="_blank" rel="noopener noreferrer">Zgłoś błąd ${icon('external')}</a>
        </div>
      </aside>
    </div>`;

  setDocumentMeta({
    title: 'O portalu — KOCIEWIE LIVE',
    description: 'Regionalny portal wydarzeń Kociewia: zasady danych, źródła, architektura statyczna, osiem układów i siedem motywów.',
    canonical: `${site}index.html#/o-portalu`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      name: 'O portalu KOCIEWIE LIVE',
      url: `${site}index.html#/o-portalu`,
      inLanguage: 'pl-PL',
      about: { '@type': 'Thing', name: 'Kociewie' },
    },
  });
  refreshReveals(page);
  return undefined;
}
