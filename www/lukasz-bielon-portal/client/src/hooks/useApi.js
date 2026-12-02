import { useEffect, useState, useCallback } from 'react';
import { api } from '../lib/api.js';

export function useApi(path, { immediate = true, transform } = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(immediate));
  const [error, setError] = useState(null);
  const load = useCallback(async () => {
    if (!path) return;
    setLoading(true); setError(null);
    try {
      const result = await api.get(path);
      setData(transform ? transform(result) : result);
    } catch (e) { setError(e); }
    finally { setLoading(false); }
  }, [path, transform]);
  useEffect(() => { if (immediate) load(); }, [immediate, load]);
  return { data, loading, error, reload: load, setData };
}

export function useReveal() {
  useEffect(() => {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('visible'); obs.unobserve(entry.target); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px' });
    const observe = () => document.querySelectorAll('.reveal:not(.visible)').forEach((el) => observer.observe(el));
    observe();
    const mo = new MutationObserver(observe);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { observer.disconnect(); mo.disconnect(); };
  }, []);
}
