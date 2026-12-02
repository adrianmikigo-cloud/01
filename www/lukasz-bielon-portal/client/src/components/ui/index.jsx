import { Link } from 'react-router-dom';
import { Icon } from './Icons.jsx';
import { formatDate, formatNumber, copyText } from '../../lib/api.js';

export function Spinner({ label = 'Ładowanie…' }) {
  return <div className="empty-state" role="status"><Icon name="RotateCcw" size={26} className="spin" /> <span style={{ marginLeft: 10 }}>{label}</span></div>;
}
export function ErrorState({ message = 'Nie udało się pobrać danych.', onRetry }) {
  return <div className="empty-state"><strong>{message}</strong>{onRetry && <div style={{ marginTop: 14 }}><button className="btn btn--ghost btn--sm" onClick={onRetry}>Spróbuj ponownie</button></div>}</div>;
}
export function DemoBadge() { return <span className="demo-badge">DEMO</span>; }
export function CategoryChip({ category }) {
  if (!category) return null;
  return <Link to={`/aktualnosci?kategoria=${category.slug}`} className="chip" style={{ minHeight: 28, fontSize: '.68rem', borderColor: `${category.color}55`, color: category.color }}>{category.name}</Link>;
}
export function SectionHead({ eyebrow, title, lead, action }) {
  return (
    <div className="section-head reveal">
      <div>{eyebrow && <span className="eyebrow">{eyebrow}</span>}<h2 className="section-title" dangerouslySetInnerHTML={{ __html: title }} />{lead && <p className="section-lead">{lead}</p>}</div>
      {action}
    </div>
  );
}
export function ArticleCard({ article, delay = 0 }) {
  return (
    <article className="card reveal" style={{ '--delay': `${delay}ms` }}>
      <Link to={`/aktualnosci/${article.slug}`} className="card__media" tabIndex={-1}>
        <img src={article.cover || '/media/cover-hero.svg'} alt="" loading="lazy" width="640" height="400" />
        {article.isDemo && <DemoBadge />}
      </Link>
      <div className="card__body">
        <div className="card__meta"><CategoryChip category={article.category} /><time dateTime={article.publishAt}>{formatDate(article.publishAt)}</time></div>
        <h3 className="card__title"><Link to={`/aktualnosci/${article.slug}`}>{article.title}</Link></h3>
        <p className="card__excerpt">{article.excerpt}</p>
        <div className="card__footer"><span>{article.author}</span><span><Icon name="Eye" size={14} /> {formatNumber(article.views)}</span></div>
      </div>
    </article>
  );
}
export function VideoCard({ video, delay = 0 }) {
  return (
    <a className="video-card reveal" style={{ '--delay': `${delay}ms` }} href={video.url} target="_blank" rel="noreferrer" aria-label={`${video.title} — otwiera TikTok w nowej karcie`}>
      <div className="video-card__thumb">
        <img src={video.thumbnail || '/media/tiktok-01.svg'} alt="" loading="lazy" width="400" height="580" />
        <div className="video-card__play"><span><Icon name="Play" size={24} /></span></div>
        <div className="video-card__info">
          {video.is_demo ? <DemoBadge /> : null}
          <h3 style={{ marginTop: video.is_demo ? 8 : 0 }}>{video.title}</h3>
          <div className="video-card__stats"><span><Icon name="Eye" size={13} /> {formatNumber(video.views)}</span><span><Icon name="Heart" size={13} /> {formatNumber(video.likes)}</span></div>
        </div>
      </div>
    </a>
  );
}
export function ShareRow({ title }) {
  const url = typeof window !== 'undefined' ? window.location.href : '';
  const encoded = encodeURIComponent(url);
  const text = encodeURIComponent(title || document.title);
  return (
    <div className="share-row">
      <a className="btn btn--sm btn--ghost" href={`https://www.facebook.com/sharer/sharer.php?u=${encoded}`} target="_blank" rel="noreferrer"><Icon name="ThumbsUp" size={15} /> Facebook</a>
      <a className="btn btn--sm btn--ghost" href={`https://twitter.com/intent/tweet?url=${encoded}&text=${text}`} target="_blank" rel="noreferrer"><Icon name="Send" size={15} /> X</a>
      <button className="btn btn--sm btn--ghost" onClick={async () => { const ok = await copyText(url); window.dispatchEvent(new CustomEvent('lb-toast', { detail: { message: ok ? 'Skopiowano link.' : 'Nie udało się skopiować.', type: ok ? 'success' : 'error' } })); }}><Icon name="Copy" size={15} /> Kopiuj link</button>
    </div>
  );
}
export function PageHero({ eyebrow, title, lead, children }) {
  return (
    <header className="page-hero">
      <div className="container">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1 dangerouslySetInnerHTML={{ __html: title }} />
        {lead && <p>{lead}</p>}
        {children}
      </div>
    </header>
  );
}
export function Breadcrumbs({ items }) {
  return <nav className="breadcrumbs" aria-label="Okruszki"><Link to="/">Start</Link>{items.map((item, i) => <span key={i} style={{ display: 'contents' }}><span>/</span>{item.to ? <Link to={item.to}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}</span>)}</nav>;
}
export function ConfirmButton({ onConfirm, children = 'Usuń', className = 'btn btn--sm btn--ghost', message = 'Na pewno usunąć?' }) {
  return <button className={className} onClick={() => { if (window.confirm(message)) onConfirm(); }}>{children}</button>;
}
