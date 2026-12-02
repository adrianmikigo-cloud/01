import { useState } from 'react';
import { api } from '../../lib/api.js';
import { usePortal } from '../../context/PortalContext.jsx';
import { DemoBadge } from '../ui/index.jsx';

export default function PollWidget({ poll, onVoted }) {
  const { toast } = usePortal();
  const [votes, setVotes] = useState(poll.votes || poll.options.map(() => 0));
  const [voted, setVoted] = useState(() => localStorage.getItem(`lb_poll_${poll.id}`) !== null);
  const [busy, setBusy] = useState(false);
  const total = votes.reduce((a, b) => a + b, 0);
  const vote = async (index) => {
    if (voted || busy) return;
    setBusy(true);
    try {
      const data = await api.post(`/polls/${poll.id}/vote`, { option: index });
      setVotes(data.votes);
      localStorage.setItem(`lb_poll_${poll.id}`, String(index));
      setVoted(true);
      toast('Głos zapisany. Dzięki!', 'success');
      onVoted?.();
    } catch (e) { toast(e.message, 'error'); }
    finally { setBusy(false); }
  };
  return (
    <div className="poll">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'start' }}><h3>{poll.question}</h3>{poll.is_demo ? <DemoBadge /> : null}</div>
      <div className="poll__options">
        {poll.options.map((option, i) => {
          const pct = total ? Math.round((votes[i] / total) * 100) : 0;
          return (
            <button key={i} className="poll__option" onClick={() => vote(i)} disabled={voted || busy} style={{ '--value': `${voted ? pct : 0}%` }} aria-label={`${option}${voted ? ` — ${pct}%` : ''}`}>
              <span>{option}</span><span>{voted ? `${pct}% (${votes[i]})` : ''}</span>
            </button>
          );
        })}
      </div>
      <p className="muted" style={{ marginTop: 12, fontSize: '.76rem' }}>{voted ? `Oddano ${total} głosów. Dziękujemy!` : 'Wybierz jedną odpowiedź. Głosowanie jest anonimowe.'}</p>
    </div>
  );
}
