import { Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import Layout from './components/layout/Layout.jsx';
import Home from './pages/Home.jsx';
import News from './pages/News.jsx';
import Article from './pages/Article.jsx';
import TikTok from './pages/TikTok.jsx';
import MmaPrime from './pages/MmaPrime.jsx';
import EventDetail from './pages/EventDetail.jsx';
import Live from './pages/Live.jsx';
import Gallery from './pages/Gallery.jsx';
import Community from './pages/Community.jsx';
import ToolsHub from './pages/ToolsHub.jsx';
import MemeGenerator from './pages/tools/MemeGenerator.jsx';
import ShortsGenerator from './pages/tools/ShortsGenerator.jsx';
import Generators from './pages/tools/Generators.jsx';
import AdminApp from './pages/admin/AdminApp.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="aktualnosci" element={<News />} />
          <Route path="aktualnosci/:slug" element={<Article />} />
          <Route path="tiktok" element={<TikTok />} />
          <Route path="mma-prime" element={<MmaPrime />} />
          <Route path="mma-prime/:slug" element={<EventDetail />} />
          <Route path="live" element={<Live />} />
          <Route path="galeria" element={<Gallery />} />
          <Route path="spolecznosc" element={<Community />} />
          <Route path="narzedzia" element={<ToolsHub />} />
          <Route path="narzedzia/memy" element={<MemeGenerator />} />
          <Route path="narzedzia/shorts" element={<ShortsGenerator />} />
          <Route path="narzedzia/generatory" element={<Generators />} />
          <Route path="admin/*" element={<AdminApp />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}
