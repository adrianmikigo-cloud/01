import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, formatDate, formatDateTime } from '../../lib/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useApi } from '../../hooks/useApi.js';
import { usePortal } from '../../context/PortalContext.jsx';
import { AdminHead, Field } from '../../components/admin/AdminKit.jsx';
import { Icon } from '../../components/ui/Icons.jsx';
import { Spinner, ErrorState, DemoBadge, ConfirmButton } from '../../components/ui/index.jsx';
import { LAYOUTS, THEMES } from '../../lib/constants.js';

export function Dashboard() {
  const { data, loading, error, reload } = useApi('/admin/stats');
  if (loading) return <Spinner />;
  if (error) return <ErrorState message={error.message} onRetry={reload} />;
  const { counts, views, top, daily, byCategory } = data;
  const max = Math.max(1, ...daily.map((d) => d.views));
  return (
    <>
      <AdminHead title="Dashboard"><Link className="btn btn--primary btn--sm" to="/admin/artykuly/nowy"><Icon name="Plus" size={15} /> Nowy news</Link><a className="btn btn--ghost btn--sm" href="/narzedzia/memy" target="_blank" rel="noreferrer"><Icon name="Image" size={15} /> Generator memów</a></AdminHead>
      <div className="stat-grid">
        {[[counts.published, 'Opublikowane'], [counts.drafts, 'Szkice'], [counts.scheduled, 'Zaplanowane'], [counts.comments, 'Komentarze do moderacji'], [counts.videos, 'Materiały TikTok'], [counts.events, 'Wydarzenia'], [views, 'Odsłony (suma)'], [counts.library, 'Pozycje w bibliotece']].map(([value, label]) => <div className="stat-card" key={label}><strong>{value}</strong><span>{label}</span></div>)}
      </div>
      <div className="grid grid--2" style={{ alignItems: 'start' }}>
        <div className="widget"><h3 style={{ fontSize: '1.3rem' }}>Odsłony — 14 dni</h3>{daily.length === 0 ? <p className="muted">Brak danych. Odwiedź kilka podstron portalu.</p> : <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 180, marginTop: 18 }}>{daily.map((d) => <div key={d.day} style={{ flex: 1, display: 'grid', alignItems: 'end', gap: 6 }} title={`${d.day}: ${d.views}`}><div style={{ height: `${(d.views / max) * 150 + 4}px`, background: 'var(--accent)', borderRadius: '5px 5px 0 0', opacity: .85 }} /><span style={{ fontSize: '.55rem', color: 'var(--muted)', writingMode: 'vertical-rl', transform: 'rotate(180deg)', height: 52 }}>{d.day.slice(5)}</span></div>)}</div>}</div>
        <div className="widget"><h3 style={{ fontSize: '1.3rem' }}>Najczęściej odwiedzane</h3><div className="grid" style={{ gap: 8, marginTop: 12 }}>{top.map((t) => <div key={t.path} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: '.84rem' }}><span className="text-soft" style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.path}</span><strong>{t.views}</strong></div>)}{top.length === 0 && <span className="muted">Brak danych.</span>}</div></div>
      </div>
      <div className="widget" style={{ marginTop: 20 }}><h3 style={{ fontSize: '1.3rem' }}>Newsy według kategorii</h3><div className="chip-row" style={{ marginTop: 14 }}>{byCategory.map((c) => <span className="chip" key={c.name}>{c.name}: {c.value}</span>)}</div></div>
    </>
  );
}

