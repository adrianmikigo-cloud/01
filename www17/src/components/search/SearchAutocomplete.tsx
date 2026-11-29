'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Search, ArrowRight, Barcode, Tag } from 'lucide-react';
import { formatPln } from '@/lib/format';

interface SuggestionProduct {
  id: string;
  name: string;
  slug: string;
  brandName: string;
  lowestPrice: number | null;
  offerCount: number;
  imageUrl: string;
  ean: string | null;
}

interface SuggestionCategory {
  name: string;
  slug: string;
  productCount: number;
}

export function SearchAutocomplete({
  initialQuery = '',
  large = false,
  placeholder = 'Szukaj po nazwie, marce, modelu, kodzie EAN lub MPN (np. Galaxy S25, 8806095851234)...'
}: {
  initialQuery?: string;
  large?: boolean;
  placeholder?: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<SuggestionProduct[]>([]);
  const [categories, setCategories] = useState<SuggestionCategory[]>([]);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    const clean = query.trim();
    if (clean.length < 2) {
      setProducts([]);
      setCategories([]);
      return undefined;
    }

    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        const res = await fetch(
          `/api/search?autocomplete=1&q=${encodeURIComponent(clean)}`,
          { signal: ctrl.signal }
        );
        if (res.ok) {
          const json = await res.json();
          setProducts(json.products || []);
          setCategories(json.categories || []);
        }
      } catch {
        // aborted
      } finally {
        setLoading(false);
      }
    }, 150);

    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [query]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setOpen(false);
    router.push(`/szukaj?q=${encodeURIComponent(query.trim())}`);
  };

  const showDropdown = open && query.trim().length >= 2;

  return (
    <div ref={wrapRef} className="relative w-full">
      <form onSubmit={handleSubmit} role="search" className="relative flex items-center">
        <Search
          className={`pointer-events-none absolute left-4 text-slate-400 ${
            large ? 'h-5 w-5' : 'h-4 w-4'
          }`}
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder={placeholder}
          aria-label="Wyszukaj produkt, model, EAN lub MPN"
          className={`w-full rounded-2xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none ${
            large
              ? 'h-14 pl-12 pr-36 text-base shadow-sm'
              : 'h-11 pl-10 pr-28 text-sm'
          }`}
        />
        <button
          type="submit"
          className={`pr-btn absolute right-1.5 inline-flex items-center gap-1.5 rounded-xl bg-blue-700 font-semibold text-white hover:bg-blue-800 ${
            large ? 'h-11 px-5 text-sm' : 'h-8 px-3.5 text-xs'
          }`}
        >
          <span>Szukaj</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </form>

      {showDropdown && (
        <div
          className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
          style={{ transformOrigin: 'top center' }}
        >
          {categories.length > 0 && (
            <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-2.5">
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Dopasowane kategorie
              </p>
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/kategoria/${cat.slug}`}
                    onClick={() => setOpen(false)}
                    className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-blue-400 hover:text-blue-700"
                  >
                    <Tag className="h-3 w-3 text-blue-600" />
                    <span>{cat.name}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="divide-y divide-slate-100">
            {products.map((p) => (
              <Link
                key={p.id}
                href={`/produkt/${p.slug}`}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3.5 px-4 py-3 transition-colors hover:bg-slate-50"
              >
                <img
                  src={p.imageUrl}
                  alt={p.name}
                  className="h-12 w-12 shrink-0 rounded-lg border border-slate-200 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">{p.name}</p>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>{p.brandName}</span>
                    {p.ean && (
                      <span className="mono-code inline-flex items-center gap-1 text-[11px] text-slate-400">
                        <Barcode className="h-3 w-3" /> {p.ean}
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className="tabular-price text-sm font-bold text-blue-700">
                    od {formatPln(p.lowestPrice)}
                  </p>
                  <p className="text-[11px] text-slate-500">{p.offerCount} ofert</p>
                </div>
              </Link>
            ))}

            {!loading && products.length === 0 && (
              <div className="px-4 py-5 text-center text-sm text-slate-500">
                Brak bezpośrednich podpowiedzi dla „{query}” — wciśnij Enter, aby uruchomić pełne wyszukiwanie z tolerancją literówek.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
