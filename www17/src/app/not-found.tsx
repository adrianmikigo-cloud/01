import React from 'react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <div className="rounded-3xl border border-slate-200 bg-white p-10">
        <span className="mono-code text-xs font-bold text-blue-700">HTTP 404</span>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
          Nie znaleziono szukanej strony lub produktu
        </h1>
        <p className="mt-2 text-xs text-slate-500">
          Sprawdź adres URL albo skorzystaj z wyszukiwarki katalogu po nazwie, modelu lub kodzie EAN.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/"
            className="pr-btn rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white"
          >
            Strona główna
          </Link>
          <Link
            href="/szukaj"
            className="pr-btn rounded-xl border border-slate-300 px-5 py-2.5 text-xs font-bold text-slate-700"
          >
            Wyszukiwarka
          </Link>
        </div>
      </div>
    </div>
  );
}
