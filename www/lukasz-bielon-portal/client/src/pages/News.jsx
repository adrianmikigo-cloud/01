import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../lib/api.js';
import { usePortal } from '../context/PortalContext.jsx';
import { useSEO } from '../lib/seo.js';
import { PageHero, Breadcrumbs, ArticleCard, Spinner, ErrorState } from '../components/ui/index.jsx';
import { Icon } from '../components/ui/Icons.jsx';

export default function News() {
  const [params, setParams] = useSearchParams();
  const { categories } = usePortal();
  const [state, setState] = useState({ items: [], page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const category = params.get('kategoria') || '';
  const tag = params.get('tag') || '';
  const q = params.get('q') || '';
  const page = Number(params.get('strona') || 1);
  useSEO({ title: 'Aktualności', description: 'Newsy Łukasza Bielona: TikTok, MMA, PRIME, freak fight, LIVE, social media i wydarzenia.' });
  useEffect(() => {
    setLoading(true); setError(null);
    const query = new URLSearchParams({ page: String(page), limit: '9' });
    if (category) query.set('category', category);
    if (q) query.set('q', q);
    if (tag) query.set('tag', tag);
    api.get(`/articles?${query}`).then(setState).catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, [category, q, tag, page]);
  const setParam = (key, value) => { const next = new URLSearchParams(params); if (value) next.set(key, value); else next.delete(key); next.delete('strona'); setParams(next); };
  const title = useMemo(() => categories.find((c) => c.slug === category)?.name || 'Aktualności', [categories, category]);
  return (
    <>
      <PageHero eyebrow="Portal informacyjny" title={`${title.replace(/(.+)/, '<span>$1</span>')}`} lead="Wiadomości, analizy i zapowiedzi. Filtruj kategorie, szukaj tematów i udostępniaj artykuły." />
      <section className="section"><div className="container">
        <Breadcrumbs items={[{ label: title }]} />{tag && <div className="chip-row" style={{ marginBottom: 20 }}><span className="chip active">Tag: #{tag}</span><button className="chip" onClick={() => setParam('tag', '')}>Wyczyść tag</button></div>}
        <div className="toolbar">
          <div className="search-box"><Icon name="Search" size={18} /><input className="input" type="search" placeholder="Szukaj artykułów…" defaultValue={q} aria-label="Szukaj artykułów" onKeyDown={(e) => { if (e.key === 'Enter') setParam('q', e.currentTarget.value.trim()); }} /></div>
          <span className="muted" style={{ fontSize: '.82rem' }}>{state.total} wyników</span>
        </div>
        <div className="chip-row" style={{ marginBottom: 30 }}>
          <button className={`chip ${!category ? 'active' : ''}`} onClick={() => setParam('kategoria', '')}>Wszystkie</button>
          {categories.map((c) => <button key={c.id} className={`chip ${category === c.slug ? 'active' : ''}`} onClick={() => setParam('kategoria', c.slug)}>{c.name}</button>)}
        </div>
        {loading ? <Spinner /> : error ? <ErrorState message={error} /> : state.items.length === 0 ? <div className="empty-state"><h3>Brak wyników</h3><p>Zmień kategorię lub frazę wyszukiwania.</p></div> : <div className="grid grid--3">{state.items.map((a, i) => <ArticleCard key={a.id} article={a} delay={i * 60} />)}</div>}
        {state.pages > 1 && <div className="pagination">{Array.from({ length: state.pages }, (_, i) => i + 1).map((p) => <button key={p} className={p === page ? 'active' : ''} onClick={() => { const next = new URLSearchParams(params); next.set('strona', String(p)); setParams(next); }} aria-label={`Strona ${p}`} aria-current={p === page}>{p}</button>)}</div>}
      </div></section>
    </>
  );
}