export function ArticlesAdmin() {
  const { data, loading, error, reload } = useApi('/admin/articles');
  const { toast } = usePortal();
  const remove = async (id) => { try { await api.del(`/admin/articles/${id}`, true); toast('Usunięto artykuł.', 'success'); reload(); } catch (e) { toast(e.message, 'error'); } };
  return (
    <>
      <AdminHead title="Newsy"><Link className="btn btn--primary btn--sm" to="/admin/artykuly/nowy"><Icon name="Plus" size={15} /> Dodaj artykuł</Link></AdminHead>
      {loading ? <Spinner /> : error ? <ErrorState message={error.message} onRetry={reload} /> : <div className="table-wrap"><table className="data-table"><thead><tr><th>Tytuł</th><th>Kategoria</th><th>Status</th><th>Data</th><th>Odsłony</th><th>Akcje</th></tr></thead><tbody>{data.map((a) => <tr key={a.id}><td><strong>{a.title}</strong> {a.isDemo && <DemoBadge />}<div className="muted" style={{ fontSize: '.7rem' }}>/{a.slug}</div></td><td>{a.category?.name || '—'}</td><td><span className={`status status--${a.status}`}>{a.status}</span></td><td>{formatDate(a.publishAt)}</td><td>{a.views}</td><td><div className="table-actions"><Link className="icon-btn" style={{ width: 36, height: 36 }} to={`/admin/artykuly/${a.id}`} aria-label="Edytuj"><Icon name="Edit" size={15} /></Link><a className="icon-btn" style={{ width: 36, height: 36 }} href={`/aktualnosci/${a.slug}`} target="_blank" rel="noreferrer" aria-label="Podgląd"><Icon name="Eye" size={15} /></a><ConfirmButton onConfirm={() => remove(a.id)} className="icon-btn" message={`Usunąć „${a.title}”?`}><Icon name="Trash" size={15} /></ConfirmButton></div></td></tr>)}</tbody></table></div>}
    </>
  );
}

export function ArticleEditor() {
  const { id } = useParams();
  const isNew = !id || id === 'nowy';
  const { categories, toast } = usePortal();
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', slug: '', excerpt: '', content: '', cover: '', categoryId: '', tags: '', status: 'draft', featured: false, publishAt: '', author: 'Redakcja' });
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!isNew) api.get(`/admin/articles/${id}`).then((a) => setForm({ title: a.title, slug: a.slug, excerpt: a.excerpt, content: a.content.replace(/<\/?p>/g, '\n').trim(), cover: a.cover, categoryId: a.category?.id || '', tags: (a.tags || []).join(', '), status: a.status, featured: a.featured, publishAt: a.publishAt ? String(a.publishAt).slice(0, 16) : '', author: a.author })).catch((e) => toast(e.message, 'error'));
  }, [id, isNew, toast]);
  const submit = async (e) => {
    e.preventDefault();
    if (form.title.trim().length < 3) { toast('Tytuł jest za krótki.', 'error'); return; }
    setBusy(true);
    const content = form.content.split(/\n{2,}/).map((p) => `<p>${p.replace(/</g, '&lt;').replace(/\n/g, '<br/>')}</p>`).join('\n');
    const body = { ...form, categoryId: form.categoryId ? Number(form.categoryId) : null, tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean), publishAt: form.publishAt || null, content };
    try {
      if (isNew) await api.post('/admin/articles', body); else await api.put(`/admin/articles/${id}`, body);
      toast(isNew ? 'Artykuł utworzony.' : 'Zapisano zmiany.', 'success');
      navigate('/admin/artykuly');
    } catch (e2) { toast(e2.fields?.[0]?.message || e2.message, 'error'); }
    finally { setBusy(false); }
  };
  return (
    <>
      <AdminHead title={isNew ? 'Nowy artykuł' : 'Edycja artykułu'}><Link className="btn btn--ghost btn--sm" to="/admin/artykuly"><Icon name="ChevronLeft" size={15} /> Lista</Link></AdminHead>
      <form className="widget form-grid" onSubmit={submit} style={{ maxWidth: 920 }}>
        <div className="form-row"><Field label="Tytuł"><input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} maxLength={180} required /></Field><Field label="Slug (opcjonalnie)"><input className="input" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="automatycznie-z-tytulu" /></Field></div>
        <Field label="Opis / lead"><textarea className="textarea" style={{ minHeight: 80 }} value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} maxLength={400} /></Field>
        <Field label="Treść (akapity oddziel pustą linią)" hint="HTML jest escapowany. Bezpieczne tagowanie: plain text."><textarea className="textarea" style={{ minHeight: 260 }} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} /></Field>
        <div className="form-row"><Field label="Zdjęcie główne (URL)"><input className="input" value={form.cover} onChange={(e) => setForm({ ...form, cover: e.target.value })} placeholder="/media/cover-hero.svg lub /uploads/…" /></Field><Field label="Kategoria"><select className="select" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}><option value="">— brak —</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field></div>
        <div className="form-row"><Field label="Tagi (po przecinku)"><input className="input" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="mma, prime, shorts" /></Field><Field label="Autor"><input className="input" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} /></Field></div>
        <div className="form-row"><Field label="Status"><select className="select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="draft">Szkic</option><option value="scheduled">Zaplanowany</option><option value="published">Opublikowany</option></select></Field><Field label="Data publikacji"><input className="input" type="datetime-local" value={form.publishAt} onChange={(e) => setForm({ ...form, publishAt: e.target.value })} /></Field></div>
        <label className="checkbox"><input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} /> Wyróżniony na stronie głównej</label>
        <div className="chip-row"><button className="btn btn--primary" disabled={busy}><Icon name="Save" size={16} /> {busy ? 'Zapisywanie…' : 'Zapisz'}</button><Link className="btn btn--ghost" to="/admin/artykuly">Anuluj</Link></div>
      </form>
    </>
  );
}

