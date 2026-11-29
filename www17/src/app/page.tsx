import React from 'react';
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
  Search
} from 'lucide-react';
import { getHomePageData } from '@backend/modules/catalog/catalogService';
import { getServerConfig } from '@backend/config/env';
import { SearchAutocomplete } from '@/components/search/SearchAutocomplete';
import { ProductCard } from '@/components/catalog/ProductCard';
import { formatDateTimePl, formatPln } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const data = await getHomePageData();
  const siteUrl = getServerConfig().siteUrl;

  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'PriceRadar.pl',
    url: siteUrl,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${siteUrl}/szukaj?q={search_term_string}`,
      'query-input': 'required name=search_term_string'
    }
  };

  return (
    <div className="space-y-14 pb-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />

      {/* HERO SECTION (CZĘŚĆ 4) */}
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

            {/* Most Searched Phrases */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 font-semibold text-slate-500">
                <Search className="h-3.5 w-3.5" /> Najczęściej szukane:
              </span>
              {data.mostSearchedQueries.map((q) => (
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

          {/* Value Pillars */}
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
        {/* DYNAMIC DATABASE CATEGORIES (17 Root Categories + Subcategories) */}
        <section aria-labelledby="kat-naglowek">
          <div className="mb-5 flex items-end justify-between">
            <div>
              <h2 id="kat-naglowek" className="text-xl font-extrabold text-slate-900">
                Kategorie katalogu ({data.categories.length})
              </h2>
              <p className="text-xs text-slate-500">
                Pobierane dynamicznie z tabeli PostgreSQL <code>CATEGORIES</code> wraz z drzewem podkategorii
              </p>
            </div>
            <Link
              href="/szukaj"
              className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:underline"
            >
              Pełny katalog <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {data.categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/kategoria/${cat.slug}`}
                className="pr-card flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-3.5"
              >
                <span className="text-sm font-bold text-slate-900">{cat.name}</span>
                <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                  <span>
                    {cat.children.length > 0
                      ? `${cat.children.length} podkat.`
                      : 'Kategoria główna'}
                  </span>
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

        {/* BIGGEST PRICE DROPS */}
        <section aria-labelledby="spadki-naglowek">
          <div className="mb-5 flex items-end justify-between">
            <div className="flex items-center gap-2">
              <TrendingDown className="h-5 w-5 text-emerald-600" />
              <div>
                <h2 id="spadki-naglowek" className="text-xl font-extrabold text-slate-900">
                  Największe zweryfikowane spadki cen
                </h2>
                <p className="text-xs text-slate-500">
                  Porównanie bieżącej oferty z ceną z ostatnich 90 dni zapisaną w historii
                </p>
              </div>
            </div>
            <Link
              href="/szukaj?sort=biggest_drop"
              className="text-xs font-bold text-blue-700 hover:underline"
            >
              Zobacz wszystkie promocje →
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.biggestDrops.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>

        {/* POPULAR PRODUCTS */}
        <section aria-labelledby="popularne-naglowek">
          <div className="mb-5 flex items-end justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-blue-700" />
              <div>
                <h2 id="popularne-naglowek" className="text-xl font-extrabold text-slate-900">
                  Najpopularniejsze produkty w Polsce
                </h2>
                <p className="text-xs text-slate-500">
                  Najczęściej porównywane modele elektroniki, AGD, foto i narzędzi
                </p>
              </div>
            </div>
            <Link
              href="/szukaj?sort=popularity"
              className="text-xs font-bold text-blue-700 hover:underline"
            >
              Ranking popularności →
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {data.popularProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>

        {/* HISTORICAL LOWS */}
        {data.historicalLowProducts.length > 0 && (
          <section
            aria-labelledby="minima-naglowek"
            className="rounded-3xl border border-blue-200 bg-gradient-to-br from-blue-50/80 via-white to-emerald-50/50 p-6"
          >
            <div className="mb-5">
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-700 px-2.5 py-0.5 text-[11px] font-bold text-white">
                <Award className="h-3 w-3" /> Rekordowo niska cena z 12 miesięcy
              </span>
              <h2 id="minima-naglowek" className="mt-2 text-xl font-extrabold text-slate-900">
                Produkty w pobliżu historycznego minimum cenowego
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {data.historicalLowProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        {/* RECENTLY ADDED / REFRESHED OFFERS & FEATURED STORES */}
        <div className="grid gap-8 lg:grid-cols-12">
          <section className="lg:col-span-7" aria-labelledby="nowe-oferty-naglowek">
            <h2 id="nowe-oferty-naglowek" className="mb-4 text-lg font-extrabold text-slate-900">
              Ostatnio zaktualizowane oferty z feedów XML/CSV/JSON
            </h2>
            <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
              {data.recentlyAddedOffers.map((ro, idx) => (
                <div
                  key={`${ro.productSlug}-${idx}`}
                  className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/produkt/${ro.productSlug}`}
                      className="block truncate font-bold text-slate-900 hover:text-blue-700"
                    >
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

          <section className="lg:col-span-5" aria-labelledby="sklepy-naglowek">
            <h2 id="sklepy-naglowek" className="mb-4 flex items-center gap-2 text-lg font-extrabold text-slate-900">
              <Store className="h-5 w-5 text-slate-700" /> Zweryfikowane sklepy w systemie [DEMO]
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {data.featuredStores.map((s) => (
                <div
                  key={s.id}
                  className="rounded-2xl border border-slate-200 bg-white p-3.5"
                >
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
