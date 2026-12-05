import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { copyText } from '../lib/images';

export function Card({ title, sub, actions, children, tight }: {
  title?: ReactNode; sub?: ReactNode; actions?: ReactNode; children: ReactNode; tight?: boolean;
}) {
  return (
    <section className={`card ${tight ? 'tight' : ''}`}>
      {(title || actions) && (
        <header className="card-head">
          <div>
            <h2>{title}</h2>
            {sub && <p className="sub">{sub}</p>}
          </div>
          <div className="spacer" />
          {actions}
        </header>
      )}
      {children}
    </section>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <div className="field">
      <label>{label}</label>
      {children}
      {hint && <p className="hint">{hint}</p>}
    </div>
  );
}

/** Copy-to-clipboard button that reports success inline. */
export function CopyButton({ text, label = 'Copy prompt', small }: { text: string; label?: string; small?: boolean }) {
  const [state, setState] = useState<'idle' | 'ok' | 'err'>('idle');
  const click = async () => {
    const ok = await copyText(text);
    setState(ok ? 'ok' : 'err');
    window.setTimeout(() => setState('idle'), 1600);
  };
  return (
    <button className={`btn ${small ? 'small' : ''}`} onClick={click} title="Copy to clipboard">
      {state === 'ok' ? '✓ Copied' : state === 'err' ? '⚠ Copy failed' : `⧉ ${label}`}
    </button>
  );
}

export function PromptBox({ text }: { text: string }) {
  return <pre className="prompt-box">{text}</pre>;
}

export function Empty({ icon, title, text, action }: { icon: string; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="empty">
      <span className="big" aria-hidden>{icon}</span>
      <b>{title}</b>
      <p style={{ marginTop: 6 }}>{text}</p>
      {action && <div style={{ marginTop: 12 }}>{action}</div>}
    </div>
  );
}

export function Modal({ title, sub, onClose, children, head }: {
  title: ReactNode; sub?: ReactNode; onClose: () => void; children: ReactNode; head?: ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <h2>{title}</h2>
            {sub && <p className="sub" style={{ fontSize: 12, color: 'var(--text-3)' }}>{sub}</p>}
          </div>
          <div className="spacer" style={{ flex: 1 }} />
          {head}
          <button className="btn icon modal-close" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

export const fmtDate = (ts: number): string =>
  new Date(ts).toLocaleString(undefined, { year: 'numeric', month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' });
