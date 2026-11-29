'use client';

import React, { useState } from 'react';
import {
  Activity,
  Package,
  Store,
  RefreshCw,
  GitMerge,
  FolderTree,
  MousePointerClick,
  ShieldAlert,
  Play,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { formatDateTimePl, formatPln } from '@/lib/format';
import type { getAdminFullSnapshot } from '@backend/modules/admin/adminService';

export type AdminSnapshotData = Awaited<ReturnType<typeof getAdminFullSnapshot>>;

type AdminTab =
  | 'dashboard'
  | 'products'
  | 'matching'
  | 'stores'
  | 'integrations'
  | 'imports'
  | 'affiliate'
  | 'categories'
  | 'audit';

const SAMPLE_CUSTOM_XML = `<?xml version="1.0" encoding="utf-8"?>
<offers>
  <o id="EP-S25-LIVE-1" url="https://elektropuls.demo.priceradar.pl/p/s25-256-flash" price="3589.00" avail="1">
    <cat>Smartfony i telefony</cat>
    <name>Samsung Galaxy S25 5G 12/256GB Navy Titanium</name>
    <attrs>
      <a name="Producent">Samsung</a>
      <a name="EAN">8806095851234</a>
      <a name="Koszt_dostawy">0.00</a>
    </attrs>
  </o>
</offers>`;

export function AdminConsole({ initialData }: { initialData: AdminSnapshotData }) {
  const [data, setData] = useState<AdminSnapshotData>(initialData);
  const [tab, setTab] = useState<AdminTab>('dashboard');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const firstCatId = String((initialData.categories[0] as Record<string, unknown>)?.id || '');
  const firstProdId = String((initialData.products[0] as Record<string, unknown>)?.id || '');
  const secondProdId = String((initialData.products[1] as Record<string, unknown>)?.id || '');

  const [storeName, setStoreName] = useState('');
  const [storeUrl, setStoreUrl] = useState('https://nowysklep.demo.priceradar.pl');
  const [catName, setCatName] = useState('');
  const [srcCatName, setSrcCatName] = useState('');
  const [mapCatId, setMapCatId] = useState(firstCatId);
  const [primaryMergeId, setPrimaryMergeId] = useState(firstProdId);
  const [dupMergeId, setDupMergeId] = useState(secondProdId);
  const [customFormat, setCustomFormat] = useState<'XML' | 'CSV' | 'JSON'>('XML');
  const [customRaw, setCustomRaw] = useState(SAMPLE_CUSTOM_XML);
  const [sandboxMode, setSandboxMode] = useState(true);

  const refreshSnapshot = async () => {
    const res = await fetch('/api/admin');
    if (res.ok) {
      setData(await res.json());
    }
  };

  const runAction = async (payload: Record<string, unknown>, successMsg: string) => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      if (!res.ok || json.ok === false) {
        setFeedback(`Informacja: ${json.message || json.error || 'Operacja zatrzymana.'}`);
      } else {
        setFeedback(json.message ? `✓ ${json.message}` : `✓ ${successMsg}`);
      }
      await refreshSnapshot();
    } finally {
      setBusy(false);
    }
  };

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <Activity className="h-4 w-4" /> },
    { id: 'products', label: `Produkty (${data.products.length})`, icon: <Package className="h-4 w-4" /> },
    { id: 'matching', label: `Kolejka dopasowań (${data.matchQueue.length})`, icon: <GitMerge className="h-4 w-4" /> },
    { id: 'stores', label: `Sklepy (${data.stores.length})`, icon: <Store className="h-4 w-4" /> },
    { id: 'integrations', label: 'Integracje i Sieci', icon: <RefreshCw className="h-4 w-4" /> },
    { id: 'imports', label: 'Import Feedów XML/CSV/JSON', icon: <Play className="h-4 w-4" /> },
    { id: 'affiliate', label: 'Afiliacja i Kliknięcia', icon: <MousePointerClick className="h-4 w-4" /> },
    { id: 'categories', label: 'Kategorie i Mapowanie', icon: <FolderTree className="h-4 w-4" /> },
    { id: 'audit', label: 'Użytkownicy i Audyt', icon: <ShieldAlert className="h-4 w-4" /> }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-slate-200 bg-white p-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`pr-btn inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold ${
              tab === t.id
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {feedback && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs font-semibold text-blue-900">
          {feedback}
        </div>
      )}

      {/* 1. DASHBOARD */}
      {tab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[
              { label: 'Aktywne produkty', val: data.kpis.productsCount },
              { label: 'Aktywne oferty w sklepach', val: data.kpis.offersCount },
              { label: 'Aktywne sklepy partnerskie', val: data.kpis.storesCount },
              { label: 'Aktywne źródła feedów', val: data.kpis.activeFeedsCount },
              { label: 'Błędy importów', val: data.kpis.importErrorsCount },
              { label: 'Kliknięcia /go/{offerId}', val: data.kpis.clicksCount },
              { label: 'Potwierdzone konwersje', val: data.kpis.conversionsCount },
              { label: 'Kolejka ręcznej weryfikacji', val: data.matchQueue.length }
            ].map((k) => (
              <div key={k.label} className="rounded-2xl border border-slate-200 bg-white p-4">
                <span className="text-xs text-slate-500">{k.label}</span>
                <strong className="tabular-price mt-1 block text-2xl font-extrabold text-slate-900">
                  {k.val}
                </strong>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Ostatnie uruchomienia workera importu (FEED_IMPORTS)</h3>
              <span className="mono-code text-[11px] text-slate-500">Sterownik DB: {data.dbDriver}</span>
            </div>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="py-2">Feed</th>
                    <th className="py-2">Status</th>
                    <th className="py-2">Dodane / Zaktualizowane / Pominięte</th>
                    <th className="py-2">Czas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.imports.slice(0, 8).map((rawImp) => {
                    const imp = rawImp as Record<string, unknown>;
                    return (
                      <tr key={String(imp.id)}>
                        <td className="py-2.5 font-semibold">{String(imp.feed_name || '—')}</td>
                        <td className="py-2.5">
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                            {String(imp.status)}
                          </span>
                        </td>
                        <td className="tabular-price py-2.5">
                          +{Number(imp.imported_count || 0)} / ~{Number(imp.updated_count || 0)} / ={Number(imp.skipped_count || 0)}
                        </td>
                        <td className="py-2.5 text-slate-500">{formatDateTimePl(String(imp.started_at || ''))}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 2. PRODUCTS & DUPLICATE MERGE */}
      {tab === 'products' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="text-sm font-bold text-slate-900">Łączenie duplikatów produktów (Merge & Rebind Offers)</h3>
            <p className="mt-1 text-xs text-slate-500">
              Przenosi wszystkie oferty i alerty cenowe z duplikatu do produktu głównego oraz zapisuje ślad w <code>ADMIN_AUDIT_LOGS</code>.
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <select
                value={primaryMergeId}
                onChange={(e) => setPrimaryMergeId(e.target.value)}
                className="h-10 rounded-xl border border-slate-300 px-3 text-xs"
              >
                {data.products.map((rawP) => {
                  const p = rawP as Record<string, unknown>;
                  return (
                    <option key={String(p.id)} value={String(p.id)}>
                      Główny: {String(p.name)}
                    </option>
                  );
                })}
              </select>
              <select
                value={dupMergeId}
                onChange={(e) => setDupMergeId(e.target.value)}
                className="h-10 rounded-xl border border-slate-300 px-3 text-xs"
              >
                {data.products.map((rawP) => {
                  const p = rawP as Record<string, unknown>;
                  return (
                    <option key={String(p.id)} value={String(p.id)}>
                      Duplikat: {String(p.name)}
                    </option>
                  );
                })}
              </select>
              <button
                type="button"
                disabled={busy || primaryMergeId === dupMergeId}
                onClick={() =>
                  runAction(
                    {
                      action: 'merge_products',
                      primaryProductId: primaryMergeId,
                      duplicateProductId: dupMergeId
                    },
                    'Połączono duplikaty produktów i przepisano oferty.'
                  )
                }
                className="pr-btn h-10 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white disabled:opacity-40"
              >
                Połącz produkty
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-5">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2">Produkt</th>
                  <th className="py-2">Marka / Kategoria</th>
                  <th className="py-2">Model</th>
                  <th className="py-2">Status</th>
                  <th className="py-2">Oferty</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.products.map((rawP) => {
                  const p = rawP as Record<string, unknown>;
                  return (
                    <tr key={String(p.id)}>
                      <td className="py-2.5 font-bold text-slate-900">{String(p.name)}</td>
                      <td className="py-2.5 text-slate-600">
                        {String(p.brand_name)} · {String(p.category_name)}
                      </td>
                      <td className="mono-code py-2.5 text-slate-500">{String(p.model || '—')}</td>
                      <td className="py-2.5">{String(p.status)}</td>
                      <td className="py-2.5 font-bold">{Number(p.offer_count || 0)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. PRODUCT MATCHING REVIEW QUEUE */}
      {tab === 'matching' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-sm font-bold text-slate-900">
            Kolejka niepewnych dopasowań (Zestawy / Outlet / Różnice pojemności)
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Silnik dopasowań zatrzymuje tu oferty zestawów promocyjnych, produktów odnowionych oraz niejednoznacznych wariantów przed błędnym złączeniem.
          </p>
          <div className="mt-4 space-y-3">
            {data.matchQueue.length === 0 ? (
              <p className="text-xs text-slate-500">Kolejka ręcznych weryfikacji jest pusta.</p>
            ) : (
              data.matchQueue.map((rawMq) => {
                const mq = rawMq as Record<string, unknown>;
                return (
                  <div
                    key={String(mq.id)}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 p-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{String(mq.raw_title)}</span>
                        <span className="mono-code rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                          Pewność: {Math.round(Number(mq.confidence || mq.confidence_score || 0) * 100)}%
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">
                        Sklep: <strong>{String(mq.store_name)}</strong> · Cena:{' '}
                        <strong>{formatPln(Number(mq.raw_price || 0))}</strong> · Sugerowany produkt:{' '}
                        <strong>{String(mq.suggested_product_name || 'Brak')}</strong>
                      </p>
                      <p className="text-xs text-amber-800">
                        Powód zatrzymania:{' '}
                        {String(
                          (mq.payload as Record<string, unknown> | null)?.note ||
                            mq.match_method ||
                            ''
                        )}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          runAction(
                            { action: 'resolve_match', queueId: String(mq.id), decision: 'APPROVE' },
                            'Zatwierdzono dopasowanie w kolejce.'
                          )
                        }
                        className="pr-btn inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white"
                      >
                        <CheckCircle className="h-3.5 w-3.5" /> Zatwierdź
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          runAction(
                            { action: 'resolve_match', queueId: String(mq.id), decision: 'REJECT' },
                            'Odrzucono nieprawidłowe powiązanie.'
                          )
                        }
                        className="pr-btn inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Odrzuć
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* 4. STORES */}
      {tab === 'stores' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="text-sm font-bold text-slate-900">Dodaj nowy sklep partnerski</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <input
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                placeholder="Nazwa sklepu (np. AudioStrefa)"
                className="h-10 rounded-xl border border-slate-300 px-3 text-xs"
              />
              <input
                value={storeUrl}
                onChange={(e) => setStoreUrl(e.target.value)}
                placeholder="https://..."
                className="h-10 rounded-xl border border-slate-300 px-3 text-xs"
              />
              <button
                type="button"
                disabled={busy || storeName.length < 2}
                onClick={() =>
                  runAction(
                    { action: 'create_store', name: storeName, websiteUrl: storeUrl },
                    `Dodano sklep ${storeName}.`
                  )
                }
                className="pr-btn h-10 rounded-xl bg-blue-700 px-4 text-xs font-bold text-white"
              >
                Zapisz sklep
              </button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.stores.map((rawS) => {
              const s = rawS as Record<string, unknown>;
              return (
                <div key={String(s.id)} className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center justify-between">
                    <strong className="text-sm text-slate-900">{String(s.name)}</strong>
                    <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      {String(s.status)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{String(s.website_url)}</p>
                  <p className="mt-2 text-xs font-semibold text-slate-700">
                    Aktywne oferty: {Number(s.offer_count || 0)} · Ocena: {String(s.rating)}/5
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. INTEGRATIONS & AFFILIATE NETWORK ADAPTERS */}
      {tab === 'integrations' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Adaptery sieci afiliacyjnych (Awin, webePartners, Ceneo)</h3>
              <p className="text-xs text-slate-500">
                Bez kluczy w zmiennych środowiskowych sieci pozostają uczciwie w statusie <code>PENDING_AUTHORIZATION</code>. Możesz przetestować pełny pipeline w jawnym trybie Sandbox [DEMO].
              </p>
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-800">
              <input
                type="checkbox"
                checked={sandboxMode}
                onChange={(e) => setSandboxMode(e.target.checked)}
                className="h-4 w-4 rounded"
              />
              Użyj testowego feedu Sandbox [DEMO], gdy brak klucza API
            </label>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {data.integrations.map((net) => {
              return (
                <div key={net.slug} className="rounded-2xl border border-slate-200 bg-white p-5">
                  <div className="flex items-center justify-between">
                    <strong className="text-base text-slate-900">{net.name}</strong>
                    <span
                      className={`mono-code rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        net.configured
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {net.status}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-slate-600">{net.setupHint}</p>
                  <p className="mono-code mt-2 text-[11px] text-slate-500">
                    Zmienne .env: {net.envVars.join(', ')}
                  </p>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      runAction(
                        {
                          action: 'run_adapter_import',
                          adapter: net.slug,
                          allowDemoSandbox: sandboxMode
                        },
                        `Wykonano synchronizację adaptera ${net.name}.`
                      )
                    }
                    className="pr-btn mt-4 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white"
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Testuj import z adaptera
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 6. MANUAL XML/CSV/JSON FEED IMPORTER */}
      {tab === 'imports' && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-sm font-bold text-slate-900">
            Ręczne uruchomienie workera importu (XML / CSV / JSON)
          </h3>
          <p className="text-xs text-slate-500">
            Wklej dowolny feed XML (format Ceneo/Awin/RSS), CSV lub JSON — worker zwaliduje rekordy, znormalizuje ceny, dopasuje produkty po EAN/MPN/Modelu, dopisze punkt w <code>PRICE_HISTORY</code> i wyzwoli <code>PRICE_ALERTS</code>!
          </p>
          <div className="flex gap-2">
            {(['XML', 'CSV', 'JSON'] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setCustomFormat(fmt)}
                className={`pr-btn rounded-xl px-3.5 py-1.5 text-xs font-bold ${
                  customFormat === fmt ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                Format {fmt}
              </button>
            ))}
          </div>
          <textarea
            rows={9}
            value={customRaw}
            onChange={(e) => setCustomRaw(e.target.value)}
            className="mono-code w-full rounded-xl border border-slate-300 bg-slate-950 p-3 text-xs text-emerald-300"
          />
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              runAction(
                {
                  action: 'run_custom_feed_import',
                  storeId: String((data.stores[0] as Record<string, unknown>)?.id || 'str-elektropuls'),
                  format: customFormat,
                  rawContent: customRaw
                },
                'Zakończono przetwarzanie wklejonego feedu produktowego.'
              )
            }
            className="pr-btn rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
          >
            Uruchom import teraz
          </button>
        </div>
      )}

      {/* 7. AFFILIATE ANALYTICS */}
      {tab === 'affiliate' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="text-sm font-bold text-slate-900">Raport kliknięć /go/&#123;offerId&#125; i konwersji</h3>
            <p className="mt-1 text-xs text-slate-500">
              Łączna liczba zarejestrowanych przekierowań: <strong>{data.affiliateStats.totalClicks}</strong> · Konwersje potwierdzone: <strong>{data.affiliateStats.totalConversions}</strong> · Zatwierdzona prowizja: <strong>{formatPln(data.affiliateStats.approvedCommissionPln)}</strong> (zero fikcyjnych prowizji bez konwersji).
            </p>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div>
                <h4 className="mb-2 text-xs font-bold uppercase text-slate-500">Kliknięcia wg sklepu</h4>
                <ul className="space-y-1.5 text-xs">
                  {data.affiliateStats.storePopularity.map((s) => (
                    <li key={s.storeName} className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
                      <span>{s.storeName}</span>
                      <strong className="tabular-price">{s.clicks} kliknięć</strong>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="mb-2 text-xs font-bold uppercase text-slate-500">Przychód afiliacyjny wg sieci</h4>
                <ul className="space-y-1.5 text-xs">
                  {data.affiliateStats.revenueByNetwork.map((rn) => (
                    <li key={rn.networkName} className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
                      <span className="truncate pr-2">{rn.networkName} (oczekujące: {formatPln(rn.pendingPln)})</span>
                      <strong className="tabular-price shrink-0">{formatPln(rn.approvedPln)}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 8. DYNAMIC CATEGORIES & SOURCE MAPPING */}
      {tab === 'categories' && (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="text-sm font-bold text-slate-900">Dodaj nową kategorię do bazy CATEGORIES</h3>
            <div className="mt-3 flex gap-2">
              <input
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="Nazwa kategorii (np. Smart Home)"
                className="h-10 flex-1 rounded-xl border border-slate-300 px-3 text-xs"
              />
              <button
                type="button"
                disabled={busy || catName.length < 2}
                onClick={() =>
                  runAction(
                    { action: 'create_category', name: catName },
                    `Utworzono dynamiczną kategorię ${catName}.`
                  )
                }
                className="pr-btn h-10 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white"
              >
                Dodaj
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="text-sm font-bold text-slate-900">Mapowanie kategorii z feedu zewnętrznego</h3>
            <div className="mt-3 space-y-2">
              <input
                value={srcCatName}
                onChange={(e) => setSrcCatName(e.target.value)}
                placeholder="Ścieżka w XML sklepu (np. RTV > Dźwięk > Słuchawki)"
                className="h-10 w-full rounded-xl border border-slate-300 px-3 text-xs"
              />
              <div className="flex gap-2">
                <select
                  value={mapCatId}
                  onChange={(e) => setMapCatId(e.target.value)}
                  className="h-10 flex-1 rounded-xl border border-slate-300 px-3 text-xs"
                >
                  {data.categories.map((rawC) => {
                    const c = rawC as Record<string, unknown>;
                    return (
                      <option key={String(c.id)} value={String(c.id)}>
                        {String(c.name)}
                      </option>
                    );
                  })}
                </select>
                <button
                  type="button"
                  disabled={busy || srcCatName.length < 2}
                  onClick={() =>
                    runAction(
                      { action: 'map_category', sourceCategory: srcCatName, categoryId: mapCatId },
                      'Zapisano regułę mapowania kategorii.'
                    )
                  }
                  className="pr-btn h-10 rounded-xl bg-blue-700 px-4 text-xs font-bold text-white"
                >
                  Zmapuj
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 9. USERS & AUDIT LOGS */}
      {tab === 'audit' && (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="text-sm font-bold text-slate-900">Zarejestrowani użytkownicy i role RBAC</h3>
            <ul className="mt-3 divide-y divide-slate-100 text-xs">
              {data.users.map((rawU) => {
                const u = rawU as Record<string, unknown>;
                return (
                  <li key={String(u.id)} className="flex items-center justify-between py-2.5">
                    <span>{String(u.email)}</span>
                    <span className="mono-code rounded bg-slate-100 px-2 py-0.5 font-bold">{String(u.role)}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="text-sm font-bold text-slate-900">Dziennik ADMIN_AUDIT_LOGS</h3>
            <ul className="mt-3 divide-y divide-slate-100 text-xs">
              {data.auditLogs.map((rawLog) => {
                const log = rawLog as Record<string, unknown>;
                return (
                  <li key={String(log.id)} className="py-2.5">
                    <div className="flex justify-between font-bold text-slate-800">
                      <span>{String(log.action)} ({String(log.entity_type)})</span>
                      <span className="text-slate-400">{formatDateTimePl(String(log.created_at || ''))}</span>
                    </div>
                    <p className="text-slate-600">{String(log.details || log.entity_id || '')}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
