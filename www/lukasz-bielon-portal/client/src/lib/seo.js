import { useEffect } from 'react';

export function useSEO({ title, description, image, type = 'website', path }) {
  useEffect(() => {
    const fullTitle = title ? `${title} | Łukasz Bielon` : 'Łukasz Bielon — oficjalny portal twórcy';
    document.title = fullTitle;
    const set = (selector, attr, value) => {
      let el = document.head.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        const [key, val] = attr;
        el.setAttribute(key, val);
        document.head.appendChild(el);
      }
      el.setAttribute('content', value || '');
    };
    const desc = description || 'Newsy, TikTok, MMA, PRIME, LIVE, memy i generatory dla społeczności.';
    const img = image || '/media/og-default.svg';
    const url = `${window.location.origin}${path || window.location.pathname}`;
    set('meta[name="description"]', ['name', 'description'], desc);
    set('meta[property="og:title"]', ['property', 'og:title'], fullTitle);
    set('meta[property="og:description"]', ['property', 'og:description'], desc);
    set('meta[property="og:image"]', ['property', 'og:image'], new URL(img, window.location.origin).href);
    set('meta[property="og:url"]', ['property', 'og:url'], url);
    set('meta[property="og:type"]', ['property', 'og:type'], type);
    set('meta[name="twitter:card"]', ['name', 'twitter:card'], 'summary_large_image');
    set('meta[name="twitter:title"]', ['name', 'twitter:title'], fullTitle);
    set('meta[name="twitter:description"]', ['name', 'twitter:description'], desc);
    set('meta[name="twitter:image"]', ['name', 'twitter:image'], new URL(img, window.location.origin).href);
    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical); }
    canonical.href = url;
  }, [title, description, image, type, path]);
}
