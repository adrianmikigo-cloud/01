'use client';

import React from 'react';
import Link from 'next/link';
import { Heart, Layers, Star, TrendingDown, Award, ArrowUpRight } from 'lucide-react';
import { formatPln } from '@/lib/format';
import { useClientLists } from '@/hooks/useClientStorage';
import type { ProductSummaryCard } from '@/types/domain';

export function ProductCard({ product }: { product: ProductSummaryCard }) {
  const { compareSlugs, localFavIds, toggleCompareSlug, toggleLocalFavorite } = useClientLists();
  const inCompare = compareSlugs.includes(product.slug);
  const isFav = localFavIds.includes(product.id);

  const onFavClick = async () => {
    toggleLocalFavorite(product.id);
    // Best-effort sync to PostgreSQL if user has active session
    try {
      await fetch('/api/user/actions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'toggle_favorite', productId: product.id })
      });
    } catch {
      // Guest fallback stored locally
    }
  };

  return (
    <article className="pr-card group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
      <div>
        {/* Badges + Quick Actions */}
        <div className="mb-3 flex items-start justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {product.isDemo && (
              <span className="mono-code rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                DEMO
              </span>
            )}
            {product.priceDropPercent !== null && product.priceDropPercent <= -4 && (
              <span className="tabular-price inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700 border border-emerald-200">
                <TrendingDown className="h-3 w-3" />
                {product.priceDropPercent}%
              </span>
            )}
            {product.isHistoricalLow && (
              <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 border border-blue-200">
                <Award className="h-3 w-3" /> Minimum cenowe
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onFavClick}
              aria-label={isFav ? 'Usuń z ulubionych' : 'Dodaj do ulubionych'}
              className={`pr-btn flex h-8 w-8 items-center justify-center rounded-lg border ${
                isFav
                  ? 'border-rose-200 bg-rose-50 text-rose-600'
                  : 'border-slate-200 bg-white text-slate-500 hover:text-rose-600'
              }`}
            >
              <Heart className={`h-4 w-4 ${isFav ? 'fill-rose-600' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => toggleCompareSlug(product.slug)}
              aria-label={inCompare ? 'Usuń z porównania' : 'Dodaj do porównania'}
              title="Porównaj parametry z innymi produktami"
              className={`pr-btn flex h-8 w-8 items-center justify-center rounded-lg border ${
                inCompare
                  ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                  : 'border-slate-200 bg-white text-slate-500 hover:text-indigo-600'
              }`}
            >
              <Layers className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Product Image */}
        <Link
          href={`/produkt/${product.slug}`}
          className="mb-3.5 flex aspect-4/3 items-center justify-center overflow-hidden rounded-xl bg-slate-50 p-2"
        >
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            className="h-full w-full rounded-lg object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </Link>

        {/* Meta + Title */}
        <div className="mb-1 flex items-center justify-between text-xs text-slate-500">
          <Link
            href={`/marka/${product.brandSlug}`}
            className="font-semibold text-blue-700 hover:underline"
          >
            {product.brandName}
          </Link>
          <span className="inline-flex items-center gap-1 text-slate-600">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <strong className="tabular-price">{product.avgRating.toFixed(1)}</strong>
            <span className="text-slate-400">({product.reviewCount})</span>
          </span>
        </div>

        <Link href={`/produkt/${product.slug}`} className="block">
          <h3 className="line-clamp-2 text-sm font-bold leading-snug text-slate-900 group-hover:text-blue-700">
            {product.name}
          </h3>
        </Link>

        <p className="mt-1 line-clamp-1 text-xs text-slate-500">{product.shortDesc}</p>
      </div>

      {/* Pricing & CTA Footer */}
      <div className="mt-4 border-t border-slate-100 pt-3">
        <div className="flex items-end justify-between gap-2">
          <div>
            <span className="block text-[11px] text-slate-500">
              {product.offerCount > 0
                ? `W ${product.offerCount} zweryfikowanych ofertach od`
                : 'Chwilowo brak świeżych ofert'}
            </span>
            <span className="tabular-price text-lg font-extrabold text-slate-900">
              {formatPln(product.lowestPrice)}
            </span>
            {product.lowestTotalCost !== null &&
              product.lowestPrice !== null &&
              product.lowestTotalCost >= product.lowestPrice && (
                <span className="tabular-price block text-[11px] text-slate-500">
                  z dostawą od {formatPln(product.lowestTotalCost)}
                </span>
              )}
          </div>

          <Link
            href={`/produkt/${product.slug}`}
            className="pr-btn inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <span>Porównaj</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
