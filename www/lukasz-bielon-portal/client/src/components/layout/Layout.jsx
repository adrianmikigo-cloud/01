import { Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import AppearanceSwitcher from '../ui/AppearanceSwitcher.jsx';
import { useReveal } from '../../hooks/useApi.js';
import { usePortal } from '../../context/PortalContext.jsx';

export default function Layout() {
  const { pathname } = useLocation();
  const { toast } = usePortal();
  useReveal();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => {
    const handler = (e) => toast(e.detail.message, e.detail.type);
    window.addEventListener('lb-toast', handler);
    return () => window.removeEventListener('lb-toast', handler);
  }, [toast]);
  const isAdmin = pathname.startsWith('/admin');
  return (
    <>
      {!isAdmin && <Header />}
      <main id="main" style={{ paddingTop: isAdmin ? 0 : 'var(--header-h)' }}><Outlet /></main>
      {!isAdmin && <Footer />}
      {!isAdmin && <AppearanceSwitcher />}
    </>
  );
}
