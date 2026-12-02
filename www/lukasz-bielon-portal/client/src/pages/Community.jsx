import { useState } from 'react';
import { useApi } from '../hooks/useApi.js';
import { useSEO } from '../lib/seo.js';
import { PageHero, Breadcrumbs, Spinner, ErrorState, DemoBadge } from '../components/ui/index.jsx';
import PollWidget from '../components/community/PollWidget.jsx';
import { Icon } from '../components/ui/Icons.jsx';
import { usePortal } from '../context/PortalContext.jsx';
import { api } from '../lib/api.js';

function Quiz() {
  const { data, loading, error, reload } = useApi('/quiz?limit=5');
  const { toast } = usePortal();
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState(null);
  const [done, setDone] = useState(false);
  if (loading) return <Spinner />;
  if (error) return <ErrorState message={error.message} onRetry={reload} />;
  if (!data?.length) return <div className="empty-state">Brak pytań quizowych.</div>;
  if (done) {
    const best = Number(localStorage.getItem('lb_quiz_best') || 0);
    if (score > best) localStorage.setItem('lb_quiz_best', String(score));
    return <div className="quiz-card" style={{ textAlign: 'center' }}><Icon name="Trophy" size={44} style={{ color: 'var(--accent)', margin: '0 auto 14px' }} /><h3 style={{ fontSize: '2.2rem' }}>Wynik: {score}/{data.length}</h3><p className="text-soft" style={{ margin: '12px 0 22px' }}>Rekord w tej przeglądarce: {Math.max(best, score)}/{data.length}. Ranking DEMO — nie jest oficjalnym konkursem.</p><button className="btn btn--primary" onClick={() => { setIndex(0); setScore(0); setSelected(null); setDone(false); reload(); }}>Zagraj ponownie</button></div>;
  }
  const q = data[index];
  const choose = (i) => {
    if (selected !== null) return;
    setSelected(i);
    if (i === q.correct) { setScore((s) => s + 1); toast('Dobrze!', 'success'); } else toast('Nie tym razem.', 'error');
  };
  return (
    <div className="quiz-card">
      <div className="card__meta"><span>Pytanie {index + 1}/{data.length}</span><span>Wynik: {score}</span><DemoBadge /></div>
      <h3 style={{ fontSize: '1.7rem', margin: '10px 0 18px' }}>{q.question}</h3>
      {q.answers.map((a, i) => <button key={i} className={`quiz-answer ${selected !== null && i === q.correct ? 'correct' : ''} ${selected === i && i !== q.correct ? 'wrong' : ''}`} onClick={() => choose(i)} disabled={selected !== null}>{a}</button>)}
      {selected !== null && <><p className="text-soft" style={{ marginTop: 16, fontSize: '.9rem' }}>{q.explanation}</p><button className="btn btn--primary" style={{ marginTop: 16 }} onClick={() => { if (index + 1 >= data.length) setDone(true); else { setIndex((i) => i + 1); setSelected(null); } }}>{index + 1 >= data.length ? 'Zobacz wynik' : 'Następne pytanie'}</button></>}
    </div>
  );
}

export default function Community() {
  useSEO({ title: 'Strefa społeczności', description: 'Ankiety, quizy MMA, rankingi, reakcje i propozycje tematów. Moderowana przestrzeń społeczności Łukasza Bielona.' });
  const polls = useApi('/polls');
  const [idea, setIdea] = useState('');
  const { toast } = usePortal();
  const submitIdea = async (e) => {
    e.preventDefault();
    if (idea.trim().length < 5) { toast('Pomysł musi mieć min. 5 znaków.', 'error'); return; }
    try {
      await api.post('/library', { type: 'live-idea', title: `Propozycja społeczności: ${idea.trim().slice(0, 80)}`, payload: { idea: idea.trim(), source: 'community-demo' } });
      toast('Pomysł zapisany w bibliotece redakcji. Dzięki!', 'success');
      setIdea('');
    } catch (e2) { toast(e2.message, 'error'); }
  };
  return (
    <>
      <PageHero eyebrow="Community" title="Strefa <span>społeczności</span>" lead="Ankiety, quizy i rankingi. Twoje głosy i propozycje pomagają wybierać kolejne materiały. Wszystko jest moderowane." />
      <section className="section"><div className="container">
        <Breadcrumbs items={[{ label: 'Społeczność' }]} />
        <div className="grid grid--2" style={{ alignItems: 'start' }}>
          <div>
            <h2 className="section-title" style={{ fontSize: '2.2rem', marginBottom: 20 }}>Ankiety <em>tygodnia</em></h2>
            {polls.loading ? <Spinner /> : polls.error ? <ErrorState message={polls.error.message} onRetry={polls.reload} /> : <div className="grid" style={{ gap: 16 }}>{polls.data.map((p) => <PollWidget key={p.id} poll={p} />)}</div>}
          </div>
          <div><h2 className="section-title" style={{ fontSize: '2.2rem', marginBottom: 20 }}>Quiz <em>MMA</em></h2><Quiz /></div>
        </div>
        <div className="grid grid--3" style={{ marginTop: 48 }}>
          <div className="widget"><h3><Icon name="Trophy" size={20} /> Ranking memów</h3><p className="text-soft" style={{ fontSize: '.88rem' }}>Najlepsze memy społeczności trafią tutaj po moderacji. Funkcja DEMO — ranking nie jest oficjalnym konkursem.</p><div className="chip-row" style={{ marginTop: 14 }}><span className="chip">#1 Meme DEMO</span><span className="chip">#2 Meme DEMO</span><span className="chip">#3 Meme DEMO</span></div></div>
          <div className="widget"><h3><Icon name="MessageSquare" size={20} /> Proponowane tematy</h3><form onSubmit={submitIdea} className="form-grid"><textarea className="textarea" style={{ minHeight: 90 }} value={idea} onChange={(e) => setIdea(e.target.value)} placeholder="Np. LIVE z analizy techniki albo quiz o PRIME" maxLength={300} /><button className="btn btn--primary btn--sm"><Icon name="Send" size={15} /> Wyślij pomysł</button></form></div>
          <div className="widget"><h3><Icon name="Shield" size={20} /> Moderacja i antyspam</h3><p className="text-soft" style={{ fontSize: '.88rem' }}>Komentarze domyślnie oczekują na akceptację. Honeypot, rate limiting i walidacja Zod ograniczają spam. Nie publikujemy hejtu ani niezweryfikowanych plotek.</p><span className="demo-badge" style={{ marginTop: 14 }}>Bezpieczna strefa DEMO</span></div>
        </div>
      </div></section>
    </>
  );
}
