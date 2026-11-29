'use client';

import React, { useState, useMemo } from 'react';
import {
  ExternalLink,
  Truck,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Flag,
  Star,
  ShieldCheck
} from 'lucide-react';
import { formatDateTimePl, formatPln, freshnessBadgeStyle } from '@/lib/format';
import type { OfferRow } from '@/types/domain';

type SortMode = 'lowest_price' | 'lowest_total' | 'highest_price' | 'best_availability';

const AVAILABILITY_RANK: Record<string, number> = {
  AVAILABLE: 1,
  LIMITED: 2,
  PREORDER: 3,
  OUT_OF_STOCK: 4,
  REMOVED_FROM_SOURCE: 5
};

const AVAILABILITY_LABEL: Record<string, string> = {
  AVAILABLE: 'Dostępny od ręki (wysyłka 24h)',
  LIMITED: 'Ostatnie sztuki w magazynie',
  PREORDER: 'Przedsprzedaż',
  OUT_OF_STOCK: 'Chwilowo wyprzedany',
  REMOVED_FROM_SOURCE: 'Wycofana z feedu sklepu'
};

export function OfferComparisonTable({
  offers,
  productSlug
}: {
  offers: OfferRow[];
  productSlug: string;
}) {
  const [sortMode, setSortMode] = useState<SortMode>('lowest_price');
  const [reportOfferId, setReportOfferId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState('');
  const [reportSent, setReportSent] = useState(false);

  // Separate verified current offers from stale/unavailable offers (CZĘŚĆ 12: never show stale prices as current!)
  const { currentOffers, archivedOrStaleOffers, bestOfferId } = useMemo(() => {
    const active = offers.filter((o) => o.eligibleForRanking);
    const stale = offers.filter((o) => !o.eligibleForRanking);

    const sorted = [...active].sort((a, b) => {
      if (sortMode === 'lowest_price') return a.price - b.price || a.totalCost - b.totalCost;
      if (sortMode === 'lowest_total') return a.totalCost - b.totalCost || a.price - b.price;
      if (sortMode === 'highest_price') return b.price - a.price;
      return (
        (AVAILABILITY_RANK[a.stockStatus] ?? 9) - (AVAILABILITY_RANK[b.stockStatus] ?? 9) ||
        a.totalCost - b.totalCost
      );
    });

    const lowestByTotal = [...active].sort((a, b) => a.totalCost - b.totalCost)[0];
    return {
      currentOffers: sorted,
      archivedOrStaleOffers: stale,
      bestOfferId: lowestByTotal?.id ?? null
    };
  }, [offers, sortMode]);

  const submitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportOfferId || reportReason.trim().length < 4) return;
    await fetch('/api/user/actions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'report_offer',
        offerId: reportOfferId,
        reason: reportReason.trim()
      })
    });
    setReportSent(true);
    setTimeout(() => {
      setReportOfferId(null);
      setReportReason('');
      setReportSent(false);
    }, 1500);
  };

  return (
    <section aria-labelledby="sekcja-oferty-naglowek" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div>
          <h2 id="sekcja-oferty-naglowek" className="text-lg font-extrabold text-slate-900">
            Porównanie aktualnych ofert sklepów ({currentOffers.length})
          </h2>
          <p className="text-xs text-slate-500">
            Ranking oparty wyłącznie o rzeczywistą cenę i świeżość feedu (&le;24h). Linki oznaczone „Idź do sklepu” są linkami partnerskimi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Sortowanie ofert">
          {[
            { id: 'lowest_price', label: 'Najniższa cena' },
            { id: 'lowest_total', label: 'Z dostawą' },
            { id: 'best_availability', label: 'Dostępność' },
            { id: 'highest_price', label: 'Najwyższa cena' }
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setSortMode(btn.id as SortMode)}
              className={`pr-btn rounded-xl px-3 py-1.5 text-xs font-semibold ${
                sortMode === btn.id
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Active & Fresh Offers */}
      <div className="space-y-3">
        {currentOffers.length === 0 ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
            Produkt nie posiada w tej chwili żadnej świeżej, aktywnej oferty magazynowej. Poniżej zachowaliśmy pełną historię cen oraz archiwalne odczyty.
          </div>
        ) : (
          currentOffers.map((offer) => {
            const badge = freshnessBadgeStyle(offer.freshnessState);
            const isBestTotal = offer.id === bestOfferId;

            return (
              <div
                key={offer.id}
                className={`rounded-2xl border bg-white p-4 transition-colors sm:p-5 ${
                  isBestTotal
                    ? 'border-emerald-400 ring-1 ring-emerald-400/40'
                    : 'border-slate-200 hover:border-blue-300'
                }`}
              >
                {isBestTotal && (
                  <div className="mb-3 inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800 border border-emerald-200">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                    Najniższy całkowity koszt zakupu (produkt + dostawa)
                  </div>
                )}

                <div className="grid items-center gap-4 md:grid-cols-12">
                  {/* Store Column */}
                  <div className="flex items-center gap-3 md:col-span-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-900 font-mono text-sm font-bold text-white">
                      {offer.storeLogoText}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-900">{offer.storeName}</span>
                        {offer.isDemo && (
                          <span className="mono-code rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                            DEMO
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-0.5 font-semibold text-slate-700">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {offer.storeRating.toFixed(1)}/5
                        </span>
                        {offer.affiliateNetworkSlug && (
                          <span className="text-[11px] text-slate-400">
                            Sieć: {offer.affiliateNetworkSlug}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Availability & Freshness Column */}
                  <div className="space-y-1.5 md:col-span-4">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>{AVAILABILITY_LABEL[offer.stockStatus] || offer.stockStatus}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${badge.bg} ${badge.text}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
                        {offer.freshnessLabel}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                        <Clock className="h-3 w-3" /> {formatDateTimePl(offer.lastUpdatedAt)}
                      </span>
                    </div>
                  </div>

                  {/* Price, Shipping, Total Cost & CTA */}
                  <div className="flex flex-wrap items-center justify-between gap-4 md:col-span-4 md:justify-end">
                    <div className="text-left md:text-right">
                      <div className="tabular-price text-xl font-extrabold text-slate-900">
                        {formatPln(offer.price)}
                      </div>
                      <div className="tabular-price flex items-center gap-1 text-xs text-slate-600 md:justify-end">
                        <Truck className="h-3.5 w-3.5 text-slate-400" />
                        {offer.shippingPrice === 0 ? (
                          <span className="font-semibold text-emerald-700">Darmowa dostawa</span>
                        ) : offer.shippingKnown ? (
                          <span>Dostawa: +{formatPln(offer.shippingPrice)}</span>
                        ) : (
                          <span>Dostawa wg cennika sklepu</span>
                        )}
                      </div>
                      <div className="tabular-price text-[11px] font-semibold text-slate-500">
                        Razem: {formatPln(offer.totalCost)}
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      <a
                        href={`/go/${offer.id}?src=${encodeURIComponent(`/produkt/${productSlug}`)}`}
                        rel="nofollow sponsored"
                        className="pr-btn inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-blue-800"
                      >
                        <span>Idź do sklepu</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      <div className="flex items-center gap-2 text-[10px] text-slate-400">
                        <span>Link afiliacyjny</span>
                        <span>·</span>
                        <button
                          type="button"
                          onClick={() => setReportOfferId(offer.id)}
                          className="inline-flex items-center gap-0.5 text-slate-500 hover:text-rose-600 underline"
                        >
                          <Flag className="h-2.5 w-2.5" /> Zgłoś błąd
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Stale / Outdated / Unavailable Offers Excluded from Active Ranking */}
      {archivedOrStaleOffers.length > 0 && (
        <div className="mt-6 rounded-2xl border border-amber-200/80 bg-amber-50/40 p-4">
          <div className="mb-3 flex items-center gap-2 text-xs font-bold text-amber-900">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <span>
              Oferty nieaktualne (&gt;24h bez potwierdzenia feedu) lub niedostępne — wyłączone z aktualnego rankingu najniższej ceny:
            </span>
          </div>
          <div className="space-y-2">
            {archivedOrStaleOffers.map((st) => (
              <div
                key={st.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200/70 bg-white/80 px-4 py-2.5 text-xs text-slate-600"
              >
                <div>
                  <strong className="text-slate-800">{st.storeName}</strong> · {st.freshnessLabel} (ostatni odczyt:{' '}
                  {formatDateTimePl(st.lastUpdatedAt)})
                </div>
                <div className="tabular-price font-semibold text-slate-500 line-through">
                  Ostatnia znana cena: {formatPln(st.price)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Report Incorrect Offer Modal */}
      {reportOfferId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900">Zgłoś rozbieżność w ofercie</h3>
            <p className="mt-1 text-xs text-slate-500">
              Zgłoszenie trafia bezpośrednio do rejestru audytowego moderatora katalogu PriceRadar.
            </p>
            {reportSent ? (
              <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
                ✓ Dziękujemy! Zgłoszenie zostało zapisane w bazie danych.
              </p>
            ) : (
              <form onSubmit={submitReport} className="mt-4 space-y-3">
                <textarea
                  required
                  minLength={4}
                  rows={3}
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  placeholder="Np. inna cena na stronie sklepu, błędny wariant kolorystyczny lub wyprzedany stan..."
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setReportOfferId(null)}
                    className="pr-btn rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold"
                  >
                    Anuluj
                  </button>
                  <button
                    type="submit"
                    className="pr-btn rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
                  >
                    Wyślij zgłoszenie
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
