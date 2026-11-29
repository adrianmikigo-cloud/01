import React from 'react';
import { notFound } from 'next/navigation';

const INFO_PAGES: Record<string, { title: string; lead: string; paragraphs: string[] }> = {
  'o-nas': {
    title: 'O PriceRadar.pl i metodologii weryfikacji cen',
    lead: 'Tworzymy przejrzystą polską porównywarkę cen opartą o twardą weryfikację świeżości feedów oraz historię zmian cen.',
    paragraphs: [
      'W przeciwieństwie do tradycyjnych katalogów reklamowych, w PriceRadar.pl domyślne sortowanie według najniższej ceny lub najniższego kosztu z dostawą nigdy nie zależy od wysokości prowizji afiliacyjnej sklepu.',
      'Każda oferta starsza niż 24 godziny od ostatniego potwierdzonego importu XML/CSV/JSON otrzymuje status STALE i zostaje wyłączona z bieżącego rankingu, aby nie wprowadzać kupujących w błąd nieaktualną ceną.',
      'Wszystkie rekordy oznaczone etykietą [DEMO] w bieżącej instancji stanowią zestaw demonstracyjny prezentujący pełną architekturę bazy PostgreSQL, silnika dopasowań EAN/MPN oraz wykresów historii cen.'
    ]
  },
  afiliacja: {
    title: 'Informacje o linkach afiliacyjnych i oznaczeniach reklamowych',
    lead: 'Pełna zgodność z wytycznymi UOKiK oraz dyrektywą Omnibus dotyczącą transparentności handlu elektronicznego.',
    paragraphs: [
      'Przyciski „Idź do sklepu” prowadzą przez centralny bezpieczny moduł przekierowań /go/{offerId}. Po przejściu i dokonaniu zakupu w sklepie partnerskim serwis PriceRadar.pl może otrzymać prowizję partnerską (np. za pośrednictwem sieci Awin, webePartners lub bezpośrednich programów sklepów).',
      'Korzystanie z linków afiliacyjnych nigdy nie podnosi ceny produktu dla kupującego.',
      'Bez aktywnych kluczy API w zmiennych środowiskowych (.env) adaptery sieci zewnętrznych pozostają w uczciwym statusie oczekiwania na autoryzację (PENDING_AUTH) i nie generują fikcyjnych prowizji.'
    ]
  },
  'polityka-prywatnosci': {
    title: 'Polityka prywatności, pliki cookies i RODO',
    lead: 'Minimalizacja przetwarzanych danych osobowych zgodnie z Rozporządzeniem Parlamentu Europejskiego i Rady (UE) 2016/679 (RODO).',
    paragraphs: [
      'Przechowujemy wyłącznie dane niezbędne do świadczenia zamówionych funkcji: zaszyfrowane hasła (scrypt + losowa sól) dla kont użytkowników, adresy e-mail powiązane z zamówionymi alertami cenowymi (PRICE_ALERTS) oraz anonimowe identyfikatory sesji w tabeli CLICK_EVENTS.',
      'Użytkownik ma prawo dostępu do swoich danych, ich sprostowania, usunięcia oraz wycofania zgody na alerty cenowe w dowolnym momencie.',
      'Klucze API, sekrety sesji oraz poświadczenia bazodanowe są izolowane wyłącznie po stronie serwera i nigdy nie trafiają do kodu przeglądarki.'
    ]
  },
  regulamin: {
    title: 'Regulamin świadczenia usług drogą elektroniczną',
    lead: 'Zasady korzystania z porównywarki cen, alertów cenowych oraz zgłaszania rozbieżności w ofertach.',
    paragraphs: [
      'Serwis PriceRadar.pl prezentuje informacje o cenach i dostępności towarów na podstawie automatycznych plików produktowych (XML, CSV, JSON) przekazywanych przez sklepy internetowe. Wiążąca umowa sprzedaży zawierana jest zawsze bezpośrednio na stronie wybranego sklepu.',
      'W przypadku zauważenia rozbieżności pomiędzy ceną w porównywarce a ceną w sklepie, użytkownik może skorzystać z przycisku „Zgłoś błąd” przy ofercie — zgłoszenie trafia natychmiast do dziennika audytowego administratora.'
    ]
  },
  wspolpraca: {
    title: 'Integracja sklepu internetowego z PriceRadar (XML / CSV / JSON)',
    lead: 'Automatyczny import katalogu, obsługa kodów EAN/GTIN i MPN oraz rozliczenia CPS/CPC.',
    paragraphs: [
      'Nasz worker importowy obsługuje standardowe pliki XML (schemat Ceneo/webePartners, Awin Datafeed oraz Google Merchant RSS), pliki CSV rozdzielane średnikiem oraz strumienie JSON.',
      'Aby zintegrować sklep produkcyjny, przekaż adres HTTPS feedu produktowego — system automatycznie sprawdza sumy kontrolne SHA-256, normalizuje stawki dostawy i aktualizuje historię cen co 6 godzin.'
    ]
  },
  kontakt: {
    title: 'Kontakt z zespołem PriceRadar.pl',
    lead: 'Masz pytania dotyczące integracji feedów, alertów cenowych lub zgłoszeń ofert?',
    paragraphs: [
      'Redakcja i dział integracji katalogu: kontakt@demo.priceradar.pl (środowisko demonstracyjne projektu www17).',
      'Inspektor Ochrony Danych (RODO): iod@demo.priceradar.pl.'
    ]
  }
};

export default async function StaticInfoPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const page = INFO_PAGES[slug];
  if (!page) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <article className="rounded-3xl border border-slate-200 bg-white p-8">
        <h1 className="text-2xl font-extrabold text-slate-950 sm:text-3xl">{page.title}</h1>
        <p className="mt-3 text-sm font-semibold text-blue-800">{page.lead}</p>
        <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-700">
          {page.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </article>
    </div>
  );
}
