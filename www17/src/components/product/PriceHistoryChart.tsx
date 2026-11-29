'use client';

import React, { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import { TrendingDown, TrendingUp, Calendar } from 'lucide-react';
import { formatDateTimePl, formatPln } from '@/lib/format';
import type { PriceHistorySummary } from '@/types/domain';

const RANGES = [
  { days: 7, label: '7 dni' },
  { days: 30, label: '30 dni' },
  { days: 90, label: '90 dni' },
  { days: 180, label: '6 mies.' },
  { days: 365, label: '12 mies.' }
];

export function PriceHistoryChart({
  slug,
  initialHistory
}: {
  slug: string;
  initialHistory: PriceHistorySummary;
}) {
  const [summary, setSummary] = useState<PriceHistorySummary>(initialHistory);
  const [loading, setLoading] = useState(false);

  const selectRange = async (days: number) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/products/${encodeURIComponent(slug)}/history?days=${days}`);
      if (res.ok) {
        const next = (await res.json()) as PriceHistorySummary;
        setSummary(next);
      }
    } finally {
      setLoading(false);
    }
  };

  const chartData = summary.points.map((pt) => ({
    dateLabel: new Intl.DateTimeFormat('pl-PL', {
      day: '2-digit',
      month: 'short'
    }).format(new Date(pt.recordedAt)),
    fullDate: formatDateTimePl(pt.recordedAt),
    minPrice: pt.minPrice,
    maxPrice: pt.maxPrice
  }));

  return (
    <section
      id="historia-cen"
      aria-labelledby="historia-cen-tytul"
      className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 id="historia-cen-tytul" className="text-lg font-extrabold text-slate-900">
              Historia cen z bazy PRICE_HISTORY
            </h2>
            <span className="mono-code rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
              DANE DEMO
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Każda zmiana ceny wykryta podczas importu feedu sklepowego jest zapisywana ze znacznikiem czasu.
          </p>
        </div>

        {/* Range Switcher */}
        <div className="flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
          {RANGES.map((r) => (
            <button
              key={r.days}
              type="button"
              onClick={() => selectRange(r.days)}
              className={`pr-btn rounded-lg px-3 py-1.5 text-xs font-semibold ${
                summary.rangeDays === r.days
                  ? 'bg-blue-700 text-white shadow-2xs'
                  : 'text-slate-600 hover:bg-white'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* 5 Required Summary Metrics (CZĘŚĆ 7) */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
          <span className="block text-[11px] text-slate-500">Cena aktualna</span>
          <strong className="tabular-price mt-0.5 block text-base font-extrabold text-slate-900">
            {formatPln(summary.currentPrice)}
          </strong>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3">
          <span className="block text-[11px] text-emerald-800">Cena minimalna</span>
          <strong className="tabular-price mt-0.5 block text-base font-extrabold text-emerald-700">
            {formatPln(summary.minPrice)}
          </strong>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
          <span className="block text-[11px] text-slate-500">Cena maksymalna</span>
          <strong className="tabular-price mt-0.5 block text-base font-bold text-slate-700">
            {formatPln(summary.maxPrice)}
          </strong>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
          <span className="block text-[11px] text-slate-500">Zmiana w okresie</span>
          <strong
            className={`tabular-price mt-0.5 inline-flex items-center gap-1 text-base font-extrabold ${
              (summary.changePercent ?? 0) <= 0 ? 'text-emerald-700' : 'text-rose-600'
            }`}
          >
            {(summary.changePercent ?? 0) <= 0 ? (
              <TrendingDown className="h-4 w-4" />
            ) : (
              <TrendingUp className="h-4 w-4" />
            )}
            {summary.changePercent !== null ? `${summary.changePercent}%` : '0%'}
          </strong>
        </div>
        <div className="col-span-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:col-span-1">
          <span className="block text-[11px] text-slate-500">Ostatnia aktualizacja</span>
          <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-slate-800">
            <Calendar className="h-3.5 w-3.5 text-blue-600" />
            {formatDateTimePl(summary.lastUpdatedAt)}
          </span>
        </div>
      </div>

      {/* Recharts Interactive Area Chart */}
      <div className={`mt-6 h-72 w-full transition-opacity ${loading ? 'opacity-50' : 'opacity-100'}`}>
        {chartData.length === 0 ? (
          <div className="flex h-full items-center justify-center rounded-xl bg-slate-50 text-sm text-slate-500">
            Brak zapisanych punktów historii w wybranym przedziale czasowym.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 16, left: 4, bottom: 4 }}>
              <defs>
                <linearGradient id="prPriceGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1D4ED8" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#1D4ED8" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="dateLabel"
                tick={{ fontSize: 11, fill: '#64748B' }}
                tickLine={false}
                axisLine={{ stroke: '#CBD5E1' }}
              />
              <YAxis
                domain={['auto', 'auto']}
                tick={{ fontSize: 11, fill: '#64748B' }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => `${val} zł`}
                width={74}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #CBD5E1',
                  boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.12)',
                  fontSize: '12px'
                }}
                formatter={(value: unknown) => [formatPln(Number(value)), 'Najniższa cena dnia']}
                labelFormatter={(_label, payload) =>
                  payload?.[0]?.payload?.fullDate || String(_label)
                }
              />
              <Area
                type="monotone"
                dataKey="minPrice"
                stroke="#1D4ED8"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#prPriceGradient)"
                activeDot={{ r: 5, fill: '#059669', stroke: '#FFFFFF', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}
