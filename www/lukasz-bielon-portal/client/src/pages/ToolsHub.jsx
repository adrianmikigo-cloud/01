import { Link } from 'react-router-dom';
import { useSEO } from '../lib/seo.js';
import { useApi } from '../hooks/useApi.js';
import { PageHero, Breadcrumbs, Spinner } from '../components/ui/index.jsx';
import { Icon } from '../components/ui/Icons.jsx';
import { TOOLS } from '../lib/constants.js';
import { api } from '../lib/api.js';
import { usePortal } from '../context/PortalContext.jsx';

export default function ToolsHub() {
  useSEO({ title: 'Narzędzia kreatywne', description: '12 generatorów: memy, Shorts, tytuły TikTok, opisy, posty, miniatury, cytaty, ankiety, quizy, newsy, scenariusze i pomysły na LIVE.' });
  const { data, loading, reload } = useApi('/library');
  const { toast } = usePortal();
  const remove = async (id) => { try { await api.del(`/library/${id}`); toast('Usunięto z biblioteki.', 'success'); reload(); } catch (e) { toast(e.message, 'error'); } };
  return (
    <>
      <PageHero eyebrow="Creator tools" title="<span>Narzędzia</span>" lead="Dwanaście modułów do szybkiego tworzenia. Generatory AI działają lokalnie w trybie DEMO, a po dodaniu klucza API korzystają z modelu AI." />
      <section className="section"><div className="container">
        <Breadcrumbs items={[{ label: 'Narzędzia' }]} />
        <div className="tool-grid">
          {TOOLS.map((t, i) => <Link to={t.path} key={t.id} className="tool-card reveal" style={{ '--delay': `${i * 40}ms` }}><div className="tool-card__icon"><Icon name={t.icon} size={24} /></div><h3>{t.title}</h3><p>{t.desc}</p><span className="card__link">Uruchom <Icon name="ArrowRight" size={15} /></span></Link>)}
        </div>
        <section style={{ marginTop: 64 }} aria-label="Biblioteka">
          <div className="section-head"><div><span className="eyebrow">Zapisane projekty</span><h2 className="section-title" style={{ fontSize: '2.4rem' }}>Twoja <em>biblioteka</em></h2></div><button className="btn btn--ghost btn--sm" onClick={reload}><Icon name="RotateCcw" size={15} /> Odśwież</button></div>
          {loading ? <Spinner /> : !data?.length ? <div className="empty-state">Biblioteka jest pusta. Zapisz mem, scenariusz albo wynik generatora.</div> : <div className="grid grid--3">{data.map((item) => <article className="widget" key={item.id}><div className="card__meta"><span>{item.type}</span><span>{new Date(item.created_at).toLocaleDateString('pl-PL')}</span></div><h3 style={{ fontSize: '1.2rem' }}>{item.title}</h3><pre style={{ whiteSpace: 'pre-wrap', fontSize: '.75rem', color: 'var(--muted)', maxHeight: 120, overflow: 'auto', marginTop: 10 }}>{JSON.stringify(item.payload, null, 2)}</pre><button className="btn btn--ghost btn--sm" style={{ marginTop: 12 }} onClick={() => remove(item.id)}><Icon name="Trash" size={14} /> Usuń</button></article>)}</div>}
        </section>
      </div></section>
    </>
  );
}
