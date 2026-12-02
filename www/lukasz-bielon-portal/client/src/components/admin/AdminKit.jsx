import { NavLink, useNavigate } from 'react-router-dom';
import { Icon } from '../ui/Icons.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { usePortal } from '../../context/PortalContext.jsx';

const NAV = [
  ['/admin', 'LayoutDashboard', 'Dashboard', true],
  ['/admin/artykuly', 'Newspaper', 'Newsy'],
  ['/admin/tiktok', 'Music', 'TikTok'],
  ['/admin/wydarzenia', 'Trophy', 'MMA / PRIME'],
  ['/admin/live', 'Radio', 'LIVE'],
  ['/admin/media', 'Image', 'Media i galeria'],
  ['/admin/komentarze', 'MessageSquare', 'Komentarze'],
  ['/admin/biblioteka', 'Library', 'Biblioteka'],
  ['/admin/uzytkownicy', 'Users', 'Użytkownicy'],
  ['/admin/ustawienia', 'Settings', 'Wygląd i SEO']
];
export function AdminShell({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar" aria-label="Nawigacja panelu">
        <div style={{ padding: '0 12px 18px' }}><span className="eyebrow" style={{ marginBottom: 4 }}>Panel admina</span><strong style={{ display: 'block', fontSize: '.85rem' }}>{user?.name}</strong><span className="muted" style={{ fontSize: '.72rem' }}>{user?.role}</span></div>
        {NAV.map(([to, icon, label, end]) => <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? 'active' : '')}><Icon name={icon} size={18} /> {label}</NavLink>)}
        <button onClick={async () => { await logout(); navigate('/'); }} style={{ display: 'flex', alignItems: 'center', gap: 11, width: '100%', minHeight: 46, padding: '11px 14px', border: 0, borderRadius: 10, background: 'none', color: 'var(--danger)', fontSize: '.88rem', fontWeight: 600, marginTop: 12 }}><Icon name="LogOut" size={18} /> Wyloguj</button>
        <NavLink to="/" style={{ marginTop: 4 }}><Icon name="ArrowUpRight" size={18} /> Zobacz portal</NavLink>
      </aside>
      <main className="admin-main">{children}</main>
    </div>
  );
}
export function AdminHead({ title, children }) {
  return <div className="admin-head"><h1>{title}</h1><div className="chip-row">{children}</div></div>;
}
export function Field({ label, children, hint }) {
  return <div className="field"><label>{label}</label>{children}{hint && <span className="field__hint">{hint}</span>}</div>;
}
export function useAdminToast() { return usePortal().toast; }
