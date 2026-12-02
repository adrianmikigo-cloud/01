import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api.js';

const PortalContext = createContext(null);
const LOCAL_KEY = 'lb_appearance';

export function PortalProvider({ children }) {
  const [settings, setSettings] = useState({ appearance: { layout: 'impact', theme: 'black-red' }, social: {}, seo: {} });
  const [categories, setCategories] = useState([]);
  const [live, setLive] = useState(null);
  const [ai, setAi] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [ready, setReady] = useState(false);

  const toast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);

  const applyAppearance = useCallback((appearance) => {
    if (!appearance) return;
    document.documentElement.dataset.theme = appearance.theme || 'black-red';
    document.documentElement.dataset.layout = appearance.layout || 'impact';
  }, []);

  useEffect(() => {
    const local = (() => { try { return JSON.parse(localStorage.getItem(LOCAL_KEY)); } catch { return null; } })();
    if (local) applyAppearance(local);
    api.get('/bootstrap')
      .then((data) => {
        setSettings(data.settings);
        setCategories(data.categories || []);
        setLive(data.live);
        setAi(data.ai);
        const merged = { ...data.settings.appearance, ...(local || {}) };
        applyAppearance(merged);
      })
      .catch(() => { if (!local) applyAppearance({ theme: 'black-red', layout: 'impact' }); })
      .finally(() => setReady(true));
  }, [applyAppearance]);

  const setAppearance = useCallback((next, persistLocal = true) => {
    setSettings((s) => ({ ...s, appearance: { ...s.appearance, ...next } }));
    const merged = { ...settings.appearance, ...next };
    applyAppearance(merged);
    if (persistLocal) localStorage.setItem(LOCAL_KEY, JSON.stringify(merged));
  }, [applyAppearance, settings.appearance]);

  const value = useMemo(() => ({ settings, categories, live, ai, ready, toast, setAppearance, applyAppearance, setSettings }), [settings, categories, live, ai, ready, toast, setAppearance, applyAppearance]);
  return (
    <PortalContext.Provider value={value}>
      {children}
      <div className="toast-region" aria-live="polite" aria-atomic="false">
        {toasts.map((t) => <div key={t.id} className={`toast toast--${t.type}`}>{t.message}</div>)}
      </div>
    </PortalContext.Provider>
  );
}

export const usePortal = () => {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal musi być użyty wewnątrz PortalProvider');
  return ctx;
};
