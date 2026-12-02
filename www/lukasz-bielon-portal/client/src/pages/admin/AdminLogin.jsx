import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSEO } from '../../lib/seo.js';
import { Icon } from '../../components/ui/Icons.jsx';

export default function AdminLogin() {
  const { user, login } = useAuth();
  const [form, setForm] = useState({ email: 'admin@lukaszbielon.pl', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  useSEO({ title: 'Logowanie do panelu' });
  if (user) return <Navigate to={location.state?.from || '/admin'} replace />;
  const submit = async (e) => {
    e.preventDefault(); setError(''); setBusy(true);
    try { await login(form.email, form.password); navigate('/admin'); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };
  return (
    <div className="login-page">
      <form className="login-card" onSubmit={submit}>
        <span className="brand__mark" style={{ width: 50, height: 50, fontSize: '1.8rem' }}>ŁB</span>
        <h1>Panel <span style={{ color: 'var(--accent)' }}>admina</span></h1>
        <p className="text-soft" style={{ marginBottom: 24, fontSize: '.9rem' }}>Zabezpieczona strefa zarządzania portalem.</p>
        {error && <div className="toast toast--error" style={{ position: 'static', marginBottom: 16 }} role="alert">{error}</div>}
        <div className="form-grid">
          <div className="field"><label htmlFor="email">E-mail</label><input id="email" type="email" autoComplete="username" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
          <div className="field"><label htmlFor="password">Hasło</label><input id="password" type="password" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={6} /></div>
          <button className="btn btn--primary btn--block" disabled={busy}><Icon name="Shield" size={17} /> {busy ? 'Logowanie…' : 'Zaloguj się'}</button>
        </div>
        <div className="result-box" style={{ marginTop: 22, fontSize: '.78rem' }}><strong>Konto DEMO</strong><p className="muted" style={{ marginTop: 6 }}>admin@lukaszbielon.pl / ZmienMnie123!</p><p className="muted">Zmień hasło po pierwszym logowaniu (Użytkownicy).</p></div>
        <a href="/" className="card__link" style={{ marginTop: 20, display: 'inline-flex' }}><Icon name="ChevronLeft" size={15} /> Wróć do portalu</a>
      </form>
    </div>
  );
}
