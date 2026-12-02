import fs from 'node:fs';
import path from 'node:path';
const OUT = path.resolve('client/public/media');
fs.mkdirSync(OUT, { recursive: true });
const palettes = {
  red: ['#0a0a0b', '#e10600', '#f5f5f5'], gold: ['#0a0a0b', '#d4af37', '#fff7df'],
  orange: ['#0b0a09', '#ff6b00', '#fff1e6'], blue: ['#07111f', '#38bdf8', '#f0f9ff'],
  green: ['#070b08', '#39ff14', '#f0fff4'], purple: ['#0c0712', '#a855f7', '#faf5ff'],
  silver: ['#101214', '#c0c7d1', '#f8fafc']
};
const keys = Object.keys(palettes);
function svg({ title, subtitle = 'MATERIAŁ DEMONSTRACYJNY', variant = 0, w = 1200, h = 800, palette = 0, kind = 'photo' }) {
  const [bg, accent, fg] = palettes[keys[palette % keys.length]];
  const id = `g${Math.random().toString(36).slice(2, 8)}`;
  const shapes = [];
  for (let i = 0; i < 9; i++) {
    const x = (i * 173 + variant * 47) % w;
    const y = (i * 113 + variant * 31) % h;
    const r = 30 + ((i * 37 + variant * 13) % 130);
    shapes.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${accent}" stroke-opacity="${0.05 + (i % 3) * 0.04}" stroke-width="2"/>`);
  }
  const lines = Array.from({ length: 7 }, (_, i) => `<path d="M${-100 + i * 240} ${h} L${160 + i * 240} 0" stroke="${accent}" stroke-opacity="0.08" stroke-width="${18 + (i % 3) * 8}"/>`).join('');
  const octagon = `<polygon points="${w * 0.72},${h * 0.16} ${w * 0.9},${h * 0.28} ${w * 0.9},${h * 0.58} ${w * 0.72},${h * 0.72} ${w * 0.54},${h * 0.58} ${w * 0.54},${h * 0.28}" fill="none" stroke="${accent}" stroke-opacity="0.25" stroke-width="4"/>`;
  const fighter = kind === 'fighter' ? `<g transform="translate(${w * 0.62} ${h * 0.18})" opacity="0.9"><circle cx="110" cy="70" r="58" fill="${accent}" fill-opacity="0.22"/><path d="M30 330 Q45 160 110 150 Q180 160 195 330 Z" fill="${accent}" fill-opacity="0.18"/><path d="M40 185 L0 250 M185 185 L235 120" stroke="${accent}" stroke-width="26" stroke-linecap="round" stroke-opacity="0.35"/></g>` : '';
  const big = title.length > 22 ? 64 : 82;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${title} — DEMO">
  <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg}"/><stop offset="1" stop-color="${accent}" stop-opacity="0.28"/></linearGradient>
  <radialGradient id="${id}r" cx="75%" cy="20%" r="80%"><stop offset="0" stop-color="${accent}" stop-opacity="0.34"/><stop offset="0.6" stop-color="${bg}" stop-opacity="0"/></radialGradient></defs>
  <rect width="${w}" height="${h}" fill="url(#${id})"/><rect width="${w}" height="${h}" fill="url(#${id}r)"/>
  ${lines}${shapes.join('')}${octagon}${fighter}
  <rect x="44" y="44" width="160" height="46" rx="8" fill="${accent}"/><text x="124" y="75" text-anchor="middle" font-family="Arial, sans-serif" font-size="23" font-weight="800" fill="${bg}" letter-spacing="2">DEMO</text>
  <g transform="translate(60 ${h - 210})"><text x="0" y="0" font-family="Arial Black, Arial, sans-serif" font-size="${big}" font-weight="900" fill="${fg}" letter-spacing="-2">${title.toUpperCase()}</text>
  <text x="4" y="58" font-family="Arial, sans-serif" font-size="26" font-weight="600" fill="${accent}" letter-spacing="5">${subtitle}</text>
  <rect x="4" y="88" width="120" height="8" rx="4" fill="${accent}"/></g>
  <text x="${w - 52}" y="${h - 42}" text-anchor="end" font-family="Arial, sans-serif" font-size="20" fill="${fg}" fill-opacity="0.55" letter-spacing="3">ŁUKASZ BIELON PORTAL</text>
  </svg>`;
}
const jobs = [];
const add = (name, opts) => jobs.push([name, opts]);
add('og-default.svg', { title: 'Łukasz Bielon', subtitle: 'CREATOR • MEDIA • COMMUNITY', w: 1200, h: 630, variant: 1 });
add('cover-hero.svg', { title: 'Witaj na portalu', subtitle: 'NEWSY • TIKTOK • MMA • LIVE', variant: 2, palette: 0 });
add('cover-tiktok.svg', { title: 'TikTok Workflow', subtitle: 'SHORTY • REELS • SHORTS', variant: 3, palette: 4 });
add('cover-mma.svg', { title: 'MMA od podstaw', subtitle: 'WIEDZA • ANALIZA • SPORT', variant: 4, palette: 1 });
add('cover-prime.svg', { title: 'PRIME', subtitle: 'KARTA WALK • ANALIZA', variant: 5, palette: 5 });
add('cover-freak.svg', { title: 'Freak Fight', subtitle: 'SPORT • MEDIA • SHOW', variant: 6, palette: 2 });
add('cover-live.svg', { title: 'LIVE bez wpadek', subtitle: 'CHECKLISTA TRANSMISJI', variant: 7, palette: 0 });
add('cover-social.svg', { title: 'Społeczność', subtitle: 'MODERACJA • ZASIĘG • RELACJE', variant: 8, palette: 3 });
add('cover-vertical.svg', { title: 'Format 9:16', subtitle: 'PIONOWE WIDEO', variant: 9, palette: 4 });
add('cover-events.svg', { title: 'Kalendarz', subtitle: 'WYDARZENIA • ARCHIWUM', variant: 10, palette: 1 });
add('cover-memes.svg', { title: 'Generator Memów', subtitle: 'SZABLONY • NAPISY • EKSPORT', variant: 11, palette: 5 });
add('cover-plan.svg', { title: 'Plan treści', subtitle: 'SZKIC REDAKCYJNY', variant: 12, palette: 6 });
add('cover-quiz.svg', { title: 'Quiz MMA', subtitle: 'SPRAWDŹ WIEDZĘ', variant: 13, palette: 1 });
for (let i = 1; i <= 8; i++) add(`tiktok-${String(i).padStart(2, '0')}.svg`, { title: `TikTok ${String(i).padStart(2, '0')}`, subtitle: 'MATERIAŁ DEMO 9:16', w: 720, h: 1280, variant: i + 20, palette: i % 7 });
add('event-upcoming.svg', { title: 'PRIME Gala 04', subtitle: 'ZAPOWIEDŹ DEMO', variant: 40, palette: 5, w: 1000, h: 1400 });
add('event-archive.svg', { title: 'PRIME Gala 03', subtitle: 'ARCHIWUM DEMO', variant: 41, palette: 0, w: 1000, h: 1400 });
add('event-archive-2.svg', { title: 'PRIME Gala 02', subtitle: 'ARCHIWUM DEMO', variant: 42, palette: 1, w: 1000, h: 1400 });
add('event-fight.svg', { title: 'Fight Night', subtitle: 'DEMO EVENT', variant: 43, palette: 2, w: 1000, h: 1400 });
for (let i = 1; i <= 6; i++) add(`fighter-${i}.svg`, { title: ['Młot', 'Tytan', 'Błyskawica', 'Granit', 'Snajper', 'Huragan'][i - 1], subtitle: 'ZAWODNIK FIKCYJNY • DEMO', variant: 50 + i, palette: i % 7, kind: 'fighter', w: 800, h: 1000 });
for (let i = 1; i <= 3; i++) add(`live-${i}.svg`, { title: `LIVE ${String(i).padStart(2, '0')}`, subtitle: 'TRANSMISJA DEMO', variant: 70 + i, palette: (i + 2) % 7 });
const galleryTitles = ['Oktagon', 'Backstage', 'LIVE Setup', 'Trening', 'Neonowy Ring', 'Kadr 9:16', 'Community Memes', 'Wieczór Walki', 'Sport', 'Studio', 'Złota Seria', 'Shorts Lab'];
for (let i = 1; i <= 12; i++) add(`gallery-${String(i).padStart(2, '0')}.svg`, { title: galleryTitles[i - 1], subtitle: 'GALERIA DEMO', variant: 80 + i, palette: i % 7 });
add('meme-mma.svg', { title: 'MMA Impact', subtitle: 'SZABLON MEMU DEMO', variant: 101, palette: 0 });
add('meme-prime.svg', { title: 'PRIME Night', subtitle: 'SZABLON MEMU DEMO', variant: 102, palette: 5 });
add('meme-live.svg', { title: 'LIVE Alert', subtitle: 'SZABLON MEMU DEMO', variant: 103, palette: 0 });
add('meme-tiktok.svg', { title: 'TikTok Mood', subtitle: 'SZABLON MEMU DEMO', variant: 104, palette: 4 });
add('meme-gold.svg', { title: 'Gold Standard', subtitle: 'SZABLON MEMU DEMO', variant: 105, palette: 1 });
add('meme-gym.svg', { title: 'Gym Excuse', subtitle: 'SZABLON MEMU DEMO', variant: 106, palette: 2 });
for (const [name, opts] of jobs) fs.writeFileSync(path.join(OUT, name), svg(opts));
fs.writeFileSync('client/public/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0a0a0b"/><path d="M16 12h12v30h20v10H16z" fill="#e10600"/><circle cx="47" cy="17" r="7" fill="#e10600"/></svg>`);
console.log(`Wygenerowano ${jobs.length + 1} assetów SVG w client/public/media`);
