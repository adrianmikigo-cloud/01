'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Heart,
  Layers,
  ShieldCheck,
  TrendingDown,
  User,
  Menu,
  X,
  BarChart3,
  Flame
} from 'lucide-react';
import { SearchAutocomplete } from '@/components/search/SearchAutocomplete';
import { useClientLists } from '@/hooks/useClientStorage';
import type { CategoryNode } from '@/types/domain';

export function Header({
  categories,
  user
}: {
  categories: CategoryNode[];
  user: { email: string; role: 'USER' | 'ADMIN' } | null;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { compareSlugs, localFavIds } = useClientLists();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      {/* Top Disclosure & Status Strip */}
      <div className="border-b border-slate-100 bg-slate-900 text-slate-200">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-xs">
          <div className="flex items-center gap-2">
            <span className="rounded bg-amber-500/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-amber-300">
              TRYB DEMO
            </span>
            <span className="text-slate-300">
               Niezależna porównywarka cen · Ranking ofert bez płatnego faworyzowania · Linki afiliacyjne oznaczone jawnie
            </span>
          </div>
          <div className="hidden items-center gap-4 sm:flex">
            <Link href="/info/afiliacja" className="text-slate-300 hover:text-white">
              Jak działa afiliacja?
            </Link>
            {user?.role === 'ADMIN' ? (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1 font-semibold text-emerald-400 hover:text-emerald-300"
              >
                <ShieldCheck className="h-3.5 w-3.5" /> Panel Administratora
              </Link>
            ) : (
              <Link href="/admin" className="text-slate-300 hover:text-white">
                Panel Admin
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        {/* PriceRadar Logo */}
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white shadow-xs">
            <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none" aria-hidden="true">
              <circle cx="16" cy="16" r="11" stroke="#38BDF8" strokeWidth="1.8" strokeOpacity="0.5" />
              <circle cx="16" cy="16" r="6.5" stroke="#60A5FA" strokeWidth="1.8" />
              <path d="M16 16L24 8" stroke="#10B981" strokeWidth="2.4" strokeLinecap="round" />
              <circle cx="24" cy="8" r="2.3" fill="#10B981" />
            </svg>
          </span>
          <div>
            <span className="block text-lg font-extrabold tracking-tight text-slate-900">
              Price<span className="text-blue-700">Radar</span>
              <span className="text-xs font-semibold text-slate-400">.pl</span>
            </span>
            <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-500">
              Monitoring cen i historii
            </span>
          </div>
        </Link>

        {/* Desktop Search */}
        <div className="hidden max-w-xl flex-1 md:block">
          <SearchAutocomplete />
        </div>

        {/* Quick Nav Actions */}
        <nav className="hidden items-center gap-1.5 lg:flex" aria-label="Szybkie sekcje">
          <Link
            href="/szukaj?sort=biggest_drop"
            className="pr-btn inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            <TrendingDown className="h-4 w-4 text-emerald-600" />
            <span>Promocje</span>
          </Link>
          <Link
            href="/szukaj?sort=popularity"
            className="pr-btn inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            <Flame className="h-4 w-4 text-amber-600" />
            <span>Popularne</span>
          </Link>
          <Link
            href="/produkt/samsung-galaxy-s25-256gb#historia-cen"
            className="pr-btn inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            <BarChart3 className="h-4 w-4 text-blue-600" />
            <span>Historia cen</span>
          </Link>
          <Link
            href="/ulubione"
            className="pr-btn relative inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            <Heart className="h-4 w-4 text-rose-600" />
            <span>Ulubione</span>
            {localFavIds.length > 0 && (
              <span className="mono-code rounded-full bg-rose-100 px-1.5 py-0.5 text-[11px] font-bold text-rose-700">
                {localFavIds.length}
              </span>
            )}
          </Link>
          <Link
            href="/porownaj"
            className="pr-btn relative inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            <Layers className="h-4 w-4 text-indigo-600" />
            <span>Porównaj</span>
            {compareSlugs.length > 0 && (
              <span className="mono-code rounded-full bg-indigo-100 px-1.5 py-0.5 text-[11px] font-bold text-indigo-700">
                {compareSlugs.length}
              </span>
            )}
          </Link>
          <Link
            href={user ? (user.role === 'ADMIN' ? '/admin' : '/ulubione') : '/logowanie'}
            className="pr-btn ml-1 inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-100"
          >
            <User className="h-4 w-4 text-blue-700" />
            <span>{user ? user.email.split('@')[0] : 'Logowanie'}</span>
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="pr-btn inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 lg:hidden"
          aria-label="Menu nawigacji"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Search Bar */}
      <div className="px-4 pb-3 md:hidden">
        <SearchAutocomplete placeholder="Szukaj produktu, modelu lub EAN..." />
      </div>

      {/* Dynamic Categories Ribbon (fetched 100% from PostgreSQL!) */}
      <div className="border-t border-slate-100 bg-slate-50/80">
        <div className="mx-auto flex max-w-7xl items-center gap-1.5 overflow-x-auto px-4 py-2 no-scrollbar">
          <Link
            href="/szukaj"
            className="shrink-0 rounded-lg bg-slate-900 px-3 py-1 text-xs font-semibold text-white"
          >
            Wszystkie kategorie ({categories.length})
          </Link>
          {categories.slice(0, 14).map((cat) => (
            <Link
              key={cat.id}
              href={`/kategoria/${cat.slug}`}
              className="shrink-0 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-white hover:text-blue-700"
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/szukaj?sort=biggest_drop"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl border border-slate-200 p-3 text-sm font-semibold"
            >
              Promocje i obniżki
            </Link>
            <Link
              href="/szukaj?sort=popularity"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl border border-slate-200 p-3 text-sm font-semibold"
            >
              Najpopularniejsze
            </Link>
            <Link
              href="/ulubione"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl border border-slate-200 p-3 text-sm font-semibold"
            >
              Ulubione i Alerty ({localFavIds.length})
            </Link>
            <Link
              href="/porownaj"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl border border-slate-200 p-3 text-sm font-semibold"
            >
              Porównywarka ({compareSlugs.length})
            </Link>
            <Link
              href="/logowanie"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm font-semibold text-blue-800"
            >
              {user ? `Konto: ${user.email}` : 'Logowanie / Rejestracja'}
            </Link>
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl border border-slate-200 bg-slate-900 p-3 text-sm font-semibold text-white"
            >
              Panel Administratora
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
