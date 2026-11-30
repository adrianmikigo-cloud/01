import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  TrendingDown,
  BarChart3,
  Clock,
  Award,
  Sparkles,
  Store,
  ArrowRight,
  Search,
  Filter,
  SearchX,
  RotateCcw,
  ChevronRight,
  Barcode,
  Cpu,
  Star,
  MessageSquare,
  FolderOpen,
  SlidersHorizontal,
  Lock,
  CheckCircle2,
  ArrowLeft,
  Shield
} from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer, CookieConsentBanner } from '@/components/layout/Footer';
import { SearchAutocomplete } from '@/components/search/SearchAutocomplete';
import { ProductCard } from '@/components/catalog/ProductCard';
import { OfferComparisonTable } from '@/components/product/OfferComparisonTable';
import { PriceHistoryChart } from '@/components/product/PriceHistoryChart';
import { ProductInteractiveActions } from '@/components/product/ProductInteractiveActions';
import { AdminConsole, type AdminSnapshotData } from '@/components/admin/AdminConsole';
import FavoritesAndAlertsPage from '@/app/ulubione/page';
import CompareProductsPage from '@/app/porownaj/page';
import AuthLoginPage from '@/app/logowanie/page';
import { formatDateTimePl, formatPln } from '@/lib/format';
import { getCurrentRoute, navigateSpa } from './routerState';
import { getSpaState, searchSpaProducts } from './browserApiEngine';
import type { ProductSummaryCard } from '@/types/domain';

const INFO_PAGES: Record<string, { title: string; lead: string; paragraphs: string[] }> = {
  'o-nas': {
    title: 'O PriceRadar.pl i metodologii weryfikacji cen',
    lead: 'Tworzymy przejrzystą polską porównywarkę cen opartą o twardą weryfikację świeżości feedów oraz historię zmian cen.',
    paragraphs: [
      'W przeciwieństwie do tradycyjnych katalogów reklamowych, w PriceRadar.pl domyślne sortowanie według najniższej ceny lub najniższego kosztu z dostawą nigdy nie zależy od wysokości prowizji afiliacyjnej sklepu.',
      'Każda oferta starsza niż 24 godziny od ostatniego potwierdzonego importu XML/CSV/JSON otrzymuje status STALE i zostaje wyłączona z bieżącego rankingu.',
      'Wszystkie rekordy oznaczone etykietą [DEMO] stanowią zestaw demonstracyjny wyeksportowany z bazy PostgreSQL 17 projektu www17.'
    ]
  },
  afiliacja: {
    title: 'Informacje o linkach afiliacyjnych i oznaczeniach reklamowych',
    lead: 'Pełna zgodność z wytycznymi UOKiK oraz dyrektywą Omnibus dotyczącą transparentności handlu elektronicznego.',
    paragraphs: [
      'Przyciski „Idź do sklepu” prowadzą przez centralny bezpieczny moduł przekierowań /go/{offerId}. Po przejściu serwis może otrzymać prowizję partnerską (Awin, webePartners, Ceneo Partner).',
      'Bez aktywnych kluczy API w zmiennych środowiskowych adaptery pozostają w uczciwym statusie oczekiwania na autoryzację (PENDING_AUTHORIZATION) i nie generują fikcyjnych prowizji.'
    ]
  },
  'polityka-prywatnosci': {
    title: 'Polityka prywatności, pliki cookies i RODO',
    lead: 'Minimalizacja przetwarzanych danych osobowych zgodnie z RODO.',
    paragraphs: [
      'Przechowujemy wyłącznie dane niezbędne do świadczenia zamówionych funkcji: zaszyfrowane hasła (scrypt + sól), adresy e-mail powiązane z alertami cenowymi oraz anonimowe identyfikatory sesji w CLICK_EVENTS.',
      'Klucze API, sekrety sesji oraz poświadczenia bazodanowe nigdy nie trafiają do kodu przeglądarki.'
    ]
  },
  regulamin: {
    title: 'Regulamin świadczenia usług drogą elektroniczną',
    lead: 'Zasady korzystania z porównywarki cen, alertów cenowych oraz zgłaszania rozbieżności w ofertach.',
    paragraphs: [
      'Serwis prezentuje informacje o cenach i dostępności towarów na podstawie automatycznych plików produktowych (XML, CSV, JSON). Wiążąca umowa sprzedaży zawierana jest zawsze bezpośrednio na stronie sklepu.'
    ]
  },
  wspolpraca: {
    title: 'Integracja sklepu internetowego z PriceRadar (XML / CSV / JSON)',
    lead: 'Automatyczny import katalogu, obsługa kodów EAN/GTIN i MPN oraz rozliczenia CPS/CPC.',
    paragraphs: [
      'Worker importowy obsługuje standardowe pliki XML (Ceneo/webePartners, Awin Datafeed, Google Merchant RSS), pliki CSV oraz JSON.'
    ]
  },
  kontakt: {
    title: 'Kontakt z zespołem PriceRadar.pl',
    lead: 'Masz pytania dotyczące integracji feedów, alertów cenowych lub zgłoszeń ofert?',
    paragraphs: [
      'Redakcja i dział integracji katalogu: kontakt@demo.priceradar.pl (środowisko demonstracyjne projektu www17).'
    ]
  }
};

