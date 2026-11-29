import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { FolderOpen, SlidersHorizontal } from 'lucide-react';
import { getCategoryPageBySlug } from '@backend/modules/catalog/catalogService';
import { ProductCard } from '@/components/catalog/ProductCard';

export const dynamic = 'force-dynamic';

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const data = await getCategoryPageBySlug(slug);
  if (!data) return { title: 'Kategoria nie istnieje' };

  return {
    title: data.category.seoTitle || `${data.category.name} — porównanie cen`,
    description:
      data.category.seoDescription ||
      data.category.description ||
      `Sprawdź oferty i historię cen w kategorii ${data.category.name}.`,
    alternates: {
      canonical: `/kategoria/${data.category.slug}`
    }
  };
}

export default async function CategoryPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const data = await getCategoryPageBySlug(slug);
  if (!data) notFound();

  // Extract dynamic technical attributes present in products of this category (CZĘŚĆ 16)
  const attributeKeys = Array.from(
    new Set(data.products.flatMap((p) => Object.keys(p.specs)))
  ).slice(0, 6);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8">
      <header className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700">
          <FolderOpen className="h-4 w-4" /> Kategoria dynamiczna z bazy PostgreSQL
        </div>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-950 sm:text-3xl">
          {data.category.name}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
          {data.category.description}
        </p>

        {data.subcategories.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-500">Podkategorie:</span>
            {data.subcategories.map((sub) => (
              <Link
                key={sub.id}
                href={`/kategoria/${sub.slug}`}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-bold text-slate-800 hover:border-blue-400 hover:text-blue-700"
              >
                {sub.name} ({sub.productCount})
              </Link>
            ))}
          </div>
        )}

        {attributeKeys.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
            <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
            <span>Porównywane parametry w tej kategorii:</span>
            {attributeKeys.map((k) => (
              <span key={k} className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                {k}
              </span>
            ))}
            <Link
              href={`/szukaj?category=${encodeURIComponent(data.category.slug)}`}
              className="ml-auto font-bold text-blue-700 hover:underline"
            >
              Zaawansowane filtrowanie cenowe →
            </Link>
          </div>
        )}
      </header>

      {data.products.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <h2 className="text-base font-bold text-slate-900">
            Kategoria gotowa na import ofert XML / CSV / JSON
          </h2>
          <p className="mx-auto mt-1 max-w-lg text-xs text-slate-500">
            W tej kategorii nie przypisano jeszcze aktywnych produktów demonstracyjnych. Administrator może zmapować zewnętrzne kategorie feedów w zakładce „Kategorie i Mapowanie”.
          </p>
          <Link
            href="/szukaj"
            className="pr-btn mt-4 inline-flex rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white"
          >
            Przejdź do aktywnych produktów
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {data.products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
