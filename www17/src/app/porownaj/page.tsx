'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Layers, Trash2 } from 'lucide-react';
import { useClientLists } from '@/hooks/useClientStorage';
import { formatPln } from '@/lib/format';
import type { ProductSummaryCard } from '@/types/domain';

export default function CompareProductsPage() {
  const { compareSlugs, toggleCompareSlug, clearCompare } = useClientLists();
  const [products, setProducts] = useState<ProductSummaryCard[]>([]);

  useEffect(() => {
    fetch('/api/search?pageSize=50')
      .then((r) => r.json())
      .then((d) => setProducts(d.items || []));
  }, []);

  const compared = compareSlugs
    .map((sl) => products.find((p) => p.slug === sl))
    .filter((p): p is ProductSummaryCard => Boolean(p));

  const allSpecKeys = Array.from(
    new Set(compared.flatMap((p) => Object.keys(p.specs)))
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900">
            <Layers className="h-6 w-6 text-indigo-700" /> Porównanie produktów obok siebie ({compared.length}/4)
          </h1>
          <p className="text-xs text-slate-500">
            Zestawienie najniższej ceny, kosztu z dostawą, kodów EAN oraz parametrów technicznych.
          </p>
        </div>

        {compared.length > 0 && (
          <button
            type="button"
            onClick={clearCompare}
            className="pr-btn inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700"
          >
            <Trash2 className="h-3.5 w-3.5" /> Wyczyść tabelę
          </button>
        )}
      </div>

      {compared.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm font-bold text-slate-800">Brak produktów w porównywarce</p>
          <p className="mt-1 text-xs text-slate-500">
            Kliknij ikonę warstw na dowolnych kartach produktów (do 4 modeli jednocześnie), aby zestawić je w tabeli.
          </p>
          <Link
            href="/szukaj"
            className="pr-btn mt-4 inline-flex rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white"
          >
            Wybierz produkty z katalogu
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="w-48 p-4 font-bold text-slate-500">Parametr</th>
                {compared.map((p) => (
                  <th key={p.id} className="p-4 align-top">
                    <img
                      src={p.imageUrl}
                      alt={p.name}
                      className="mb-2 h-28 w-28 rounded-xl border border-slate-200 object-cover"
                    />
                    <Link href={`/produkt/${p.slug}`} className="block text-sm font-extrabold text-slate-900 hover:text-blue-700">
                      {p.name}
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleCompareSlug(p.slug)}
                      className="mt-2 text-[11px] font-semibold text-rose-600 hover:underline"
                    >
                      Usuń z porównania
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="p-4 font-bold text-slate-600">Najniższa cena</td>
                {compared.map((p) => (
                  <td key={p.id} className="tabular-price p-4 text-base font-extrabold text-blue-700">
                    {formatPln(p.lowestPrice)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-bold text-slate-600">Z dostawą od</td>
                {compared.map((p) => (
                  <td key={p.id} className="tabular-price p-4 font-bold text-emerald-700">
                    {formatPln(p.lowestTotalCost)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-bold text-slate-600">Liczba ofert</td>
                {compared.map((p) => (
                  <td key={p.id} className="p-4 font-semibold">{p.offerCount} sklepów</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-bold text-slate-600">Marka / EAN</td>
                {compared.map((p) => (
                  <td key={p.id} className="p-4">
                    <strong>{p.brandName}</strong> · <span className="mono-code text-slate-500">{p.ean || '—'}</span>
                  </td>
                ))}
              </tr>
              {allSpecKeys.map((key) => (
                <tr key={key}>
                  <td className="p-4 font-medium text-slate-500">{key}</td>
                  {compared.map((p) => (
                    <td key={p.id} className="p-4 font-semibold text-slate-800">
                      {p.specs[key] || '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
