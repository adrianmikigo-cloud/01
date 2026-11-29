import React from 'react';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { Lock, ShieldCheck } from 'lucide-react';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@backend/common/auth';
import { getAdminFullSnapshot } from '@backend/modules/admin/adminService';
import { AdminConsole } from '@/components/admin/AdminConsole';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const cookieStore = await cookies();
  const session = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);

  if (!session || session.role !== 'ADMIN') {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-8">
          <Lock className="mx-auto h-12 w-12 text-amber-600" />
          <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
            Dostęp chroniony uprawnieniami RBAC (ADMIN)
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            Panel administracyjny PriceRadar wymaga aktywnej sesji z rolą <code>ADMIN</code>. W środowisku demonstracyjnym możesz zalogować się kontem administratora jednym kliknięciem na stronie logowania.
          </p>
          <Link
            href="/logowanie"
            className="pr-btn mt-6 inline-flex rounded-xl bg-blue-700 px-6 py-3 text-xs font-bold text-white hover:bg-blue-800"
          >
            Przejdź do logowania Administratora →
          </Link>
        </div>
      </div>
    );
  }

  const snapshot = await getAdminFullSnapshot();

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-slate-900 p-6 text-white">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
            <ShieldCheck className="h-4 w-4" /> Autoryzowana sesja RBAC: {session.email}
          </div>
          <h1 className="mt-1 text-2xl font-extrabold">
            Centrum Operacyjne PriceRadar.pl
          </h1>
          <p className="mt-0.5 text-xs text-slate-400">
            Zarządzanie katalogiem, dopasowaniami EAN/MPN, adapterami afiliacyjnymi, importami XML/CSV/JSON oraz audytem.
          </p>
        </div>
        <Link
          href="/logowanie"
          className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
        >
          Zarządzaj sesją
        </Link>
      </header>

      <AdminConsole initialData={snapshot} />
    </div>
  );
}
