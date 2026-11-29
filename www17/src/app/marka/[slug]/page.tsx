import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getBrandPageBySlug } from '@backend/modules/catalog/catalogService';
import { ProductCard } from '@/components/catalog/ProductCard';

export const dynamic = 'force-dynamic';

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const data = await getBrandPageBySlug(slug);
  if (!data) return { title: 'Marka nie znaleziona' };
  return {
    title: `${data.brand.name} — produkty, ceny i historia cen`,
    description: data.brand.description,
    alternates: { canonical: `/marka/${data.brand.slug}` }
  };
}

export default async function BrandPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const data = await getBrandPageBySlug(slug);
  if (!data) notFound();

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8">
      <header className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
          Katalog producenta
        </span>
        <h1 className="mt-1 text-3xl font-extrabold text-slate-950">{data.brand.name}</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">{data.brand.description}</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {data.products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
