import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, formatDate } from '../lib/api.js';
import { useSEO } from '../lib/seo.js';
import { usePortal } from '../context/PortalContext.jsx';
import { Breadcrumbs, CategoryChip, DemoBadge, ShareRow, ArticleCard, Spinner, ErrorState } from '../components/ui/index.jsx';
import { Icon } from '../components/ui/Icons.jsx';

export default function Article() {
  const { slug } = useParams();
  const { toast } = usePortal();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [form, setForm] = useState({ author: '', body: '', website: '' });
  const [sending, setSending] = useState(false);
  useSEO({ title: data?.article?.title, description: data?.article?.excerpt, image: data?.article?.cover, type: 'article' });
  useEffect(() => {
    setData(null); setError(null);
    api.get(`/articles/${slug}`).then(setData).catch((e) => setError(e.message));
    api.post('/track', { path: `/aktualnosci/${slug}` }).catch(() => {});
  }, [slug]);
  const submit = async (e) => {
    e.preventDefault();
    if (form.author.trim().length < 2 || form.body.trim().length < 3) { toast('Uzupełnij podpis i treść komentarza.', 'error'); return; }
    setSending(true);
    try {
      const res = await api.post(`/articles/${slug}/comments`, form);
      toast(res.message, 'success');
      setForm({ author: '', body: '', website: '' });
    } catch (e) { toast(e.fields?.[0]?.message || e.message, 'error'); }
    finally { setSending(false); }
  };
  if (error) return <section className="section"><div className="container"><ErrorState message={error} /></div></section>;
  if (!data) return <section className="section"><div className="container"><Spinner /></div></section>;
  const { article, related, comments } = data;
  return (
    <article className="section">
      <div className="container">
        <Breadcrumbs items={[{ label: 'Aktualności', to: '/aktualnosci' }, { label: article.title }]} />
        <div className="article-layout">
          <div>
            <header style={{ marginBottom: 24 }}>
              <div className="card__meta"><CategoryChip category={article.category} />{article.isDemo && <DemoBadge />}<time dateTime={article.publishAt}>{formatDate(article.publishAt)}</time><span>{article.author}</span></div>
              <h1 style={{ fontSize: 'clamp(2.4rem, 5vw, 4.4rem)', marginTop: 14 }}>{article.title}</h1>
              <p className="section-lead" style={{ fontSize: '1.08rem' }}>{article.excerpt}</p>
            </header>
            <img className="article-hero" src={article.cover || '/media/cover-hero.svg'} alt="" width="1200" height="640" />
            <div className="article-content" dangerouslySetInnerHTML={{ __html: article.content }} />
            {article.tags?.length > 0 && <div className="chip-row" style={{ margin: '28px 0' }}>{article.tags.map((t) => <Link key={t} to={`/aktualnosci?tag=${t}`} className="chip">#{t}</Link>)}</div>}
            <ShareRow title={article.title} />
            <section style={{ marginTop: 44 }} aria-label="Komentarze">
              <h2 style={{ fontSize: '2rem', marginBottom: 18 }}>Komentarze ({comments.length})</h2>
              <div className="grid" style={{ gap: 12, marginBottom: 26 }}>
                {comments.length === 0 && <div className="empty-state">Brak zatwierdzonych komentarzy. Bądź pierwszy!</div>}
                {comments.map((c) => <div key={c.id} className="widget"><strong style={{ color: 'var(--accent)' }}>{c.author}</strong><span className="muted" style={{ fontSize: '.74rem', marginLeft: 10 }}>{formatDate(c.created_at)}</span><p className="text-soft" style={{ marginTop: 8, fontSize: '.92rem' }}>{c.body}</p></div>)}
              </div>
              <form className="widget form-grid" onSubmit={submit}>
                <h3 style={{ fontSize: '1.3rem' }}>Dodaj komentarz</h3>
                <input type="text" name="website" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} tabIndex={-1} autoComplete="off" style={{ position: 'absolute', left: '-9999px' }} aria-hidden="true" />
                <div className="form-row"><div className="field"><label htmlFor="author">Podpis</label><input id="author" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} maxLength={40} required /></div></div>
                <div className="field"><label htmlFor="body">Treść</label><textarea id="body" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} maxLength={1200} required /></div>
                <p className="field__hint">Komentarz trafi do moderacji. Bez spamu i ataków personalnych.</p>
                <button className="btn btn--primary" disabled={sending}><Icon name="Send" size={16} /> {sending ? 'Wysyłanie…' : 'Wyślij do moderacji'}</button>
              </form>
            </section>
          </div>
          <aside className="sidebar">
            <div className="widget"><h3>Polecane</h3><div className="grid" style={{ gap: 14 }}>{related.map((a) => <Link key={a.id} to={`/aktualnosci/${a.slug}`} style={{ display: 'grid', gridTemplateColumns: '78px 1fr', gap: 12, alignItems: 'center' }}><img src={a.cover} alt="" width="78" height="64" style={{ borderRadius: 8, objectFit: 'cover', height: 64 }} /><strong style={{ fontFamily: 'var(--font-display)', textTransform: 'uppercase', lineHeight: 1.05, fontSize: '.98rem' }}>{a.title}</strong></Link>)}{related.length === 0 && <span className="muted">Brak powiązanych wpisów.</span>}</div></div>
            <div className="widget"><h3>Narzędzia twórcy</h3><p className="text-soft" style={{ fontSize: '.88rem', marginBottom: 14 }}>Przerób ten temat na shorta, mem albo ankietę.</p><Link to="/narzedzia/generatory" className="btn btn--ghost btn--sm btn--block">Otwórz generatory</Link></div>
          </aside>
        </div>
      </div>
    </article>
  );
}
