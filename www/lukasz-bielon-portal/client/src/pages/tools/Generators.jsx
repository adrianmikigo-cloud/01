import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSEO } from '../../lib/seo.js';
import { usePortal } from '../../context/PortalContext.jsx';
import { PageHero, Breadcrumbs, DemoBadge } from '../../components/ui/index.jsx';
import { Icon } from '../../components/ui/Icons.jsx';
import { api, copyText } from '../../lib/api.js';
import { TOOLS } from '../../lib/constants.js';

const TOOL_DEFS = {
  'tiktok-title': { title: 'Generator tytułów TikTok', icon: 'Type', placeholder: 'Np. jak nagrać dynamiczny short z treningu', hint: 'Otrzymasz 5 hooków i hashtagi.' },
  description: { title: 'Generator opisów i hashtagów', icon: 'Hash', placeholder: 'Np. short o przygotowaniach do gali PRIME', hint: 'Opis + CTA + hashtagi.' },
  'facebook-post': { title: 'Generator postów Facebook', icon: 'ThumbsUp', placeholder: 'Np. ankieta przed transmisją LIVE', hint: 'Post angażujący + sugestia pory publikacji.' },
  quote: { title: 'Generator cytatów i grafik', icon: 'Quote', placeholder: 'Np. dyscyplina i regularny trening', hint: 'Cytaty są generowane, nie są wypowiedziami realnych osób.' },
  poll: { title: 'Generator ankiet', icon: 'BarChart3', placeholder: 'Np. jaki temat LIVE wybrać w piątek', hint: 'Pytanie, odpowiedzi i follow-up.' },
  quiz: { title: 'Generator quizów MMA', icon: 'Brain', placeholder: 'Np. podstawy MMA i zasady', hint: 'Szkielet 3 pytań — przed publikacją zweryfikuj treść.' },
  news: { title: 'Generator newsów', icon: 'Newspaper', placeholder: 'Wklej temat i dostarczone informacje…', hint: 'Tworzy SZKIC z polami DO WERYFIKACJI. Nie publikuje automatycznie.' },
  script: { title: 'Generator scenariuszy', icon: 'ScrollText', placeholder: 'Np. 3 błędy początkującego twórcy shortów', hint: 'Scenariusz 30–45 s z timecode i CTA.' },
  'live-ideas': { title: 'Generator pomysłów na LIVE', icon: 'Radio', placeholder: 'Np. transmisja po gali MMA', hint: '4 formaty + checklista LIVE.' }
};
const ORDER = ['tiktok-title', 'description', 'facebook-post', 'quote', 'poll', 'quiz', 'news', 'script', 'live-ideas'];

