'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Bell, Heart, Layers, Check } from 'lucide-react';
import { useClientLists } from '@/hooks/useClientStorage';
import { formatPln } from '@/lib/format';

export function ProductInteractiveActions({
  productId,
  slug,
  lowestPrice,
  defaultEmail
}: {
  productId: string;
  slug: string;
  lowestPrice: number | null;
  defaultEmail?: string | null;
}) {
  const {
    compareSlugs,
    localFavIds,
    toggleCompareSlug,
    toggleLocalFavorite,
    pushRecentSlug
  } = useClientLists();

  const [alertOpen, setAlertOpen] = useState(false);
  const [email, setEmail] = useState(defaultEmail || '');
  const [targetPrice, setTargetPrice] = useState(
    lowestPrice ? String(Math.max(10, Math.round(lowestPrice * 0.94))) : '999'
  );
  const [alertSaved, setAlertSaved] = useState(false);
  const [alertError, setAlertError] = useState('');

  useEffect(() => {
    pushRecentSlug(slug);
  }, [slug, pushRecentSlug]);

  const isFav = localFavIds.includes(productId);
  const inCompare = compareSlugs.includes(slug);

  const handleFav = async () => {
    toggleLocalFavorite(productId);
    try {
      await fetch('/api/user/actions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'toggle_favorite', productId })
      });
    } catch {
      // Guest storage handled
    }
  };

  const handleAlertSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAlertError('');
    const numericTarget = Number(targetPrice.replace(',', '.'));
    if (!email.includes('@') || !Number.isFinite(numericTarget) || numericTarget <= 0) {
      setAlertError('Podaj poprawny adres e-mail oraz kwotę docelową.');
      return;
    }

    const res = await fetch('/api/user/actions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'create_alert',
        productId,
        email,
        targetPrice: numericTarget
      })
    });

    if (res.ok) {
      setAlertSaved(true);
    } else {
      const json = await res.json().catch(() => ({}));
      setAlertError(json.error || 'Nie udało się zapisać alertu.');
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setAlertOpen((v) => !v)}
          className="pr-btn inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs font-bold text-blue-800 hover:bg-blue-100"
        >
          <Bell className="h-4 w-4 text-blue-700" />
          <span>Ustaw alert cenowy</span>
        </button>

        <button
          type="button"
          onClick={handleFav}
          className={`pr-btn inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold ${
            isFav
              ? 'border-rose-300 bg-rose-50 text-rose-700'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Heart className={`h-4 w-4 ${isFav ? 'fill-rose-600 text-rose-600' : ''}`} />
          <span>{isFav ? 'Zapisano w ulubionych' : 'Dodaj do ulubionych'}</span>
        </button>

        <button
          type="button"
          onClick={() => toggleCompareSlug(slug)}
          className={`pr-btn inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold ${
            inCompare
              ? 'border-indigo-300 bg-indigo-50 text-indigo-800'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Layers className="h-4 w-4" />
          <span>{inCompare ? 'W porównywarce' : 'Porównaj parametry'}</span>
        </button>

        {inCompare && (
          <Link
            href="/porownaj"
            className="pr-btn inline-flex items-center gap-1 rounded-xl bg-indigo-700 px-3.5 py-2.5 text-xs font-bold text-white"
          >
            Otwórz tabelę porównania ({compareSlugs.length})
          </Link>
        )}
      </div>

      {alertOpen && (
        <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-4">
          <h3 className="text-sm font-bold text-slate-900">
            Powiadom mnie, gdy cena spadnie do wybranego progu
          </h3>
          <p className="mt-0.5 text-xs text-slate-600">
            Aktualna najniższa cena: <strong>{formatPln(lowestPrice)}</strong>. Worker importu feedów automatycznie sprawdza tabelę <code>PRICE_ALERTS</code> przy każdej obniżce.
          </p>

          {alertSaved ? (
            <div className="mt-3 inline-flex items-center gap-2 rounded-xl bg-emerald-100 px-3.5 py-2 text-xs font-bold text-emerald-900">
              <Check className="h-4 w-4" /> Alert cenowy zapisany w bazie PostgreSQL dla {email}!
            </div>
          ) : (
            <form onSubmit={handleAlertSubmit} className="mt-3 grid gap-2 sm:grid-cols-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Twój e-mail"
                className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs"
              />
              <div className="relative">
                <input
                  type="number"
                  step="0.01"
                  required
                  value={targetPrice}
                  onChange={(e) => setTargetPrice(e.target.value)}
                  aria-label="Cena docelowa w PLN"
                  className="tabular-price h-10 w-full rounded-xl border border-slate-300 bg-white px-3 pr-12 text-xs font-bold"
                />
                <span className="pointer-events-none absolute right-3 top-2.5 text-xs font-semibold text-slate-400">
                  PLN
                </span>
              </div>
              <button
                type="submit"
                className="pr-btn h-10 rounded-xl bg-blue-700 px-4 text-xs font-bold text-white hover:bg-blue-800"
              >
                Aktywuj alert
              </button>
            </form>
          )}
          {alertError && <p className="mt-2 text-xs font-semibold text-rose-600">{alertError}</p>}
        </div>
      )}
    </div>
  );
}