function SimpleManager({ title, endpoint, fields, columns, mapBody }) {
  const { data, loading, error, reload } = useApi(endpoint);
  const { toast } = usePortal();
  const empty = Object.fromEntries(fields.map((f) => [f.key, f.default ?? (f.type === 'checkbox' ? false : '')]));
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { await api.post(endpoint, mapBody ? mapBody(form) : form); toast('Dodano.', 'success'); setForm(empty); reload(); }
    catch (e2) { toast(e2.fields?.[0]?.message || e2.message, 'error'); }
    finally { setBusy(false); }
  };
  const remove = async (id) => { try { await api.del(`${endpoint}/${id}`, true); toast('Usunięto.', 'success'); reload(); } catch (e2) { toast(e2.message, 'error'); } };
  return (
    <>
      <AdminHead title={title} />
      <div className="admin-form-split">
        <form className="widget form-grid" onSubmit={submit}>
          <h3 style={{ fontSize: '1.3rem' }}>Dodaj pozycję</h3>
          {fields.map((f) => <Field key={f.key} label={f.label} hint={f.hint}>{f.type === 'textarea' ? <textarea className="textarea" style={{ minHeight: 90 }} value={form[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} required={f.required} /> : f.type === 'select' ? <select className="select" value={form[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}>{f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select> : f.type === 'checkbox' ? <label className="checkbox"><input type="checkbox" checked={form[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.checked })} /> {f.checkLabel || 'Tak'}</label> : <input className="input" type={f.type || 'text'} value={form[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} required={f.required} />}</Field>)}
          <button className="btn btn--primary" disabled={busy}><Icon name="Plus" size={16} /> {busy ? 'Dodawanie…' : 'Dodaj'}</button>
        </form>
        <div>{loading ? <Spinner /> : error ? <ErrorState message={error.message} onRetry={reload} /> : <div className="table-wrap"><table className="data-table"><thead><tr>{columns.map((c) => <th key={c.key}>{c.label}</th>)}<th>Akcja</th></tr></thead><tbody>{data.map((row) => <tr key={row.id}>{columns.map((c) => <td key={c.key}>{c.render ? c.render(row) : String(row[c.key] ?? '—')}</td>)}<td><ConfirmButton onConfirm={() => remove(row.id)} className="icon-btn" message="Usunąć tę pozycję?"><Icon name="Trash" size={15} /></ConfirmButton></td></tr>)}</tbody></table></div>}</div>
      </div>
    </>
  );
}

export function TikTokAdmin() {
  return <SimpleManager title="Materiały TikTok" endpoint="/admin/tiktok" fields={[
    { key: 'url', label: 'URL filmu', required: true, hint: 'Pełny adres filmu na TikToku.' },
    { key: 'title', label: 'Tytuł', required: true },
    { key: 'thumbnail', label: 'Miniatura (URL)' },
    { key: 'featured', label: 'Wyróżniony', type: 'checkbox', checkLabel: 'Pokaż na górze' }
  ]} columns={[
    { key: 'title', label: 'Tytuł', render: (r) => <>{r.title} {r.is_demo ? <DemoBadge /> : null}</> },
    { key: 'url', label: 'URL', render: (r) => <a href={r.url} target="_blank" rel="noreferrer" className="card__link">Otwórz</a> },
    { key: 'views', label: 'Wyświetlenia' }, { key: 'featured', label: 'Wyróżniony', render: (r) => r.featured ? 'Tak' : 'Nie' }
  ]} />;
}
export function EventsAdmin() {
  return <SimpleManager title="MMA / PRIME — wydarzenia" endpoint="/admin/events" fields={[
    { key: 'name', label: 'Nazwa wydarzenia', required: true },
    { key: 'organization', label: 'Organizacja', default: 'PRIME' },
    { key: 'date', label: 'Data', type: 'date', required: true },
    { key: 'location', label: 'Lokalizacja' },
    { key: 'poster', label: 'Plakat (URL)' },
    { key: 'status', label: 'Status', type: 'select', default: 'upcoming', options: [{ value: 'upcoming', label: 'Nadchodzące' }, { value: 'live', label: 'LIVE' }, { value: 'finished', label: 'Zakończone' }] },
    { key: 'description', label: 'Opis', type: 'textarea' },
    { key: 'archiveUrl', label: 'Legalne archiwum (URL)' }
  ]} columns={[
    { key: 'name', label: 'Nazwa', render: (r) => <>{r.name} {r.is_demo ? <DemoBadge /> : null}</> },
    { key: 'organization', label: 'Organizacja' }, { key: 'date', label: 'Data', render: (r) => formatDate(r.date) },
    { key: 'status', label: 'Status', render: (r) => <span className={`status status--${r.status === 'finished' ? 'offline' : r.status === 'live' ? 'live' : 'scheduled'}`}>{r.status}</span> }
  ]} />;
}
export function LivesAdmin() {
  return <SimpleManager title="Transmisje LIVE" endpoint="/admin/lives" fields={[
    { key: 'title', label: 'Tytuł', required: true },
    { key: 'platform', label: 'Platforma', default: 'TikTok' },
    { key: 'url', label: 'Link do transmisji' },
    { key: 'embedUrl', label: 'Legalny URL embed (iframe)', hint: 'Tylko jeśli platforma udostępnia osadzanie.' },
    { key: 'thumbnail', label: 'Miniatura (URL)' },
    { key: 'startsAt', label: 'Start', type: 'datetime-local' },
    { key: 'status', label: 'Status', type: 'select', default: 'offline', options: [{ value: 'live', label: 'LIVE' }, { value: 'scheduled', label: 'Zaplanowane' }, { value: 'offline', label: 'Offline / archiwum' }] }
  ]} columns={[
    { key: 'title', label: 'Tytuł', render: (r) => <>{r.title} {r.is_demo ? <DemoBadge /> : null}</> },
    { key: 'platform', label: 'Platforma' },
    { key: 'status', label: 'Status', render: (r) => <span className={`status status--${r.status}`}>{r.status}</span> },
    { key: 'starts_at', label: 'Start', render: (r) => formatDateTime(r.starts_at) }
  ]} />;
}

export function MediaAdmin() {
  const { data, loading, reload } = useApi('/uploads/library');
  const { toast } = usePortal();
  const [busy, setBusy] = useState(false);
  const upload = async (files) => {
    if (!files?.length) return;
    setBusy(true);
    try { await api.upload(files); toast('Pliki wgrane.', 'success'); reload(); } catch (e) { toast(e.message, 'error'); } finally { setBusy(false); }
  };
  const remove = async (name) => { try { await api.del(`/uploads/${encodeURIComponent(name)}`, true); toast('Usunięto plik.', 'success'); reload(); } catch (e) { toast(e.message, 'error'); } };
  return (
    <>
      <AdminHead title="Media i galeria"><label className="btn btn--primary btn--sm"><Icon name="Upload" size={15} /> {busy ? 'Wgrywanie…' : 'Wgraj pliki'}<input type="file" multiple accept="image/*,video/*,audio/*" hidden onChange={(e) => upload(e.target.files)} /></label></AdminHead>
      <div className="widget" style={{ marginBottom: 22 }}><h3 style={{ fontSize: '1.2rem' }}>Biblioteka plików</h3><p className="text-soft" style={{ fontSize: '.86rem', marginTop: 6 }}>Wgraj zdjęcia, MP4, WebM, MP3. Limit 80 MB / plik. Adresy wgranych plików wklejaj w newsach, TikToku, LIVE i wydarzeniach.</p></div>
      {loading ? <Spinner /> : <div className="grid grid--4">{data?.map((f) => <div className="card" key={f.name}><div className="card__media" style={{ aspectRatio: '1' }}>{f.name.match(/\.(mp4|webm)$/i) ? <video src={f.url} controls style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : f.name.match(/\.(mp3)$/i) ? <div style={{ display: 'grid', placeItems: 'center', height: '100%' }}><Icon name="Music" size={34} /></div> : <img src={f.url} alt="" loading="lazy" />}</div><div className="card__body" style={{ padding: 14 }}><p style={{ fontSize: '.72rem', wordBreak: 'break-all' }}>{f.name}</p><div className="chip-row" style={{ marginTop: 10 }}><button className="btn btn--ghost btn--sm" onClick={() => { navigator.clipboard.writeText(f.url); toast('Skopiowano URL.', 'success'); }}><Icon name="Copy" size={13} /> URL</button><ConfirmButton onConfirm={() => remove(f.name)} className="btn btn--ghost btn--sm"><Icon name="Trash" size={13} /></ConfirmButton></div></div></div>)}{data?.length === 0 && <div className="empty-state" style={{ gridColumn: '1/-1' }}>Brak wgranych plików.</div>}</div>}
    </>
  );
}

export function CommentsAdmin() {
  const [status, setStatus] = useState('pending');
  const { data, loading, error, reload } = useApi(`/admin/comments?status=${status}`);
  const { toast } = usePortal();
  const moderate = async (id, next) => { try { await api.patch(`/admin/comments/${id}`, { status: next }); toast('Zmieniono status.', 'success'); reload(); } catch (e) { toast(e.message, 'error'); } };
  return (
    <>
      <AdminHead title="Moderacja komentarzy"><div className="chip-row">{[['pending', 'Oczekujące'], ['approved', 'Zatwierdzone'], ['rejected', 'Odrzucone']].map(([id, label]) => <button key={id} className={`chip ${status === id ? 'active' : ''}`} onClick={() => setStatus(id)}>{label}</button>)}</div></AdminHead>
      {loading ? <Spinner /> : error ? <ErrorState message={error.message} onRetry={reload} /> : <div className="grid" style={{ gap: 12 }}>{data.map((c) => <div className="widget" key={c.id}><div className="card__meta"><strong>{c.author}</strong><span>{formatDate(c.created_at)}</span><span>do: {c.articleTitle || '—'}</span></div><p className="text-soft">{c.body}</p><div className="chip-row" style={{ marginTop: 14 }}>{c.status !== 'approved' && <button className="btn btn--primary btn--sm" onClick={() => moderate(c.id, 'approved')}><Icon name="Check" size={14} /> Zatwierdź</button>}{c.status !== 'rejected' && <button className="btn btn--ghost btn--sm" onClick={() => moderate(c.id, 'rejected')}>Odrzuć</button>}<ConfirmButton onConfirm={async () => { await api.del(`/admin/comments/${c.id}`, true); reload(); }} className="btn btn--ghost btn--sm"><Icon name="Trash" size={14} /> Usuń</ConfirmButton></div></div>)}{data.length === 0 && <div className="empty-state">Brak komentarzy w tym statusie.</div>}</div>}
    </>
  );
}

export function LibraryAdmin() {
  const { data, loading, error, reload } = useApi('/library');
  const { toast } = usePortal();
  const remove = async (id) => { try { await api.del(`/library/${id}`); toast('Usunięto.', 'success'); reload(); } catch (e) { toast(e.message, 'error'); } };
  return (
    <>
      <AdminHead title="Biblioteka materiałów" />
      {loading ? <Spinner /> : error ? <ErrorState message={error.message} onRetry={reload} /> : <div className="table-wrap"><table className="data-table"><thead><tr><th>Tytuł</th><th>Typ</th><th>Data</th><th>Podgląd</th><th>Akcja</th></tr></thead><tbody>{data.map((i) => <tr key={i.id}><td><strong>{i.title}</strong></td><td><span className="chip" style={{ minHeight: 28 }}>{i.type}</span></td><td>{formatDateTime(i.created_at)}</td><td><details><summary className="card__link">JSON</summary><pre style={{ maxWidth: 360, whiteSpace: 'pre-wrap', fontSize: '.7rem' }}>{JSON.stringify(i.payload, null, 2)}</pre></details></td><td><ConfirmButton onConfirm={() => remove(i.id)} className="icon-btn"><Icon name="Trash" size={15} /></ConfirmButton></td></tr>)}</tbody></table></div>}
    </>
  );
}

export function UsersAdmin() {
  const { data, loading, error, reload } = useApi('/admin/users');
  const { user } = useAuth();
  const { toast } = usePortal();
  const [form, setForm] = useState({ email: '', name: '', password: '', role: 'editor' });
  const add = async (e) => { e.preventDefault(); try { await api.post('/admin/users', form); toast('Użytkownik dodany.', 'success'); setForm({ email: '', name: '', password: '', role: 'editor' }); reload(); } catch (e2) { toast(e2.message, 'error'); } };
  const remove = async (id) => { try { await api.del(`/admin/users/${id}`, true); toast('Usunięto.', 'success'); reload(); } catch (e2) { toast(e2.message, 'error'); } };
  const [pw, setPw] = useState({ current: '', next: '' });
  const changePw = async (e) => { e.preventDefault(); try { await api.post('/auth/change-password', pw, true); toast('Hasło zmienione.', 'success'); setPw({ current: '', next: '' }); } catch (e2) { toast(e2.message, 'error'); } };
  return (
    <>
      <AdminHead title="Użytkownicy i bezpieczeństwo" />
      <div className="grid grid--2" style={{ alignItems: 'start' }}>
        <div>{loading ? <Spinner /> : error ? <ErrorState message={error.message} onRetry={reload} /> : <div className="table-wrap"><table className="data-table"><thead><tr><th>Nazwa</th><th>E-mail</th><th>Rola</th><th>Akcja</th></tr></thead><tbody>{data.map((u) => <tr key={u.id}><td>{u.name} {u.id === user?.id && <span className="muted">(Ty)</span>}</td><td>{u.email}</td><td><span className="chip" style={{ minHeight: 26 }}>{u.role}</span></td><td>{u.id !== user?.id && <ConfirmButton onConfirm={() => remove(u.id)} className="icon-btn"><Icon name="Trash" size={15} /></ConfirmButton>}</td></tr>)}</tbody></table></div>}</div>
        <div className="grid" style={{ gap: 18 }}>
          <form className="widget form-grid" onSubmit={add}><h3 style={{ fontSize: '1.3rem' }}>Dodaj użytkownika</h3><Field label="E-mail"><input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></Field><Field label="Nazwa"><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field><div className="form-row"><Field label="Hasło (min. 8)"><input className="input" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} minLength={8} required /></Field><Field label="Rola"><select className="select" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}><option value="editor">Editor</option><option value="admin">Admin</option></select></Field></div><button className="btn btn--primary"><Icon name="Plus" size={16} /> Dodaj</button></form>
          <form className="widget form-grid" onSubmit={changePw}><h3 style={{ fontSize: '1.3rem' }}>Zmień swoje hasło</h3><Field label="Obecne hasło"><input className="input" type="password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} required /></Field><Field label="Nowe hasło (min. 8)"><input className="input" type="password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} minLength={8} required /></Field><button className="btn btn--ghost"><Icon name="Shield" size={16} /> Zmień hasło</button></form>
        </div>
      </div>
    </>
  );
}
export function SettingsAdmin() {
  const { settings, setSettings, setAppearance, toast } = usePortal();
  const [appearance, setLocalAppearance] = useState(settings.appearance || {});
  const [social, setSocial] = useState(settings.social || {});
  const [seo, setSeo] = useState(settings.seo || {});
  useEffect(() => { setLocalAppearance(settings.appearance || {}); setSocial(settings.social || {}); setSeo(settings.seo || {}); }, [settings]);
  const saveAppearance = async () => {
    try { const saved = await api.put('/admin/settings/appearance', { layout: appearance.layout || 'impact', theme: appearance.theme || 'black-red', siteName: appearance.siteName, tagline: appearance.tagline }); setSettings((s) => ({ ...s, appearance: saved })); setAppearance(saved, false); localStorage.removeItem('lb_appearance'); toast('Domyślny wygląd zapisany dla wszystkich.', 'success'); }
    catch (e) { toast(e.message, 'error'); }
  };
  const saveSocial = async () => { try { const saved = await api.put('/admin/settings/social', social); setSettings((s) => ({ ...s, social: saved })); toast('Linki social media zapisane.', 'success'); } catch (e) { toast(e.message, 'error'); } };
  const saveSeo = async () => { try { const saved = await api.put('/admin/settings/seo', seo); setSettings((s) => ({ ...s, seo: saved })); toast('SEO zapisane. Tagi renderowane są po stronie klienta i przy SSR-like fallbacku serwera.', 'success'); } catch (e) { toast(e.message, 'error'); } };
  return (
    <>
      <AdminHead title="Wygląd, social media i SEO" />
      <div className="grid" style={{ gap: 20, maxWidth: 960 }}>
        <section className="widget"><h3 style={{ fontSize: '1.4rem' }}>8 układów × 7 motywów</h3><p className="text-soft" style={{ fontSize: '.88rem', margin: '6px 0 18px' }}>Wybierz domyślny wygląd portalu. Użytkownicy mogą lokalnie zmieniać motyw przyciskiem „Wygląd”.</p>
          <div className="theme-swatches" style={{ gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: 20 }}>{THEMES.map((t) => <button key={t.id} className={`theme-swatch ${appearance.theme === t.id ? 'active' : ''}`} style={{ aspectRatio: '1.3' }} title={t.name} onClick={() => { setLocalAppearance({ ...appearance, theme: t.id }); setAppearance({ theme: t.id }, false); }}><span style={{ background: `linear-gradient(135deg, ${t.colors[0]} 50%, ${t.colors[1]} 50%)` }} /></button>)}</div>
          <div className="grid grid--4">{LAYOUTS.map((l) => <button key={l.id} className={`tool-card ${appearance.layout === l.id ? 'active' : ''}`} style={{ textAlign: 'left', padding: 16, borderColor: appearance.layout === l.id ? 'var(--accent)' : undefined }} onClick={() => { setLocalAppearance({ ...appearance, layout: l.id }); setAppearance({ layout: l.id }, false); }}><strong style={{ fontFamily: 'var(--font-display)', textTransform: 'uppercase' }}>{l.name}</strong><p style={{ fontSize: '.74rem', marginTop: 5 }}>{l.desc}</p></button>)}</div>
          <div className="chip-row" style={{ marginTop: 18 }}><button className="btn btn--primary" onClick={saveAppearance}><Icon name="Save" size={16} /> Zapisz jako domyślny</button></div>
        </section>
        <section className="widget form-grid"><h3 style={{ fontSize: '1.4rem' }}>Social media</h3><div className="form-row">{['tiktok', 'instagram', 'youtube', 'facebook'].map((k) => <Field key={k} label={k}><input className="input" value={social[k] || ''} onChange={(e) => setSocial({ ...social, [k]: e.target.value })} placeholder="https://…" /></Field>)}</div><button className="btn btn--primary" onClick={saveSocial}><Icon name="Save" size={16} /> Zapisz linki</button></section>
        <section className="widget form-grid"><h3 style={{ fontSize: '1.4rem' }}>SEO / Open Graph</h3><Field label="Tytuł"><input className="input" value={seo.title || ''} onChange={(e) => setSeo({ ...seo, title: e.target.value })} maxLength={120} /></Field><Field label="Opis"><textarea className="textarea" style={{ minHeight: 80 }} value={seo.description || ''} onChange={(e) => setSeo({ ...seo, description: e.target.value })} maxLength={300} /></Field><Field label="Obraz OG (URL)"><input className="input" value={seo.ogImage || ''} onChange={(e) => setSeo({ ...seo, ogImage: e.target.value })} /></Field><button className="btn btn--primary" onClick={saveSeo}><Icon name="Save" size={16} /> Zapisz SEO</button></section>
      </div>
    </>
  );
}
