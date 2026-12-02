import { useCallback, useEffect, useRef, useState } from 'react';
import { useSEO } from '../../lib/seo.js';
import { usePortal } from '../../context/PortalContext.jsx';
import { PageHero, Breadcrumbs, DemoBadge } from '../../components/ui/index.jsx';
import { Icon } from '../../components/ui/Icons.jsx';
import { api, downloadDataUrl } from '../../lib/api.js';

const TEMPLATES = [
  { id: 'clean', name: 'SHORTS Clean', caption: 'Czytelny dolny pasek', animation: 'fade', position: 'bottom' },
  { id: 'hype', name: 'TikTok Hype', caption: 'Mocny żółty highlight', animation: 'pop', position: 'center' },
  { id: 'reels', name: 'Reels Minimal', caption: 'Subtelny biały tekst', animation: 'slide', position: 'lower-third' },
  { id: 'mma', name: 'MMA Impact', caption: 'Czerwony akcent i italic', animation: 'impact', position: 'center' }
];
const CAPTIONS_DEMO = [
  { start: 0, end: 2.5, text: 'To jest Twój hook.' },
  { start: 2.5, end: 6, text: 'Pokaż konkret w pierwszych sekundach.' },
  { start: 6, end: 10, text: 'Dodaj napisy i wytnij zbędne pauzy.' },
  { start: 10, end: 15, text: 'Zapisz film i sprawdź portal.' }
];

