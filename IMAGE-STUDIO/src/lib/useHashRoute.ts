import { useEffect, useState } from 'react';

export type RouteId = 'dashboard' | 'sources' | 'generator' | 'gallery' | 'animation' | 'cinema' | 'compare' | 'settings';

const ROUTES: RouteId[] = ['dashboard', 'sources', 'generator', 'gallery', 'animation', 'cinema', 'compare', 'settings'];

export function parseHash(hash: string): RouteId {
  const clean = hash.replace(/^#\/?/, '').split('?')[0];
  return (ROUTES.includes(clean as RouteId) ? clean : 'dashboard') as RouteId;
}

/**
 * Hash routing, not history routing: GitHub Pages serves static files, so any
 * path-based route would 404 on refresh.
 */
export function useHashRoute(): [RouteId, (r: RouteId) => void] {
  const [route, setRoute] = useState<RouteId>(() => parseHash(window.location.hash));
  useEffect(() => {
    const onHash = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onHash);
    if (!window.location.hash) window.history.replaceState(null, '', '#/dashboard');
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const go = (r: RouteId) => {
    window.location.hash = `#/${r}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  return [route, go];
}
