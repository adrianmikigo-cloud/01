import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { AdminShell } from '../../components/admin/AdminKit.jsx';
import { Spinner } from '../../components/ui/index.jsx';
import AdminLogin from './AdminLogin.jsx';
import { Dashboard, ArticlesAdmin, ArticleEditor, TikTokAdmin, EventsAdmin, LivesAdmin, MediaAdmin, CommentsAdmin, LibraryAdmin, UsersAdmin, SettingsAdmin } from './AdminPages.jsx';

function Protected({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="login-page"><Spinner label="Sprawdzanie sesji…" /></div>;
  if (!user) return <Navigate to="/admin/logowanie" state={{ from: location.pathname }} replace />;
  return <AdminShell>{children}</AdminShell>;
}
export default function AdminApp() {
  return (
    <Routes>
      <Route path="logowanie" element={<AdminLogin />} />
      <Route index element={<Protected><Dashboard /></Protected>} />
      <Route path="artykuly" element={<Protected><ArticlesAdmin /></Protected>} />
      <Route path="artykuly/:id" element={<Protected><ArticleEditor /></Protected>} />
      <Route path="tiktok" element={<Protected><TikTokAdmin /></Protected>} />
      <Route path="wydarzenia" element={<Protected><EventsAdmin /></Protected>} />
      <Route path="live" element={<Protected><LivesAdmin /></Protected>} />
      <Route path="media" element={<Protected><MediaAdmin /></Protected>} />
      <Route path="komentarze" element={<Protected><CommentsAdmin /></Protected>} />
      <Route path="biblioteka" element={<Protected><LibraryAdmin /></Protected>} />
      <Route path="uzytkownicy" element={<Protected><UsersAdmin /></Protected>} />
      <Route path="ustawienia" element={<Protected><SettingsAdmin /></Protected>} />
    </Routes>
  );
}
