import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/jetbrains-mono';
import '@/styles/globals.css';
import { Header } from '@/components/layout/Header';
import { Footer, CookieConsentBanner } from '@/components/layout/Footer';
import { getCategoriesTree } from '@backend/modules/catalog/catalogService';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@backend/common/auth';
import { getServerConfig } from '@backend/config/env';

export const metadata: Metadata = {
  metadataBase: new URL(getServerConfig().siteUrl),
  title: {
    default: 'PriceRadar.pl — Polska porównywarka cen, historii i świeżości ofert',
    template: '%s | PriceRadar.pl'
  },
  description:
    'Porównuj zweryfikowane ceny w sklepach internetowych, sprawdzaj całkowity koszt z dostawą, analizuj 12-miesięczną historię cen i ustawiaj alerty cenowe.',
  icons: {
    icon: '/favicon.svg'
  },
  openGraph: {
    type: 'website',
    locale: 'pl_PL',
    siteName: 'PriceRadar.pl',
    title: 'PriceRadar.pl — Polska porównywarka cen produktów',
    description:
      'Niezależne porównanie cen z kontrolą świeżości feedów sklepowych i historią cen z 12 miesięcy.'
  }
};

export default async function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const [{ roots }, cookieStore] = await Promise.all([
    getCategoriesTree(),
    cookies()
  ]);
  const session = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);

  return (
    <html lang="pl">
      <body className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
        <Header
          categories={roots}
          user={session ? { email: session.email, role: session.role } : null}
        />
        <main className="flex-1">{children}</main>
        <Footer />
        <CookieConsentBanner />
      </body>
    </html>
  );
}
