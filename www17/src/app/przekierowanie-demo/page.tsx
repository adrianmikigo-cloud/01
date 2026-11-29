import React from 'react';
import Link from 'next/link';
import { CheckCircle2, ArrowLeft, Shield } from 'lucide-react';
import { formatPln } from '@/lib/format';

export default async function DemoAffiliateHandoffPage(props: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await props.searchParams;
  const clickId = sp.clickId || '—';
  const store = sp.store || 'Sklep partnerski';
  const product = sp.product || 'Wybrany produkt';
  const slug = sp.slug || '';
  const price = sp.price ? Number(sp.price) : null;
  const dest = sp.dest || '';

  return (
    <div className="mx-auto max-w-2xl px-4 py-14">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 border border-emerald-200">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          Zdarzenie CLICK_EVENT zapisane w PostgreSQL
        </div>

        <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
          Bezpieczne przekierowanie afiliacyjne [TRYB DEMO]
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-slate-600">
          Endpoint <code>/go/&#123;offerId&#125;</code> zweryfikował aktywność oferty w bazie danych, zablokował możliwość ataku Open Redirect i zapisał kliknięcie afiliacyjne. Ponieważ wybrana oferta należy do demonstracyjnego sklepu <strong>{store}</strong>, wyświetlamy podgląd parametrów przekierowania.
        </p>

        <dl className="mt-6 space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs">
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">ID zdarzenia (CLICK_EVENTS):</dt>
            <dd className="mono-code font-bold text-slate-900">{clickId}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Produkt:</dt>
            <dd className="font-bold text-slate-900">{product}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Sklep docelowy:</dt>
            <dd className="font-bold text-slate-900">{store}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Zweryfikowana cena oferty:</dt>
            <dd className="tabular-price font-extrabold text-blue-700">{formatPln(price)}</dd>
          </div>
          <div className="border-t border-slate-200 pt-2">
            <dt className="text-slate-500">Docelowy podpisany URL afiliacyjny (HTTPS):</dt>
            <dd className="mono-code mt-1 break-all text-[11px] text-slate-700">{dest}</dd>
          </div>
        </dl>

        <div className="mt-5 flex items-center gap-2 text-[11px] text-slate-500">
          <Shield className="h-4 w-4 text-blue-600 shrink-0" />
          <span>Dla produkcyjnych domen sklepów endpoint <code>/go/&#123;offerId&#125;</code> wykonuje natychmiastowe przekierowanie HTTP 302 bezpośrednio do koszyka partnera.</span>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={slug ? `/produkt/${slug}` : '/'}
            className="pr-btn inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Powrót do karty produktu
          </Link>
          <Link
            href="/admin"
            className="pr-btn inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-700"
          >
            Zobacz statystyki kliknięć w Panelu Admin
          </Link>
        </div>
      </div>
    </div>
  );
}
