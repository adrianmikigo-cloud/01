import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSEO } from '../../lib/seo.js';
import { usePortal } from '../../context/PortalContext.jsx';
import { PageHero, Breadcrumbs, DemoBadge } from '../../components/ui/index.jsx';
import { Icon } from '../../components/ui/Icons.jsx';
import { api, downloadDataUrl } from '../../lib/api.js';

const TEMPLATES = [
  { id: 'mma', src: '/media/meme-mma.svg', name: 'MMA Impact' },
  { id: 'prime', src: '/media/meme-prime.svg', name: 'PRIME Night' },
  { id: 'live', src: '/media/meme-live.svg', name: 'LIVE Alert' },
  { id: 'tiktok', src: '/media/meme-tiktok.svg', name: 'TikTok Mood' },
  { id: 'gold', src: '/media/meme-gold.svg', name: 'Gold Standard' },
  { id: 'gym', src: '/media/meme-gym.svg', name: 'Gym Excuse' }
];
const FORMATS = [
  { id: 'square', name: 'Post 1:1', w: 1080, h: 1080 },
  { id: 'tiktok', name: 'TikTok 9:16', w: 1080, h: 1920 },
  { id: 'instagram', name: 'Instagram 4:5', w: 1080, h: 1350 },
  { id: 'facebook', name: 'Facebook 16:9', w: 1200, h: 630 },
  { id: 'thumbnail', name: 'Miniatura 16:9', w: 1280, h: 720 }
];
const STICKERS = ['🔥', '🥊', '🏆', '💀', '😤', '🐐', '👑', '⚡', '💯', '🥋', '🎙️', '😎'];
const FONTS = ['Barlow Condensed', 'Inter', 'Impact', 'Arial', 'Georgia'];
const initialText = (text, y, size = 84) => ({ text, x: 0.5, y, size, color: '#ffffff', font: 'Barlow Condensed', rotation: 0, align: 'center', stroke: true });

