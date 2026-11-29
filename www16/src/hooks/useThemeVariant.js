import { useState, useEffect, useCallback } from 'react';
import { THEME_VARIANTS } from '../utilities/studioData.js';

const STORAGE_KEY = 'aether16_theme_variant';
const VALID_IDS = THEME_VARIANTS.map((v) => v.id);

function resolveInitialTheme() {
  if (typeof window === 'undefined') return 'dark-future';
  const params = new URLSearchParams(window.location.search);
  const fromUrl = params.get('theme');
  if (fromUrl && VALID_IDS.includes(fromUrl)) return fromUrl;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && VALID_IDS.includes(saved)) return saved;
  } catch {
    // ignore private mode restrictions
  }
  return 'dark-future';
}

export function useThemeVariant() {
  const [theme, setThemeState] = useState(resolveInitialTheme);

  const setTheme = useCallback((nextId, { instant = false } = {}) => {
    if (!VALID_IDS.includes(nextId)) return;
    const root = document.documentElement;
    if (instant) {
      root.setAttribute('data-instant-switch', 'true');
    }
    root.setAttribute('data-theme', nextId);
    setThemeState(nextId);
    try {
      window.localStorage.setItem(STORAGE_KEY, nextId);
      const url = new URL(window.location.href);
      url.searchParams.set('theme', nextId);
      window.history.replaceState({}, '', url);
    } catch {
      // ignore
    }
    if (instant) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          root.removeAttribute('data-instant-switch');
        });
      });
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.metaKey || e.ctrlKey || e.altKey) {
        return;
      }
      if (e.key === '1') setTheme('dark-future', { instant: true });
      if (e.key === '2') setTheme('creative-studio', { instant: true });
      if (e.key === '3') setTheme('premium-editorial', { instant: true });
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setTheme]);

  const activeVariant = THEME_VARIANTS.find((v) => v.id === theme) || THEME_VARIANTS[0];

  return { theme, setTheme, activeVariant, variants: THEME_VARIANTS };
}