export default function ShortsGenerator() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const recorderRef = useRef(null);
  const [src, setSrc] = useState('');
  const [duration, setDuration] = useState(0);
  const [start, setStart] = useState(0);
  const [end, setEnd] = useState(15);
  const [current, setCurrent] = useState(0);
  const [template, setTemplate] = useState('hype');
  const [captions, setCaptions] = useState(CAPTIONS_DEMO);
  const [logo, setLogo] = useState(null);
  const [title, setTitle] = useState('Mój short DEMO');
  const [recording, setRecording] = useState(false);
  const [progress, setProgress] = useState(0);
  const [aiTopic, setAiTopic] = useState('');
  const [aiResult, setAiResult] = useState(null);
  const { toast } = usePortal();
  useSEO({ title: 'Generator Shorts / Reels / TikTok', description: 'Przytnij MP4 do 9:16, dodaj napisy, animacje, logo i miniaturę. Eksport WebM lokalnie. Automatyczne AI po konfiguracji klucza.' });
  const tpl = TEMPLATES.find((t) => t.id === template);

  const onFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith('video/')) { toast('Wgraj plik wideo MP4/WebM.', 'error'); return; }
    if (src) URL.revokeObjectURL(src);
    setSrc(URL.createObjectURL(file));
    toast('Wideo wczytane lokalnie — nie jest wysyłane na serwer.', 'success');
  };
  const onMeta = () => {
    const d = videoRef.current?.duration || 0;
    setDuration(d);
    setEnd(Math.min(15, d));
    setStart(0);
  };
  const activeCaption = captions.find((c) => current >= c.start && current <= c.end);

  const drawFrame = useCallback((withCaption = true) => {
    const video = videoRef.current; const canvas = canvasRef.current;
    if (!video || !canvas || !video.videoWidth) return;
    const W = 720; const H = 1280;
    if (canvas.width !== W) { canvas.width = W; canvas.height = H; }
    const ctx = canvas.getContext('2d');
    const targetRatio = 9 / 16; const sourceRatio = video.videoWidth / video.videoHeight;
    let sw = video.videoWidth; let sh = video.videoHeight;
    if (sourceRatio > targetRatio) sw = sh * targetRatio; else sh = sw / targetRatio;
    const sx = (video.videoWidth - sw) / 2; const sy = (video.videoHeight - sh) / 2;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, W, H);
    ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 2; ctx.setLineDash([12, 12]);
    ctx.strokeRect(W * .06, H * .13, W * .88, H * .66); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.font = '700 18px Inter, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('SAFE ZONE', W * .06, H * .13 - 10);
    if (withCaption && activeCaption) {
      const pos = tpl.position === 'center' ? .48 : tpl.position === 'lower-third' ? .74 : .82;
      const fontSize = tpl.animation === 'impact' ? 62 : 52;
      ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const text = tpl.animation === 'impact' ? activeCaption.text.toUpperCase() : activeCaption.text;
      const maxWidth = W * .84;
      ctx.font = `900 ${fontSize}px "Barlow Condensed", Impact, sans-serif`;
      const metrics = ctx.measureText(text);
      const boxW = Math.min(maxWidth + 40, metrics.width + 48);
      const boxH = fontSize + 38;
      if (template === 'hype') { ctx.fillStyle = '#f5d90a'; ctx.fillRect(W / 2 - boxW / 2, H * pos - boxH / 2, boxW, boxH); ctx.fillStyle = '#0a0a0b'; }
      else { ctx.fillStyle = 'rgba(0,0,0,.72)'; ctx.fillRect(W / 2 - boxW / 2, H * pos - boxH / 2, boxW, boxH); ctx.fillStyle = template === 'mma' ? '#ff3b30' : '#fff'; }
      if (template === 'mma') ctx.transform(1, 0, -0.12, 1, 0, 0);
      ctx.fillText(text, W / 2, H * pos, maxWidth);
      ctx.restore();
    }
    if (logo) { const lw = 120; const lh = (logo.height / logo.width) * lw; ctx.globalAlpha = .9; ctx.drawImage(logo, W - lw - 28, 32, lw, lh); ctx.globalAlpha = 1; }
    ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.font = '700 17px Inter, sans-serif'; ctx.textAlign = 'right'; ctx.fillText('DEMO • PORTAL', W - 24, H - 22);
  }, [activeCaption, template, tpl, logo]);

  useEffect(() => {
    let raf;
    const loop = () => { drawFrame(true); raf = requestAnimationFrame(loop); };
    if (src) raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [src, drawFrame]);

  const exportVideo = async () => {
    const video = videoRef.current; const canvas = canvasRef.current;
    if (!video || !src) { toast('Najpierw wgraj film.', 'error'); return; }
    if (!canvas.captureStream || !window.MediaRecorder) { toast('Ta przeglądarka nie obsługuje MediaRecorder. Użyj Chrome/Edge.', 'error'); return; }
    const stream = canvas.captureStream(30);
    const mime = typeof MediaRecorder.isTypeSupported === 'function' ? (['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find((m) => MediaRecorder.isTypeSupported(m)) || '') : '';
    const chunks = [];
    const recorder = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 6_000_000 } : undefined);
    recorderRef.current = recorder;
    recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = `${title.replace(/[^a-z0-9ąćęłńóśźż]+/gi, '-').toLowerCase() || 'short'}.webm`; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      setRecording(false); setProgress(100); toast('Wyeksportowano WebM 720×1280.', 'success');
    };
    video.currentTime = start;
    await new Promise((resolve) => { const h = () => { video.removeEventListener('seeked', h); resolve(); }; video.addEventListener('seeked', h); });
    video.muted = true;
    await video.play();
    recorder.start(200);
    setRecording(true);
    const clipDuration = Math.max(.5, end - start);
    const started = performance.now();
    const tick = () => {
      const elapsed = (performance.now() - started) / 1000;
      setProgress(Math.min(99, Math.round((elapsed / clipDuration) * 100)));
      if (elapsed >= clipDuration || video.currentTime >= end) {
        video.pause(); recorder.stop(); return;
      }
      requestAnimationFrame(tick);
    };
    tick();
  };
  const stopExport = () => { try { recorderRef.current?.stop(); videoRef.current?.pause(); } catch { /* noop */ } setRecording(false); };
  const thumbnail = () => {
    drawFrame(true);
    downloadDataUrl(canvasRef.current.toDataURL('image/jpeg', .92), `${title.replace(/[^a-z0-9ąćęłńóśźż]+/gi, '-').toLowerCase() || 'short'}-miniatura.jpg`);
    toast('Miniatura JPG pobrana.', 'success');
  };
  const onLogo = (file) => { if (!file) return; const img = new Image(); img.onload = () => setLogo(img); img.src = URL.createObjectURL(file); };
  const updateCaption = (i, key, value) => setCaptions((arr) => arr.map((c, idx) => idx === i ? { ...c, [key]: key === 'text' ? value : Number(value) } : c));
  const addCaption = () => setCaptions((arr) => [...arr, { start: Number(current.toFixed(1)), end: Number(Math.min(end, current + 2).toFixed(1)), text: 'Nowy napis' }]);
  const generateText = async () => {
    if (aiTopic.trim().length < 2) { toast('Wpisz temat shorta.', 'error'); return; }
    try {
      const [titles, script] = await Promise.all([
        api.post('/ai/generate', { tool: 'tiktok-title', topic: aiTopic, tone: 'dynamiczny' }),
        api.post('/ai/generate', { tool: 'script', topic: aiTopic, tone: 'dynamiczny' })
      ]);
      setAiResult({ titles, script });
      if (script.scenes) setCaptions(script.scenes.map((s, i) => ({ start: i * 3, end: i * 3 + 2.8, text: s.voiceover.slice(0, 80) })));
      toast('Wygenerowano tytuły i scenariusz.', 'success');
    } catch (e) { toast(e.message, 'error'); }
  };
  const saveLibrary = async () => {
    try { await api.post('/library', { type: 'shorts', title, payload: { template, start, end, captions, duration } }); toast('Zapisano projekt shorta.', 'success'); }
    catch (e) { toast(e.message, 'error'); }
  };

  return (
    <>
      <PageHero eyebrow="Narzędzia / 02" title="Generator <span>Shorts</span>" lead="Wgraj MP4, przytnij fragment, ustaw 9:16, dodaj napisy i logo. Podgląd i eksport WebM działają lokalnie przez Canvas + MediaRecorder.">
        <div style={{ marginTop: 16 }}><DemoBadge /> <span className="muted" style={{ fontSize: '.8rem', marginLeft: 8 }}>Eksport MP4, automatyczne AI i wykrywanie highlightów wymagają integracji FFmpeg/AI — opisane w README.</span></div>
      </PageHero>
      <section className="section"><div className="container">
        <Breadcrumbs items={[{ label: 'Narzędzia', to: '/narzedzia' }, { label: 'Generator Shorts' }]} />
        <div className="shorts-workspace">
          <aside className="tool-panel" aria-label="Ustawienia shorta">
            <div className="field"><label>Nazwa projektu</label><input value={title} onChange={(e) => setTitle(e.target.value)} /></div>
            <div className="field"><label>Film MP4 / WebM</label><input type="file" accept="video/mp4,video/webm,video/*" onChange={(e) => onFile(e.target.files?.[0])} /><span className="field__hint">Plik pozostaje w przeglądarce. Maksymalna długość zależy od pamięci urządzenia.</span></div>
            <div className="field"><label>Link do materiału</label><input type="url" placeholder="https://… (legalne źródło)" onBlur={(e) => { const v = e.target.value.trim(); if (v) toast('Link zapisany jako referencja. Bezpośredni import wymaga zgody CORS źródła — użyj pobranego legalnie pliku.', 'info'); }} /><span className="field__hint">Nie pobieramy automatycznie treści z TikToka/YouTube. Użyj własnego pliku.</span></div>
            <div className="field"><label>Szablon</label><select value={template} onChange={(e) => setTemplate(e.target.value)}>{TEMPLATES.map((t) => <option key={t.id} value={t.id}>{t.name} — {t.caption}</option>)}</select></div>
            {duration > 0 && <>
              <div className="range-row"><span>Start</span><input type="range" min="0" max={Math.max(0, duration - .5)} step="0.1" value={start} onChange={(e) => { const v = Number(e.target.value); setStart(Math.min(v, end - .5)); if (videoRef.current) videoRef.current.currentTime = v; }} /><span>{start.toFixed(1)}s</span></div>
              <div className="range-row"><span>Koniec</span><input type="range" min={Math.min(duration, start + .5)} max={duration} step="0.1" value={end} onChange={(e) => setEnd(Number(e.target.value))} /><span>{end.toFixed(1)}s</span></div>
              <p className="field__hint">Długość klipu: {(end - start).toFixed(1)} s • format 9:16 • 720×1280</p>
            </>}
            <div className="field"><label>Logo (PNG)</label><input type="file" accept="image/*" onChange={(e) => onLogo(e.target.files?.[0])} /></div>
            <div className="field"><label>Napisy ({captions.length})</label><div className="grid" style={{ gap: 8, maxHeight: 240, overflowY: 'auto' }}>{captions.map((c, i) => <div key={i} className="result-box" style={{ padding: 10 }}><div className="form-row" style={{ gap: 6 }}><input className="input" type="number" step="0.1" min="0" value={c.start} onChange={(e) => updateCaption(i, 'start', e.target.value)} aria-label="Start napisu" /><input className="input" type="number" step="0.1" min="0" value={c.end} onChange={(e) => updateCaption(i, 'end', e.target.value)} aria-label="Koniec napisu" /></div><input className="input" style={{ marginTop: 6 }} value={c.text} onChange={(e) => updateCaption(i, 'text', e.target.value)} maxLength={100} /></div>)}</div><div className="chip-row"><button className="btn btn--ghost btn--sm" onClick={addCaption}><Icon name="Plus" size={14} /> Dodaj napis</button><button className="btn btn--ghost btn--sm" onClick={() => setCaptions(CAPTIONS_DEMO)}>Resetuj napisy</button></div></div>
            <button className="btn btn--primary" onClick={exportVideo} disabled={!src || recording}><Icon name="Download" size={17} /> {recording ? `Eksport… ${progress}%` : 'Eksport WebM'}</button>
            {recording && <button className="btn btn--ghost" onClick={stopExport}>Zatrzymaj</button>}
            <div className="form-row"><button className="btn btn--ghost btn--sm" onClick={thumbnail} disabled={!src}><Icon name="Image" size={15} /> Miniatura JPG</button><button className="btn btn--ghost btn--sm" onClick={saveLibrary}><Icon name="Save" size={15} /> Do biblioteki</button></div>
            <hr style={{ border: 0, borderTop: '1px solid var(--border)' }} />
            <div className="field"><label>AI: tytuły + scenariusz</label><input value={aiTopic} onChange={(e) => setAiTopic(e.target.value)} placeholder="Temat shorta…" /><button className="btn btn--ghost btn--sm" onClick={generateText}><Icon name="Sparkles" size={15} /> Generuj</button><span className="field__hint">Bez klucza działa lokalny silnik DEMO. Z OPENAI_API_KEY — model AI.</span></div>
            {aiResult?.titles?.variants && <div className="variant-list">{aiResult.titles.variants.slice(0, 3).map((v, i) => <div key={i} className="variant-item" style={{ padding: 10 }}><p>{v}</p></div>)}</div>}
          </aside>
          <div>
            <div className="canvas-stage" style={{ minHeight: 600 }}>
              {!src && <div style={{ textAlign: 'center', color: 'var(--muted)', padding: 30 }}><Icon name="Clapperboard" size={48} /><h3 style={{ marginTop: 14, fontSize: '1.6rem' }}>Wgraj film, aby rozpocząć</h3><p style={{ fontSize: '.88rem', marginTop: 8 }}>Podgląd 9:16 z safe zone i napisami.</p></div>}
              <video ref={videoRef} src={src || undefined} onLoadedMetadata={onMeta} onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)} controls playsInline style={{ display: 'none' }} />
              <canvas ref={canvasRef} style={{ display: src ? 'block' : 'none' }} aria-label="Podgląd shorta 9:16" />
            </div>
            {src && <div style={{ marginTop: 14 }} className="chip-row"><button className="btn btn--ghost btn--sm" onClick={() => { videoRef.current.currentTime = start; videoRef.current.play(); }}><Icon name="Play" size={15} /> Odtwórz od startu</button><button className="btn btn--ghost btn--sm" onClick={() => videoRef.current?.pause()}>Pauza</button><span className="chip">Pozycja: {current.toFixed(1)}s / {duration.toFixed(1)}s</span><span className="chip">Szablon: {tpl.name}</span></div>}
            <p className="safe-zone-note" style={{ marginTop: 16 }}>Eksport WebM odbywa się w czasie rzeczywistym (klip 15 s = ok. 15 s nagrywania canvas). Audio nie jest dołączane w tej wersji DEMO. Docelowy pipeline MP4/H.264 + audio + auto-napisy Whisper opisany jest w README.</p>
          </div>
        </div>
      </div></section>
    </>
  );
}