export function SpaApp() {
  const [route, setRoute] = useState(() => getCurrentRoute());
  const [, setTick] = useState(0);

  useEffect(() => {
    const sync = () => {
      setRoute(getCurrentRoute());
      setTick((t) => t + 1);
    };
    window.addEventListener('hashchange', sync);
    window.addEventListener('priceradar-spa-route', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('priceradar-spa-route', sync);
    };
  }, []);

  const st = getSpaState();
  const { pathname, searchParams } = route;

  const renderPage = () => {
    // 1. HOME PAGE (/)
    if (pathname === '/' || pathname === '') {
      const home = st.home as {
        mostSearchedQueries: string[];
        biggestDrops: ProductSummaryCard[];
        popularProducts: ProductSummaryCard[];
        historicalLowProducts: ProductSummaryCard[];
        recentlyAddedOffers: Array<{
          productName: string;
          productSlug: string;
          storeName: string;
          price: number;
          updatedAt: string;
        }>;
        featuredStores: Array<{
          id: string;
          name: string;
          logoText: string;
          rating: number;
          activeOfferCount: number;
        }>;
      };

      return (
        <div className="space-y-14 pb-10">
          <section className="border-b border-slate-200 bg-gradient-to-b from-white via-slate-50 to-slate-100/70 pt-10 pb-12">
            <div className="mx-auto max-w-7xl px-4">
              <div className="mx-auto max-w-3xl text-center">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-bold text-blue-800">
                  <ShieldCheck className="h-4 w-4 text-blue-700" />
                  <span>Weryfikacja świeżości feedów co 6h · Historia cen z 12 miesięcy [DEMO]</span>
                </div>
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">
                  Sprawdź, czy promocja jest <span className="text-blue-700">naprawdę okazją</span>.
                </h1>
                <p className="mt-3.5 text-sm leading-relaxed text-slate-600 sm:text-base">
                  Wyszukaj po nazwie, modelu, kodzie <strong>EAN</strong> lub <strong>MPN</strong>. Porównujemy całkowity koszt z dostawą i odfiltrowujemy nieaktualne oferty sprzed wielu dni.
                </p>
                <div className="mt-7 text-left">
                  <SearchAutocomplete large />
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-500">
                    <Search className="h-3.5 w-3.5" /> Najczęściej szukane:
                  </span>
                  {home.mostSearchedQueries.map((q) => (
                    <Link
                      key={q}
                      href={`/szukaj?q=${encodeURIComponent(q)}`}
                      className="rounded-full border border-slate-200 bg-white px-3 py-1 font-medium text-slate-700 hover:border-blue-400 hover:text-blue-700"
                    >
                      {q}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="mt-10 grid gap-3 sm:grid-cols-3">
                <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                  <BarChart3 className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" />
                  <div>
                    <h2 className="text-xs font-bold text-slate-900">Prawdziwa historia PRICE_HISTORY</h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Wykres 7d / 30d / 90d / 6m / 12m pokazuje realne minimum i maksimum przed zakupem.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <div>
                    <h2 className="text-xs font-bold text-slate-900">Kontrola aktualności cen</h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Oferty starsze niż 24h otrzymują status STALE i nie zaniżają sztucznie ceny minimalnej.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                  <Award className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
                  <div>
                    <h2 className="text-xs font-bold text-slate-900">Koszt całkowity z dostawą</h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Sortuj oferty po cenie samego towaru lub po pełnej kwocie z przesyłką kurierską.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <div className="mx-auto max-w-7xl space-y-14 px-4">
            <section>
              <div className="mb-5 flex items-end justify-between">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">
                    Kategorie katalogu ({st.tree.roots.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Dynamiczne drzewo kategorii i podkategorii z bazy PostgreSQL 17
                  </p>
                </div>
                <Link href="/szukaj" className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:underline">
                  Pełny katalog <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {st.tree.roots.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/kategoria/${cat.slug}`}
                    className="pr-card flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-3.5"
                  >
                    <span className="text-sm font-bold text-slate-900">{cat.name}</span>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                      <span>{cat.children.length > 0 ? `${cat.children.length} podkat.` : 'Kategoria główna'}</span>
                      {cat.productCount > 0 && (
                        <span className="mono-code rounded bg-blue-50 px-1.5 py-0.5 font-bold text-blue-700">
                          {cat.productCount}
                        </span>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </section>

            <section>
              <div className="mb-5 flex items-end justify-between">
                <div className="flex items-center gap-2">
                  <TrendingDown className="h-5 w-5 text-emerald-600" />
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900">Największe zweryfikowane spadki cen</h2>
                    <p className="text-xs text-slate-500">Porównanie bieżącej oferty z historią cen</p>
                  </div>
                </div>
                <Link href="/szukaj?sort=biggest_drop" className="text-xs font-bold text-blue-700 hover:underline">
                  Zobacz wszystkie promocje →
                </Link>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {home.biggestDrops.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </section>

            <section>
              <div className="mb-5 flex items-end justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-blue-700" />
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900">Najpopularniejsze produkty w Polsce</h2>
                    <p className="text-xs text-slate-500">Najczęściej porównywane modele elektroniki, AGD, foto i narzędzi</p>
                  </div>
                </div>
                <Link href="/szukaj?sort=popularity" className="text-xs font-bold text-blue-700 hover:underline">
                  Ranking popularności →
                </Link>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {home.popularProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </section>

            {home.historicalLowProducts.length > 0 && (
              <section className="rounded-3xl border border-blue-200 bg-gradient-to-br from-blue-50/80 via-white to-emerald-50/50 p-6">
                <div className="mb-5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-blue-700 px-2.5 py-0.5 text-[11px] font-bold text-white">
                    <Award className="h-3 w-3" /> Rekordowo niska cena z 12 miesięcy
                  </span>
                  <h2 className="mt-2 text-xl font-extrabold text-slate-900">
                    Produkty w pobliżu historycznego minimum cenowego
                  </h2>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {home.historicalLowProducts.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              </section>
            )}

            <div className="grid gap-8 lg:grid-cols-12">
              <section className="lg:col-span-7">
                <h2 className="mb-4 text-lg font-extrabold text-slate-900">
                  Ostatnio zaktualizowane oferty z feedów XML/CSV/JSON
                </h2>
                <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
                  {home.recentlyAddedOffers.map((ro, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                      <div className="min-w-0">
                        <Link href={`/produkt/${ro.productSlug}`} className="block truncate font-bold text-slate-900 hover:text-blue-700">
                          {ro.productName}
                        </Link>
                        <span className="text-slate-500">
                          Sklep: <strong>{ro.storeName}</strong> · odczyt {formatDateTimePl(ro.updatedAt)}
                        </span>
                      </div>
                      <span className="tabular-price shrink-0 text-sm font-extrabold text-emerald-700">
                        {formatPln(ro.price)}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="lg:col-span-5">
                <h2 className="mb-4 flex items-center gap-2 text-lg font-extrabold text-slate-900">
                  <Store className="h-5 w-5 text-slate-700" /> Zweryfikowane sklepy w systemie [DEMO]
                </h2>
                <div className="grid grid-cols-2 gap-3">
                  {home.featuredStores.map((s) => (
                    <div key={s.id} className="rounded-2xl border border-slate-200 bg-white p-3.5">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 font-mono text-xs font-bold text-white">
                          {s.logoText}
                        </span>
                        <div>
                          <strong className="block text-xs text-slate-900">{s.name}</strong>
                          <span className="text-[11px] text-slate-500">
                            ★ {s.rating.toFixed(1)} · {s.activeOfferCount} ofert
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </div>
      );
    }

    // 2. SEARCH PAGE (/szukaj)
    if (pathname === '/szukaj') {
      const result = searchSpaProducts(searchParams);
      const q = searchParams.get('q') || '';
      const categorySlug = searchParams.get('category') || '';
      const brandSlug = searchParams.get('brand') || '';
      const minPrice = searchParams.get('minPrice') || '';
      const maxPrice = searchParams.get('maxPrice') || '';
      const freeShipping = searchParams.get('freeShipping') === '1';
      const sort = searchParams.get('sort') || (q ? 'relevance' : 'popularity');

      const submitFilters = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const nextSp = new URLSearchParams();
        for (const [k, v] of fd.entries()) {
          if (String(v).trim()) nextSp.set(k, String(v).trim());
        }
        navigateSpa(`/szukaj?${nextSp.toString()}`);
      };

      return (
        <div className="mx-auto max-w-7xl px-4 py-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                {q ? `Wyniki wyszukiwania: „${q}”` : 'Katalog produktów i ofert'}
              </h1>
              <p className="mt-1 text-xs text-slate-500">
                Znaleziono <strong>{result.total}</strong> dopasowanych produktów (obsługa kodów EAN, MPN, wariantów i literówek).
              </p>
            </div>
            {(q || categorySlug || brandSlug || minPrice || maxPrice || freeShipping) && (
              <Link
                href="/szukaj"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Wyczyść filtry
              </Link>
            )}
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <aside className="lg:col-span-3">
              <form
                key={searchParams.toString()}
                onSubmit={submitFilters}
                className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3 text-sm font-extrabold text-slate-900">
                  <Filter className="h-4 w-4 text-blue-700" /> Filtry i sortowanie
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Fraza / EAN / MPN</label>
                  <input name="q" defaultValue={q} placeholder="np. S25, OLED, 88060..." className="h-10 w-full rounded-xl border border-slate-300 px-3 text-xs" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Sortuj według</label>
                  <select name="sort" defaultValue={sort} className="h-10 w-full rounded-xl border border-slate-300 px-3 text-xs font-semibold">
                    <option value="relevance">Najtrafniejsze dopasowanie</option>
                    <option value="popularity">Największa popularność</option>
                    <option value="price_asc">Cena: od najniższej</option>
                    <option value="price_desc">Cena: od najwyższej</option>
                    <option value="biggest_drop">Największa obniżka (%)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Kategoria</label>
                  <select name="category" defaultValue={categorySlug} className="h-10 w-full rounded-xl border border-slate-300 px-3 text-xs">
                    <option value="">Wszystkie kategorie</option>
                    {st.tree.allFlat.filter((c) => c.productCount > 0).map((c) => (
                      <option key={c.slug} value={c.slug}>{c.name} ({c.productCount})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Marka</label>
                  <select name="brand" defaultValue={brandSlug} className="h-10 w-full rounded-xl border border-slate-300 px-3 text-xs">
                    <option value="">Wszystkie marki</option>
                    {result.availableBrands.map((b) => (
                      <option key={b.slug} value={b.slug}>{b.name} ({b.count})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <span className="mb-1 block text-xs font-bold text-slate-700">Zakres ceny (PLN)</span>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="number" name="minPrice" defaultValue={minPrice} placeholder="Od zł" className="h-10 rounded-xl border border-slate-300 px-3 text-xs" />
                    <input type="number" name="maxPrice" defaultValue={maxPrice} placeholder="Do zł" className="h-10 rounded-xl border border-slate-300 px-3 text-xs" />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <input type="checkbox" name="freeShipping" value="1" defaultChecked={freeShipping} className="h-4 w-4 rounded" />
                  Tylko z darmową dostawą (0 zł)
                </label>
                <button type="submit" className="pr-btn w-full rounded-xl bg-blue-700 py-2.5 text-xs font-bold text-white hover:bg-blue-800">
                  Zastosuj filtry
                </button>
              </form>
            </aside>

            <div className="lg:col-span-9">
              {result.items.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
                  <SearchX className="mx-auto h-12 w-12 text-slate-400" />
                  <h2 className="mt-3 text-lg font-extrabold text-slate-900">Nie znaleziono produktów spełniających kryteria</h2>
                  <Link href="/szukaj" className="pr-btn mt-5 inline-flex rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white">
                    Pokaż wszystkie produkty
                  </Link>
                </div>
              ) : (
                <>
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {result.items.map((item) => (
                      <ProductCard key={item.id} product={item} />
                    ))}
                  </div>
                  {result.totalPages > 1 && (
                    <nav className="mt-8 flex items-center justify-center gap-2">
                      {Array.from({ length: result.totalPages }, (_, i) => i + 1).map((pNum) => {
                        const pSp = new URLSearchParams(searchParams);
                        pSp.set('page', String(pNum));
                        return (
                          <Link
                            key={pNum}
                            href={`/szukaj?${pSp.toString()}`}
                            className={`pr-btn flex h-10 w-10 items-center justify-center rounded-xl text-xs font-bold ${
                              pNum === result.page ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-700'
                            }`}
                          >
                            {pNum}
                          </Link>
                        );
                      })}
                    </nav>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      );
    }

    // 3. PRODUCT DETAIL (/produkt/[slug])
    const prodMatch = pathname.match(/^\/produkt\/([^/]+)$/);
    if (prodMatch) {
      const slug = decodeURIComponent(prodMatch[1]);
      const prod = st.detailsBySlug[slug];
      if (!prod) {
        return <div className="p-16 text-center text-sm font-bold">Produkt nie został znaleziony.</div>;
      }

      return (
        <div className="mx-auto max-w-7xl space-y-10 px-4 py-8">
          <nav className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
            <Link href="/" className="hover:text-blue-700">Strona główna</Link>
            {prod.breadcrumbs.map((bc) => (
              <React.Fragment key={bc.slug}>
                <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                <Link href={`/kategoria/${bc.slug}`} className="hover:text-blue-700">{bc.name}</Link>
              </React.Fragment>
            ))}
            <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            <span className="font-semibold text-slate-800">{prod.name}</span>
          </nav>

          <div className="grid gap-8 rounded-3xl border border-slate-200 bg-white p-6 lg:grid-cols-12">
            <div className="flex items-center justify-center rounded-2xl bg-slate-50 p-6 lg:col-span-5">
              <img src={prod.imageUrl} alt={prod.name} className="max-h-96 w-auto rounded-xl object-contain" />
            </div>

            <div className="flex flex-col justify-between space-y-5 lg:col-span-7">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <Link href={`/marka/${prod.brandSlug}`} className="rounded-lg bg-blue-50 px-2.5 py-1 font-bold text-blue-800 hover:bg-blue-100">
                    {prod.brandName}
                  </Link>
                  {prod.ean && (
                    <span className="mono-code inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-slate-700">
                      <Barcode className="h-3.5 w-3.5 text-slate-500" /> EAN: {prod.ean}
                    </span>
                  )}
                  {prod.mpn && (
                    <span className="mono-code inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-slate-700">
                      <Cpu className="h-3.5 w-3.5 text-slate-500" /> MPN: {prod.mpn}
                    </span>
                  )}
                  <span className="mono-code rounded-lg border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                    DANE DEMO
                  </span>
                </div>

                <h1 className="text-2xl font-extrabold leading-tight text-slate-950 sm:text-3xl">{prod.name}</h1>

                <div className="flex items-center gap-3 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1 font-bold text-slate-900">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    {prod.avgRating.toFixed(1)} / 5
                  </span>
                  <span>({prod.reviewCount} opinii)</span>
                  <span>·</span>
                  <span>Model: <strong>{prod.model}</strong></span>
                </div>

                <p className="text-sm leading-relaxed text-slate-600">{prod.description}</p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:flex sm:items-center sm:justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-500">
                    Zakres aktualnych zweryfikowanych cen ({prod.offerCount} ofert):
                  </span>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="tabular-price text-2xl font-extrabold text-blue-700 sm:text-3xl">
                      {formatPln(prod.lowestPrice)}
                    </span>
                    {prod.highestPrice !== null && prod.highestPrice !== prod.lowestPrice && (
                      <span className="tabular-price text-sm font-semibold text-slate-500">
                        — do {formatPln(prod.highestPrice)}
                      </span>
                    )}
                  </div>
                  {prod.lowestTotalCost !== null && (
                    <span className="tabular-price mt-0.5 block text-xs font-semibold text-emerald-700">
                      Najniższy koszt z dostawą: {formatPln(prod.lowestTotalCost)}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => document.getElementById('sekcja-oferty-naglowek')?.scrollIntoView({ behavior: 'smooth' })}
                  className="pr-btn mt-3 inline-flex rounded-xl bg-slate-900 px-5 py-3 text-xs font-bold text-white hover:bg-blue-700 sm:mt-0"
                >
                  Porównaj {prod.offerCount} ofert sklepów ↓
                </button>
              </div>

              <ProductInteractiveActions
                productId={prod.id}
                slug={prod.slug}
                lowestPrice={prod.lowestPrice}
                defaultEmail={st.currentUser?.email}
              />
            </div>
          </div>

          <OfferComparisonTable offers={prod.offers} productSlug={prod.slug} />

          <PriceHistoryChart key={prod.slug} slug={prod.slug} initialHistory={prod.initialHistory} />

          <div className="grid gap-8 lg:grid-cols-12">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
              <h2 className="text-lg font-extrabold text-slate-900">Specyfikacja techniczna</h2>
              <dl className="mt-4 divide-y divide-slate-100 text-sm">
                <div className="grid grid-cols-2 py-2.5">
                  <dt className="font-medium text-slate-500">Producent</dt>
                  <dd className="font-semibold text-slate-900">{prod.brandName}</dd>
                </div>
                <div className="grid grid-cols-2 py-2.5">
                  <dt className="font-medium text-slate-500">Kod producenta (MPN)</dt>
                  <dd className="mono-code font-semibold text-slate-900">{prod.mpn || prod.model}</dd>
                </div>
                {prod.ean && (
                  <div className="grid grid-cols-2 py-2.5">
                    <dt className="font-medium text-slate-500">Kod EAN / GTIN</dt>
                    <dd className="mono-code font-semibold text-slate-900">{prod.ean}</dd>
                  </div>
                )}
                {Object.entries(prod.specs).map(([key, val]) => (
                  <div key={key} className="grid grid-cols-2 py-2.5">
                    <dt className="font-medium text-slate-500">{key}</dt>
                    <dd className="font-semibold text-slate-900">{val}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
                <MessageSquare className="h-5 w-5 text-blue-700" /> Opinie użytkowników ({prod.reviews.length})
              </h2>
              {prod.reviews.length === 0 ? (
                <p className="mt-4 text-xs text-slate-500">Średnia nota katalogowa: {prod.avgRating.toFixed(1)}/5.</p>
              ) : (
                <div className="mt-4 space-y-4">
                  {prod.reviews.map((rev) => (
                    <article key={rev.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-xs">
                      <div className="flex items-center justify-between">
                        <strong className="text-slate-900">{rev.authorName}</strong>
                        <span className="font-bold text-amber-600">{'★'.repeat(rev.rating)}</span>
                      </div>
                      <p className="mt-1.5 leading-relaxed text-slate-700">{rev.body}</p>
                      <span className="mt-2 block text-[10px] text-slate-400">
                        {formatDateTimePl(rev.createdAt)} · Zweryfikowana opinia [DEMO]
                      </span>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      );
    }

    // 4. CATEGORY (/kategoria/[slug])
    const catMatch = pathname.match(/^\/kategoria\/([^/]+)$/);
    if (catMatch) {
      const slug = decodeURIComponent(catMatch[1]);
      const cat = st.tree.allFlat.find((c) => c.slug === slug);
      if (!cat) return <div className="p-16 text-center text-sm font-bold">Nie znaleziono kategorii.</div>;
      const subs = st.tree.allFlat.filter((c) => c.parentId === cat.id);
      const validSlugs = new Set([cat.slug, ...subs.map((s) => s.slug)]);
      const prods = st.summaries.filter((p) => validSlugs.has(p.categorySlug));
      const attrKeys = Array.from(new Set(prods.flatMap((p) => Object.keys(p.specs)))).slice(0, 6);

      return (
        <div className="mx-auto max-w-7xl space-y-8 px-4 py-8">
          <header className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700">
              <FolderOpen className="h-4 w-4" /> Kategoria dynamiczna z bazy PostgreSQL
            </div>
            <h1 className="mt-2 text-2xl font-extrabold text-slate-950 sm:text-3xl">{cat.name}</h1>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">{cat.description}</p>
            {subs.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-500">Podkategorie:</span>
                {subs.map((sub) => (
                  <Link
                    key={sub.id}
                    href={`/kategoria/${sub.slug}`}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-bold text-slate-800 hover:border-blue-400"
                  >
                    {sub.name} ({sub.productCount})
                  </Link>
                ))}
              </div>
            )}
            {attrKeys.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
                <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
                <span>Parametry w tej kategorii:</span>
                {attrKeys.map((k) => (
                  <span key={k} className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">{k}</span>
                ))}
              </div>
            )}
          </header>

          {prods.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <h2 className="text-base font-bold text-slate-900">Kategoria gotowa na import ofert XML / CSV / JSON</h2>
              <Link href="/szukaj" className="pr-btn mt-4 inline-flex rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white">
                Przejdź do aktywnych produktów
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {prods.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      );
    }

    // 5. BRAND (/marka/[slug])
    const brandMatch = pathname.match(/^\/marka\/([^/]+)$/);
    if (brandMatch) {
      const bSlug = decodeURIComponent(brandMatch[1]);
      const prods = st.summaries.filter((p) => p.brandSlug === bSlug);
      const brandName = prods[0]?.brandName || bSlug.toUpperCase();
      return (
        <div className="mx-auto max-w-7xl space-y-8 px-4 py-8">
          <header className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700">Katalog producenta</span>
            <h1 className="mt-1 text-3xl font-extrabold text-slate-950">{brandName}</h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              Porównanie aktualnych ofert sklepów i historii cen dla oryginalnych produktów marki {brandName}.
            </p>
          </header>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {prods.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      );
    }

    // 6. FAVORITES & ALERTS (/ulubione)
    if (pathname === '/ulubione') return <FavoritesAndAlertsPage />;

    // 7. SIDE-BY-SIDE COMPARE (/porownaj)
    if (pathname === '/porownaj') return <CompareProductsPage />;

    // 8. AUTH LOGIN (/logowanie)
    if (pathname === '/logowanie') return <AuthLoginPage />;

    // 9. ADMIN PANEL (/admin)
    if (pathname === '/admin') {
      if (!st.currentUser || st.currentUser.role !== 'ADMIN') {
        return (
          <div className="mx-auto max-w-lg px-4 py-16 text-center">
            <div className="rounded-3xl border border-slate-200 bg-white p-8">
              <Lock className="mx-auto h-12 w-12 text-amber-600" />
              <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
                Dostęp chroniony uprawnieniami RBAC (ADMIN)
              </h1>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Zaloguj się kontem administratora jednym kliknięciem na stronie logowania.
              </p>
              <Link
                href="/logowanie"
                className="pr-btn mt-6 inline-flex rounded-xl bg-blue-700 px-6 py-3 text-xs font-bold text-white hover:bg-blue-800"
              >
                Przejdź do logowania Administratora →
              </Link>
            </div>
          </div>
        );
      }

      return (
        <div className="mx-auto max-w-7xl space-y-6 px-4 py-8">
          <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-slate-900 p-6 text-white">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                <ShieldCheck className="h-4 w-4" /> Autoryzowana sesja RBAC: {st.currentUser.email}
              </div>
              <h1 className="mt-1 text-2xl font-extrabold">Centrum Operacyjne PriceRadar.pl</h1>
            </div>
            <Link href="/logowanie" className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200">
              Zarządzaj sesją
            </Link>
          </header>
          <AdminConsole initialData={st.admin as unknown as AdminSnapshotData} />
        </div>
      );
    }

    // 10. DEMO AFFILIATE HANDOFF (/przekierowanie-demo)
    if (pathname === '/przekierowanie-demo') {
      const clickId = searchParams.get('clickId') || '—';
      const store = searchParams.get('store') || 'Sklep partnerski';
      const product = searchParams.get('product') || 'Wybrany produkt';
      const slug = searchParams.get('slug') || '';
      const price = searchParams.get('price') ? Number(searchParams.get('price')) : null;
      const dest = searchParams.get('dest') || '';

      return (
        <div className="mx-auto max-w-2xl px-4 py-14">
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Zdarzenie CLICK_EVENT zapisane
            </div>
            <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
              Bezpieczne przekierowanie afiliacyjne [TRYB DEMO]
            </h1>
            <dl className="mt-6 space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">ID zdarzenia (CLICK_EVENTS):</dt>
                <dd className="mono-code font-bold text-slate-900">{clickId}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Produkt:</dt>
                <dd className="font-bold text-slate-900">{product}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Sklep docelowy:</dt>
                <dd className="font-bold text-slate-900">{store}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Cena oferty:</dt>
                <dd className="tabular-price font-extrabold text-blue-700">{formatPln(price)}</dd>
              </div>
              <div className="border-t border-slate-200 pt-2">
                <dt className="text-slate-500">Podpisany URL afiliacyjny (HTTPS):</dt>
                <dd className="mono-code mt-1 break-all text-[11px] text-slate-700">{dest}</dd>
              </div>
            </dl>
            <div className="mt-5 flex items-center gap-2 text-[11px] text-slate-500">
              <Shield className="h-4 w-4 shrink-0 text-blue-600" />
              <span>Ochrona przed Open Redirect aktywna — endpoint nigdy nie akceptuje dowolnego URL-a z parametrów zapytania.</span>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={slug ? `/produkt/${slug}` : '/'} className="pr-btn inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white">
                <ArrowLeft className="h-3.5 w-3.5" /> Powrót do karty produktu
              </Link>
              <Link href="/admin" className="pr-btn inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-700">
                Zobacz statystyki kliknięć w Panelu Admin
              </Link>
            </div>
          </div>
        </div>
      );
    }

    // 11. INFO PAGES (/info/[slug])
    const infoMatch = pathname.match(/^\/info\/([^/]+)$/);
    if (infoMatch) {
      const info = INFO_PAGES[decodeURIComponent(infoMatch[1])];
      if (info) {
        return (
          <div className="mx-auto max-w-3xl px-4 py-12">
            <article className="rounded-3xl border border-slate-200 bg-white p-8">
              <h1 className="text-2xl font-extrabold text-slate-950 sm:text-3xl">{info.title}</h1>
              <p className="mt-3 text-sm font-semibold text-blue-800">{info.lead}</p>
              <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-700">
                {info.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </article>
          </div>
        );
      }
    }

    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="text-xl font-extrabold text-slate-900">Strona nie została znaleziona</h1>
        <Link href="/" className="pr-btn mt-4 inline-flex rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white">
          Wróć na stronę główną
        </Link>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Header
        categories={st.tree.roots}
        user={st.currentUser ? { email: st.currentUser.email, role: st.currentUser.role } : null}
      />
      <main className="flex-1">{renderPage()}</main>
      <Footer />
      <CookieConsentBanner />
    </div>
  );
}
