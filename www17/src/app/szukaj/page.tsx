import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { Filter, SearchX, RotateCcw } from 'lucide-react';
import { searchCatalogProducts } from '@backend/modules/search/searchService';
import { getCategoriesTree } from '@backend/modules/catalog/catalogService';
import { ProductCard } from '@/components/catalog/ProductCard';

export const dynamic = 'force-dynamic';

export async function generateMetadata(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const sp = await props.searchParams;
  const q = typeof sp.q === 'string' ? sp.q.trim() : '';
  return {
    title: q ? `Wyniki wyszukiwania dla „${q}”` : 'Wyszukiwarka i katalog produktów',
    description: q
      ? `Porównaj ceny i historię cen dla zapytania „${q}” w polskich sklepach internetowych.`
      : 'Przeszukuj katalog produktów po nazwie, marce, modelu, kodzie EAN lub MPN.',
    alternates: {
      canonical: q ? `/szukaj?q=${encodeURIComponent(q)}` : '/szukaj'
    }
  };
}

export default async function SearchPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await props.searchParams;
  const q = typeof sp.q === 'string' ? sp.q : '';
  const categorySlug = typeof sp.category === 'string' ? sp.category : undefined;
  const brandSlug = typeof sp.brand === 'string' ? sp.brand : undefined;
  const minPrice = typeof sp.minPrice === 'string' && sp.minPrice ? Number(sp.minPrice) : undefined;
  const maxPrice = typeof sp.maxPrice === 'string' && sp.maxPrice ? Number(sp.maxPrice) : undefined;
  const freeShippingOnly = sp.freeShipping === '1';
  const sort = (typeof sp.sort === 'string' ? sp.sort : undefined) as
    | 'relevance'
    | 'price_asc'
    | 'price_desc'
    | 'popularity'
    | 'biggest_drop'
    | undefined;
  const page = typeof sp.page === 'string' ? Math.max(1, Number(sp.page) || 1) : 1;

  const [result, { allFlat: allCategories }] = await Promise.all([
    searchCatalogProducts({
      q,
      categorySlug,
      brandSlug,
      minPrice,
      maxPrice,
      freeShippingOnly,
      sort,
      page,
      pageSize: 9
    }),
    getCategoriesTree()
  ]);

  const buildPageHref = (targetPage: number) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (categorySlug) params.set('category', categorySlug);
    if (brandSlug) params.set('brand', brandSlug);
    if (minPrice !== undefined) params.set('minPrice', String(minPrice));
    if (maxPrice !== undefined) params.set('maxPrice', String(maxPrice));
    if (freeShippingOnly) params.set('freeShipping', '1');
    if (sort) params.set('sort', sort);
    params.set('page', String(targetPage));
    return `/szukaj?${params.toString()}`;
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

        {(q || categorySlug || brandSlug || minPrice !== undefined || maxPrice !== undefined || freeShippingOnly) && (
          <Link
            href="/szukaj"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Wyczyść wszystkie filtry
          </Link>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Facets & Filter Sidebar */}
        <aside className="lg:col-span-3">
          <form
            action="/szukaj"
            method="get"
            className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3 text-sm font-extrabold text-slate-900">
              <Filter className="h-4 w-4 text-blue-700" /> Filtry i sortowanie
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Fraza / EAN / MPN</label>
              <input
                type="text"
                name="q"
                defaultValue={q}
                placeholder="np. S25, OLED, 88060..."
                className="h-10 w-full rounded-xl border border-slate-300 px-3 text-xs"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Sortuj według</label>
              <select
                name="sort"
                defaultValue={sort || (q ? 'relevance' : 'popularity')}
                className="h-10 w-full rounded-xl border border-slate-300 px-3 text-xs font-semibold"
              >
                <option value="relevance">Najtrafniejsze dopasowanie</option>
                <option value="popularity">Największa popularność</option>
                <option value="price_asc">Cena: od najniższej</option>
                <option value="price_desc">Cena: od najwyższej</option>
                <option value="biggest_drop">Największa obniżka (%)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Kategoria</label>
              <select
                name="category"
                defaultValue={categorySlug || ''}
                className="h-10 w-full rounded-xl border border-slate-300 px-3 text-xs"
              >
                <option value="">Wszystkie kategorie</option>
                {allCategories
                  .filter((c) => c.productCount > 0)
                  .map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name} ({c.productCount})
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Marka / Producent</label>
              <select
                name="brand"
                defaultValue={brandSlug || ''}
                className="h-10 w-full rounded-xl border border-slate-300 px-3 text-xs"
              >
                <option value="">Wszystkie marki</option>
                {result.availableBrands.map((b) => (
                  <option key={b.slug} value={b.slug}>
                    {b.name} ({b.count})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="mb-1 block text-xs font-bold text-slate-700">Zakres ceny (PLN)</span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  name="minPrice"
                  defaultValue={minPrice ?? ''}
                  placeholder="Od zł"
                  className="h-10 rounded-xl border border-slate-300 px-3 text-xs"
                />
                <input
                  type="number"
                  name="maxPrice"
                  defaultValue={maxPrice ?? ''}
                  placeholder="Do zł"
                  className="h-10 rounded-xl border border-slate-300 px-3 text-xs"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                name="freeShipping"
                value="1"
                defaultChecked={freeShippingOnly}
                className="h-4 w-4 rounded"
              />
              Tylko z darmową dostawą (0 zł)
            </label>

            <button
              type="submit"
              className="pr-btn w-full rounded-xl bg-blue-700 py-2.5 text-xs font-bold text-white hover:bg-blue-800"
            >
              Zastosuj filtry
            </button>
          </form>
        </aside>

        {/* Results Grid + Empty State + Pagination */}
        <div className="lg:col-span-9">
          {result.items.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <SearchX className="mx-auto h-12 w-12 text-slate-400" />
              <h2 className="mt-3 text-lg font-extrabold text-slate-900">
                Nie znaleziono produktów spełniających kryteria
              </h2>
              <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
                Sprawdź pisownię modelu lub kodu EAN, poszerz widełki cenowe albo przejdź do pełnego katalogu.
              </p>
              <Link
                href="/szukaj"
                className="pr-btn mt-5 inline-flex rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white"
              >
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
                <nav
                  aria-label="Stronicowanie wyników"
                  className="mt-8 flex items-center justify-center gap-2"
                >
                  {Array.from({ length: result.totalPages }, (_, i) => i + 1).map((pNum) => (
                    <Link
                      key={pNum}
                      href={buildPageHref(pNum)}
                      className={`pr-btn flex h-10 w-10 items-center justify-center rounded-xl text-xs font-bold ${
                        pNum === result.page
                          ? 'bg-slate-900 text-white'
                          : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {pNum}
                    </Link>
                  ))}
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