export default function MemeGenerator() {
  const [params] = useSearchParams();
  const preset = params.get('preset');
  const canvasRef = useRef(null);
  const fileRef = useRef(null);
  const logoRef = useRef(null);
  const dragRef = useRef(null);
  const [image, setImage] = useState(null);
  const [template, setTemplate] = useState(preset === 'thumbnail' ? 'gold' : 'mma');
  const [format, setFormat] = useState(preset === 'thumbnail' ? 'thumbnail' : 'square');
  const [texts, setTexts] = useState([initialText('KIEDY MÓWISZ', 0.1, 92), initialText('ŻE TO OSTATNI SHORT', 0.86, 92)]);
  const [activeText, setActiveText] = useState(0);
  const [stickers, setStickers] = useState([]);
  const [logo, setLogo] = useState(null);
  const [logoScale, setLogoScale] = useState(0.16);
  const [exportType, setExportType] = useState('png');
  const [title, setTitle] = useState('Mój mem DEMO');
  const { toast } = usePortal();
  useSEO({ title: 'Generator memów', description: 'Twórz memy online: własne zdjęcia, szablony MMA/PRIME/LIVE, napisy, logo, naklejki i eksport PNG/JPG.' });

  const loadImage = useCallback((src) => new Promise((resolve, reject) => { const img = new Image(); img.crossOrigin = 'anonymous'; img.onload = () => resolve(img); img.onerror = reject; img.src = src; }), []);
  useEffect(() => { let live = true; loadImage(TEMPLATES.find((t) => t.id === template)?.src || TEMPLATES[0].src).then((img) => { if (live) setImage(img); }); return () => { live = false; }; }, [template, loadImage]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;
    const fmt = FORMATS.find((f) => f.id === format);
    canvas.width = fmt.w; canvas.height = fmt.h;
    const ctx = canvas.getContext('2d');
    const scale = Math.max(fmt.w / image.width, fmt.h / image.height);
    const w = image.width * scale; const h = image.height * scale;
    ctx.fillStyle = '#0a0a0b'; ctx.fillRect(0, 0, fmt.w, fmt.h);
    ctx.drawImage(image, (fmt.w - w) / 2, (fmt.h - h) / 2, w, h);
    const grad = ctx.createLinearGradient(0, 0, 0, fmt.h);
    grad.addColorStop(0, 'rgba(0,0,0,.25)'); grad.addColorStop(.5, 'rgba(0,0,0,0)'); grad.addColorStop(1, 'rgba(0,0,0,.38)');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, fmt.w, fmt.h);
    texts.forEach((t) => {
      if (!t.text.trim()) return;
      const fontSize = Math.max(12, t.size * (fmt.w / 1080));
      ctx.save();
      ctx.translate(t.x * fmt.w, t.y * fmt.h);
      ctx.rotate((t.rotation * Math.PI) / 180);
      ctx.font = `900 ${fontSize}px "${t.font}", Impact, sans-serif`;
      ctx.textAlign = t.align; ctx.textBaseline = 'middle';
      const maxWidth = fmt.w * 0.9;
      if (t.stroke) { ctx.lineWidth = Math.max(3, fontSize / 13); ctx.strokeStyle = 'rgba(0,0,0,.9)'; ctx.lineJoin = 'round'; ctx.strokeText(t.text.toUpperCase(), 0, 0, maxWidth); }
      ctx.fillStyle = t.color; ctx.fillText(t.text.toUpperCase(), 0, 0, maxWidth);
      ctx.restore();
    });
    stickers.forEach((s) => { ctx.save(); ctx.font = `${s.size * (fmt.w / 1080)}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.translate(s.x * fmt.w, s.y * fmt.h); ctx.rotate((s.rotation * Math.PI) / 180); ctx.fillText(s.emoji, 0, 0); ctx.restore(); });
    if (logo) { const lw = fmt.w * logoScale; const lh = (logo.height / logo.width) * lw; ctx.drawImage(logo, fmt.w - lw - fmt.w * 0.04, fmt.h - lh - fmt.h * 0.035, lw, lh); }
    ctx.save(); ctx.globalAlpha = 0.72; ctx.fillStyle = '#fff'; ctx.font = `700 ${Math.max(14, fmt.w * 0.015)}px Inter, sans-serif`; ctx.textAlign = 'right'; ctx.fillText('DEMO • ŁUKASZ BIELON PORTAL', fmt.w - fmt.w * 0.025, fmt.h - fmt.h * 0.018); ctx.restore();
  }, [image, format, texts, stickers, logo, logoScale]);
  useEffect(() => { draw(); document.fonts?.ready.then(draw); }, [draw]);

  const updateText = (key, value) => setTexts((arr) => arr.map((t, i) => i === activeText ? { ...t, [key]: value } : t));
  const current = texts[activeText];
  const onFile = async (file) => {
    if (!file || !file.type.startsWith('image/')) { toast('Wybierz plik graficzny JPG, PNG lub WebP.', 'error'); return; }
    const url = URL.createObjectURL(file);
    const img = await loadImage(url);
    setImage(img); setTemplate('custom'); toast('Wgrano własne zdjęcie.', 'success');
  };
  const onLogo = async (file) => { if (!file) return; const img = await loadImage(URL.createObjectURL(file)); setLogo(img); toast('Logo dodane.', 'success'); };
  const addSticker = (emoji) => setStickers((s) => [...s, { emoji, x: 0.5 + (Math.random() - .5) * .3, y: 0.45 + (Math.random() - .5) * .25, size: 110, rotation: 0 }]);
  const exportMeme = () => {
    const canvas = canvasRef.current;
    const mime = exportType === 'jpg' ? 'image/jpeg' : 'image/png';
    const url = canvas.toDataURL(mime, 0.93);
    downloadDataUrl(url, `${title.toLowerCase().replace(/[^a-z0-9ąćęłńóśźż]+/gi, '-') || 'mem'}.${exportType}`);
    toast(`Wyeksportowano ${exportType.toUpperCase()}.`, 'success');
  };
  const saveLibrary = async () => {
    try { await api.post('/library', { type: 'meme', title, payload: { template, format, texts, stickers, hasCustomImage: template === 'custom' } }); toast('Zapisano projekt w bibliotece.', 'success'); }
    catch (e) { toast(e.message, 'error'); }
  };
  const pointerPos = (e) => { const rect = canvasRef.current.getBoundingClientRect(); return { x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height }; };
  const onPointerDown = (e) => {
    const p = pointerPos(e);
    const hitText = texts.findIndex((t) => Math.abs(p.x - t.x) < .24 && Math.abs(p.y - t.y) < .07);
    if (hitText >= 0) { setActiveText(hitText); dragRef.current = { kind: 'text', index: hitText, dx: p.x - texts[hitText].x, dy: p.y - texts[hitText].y }; }
    else {
      const hitSticker = stickers.findIndex((s) => Math.hypot(p.x - s.x, p.y - s.y) < .08);
      if (hitSticker >= 0) dragRef.current = { kind: 'sticker', index: hitSticker, dx: p.x - stickers[hitSticker].x, dy: p.y - stickers[hitSticker].y };
    }
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e) => {
    if (!dragRef.current) return;
    const p = pointerPos(e); const d = dragRef.current;
    if (d.kind === 'text') setTexts((arr) => arr.map((t, i) => i === d.index ? { ...t, x: Math.min(.95, Math.max(.05, p.x - d.dx)), y: Math.min(.96, Math.max(.04, p.y - d.dy)) } : t));
    else setStickers((arr) => arr.map((s, i) => i === d.index ? { ...s, x: Math.min(.95, Math.max(.05, p.x - d.dx)), y: Math.min(.96, Math.max(.04, p.y - d.dy)) } : s));
  };
  const endDrag = () => { dragRef.current = null; };

  return (
    <>
      <PageHero eyebrow="Narzędzia / 01" title="Generator <span>memów</span>" lead="Wgraj zdjęcie lub wybierz szablon. Przesuwaj napisy i naklejki bezpośrednio na podglądzie. Eksport PNG/JPG działa w 100% lokalnie.">
        <div style={{ marginTop: 16 }}><DemoBadge /> <span className="muted" style={{ fontSize: '.8rem', marginLeft: 8 }}>Eksport zawiera znak DEMO — przed publikacją własną grafikę oznacz zgodnie z zasadami.</span></div>
      </PageHero>
      <section className="section"><div className="container">
        <Breadcrumbs items={[{ label: 'Narzędzia', to: '/narzedzia' }, { label: 'Generator memów' }]} />
        <div className="meme-workspace">
          <aside className="tool-panel" aria-label="Ustawienia mema">
            <div className="field"><label>Nazwa projektu</label><input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} /></div>
            <div className="field"><label>Własne zdjęcie</label><input ref={fileRef} type="file" accept="image/*" onChange={(e) => onFile(e.target.files?.[0])} /><span className="field__hint">JPG, PNG, WebP. Plik nie jest wysyłany na serwer.</span></div>
            <div className="field"><label>Szablony MMA / PRIME / LIVE</label><div className="template-grid">{TEMPLATES.map((t) => <button key={t.id} className={template === t.id ? 'active' : ''} onClick={() => setTemplate(t.id)} title={t.name}><img src={t.src} alt={t.name} /></button>)}</div></div>
            <div className="field"><label htmlFor="format">Format</label><select id="format" value={format} onChange={(e) => setFormat(e.target.value)}>{FORMATS.map((f) => <option key={f.id} value={f.id}>{f.name} — {f.w}×{f.h}</option>)}</select></div>
            <div className="field">
              <label>Tekst {activeText + 1}</label>
              <div className="chip-row">{texts.map((_, i) => <button key={i} className={`chip ${activeText === i ? 'active' : ''}`} onClick={() => setActiveText(i)}>Napis {i + 1}</button>)}</div>
              <textarea value={current.text} onChange={(e) => updateText('text', e.target.value)} maxLength={100} style={{ minHeight: 70 }} />
            </div>
            <div className="form-row">
              <div className="field"><label>Czcionka</label><select value={current.font} onChange={(e) => updateText('font', e.target.value)}>{FONTS.map((f) => <option key={f}>{f}</option>)}</select></div>
              <div className="field"><label>Kolor</label><input type="color" value={current.color} onChange={(e) => updateText('color', e.target.value)} style={{ minHeight: 48, padding: 5 }} /></div>
            </div>
            <div className="range-row"><span>Rozmiar</span><input type="range" min="30" max="180" value={current.size} onChange={(e) => updateText('size', Number(e.target.value))} /><span>{current.size}</span></div>
            <div className="range-row"><span>Obrót</span><input type="range" min="-30" max="30" value={current.rotation} onChange={(e) => updateText('rotation', Number(e.target.value))} /><span>{current.rotation}°</span></div>
            <label className="checkbox"><input type="checkbox" checked={current.stroke} onChange={(e) => updateText('stroke', e.target.checked)} /> Mocny kontur tekstu</label>
            <div className="field"><label>Naklejki i emoji</label><div className="chip-row">{STICKERS.map((s) => <button key={s} className="chip" style={{ fontSize: '1.2rem', minWidth: 44, justifyContent: 'center' }} onClick={() => addSticker(s)}>{s}</button>)}</div>{stickers.length > 0 && <button className="btn btn--ghost btn--sm" onClick={() => setStickers([])}>Wyczyść naklejki ({stickers.length})</button>}</div>
            <div className="field"><label>Logo (PNG/SVG)</label><input ref={logoRef} type="file" accept="image/*" onChange={(e) => onLogo(e.target.files?.[0])} />{logo && <div className="range-row"><span>Skala</span><input type="range" min="0.06" max="0.35" step="0.01" value={logoScale} onChange={(e) => setLogoScale(Number(e.target.value))} /><span>{Math.round(logoScale * 100)}%</span></div>}</div>
            <div className="form-row">
              <div className="field"><label>Eksport</label><select value={exportType} onChange={(e) => setExportType(e.target.value)}><option value="png">PNG</option><option value="jpg">JPG</option></select></div>
              <div className="field"><label>&nbsp;</label><button className="btn btn--primary" onClick={exportMeme}><Icon name="Download" size={16} /> Pobierz</button></div>
            </div>
            <button className="btn btn--ghost" onClick={saveLibrary}><Icon name="Save" size={16} /> Zapisz w bibliotece</button>
            <button className="btn btn--ghost btn--sm" onClick={() => { setTexts([initialText('KIEDY MÓWISZ', .1, 92), initialText('ŻE TO OSTATNI SHORT', .86, 92)]); setStickers([]); setLogo(null); setFormat(preset === 'thumbnail' ? 'thumbnail' : 'square'); }}><Icon name="RotateCcw" size={15} /> Resetuj</button>
          </aside>
          <div className="canvas-stage">
            <canvas ref={canvasRef} aria-label="Podgląd mema — przeciągnij napisy i naklejki" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={endDrag} onPointerCancel={endDrag} />
          </div>
        </div>
        <p className="safe-zone-note" style={{ marginTop: 18 }}>Wskazówka: przy formacie 9:16 trzymaj tekst w centralnych ~70% wysokości, poza interfejsem aplikacji. Nie używaj cudzego wizerunku bez zgody. Podgląd canvas skaluje się do ekranu; eksport ma docelową rozdzielczość.</p>
      </div></section>
    </>
  );
}
