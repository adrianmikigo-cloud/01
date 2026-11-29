'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

export function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) return;
    await fetch('/api/user/actions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'newsletter', email })
    });
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="mt-20 border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-4">
        <div className="space-y-3">
          <div className="text-xl font-extrabold text-white">
            Price<span className="text-blue-400">Radar</span>.pl
          </div>
          <p className="text-sm leading-relaxed text-slate-400">
            Polska platforma porównywania cen, weryfikacji świeżości ofert i analizy 12-miesięcznej historii cenowej.
          </p>
          <p className="rounded-lg border border-slate-800 bg-slate-900/80 p-3 text-xs text-slate-400">
            <strong className="text-slate-200">Przejrzystość afiliacji:</strong> Portal może otrzymywać prowizję od sklepów partnerskich po przejściu przez link <code>/go/&#123;offerId&#125;</code>. Prowizja nigdy nie wpływa na kolejność sortowania według najniższej ceny.
          </p>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-white">Informacje</h3>
          <ul className="space-y-2 text-sm">
            <li><Link href="/info/o-nas" className="hover:text-white">O nas i metodologia</Link></li>
            <li><Link href="/info/kontakt" className="hover:text-white">Kontakt z redakcją</Link></li>
            <li><Link href="/info/wspolpraca" className="hover:text-white">Współpraca dla sklepów (XML/CSV)</Link></li>
            <li><Link href="/admin" className="hover:text-white">Panel Administratora</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-white">Prawne i RODO</h3>
          <ul className="space-y-2 text-sm">
            <li><Link href="/info/regulamin" className="hover:text-white">Regulamin serwisu</Link></li>
            <li><Link href="/info/polityka-prywatnosci" className="hover:text-white">Polityka prywatności i RODO</Link></li>
            <li><Link href="/info/afiliacja" className="hover:text-white">Informacje o afiliacji i oznaczeniach</Link></li>
            <li><Link href="/sitemap.xml" className="hover:text-white">Mapa strony (sitemap.xml)</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-white">
            Cotygodniowy Radar Obniżek
          </h3>
          <p className="mb-3 text-xs text-slate-400">
            Otrzymuj zestawienie zweryfikowanych spadków cen (zgodność z RODO, wypisanie 1 kliknięciem).
          </p>
          {subscribed ? (
            <div className="rounded-xl border border-emerald-800 bg-emerald-950/60 p-3 text-xs text-emerald-300">
              ✓ Zapisano adres w bazie subskrybentów PriceRadar.
            </div>
          ) : (
            <form onSubmit={handleNewsletter} className="flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="twoj@email.pl"
                aria-label="Adres e-mail do newslettera"
                className="h-10 flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-white placeholder:text-slate-500"
              />
              <button
                type="submit"
                className="pr-btn h-10 rounded-xl bg-blue-600 px-4 text-xs font-semibold text-white hover:bg-blue-500"
              >
                Zapisz
              </button>
            </form>
          )}
          <div className="mt-5 flex gap-3 text-xs text-slate-400">
            <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-white">GitHub</a>
            <span>·</span>
            <Link href="/info/kontakt" className="hover:text-white">LinkedIn</Link>
            <span>·</span>
            <Link href="/info/kontakt" className="hover:text-white">X / Twitter</Link>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-900 py-4 text-center text-xs text-slate-500">
        © 2026 PriceRadar.pl (Projekt www17) · Dane cenowe oznaczone [DEMO] służą celom demonstracyjnym architektury.
      </div>
    </footer>
  );
}

export function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem('priceradar_cookie_consent');
    if (!saved) setVisible(true);
  }, []);

  const accept = (mode: 'essential' | 'all') => {
    window.localStorage.setItem('priceradar_cookie_consent', mode);
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <aside
      aria-label="Zgoda na pliki cookies (RODO)"
      className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-4xl rounded-2xl border border-slate-300 bg-white p-4 shadow-2xl sm:flex sm:items-center sm:justify-between sm:gap-6"
    >
      <p className="text-xs leading-relaxed text-slate-600">
        <strong className="text-slate-900">Szanujemy Twoją prywatność (RODO):</strong> Używamy niezbędnych plików cookies do obsługi sesji oraz zliczania anonimowych przekierowań afiliacyjnych <code>/go/&#123;offerId&#125;</code>. Szczegóły w{' '}
        <Link href="/info/polityka-prywatnosci" className="font-semibold text-blue-700 underline">
          Polityce prywatności
        </Link>.
      </p>
      <div className="mt-3 flex shrink-0 gap-2 sm:mt-0">
        <button
          type="button"
          onClick={() => accept('essential')}
          className="pr-btn rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
        >
          Tylko niezbędne
        </button>
        <button
          type="button"
          onClick={() => accept('all')}
          className="pr-btn rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
        >
          Akceptuję
        </button>
      </div>
    </aside>
  );
}
