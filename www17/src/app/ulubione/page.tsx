'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart, Bell, History } from 'lucide-react';
import { useClientLists } from '@/hooks/useClientStorage';
import { ProductCard } from '@/components/catalog/ProductCard';
import { formatDateTimePl, formatPln } from '@/lib/format';
import type { ProductSummaryCard } from '@/types/domain';

interface AlertRow {
  id: string;
  productName: string;
  productSlug: string;
  targetPrice: number;
  triggeredAt: string | null;
  createdAt: string;
}

export default function FavoritesAndAlertsPage() {
  const { localFavIds, recentSlugs } = useClientLists();
  const [allProducts, setAllProducts] = useState<ProductSummaryCard[]>([]);
  const [serverFavIds, setServerFavIds] = useState<string[]>([]);
  const [alerts, setAlerts] = useState<AlertRow[]>([]);
  const [lookupEmail, setLookupEmail] = useState('');

  const fetchUserData = async (emailQuery = '') => {
    const [userRes, searchRes] = await Promise.all([
      fetch(`/api/user/actions${emailQuery ? `?email=${encodeURIComponent(emailQuery)}` : ''}`),
      fetch('/api/search?pageSize=50')
    ]);
    if (userRes.ok) {
      const u = await userRes.json();
      setServerFavIds(u.favoriteIds || []);
      setAlerts(u.alerts || []);
    }
    if (searchRes.ok) {
      const s = await searchRes.json();
      setAllProducts(s.items || []);
    }
  };

  useEffect(() => {
    fetchUserData();
  }, []);

  const mergedFavIds = Array.from(new Set([...localFavIds, ...serverFavIds]));
  const favProducts = allProducts.filter((p) => mergedFavIds.includes(p.id));
  const recentProducts = recentSlugs
    .map((sl) => allProducts.find((p) => p.slug === sl))
    .filter((p): p is ProductSummaryCard => Boolean(p));

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-8">
      {/* Favorites */}
      <section>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900">
          <Heart className="h-6 w-6 text-rose-600" /> Zapisane ulubione produkty ({favProducts.length})
        </h1>
        {favProducts.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
            Nie dodano jeszcze produktów do ulubionych. Kliknij ikonę serca na dowolnej karcie produktu.
          </div>
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {favProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* Price Alerts */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
              <Bell className="h-5 w-5 text-blue-700" /> Twoje alerty cenowe (PRICE_ALERTS)
            </h2>
            <p className="text-xs text-slate-500">
              Sprawdź aktywne oraz wyzwolone alerty przypisane do Twojej sesji lub adresu e-mail.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchUserData(lookupEmail);
            }}
            className="flex gap-2"
          >
            <input
              type="email"
              value={lookupEmail}
              onChange={(e) => setLookupEmail(e.target.value)}
              placeholder="Wpisz e-mail użyty w alercie..."
              className="h-9 rounded-xl border border-slate-300 px-3 text-xs"
            />
            <button
              type="submit"
              className="pr-btn h-9 rounded-xl bg-slate-900 px-3.5 text-xs font-bold text-white"
            >
              Sprawdź
            </button>
          </form>
        </div>

        {alerts.length === 0 ? (
          <p className="mt-4 text-xs text-slate-500">
            Brak zapisanych alertów dla bieżącego konta/adresu. Otwórz dowolną kartę produktu i kliknij „Ustaw alert cenowy”.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100 text-xs">
            {alerts.map((a) => (
              <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <Link href={`/produkt/${a.productSlug}`} className="font-bold text-slate-900 hover:text-blue-700">
                  {a.productName}
                </Link>
                <div className="flex items-center gap-3">
                  <span className="tabular-price font-bold text-blue-700">
                    Próg docelowy: {formatPln(a.targetPrice)}
                  </span>
                  {a.triggeredAt ? (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-bold text-emerald-800">
                      ✓ Osiągnięto ({formatDateTimePl(a.triggeredAt)})
                    </span>
                  ) : (
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-600">
                      Oczekuje na spadek ceny
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recently Viewed */}
      {recentProducts.length > 0 && (
        <section>
          <h2 className="mb-4 flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <History className="h-5 w-5 text-slate-600" /> Ostatnio przeglądane produkty
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recentProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
