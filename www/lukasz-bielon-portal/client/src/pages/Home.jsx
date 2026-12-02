import { useMemo } from 'react';
import { useApi } from '../hooks/useApi.js';
import { useSEO } from '../lib/seo.js';
import Hero from '../components/home/Hero.jsx';
import Ticker from '../components/home/Ticker.jsx';
import { LatestNews, TikTokSection, MmaPrimeSection, LiveSection, MemesSection, GallerySection, ToolsCta, SocialStrip } from '../components/home/HomeSections.jsx';
import { ErrorState, Spinner } from '../components/ui/index.jsx';

export default function Home() {
  useSEO({ title: 'Oficjalny portal twórcy', description: 'Łukasz Bielon — newsy, TikTok, MMA, PRIME, transmisje LIVE, generator memów i shortów oraz strefa społeczności.' });
  const { data, loading, error, reload } = useApi('/home');
  if (loading) return <><Hero /><div className="section"><div className="container"><Spinner /></div></div></>;
  if (error) return <><Hero /><div className="section"><div className="container"><ErrorState message={error.message} onRetry={reload} /></div></div></>;
  return (
    <>
      <Hero stats={{ articles: data.articles.length, videos: data.tiktok.length }} />
      <Ticker />
      <LatestNews articles={data.articles} />
      <TikTokSection videos={data.tiktok} />
      <MmaPrimeSection events={data.events} archive={data.archive} />
      <LiveSection lives={data.lives} />
      <MemesSection polls={data.polls} />
      <GallerySection items={data.gallery} />
      <ToolsCta />
      <SocialStrip />
    </>
  );
}