function ResultView({ result }) {
  if (!result) return null;
  const { source, ...data } = result;
  if (data.variants) return <div className="variant-list">{data.variants.map((v, i) => <div className="variant-item" key={i}><p>{v}</p><button className="icon-btn" onClick={() => copyText(v)} aria-label="Kopiuj"><Icon name="Copy" size={16} /></button></div>)}</div>;
  if (data.description) return <div className="result-box"><p className="text-soft">{data.description}</p><p style={{ marginTop: 12, color: 'var(--accent)' }}>{data.hashtags?.join(' ')}</p><p className="muted" style={{ marginTop: 10, fontSize: '.82rem' }}>{data.cta}</p></div>;
  if (data.post) return <div className="result-box"><pre>{data.post}</pre><p className="muted" style={{ marginTop: 10, fontSize: '.8rem' }}>Najlepsza pora: {data.bestTime}</p></div>;
  if (data.quotes) return <div className="variant-list">{data.quotes.map((q, i) => <div className="variant-item" key={i}><p>{q}</p><button className="icon-btn" onClick={() => copyText(q)} aria-label="Kopiuj"><Icon name="Copy" size={16} /></button></div>)}<p className="field__hint">{data.note}</p></div>;
  if (data.question) return <div className="result-box"><h3>{data.question}</h3><ul style={{ marginTop: 12, paddingLeft: 20, listStyle: 'disc' }}>{data.options.map((o, i) => <li key={i} className="text-soft">{o}</li>)}</ul><p className="muted" style={{ marginTop: 12, fontSize: '.82rem' }}>{data.followUp}</p></div>;
  if (data.questions) return <div className="grid" style={{ gap: 10 }}>{data.questions.map((q, i) => <div className="result-box" key={i}><strong>{i + 1}. {q.q}</strong><ul style={{ paddingLeft: 20, listStyle: 'circle', marginTop: 8 }}>{q.answers.map((a, j) => <li key={j} style={{ color: j === q.correct ? 'var(--success)' : 'var(--text-soft)', fontSize: '.88rem' }}>{a}</li>)}</ul><p className="muted" style={{ fontSize: '.78rem', marginTop: 8 }}>{q.explanation}</p></div>)}</div>;
  if (data.content) return <div className="result-box"><h3 style={{ fontSize: '1.5rem' }}>{data.title}</h3><p className="text-soft" style={{ margin: '10px 0' }}>{data.excerpt}</p>{data.content.map((p, i) => <p key={i} className="text-soft" style={{ fontSize: '.88rem', marginBottom: 8 }}>{p}</p>)}<div className="chip-row" style={{ marginTop: 10 }}>{data.tags?.map((t) => <span className="chip" key={t}>#{t}</span>)}</div></div>;
  if (data.scenes) return <div className="result-box"><h3 style={{ fontSize: '1.4rem' }}>{data.title} <span className="muted">({data.duration})</span></h3><div className="grid" style={{ gap: 8, marginTop: 14 }}>{data.scenes.map((s, i) => <div key={i} className="variant-item" style={{ alignItems: 'flex-start' }}><div><strong style={{ color: 'var(--accent)' }}>{s.time}</strong><p className="text-soft" style={{ fontSize: '.86rem', marginTop: 4 }}>{s.visual}</p><p style={{ fontSize: '.9rem', marginTop: 4 }}>„{s.voiceover}”</p></div></div>)}<p className="muted" style={{ marginTop: 12, fontSize: '.82rem' }}>CTA: {data.cta}</p></div></div>;
  if (data.ideas) return <div className="grid grid--2">{data.ideas.map((idea, i) => <div className="result-box" key={i}><strong>{idea.title}</strong><p className="text-soft" style={{ fontSize: '.85rem', marginTop: 6 }}>{idea.format}</p><span className="chip" style={{ marginTop: 10, minHeight: 28 }}>{idea.goal}</span></div>)}<div className="result-box"><strong>Checklista</strong><ul style={{ paddingLeft: 20, listStyle: 'disc', marginTop: 8 }}>{data.checklist?.map((c, i) => <li key={i} className="text-soft" style={{ fontSize: '.86rem' }}>{c}</li>)}</ul></div></div>;
  return <div className="result-box"><pre>{JSON.stringify(data, null, 2)}</pre></div>;
}

export default function Generators() {
  const [params, setParams] = useSearchParams();
  const tool = TOOL_DEFS[params.get('tool')] ? params.get('tool') : 'tiktok-title';
  const def = TOOL_DEFS[tool];
  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState('dynamiczny');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const { toast, ai } = usePortal();
  useSEO({ title: `${def.title} i pozostałe generatory`, description: 'Generatory AI dla twórcy: tytuły, opisy, hashtagi, posty, cytaty, ankiety, quizy, newsy, scenariusze i pomysły na LIVE.' });
  const toolMeta = useMemo(() => TOOLS.find((t) => t.id === tool), [tool]);
  const generate = async (e) => {
    e?.preventDefault();
    if (topic.trim().length < 2) { toast('Wpisz temat (min. 2 znaki).', 'error'); return; }
    setBusy(true); setSaved(false);
    try { const data = await api.post('/ai/generate', { tool, topic: topic.trim(), tone }); setResult(data); toast(data.source === 'openai' ? 'Wygenerowano przez AI.' : 'Wygenerowano lokalnie (DEMO).', 'success'); }
    catch (e2) { toast(e2.message, 'error'); }
    finally { setBusy(false); }
  };
  const save = async () => {
    if (!result) return;
    const typeMap = { 'tiktok-title': 'title', description: 'description', 'facebook-post': 'facebook-post', quote: 'quote', poll: 'poll', quiz: 'quiz', news: 'news', script: 'script', 'live-ideas': 'live-idea' };
    try { await api.post('/library', { type: typeMap[tool], title: `${def.title}: ${topic.slice(0, 60)}`, payload: result }); setSaved(true); toast('Zapisano w bibliotece.', 'success'); }
    catch (e) { toast(e.message, 'error'); }
  };
  return (
    <>
      <PageHero eyebrow="Narzędzia / AI" title="<span>Generatory</span>" lead="Jeden panel, dziewięć narzędzi AI. Wyniki zapiszesz w bibliotece. Treści new sowe i quizowe zawsze wymagają weryfikacji przed publikacją.">
        <div style={{ marginTop: 16 }} className="chip-row"><span className={`demo-badge`}>{ai?.configured ? `AI: ${ai.model}` : 'Tryb lokalny DEMO'}</span><span className="muted" style="font-size:.8rem">{ai?.note}</span></div>
      </PageHero>
      <section className="section"><div className="container">
        <Breadcrumbs items={[{ label: 'Narzędzia', to: '/narzedzia' }, { label: def.title }]} />
        <div className="chip-row" style={{ marginBottom: 28 }}>{ORDER.map((id) => <button key={id} className={`chip ${tool === id ? 'active' : ''}`} onClick={() => { setParams({ tool: id }); setResult(null); setSaved(false); }}><Icon name={TOOL_DEFS[id].icon} size={14} /> {TOOL_DEFS[id].title.replace('Generator ', '')}</button>)}</div>
        <div className="grid grid--2" style={{ alignItems: 'start' }}>
          <form className="widget form-grid" onSubmit={generate}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}><div className="tool-card__icon" style={{ margin: 0 }}><Icon name={def.icon} size={24} /></div><h2 style={{ fontSize: '1.8rem' }}>{def.title}</h2></div>
            <div className="field"><label htmlFor="topic">Temat / materiały wejściowe</label><textarea id="topic" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder={def.placeholder} maxLength={500} style={{ minHeight: 120 }} /><span className="field__hint">{def.hint}</span></div>
            <div className="field"><label htmlFor="tone">Ton</label><select id="tone" value={tone} onChange={(e) => setTone(e.target.value)}><option value="dynamiczny">Dynamiczny</option><option value="rzeczowy">Rzeczowy</option><option value="luźny">Luźny</option><option value="motywacyjny">Motywacyjny</option></select></div>
            <button className="btn btn--primary" disabled={busy}><Icon name="Sparkles" size={17} /> {busy ? 'Generowanie…' : 'Generuj'}</button>
            <p className="field__hint">Koszty: lokalny tryb DEMO = 0 zł. OpenAI = według cennika modelu {ai?.model || 'gpt-4o-mini'}; klucz ustawiasz w .env.</p>
          </form>
          <div>
            <div className="section-head" style={{ marginBottom: 16 }}><h2 style={{ fontSize: '1.6rem' }}>Wynik {result?.source === 'local-demo' && <DemoBadge />}</h2>{result && <button className="btn btn--ghost btn--sm" onClick={save} disabled={saved}><Icon name="Save" size={15} /> {saved ? 'Zapisano' : 'Zapisz'}</button>}</div>
            {!result ? <div className="empty-state">Wpisz temat i kliknij „Generuj”. Wynik pojawi się tutaj.</div> : <ResultView result={result} />}
          </div>
        </div>
        {toolMeta && <div className="widget" style={{ marginTop: 32 }}><h3>Wskazówka</h3><p className="text-soft" style={{ fontSize: '.9rem' }}>{toolMeta.desc} Pamiętaj: AI wspiera redakcję, ale nie zastępuje fact-checkingu.</p></div>}
      </div></section>
    </>
  );
}
