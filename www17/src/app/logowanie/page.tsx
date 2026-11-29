'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { KeyRound, ShieldCheck, LogOut } from 'lucide-react';

export default function AuthLoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [currentUser, setCurrentUser] = useState<{ email: string; role: string } | null>(null);

  useEffect(() => {
    fetch('/api/auth')
      .then((r) => r.json())
      .then((d) => setCurrentUser(d.user));
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: mode, email, password })
    });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error || 'Błąd logowania.');
      return;
    }
    router.push(json.user?.role === 'ADMIN' ? '/admin' : '/ulubione');
    router.refresh();
  };

  const logout = async () => {
    await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'logout' })
    });
    setCurrentUser(null);
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        {currentUser ? (
          <div className="space-y-4 text-center">
            <ShieldCheck className="mx-auto h-10 w-10 text-emerald-600" />
            <h1 className="text-xl font-extrabold text-slate-900">Jesteś zalogowany</h1>
            <p className="text-xs text-slate-600">
              Konto: <strong>{currentUser.email}</strong> · Rola RBAC: <strong>{currentUser.role}</strong>
            </p>
            <div className="flex justify-center gap-2">
              {currentUser.role === 'ADMIN' && (
                <button
                  type="button"
                  onClick={() => router.push('/admin')}
                  className="pr-btn rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white"
                >
                  Otwórz Panel Admin
                </button>
              )}
              <button
                type="button"
                onClick={logout}
                className="pr-btn inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-700"
              >
                <LogOut className="h-3.5 w-3.5" /> Wyloguj
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2 text-xs font-bold uppercase text-blue-700">
              <KeyRound className="h-4 w-4" /> Uwierzytelnianie sesyjne (scrypt + HMAC Cookie)
            </div>
            <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
              {mode === 'login' ? 'Zaloguj się do PriceRadar' : 'Utwórz nowe konto'}
            </h1>

            <div className="mt-4 flex gap-2 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`flex-1 rounded-lg py-1.5 text-xs font-bold ${
                  mode === 'login' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                }`}
              >
                Logowanie
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`flex-1 rounded-lg py-1.5 text-xs font-bold ${
                  mode === 'register' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                }`}
              >
                Rejestracja
              </button>
            </div>

            <form onSubmit={submit} className="mt-5 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Adres e-mail</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Hasło (min. 6 znaków)</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm"
                />
              </div>

              {error && <p className="text-xs font-bold text-rose-600">{error}</p>}

              <button
                type="submit"
                className="pr-btn w-full rounded-xl bg-blue-700 py-3 text-sm font-bold text-white hover:bg-blue-800"
              >
                {mode === 'login' ? 'Zaloguj się' : 'Zarejestruj konto'}
              </button>
            </form>

            {/* Quick Fill Demo Accounts */}
            <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs">
              <p className="font-bold text-slate-800">Konta testowe [DEMO] (wypełnij 1 kliknięciem):</p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setEmail('admin@priceradar.pl');
                    setPassword('PriceRadarAdmin!2026');
                  }}
                  className="pr-btn rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-semibold text-slate-800 hover:border-blue-500"
                >
                  Konto ADMIN (Panel)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setEmail('jan.kowalski@demo.pl');
                    setPassword('DemoKlient!2026');
                  }}
                  className="pr-btn rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-semibold text-slate-800 hover:border-blue-500"
                >
                  Konto Użytkownika
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
