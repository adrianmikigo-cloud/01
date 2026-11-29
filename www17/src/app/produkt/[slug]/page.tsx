import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cookies } from 'next/headers';
import type { Metadata } from 'next';
import { ChevronRight, Barcode, Cpu, Star, MessageSquare } from 'lucide-react';
import { getProductDetailBySlug } from '@backend/modules/catalog/catalogService';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@backend/common/auth';
import { getServerConfig } from '@backend/config/env';
import { OfferComparisonTable } from '@/components/product/OfferComparisonTable';
import { PriceHistoryChart } from '@/components/product/PriceHistoryChart';
import { ProductInteractiveActions } from '@/components/product/ProductInteractiveActions';
import { ProductCard } from '@/components/catalog/ProductCard';
import { formatDateTimePl, formatPln } from '@/lib/format';

export const dynamic = 'force-dynamic';

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const prod = await getProductDetailBySlug(slug);
  if (!prod) {
    return { title: 'Produkt nie został znaleziony' };
  }

  const priceTxt = prod.lowestPrice ? `od ${prod.lowestPrice.toFixed(2)} zł` : 'sprawdź historię cen';
  return {
    title: `${prod.name} — porównanie cen (${priceTxt}) i historia`,
    description: `${prod.shortDesc} Porównaj ${prod.offerCount} zweryfikowanych ofert sklepów, sprawdź koszt z dostawą oraz wykres historii cen.`,
    alternates: {
      canonical: `/produkt/${prod.slug}`
    },
    openGraph: {
      title: `${prod.name} — ceny ${priceTxt}`,
      description: prod.shortDesc,
      images: [prod.imageUrl]
    }
  };
}

export default async function ProductDetailPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const [prod, cookieStore] = await Promise.all([
    getProductDetailBySlug(slug),
    cookies()
  ]);

  if (!prod) {
    notFound();
  }

  const session = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  const siteUrl = getServerConfig().siteUrl;

  // Truthful Schema.org Product + AggregateOffer JSON-LD (CZĘŚĆ 17: only real DB values!)
  const productJsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: prod.name,
    description: prod.description,
    image: `${siteUrl}${prod.imageUrl}`,
    sku: prod.mpn || prod.id,
    ...(prod.ean ? { gtin13: prod.ean } : {}),
    ...(prod.mpn ? { mpn: prod.mpn } : {}),
    brand: {
      '@type': 'Brand',
      name: prod.brandName
    },
    ...(prod.offerCount > 0 && prod.lowestPrice !== null
      ? {
          offers: {
            '@type': 'AggregateOffer',
            priceCurrency: 'PLN',
            lowPrice: prod.lowestPrice,
            highPrice: prod.highestPrice ?? prod.lowestPrice,
            offerCount: prod.offerCount,
            availability: 'https://schema.org/InStock'
          }
        }
      : {})
  };

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />

      {/* Breadcrumbs */}
      <nav aria-label="Ścieżka nawigacji" className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
        <Link href="/" className="hover:text-blue-700">Strona główna</Link>
        {prod.breadcrumbs.map((bc) => (
          <React.Fragment key={bc.slug}>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            <Link href={`/kategoria/${bc.slug}`} className="hover:text-blue-700">
              {bc.name}
            </Link>
          </React.Fragment>
        ))}
        <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
        <span className="font-semibold text-slate-800">{prod.name}</span>
      </nav>

      {/* Product Hero Summary Card */}
      <div className="grid gap-8 rounded-3xl border border-slate-200 bg-white p-6 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="flex items-center justify-center rounded-2xl bg-slate-50 p-6 lg:col-span-5">
          <img
            src={prod.imageUrl}
            alt={prod.name}
            className="max-h-96 w-auto rounded-xl object-contain"
          />
        </div>

        {/* Product Metadata, Identifiers & Price Summary */}
        <div className="flex flex-col justify-between space-y-5 lg:col-span-7">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Link
                href={`/marka/${prod.brandSlug}`}
                className="rounded-lg bg-blue-50 px-2.5 py-1 font-bold text-blue-800 hover:bg-blue-100"
              >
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
              {prod.isDemo && (
                <span className="mono-code rounded-lg border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                  DANE DEMO
                </span>
              )}
            </div>

            <h1 className="text-2xl font-extrabold leading-tight text-slate-950 sm:text-3xl">
              {prod.name}
            </h1>

            <div className="flex items-center gap-3 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1 font-bold text-slate-900">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {prod.avgRating.toFixed(1)} / 5
              </span>
              <span>({prod.reviewCount} opinii użytkowników)</span>
              <span>·</span>
              <span>Model: <strong>{prod.model}</strong></span>
            </div>

            <p className="text-sm leading-relaxed text-slate-600">{prod.description}</p>
          </div>

          {/* Min – Max Price Box */}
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
                <span className="tabular-price mt-0.5 block text-xs text-emerald-700 font-semibold">
                  Najniższy koszt z dostawą: {formatPln(prod.lowestTotalCost)}
                </span>
              )}
            </div>

            <a
              href="#sekcja-oferty-naglowek"
              className="pr-btn mt-3 inline-flex rounded-xl bg-slate-900 px-5 py-3 text-xs font-bold text-white hover:bg-blue-700 sm:mt-0"
            >
              Porównaj {prod.offerCount} ofert sklepów ↓
            </a>
          </div>

          {/* Alerts, Favorites & Compare */}
          <ProductInteractiveActions
            productId={prod.id}
            slug={prod.slug}
            lowestPrice={prod.lowestPrice}
            defaultEmail={session?.email}
          />
        </div>
      </div>

      {/* Store Offers Comparison Table */}
      <OfferComparisonTable offers={prod.offers} productSlug={prod.slug} />

      {/* 7d–12m Price History Recharts Module */}
      <PriceHistoryChart slug={prod.slug} initialHistory={prod.initialHistory} />

      {/* Technical Specifications & Reviews */}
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
            <p className="mt-4 text-xs text-slate-500">
              Ten produkt oczekuje na pierwszą zweryfikowaną recenzję tekstową. Średnia nota katalogowa: {prod.avgRating.toFixed(1)}/5.
            </p>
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

      {/* Similar Products */}
      {prod.relatedProducts.length > 0 && (
        <section>
          <h2 className="mb-4 text-xl font-extrabold text-slate-900">Podobne produkty w tej kategorii</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {prod.relatedProducts.map((rp) => (
              <ProductCard key={rp.id} product={rp} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
