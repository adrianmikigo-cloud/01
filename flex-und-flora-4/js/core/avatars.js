// Cute animal avatars (inline SVG, no external assets) for the pupil profile.
// Each entry: id, nameDe, namePl, svg (100x100 viewBox).

const EYES = (cy = 52) =>
  `<circle cx="38" cy="${cy}" r="6.5" fill="#2a2230"/><circle cx="62" cy="${cy}" r="6.5" fill="#2a2230"/>` +
  `<circle cx="40" cy="${cy - 2}" r="2" fill="#fff"/><circle cx="64" cy="${cy - 2}" r="2" fill="#fff"/>`;
const SMILE = `<path d="M40 66 Q50 74 60 66" stroke="#2a2230" stroke-width="3" fill="none" stroke-linecap="round"/>`;
const CHEEK = `<circle cx="30" cy="62" r="4.5" fill="#ff9bb0" opacity="0.5"/><circle cx="70" cy="62" r="4.5" fill="#ff9bb0" opacity="0.5"/>`;

const wrap = (inner) =>
  `<svg viewBox="0 0 100 100" class="avatar-svg" role="img" aria-hidden="true">${inner}</svg>`;

const fox = wrap(
  `<polygon points="20,34 42,16 46,48" fill="#e8743b"/><polygon points="80,34 58,16 54,48" fill="#e8743b"/>` +
    `<polygon points="26,34 40,24 43,46" fill="#ffd9c2"/><polygon points="74,34 60,24 57,46" fill="#ffd9c2"/>` +
    `<circle cx="50" cy="56" r="40" fill="#e8743b"/>` +
    `<path d="M50 86 C30 86 24 66 32 58 C40 70 60 70 68 58 C76 66 70 86 50 86 Z" fill="#fff7ef"/>` +
    EYES(54) + `<path d="M50 62 l-5 7 h10 z" fill="#2a2230"/>` + SMILE + CHEEK
);

const owl = wrap(
  `<polygon points="30,30 26,8 44,24" fill="#2aa9b5"/><polygon points="70,30 74,8 56,24" fill="#2aa9b5"/>` +
    `<circle cx="50" cy="56" r="40" fill="#2aa9b5"/>` +
    `<circle cx="38" cy="50" r="13" fill="#fff"/><circle cx="62" cy="50" r="13" fill="#fff"/>` +
    `<circle cx="38" cy="50" r="6" fill="#2a2230"/><circle cx="62" cy="50" r="6" fill="#2a2230"/>` +
    `<polygon points="46,58 54,58 50,66" fill="#f5a623"/>` +
    `<path d="M42 72 Q50 78 58 72" stroke="#2a2230" stroke-width="3" fill="none" stroke-linecap="round"/>` +
    `<path d="M28 58 q-9 5 -2 16" stroke="#1c8a95" stroke-width="3" fill="none" stroke-linecap="round"/>` +
    `<path d="M72 58 q9 5 2 16" stroke="#1c8a95" stroke-width="3" fill="none" stroke-linecap="round"/>`
);

const hedgehog = wrap(
  `<path d="M20 64 L30 28 L40 56 L48 24 L56 56 L64 28 L74 62 Z" fill="#7a5230"/>` +
    `<circle cx="55" cy="62" r="33" fill="#caa06b"/>` +
    EYES(60) + `<circle cx="50" cy="70" r="3.5" fill="#2a2230"/>` + SMILE +
    `<path d="M76 58 q12 -2 10 8" stroke="#7a5230" stroke-width="3" fill="none" stroke-linecap="round"/>`
);

const rabbit = wrap(
  `<ellipse cx="36" cy="20" rx="9" ry="22" fill="#f4c9d8"/><ellipse cx="64" cy="20" rx="9" ry="22" fill="#f4c9d8"/>` +
    `<circle cx="50" cy="58" r="40" fill="#fff1f6"/>` +
    `<path d="M40 58 a4 4 0 0 1 8 0" stroke="#d98aa6" stroke-width="2.5" fill="none"/>` +
    EYES(56) + `<circle cx="50" cy="66" r="3.5" fill="#d36b93"/>` + SMILE + CHEEK
);

const bear = wrap(
  `<circle cx="28" cy="30" r="14" fill="#b07a4f"/><circle cx="72" cy="30" r="14" fill="#b07a4f"/>` +
    `<circle cx="50" cy="56" r="40" fill="#c79163"/>` +
    `<ellipse cx="50" cy="66" rx="16" ry="12" fill="#f3e2cf"/>` +
    EYES(52) + `<ellipse cx="50" cy="64" rx="5" ry="4" fill="#2a2230"/>` + SMILE + CHEEK
);

const cat = wrap(
  `<polygon points="24,40 18,14 44,34" fill="#9aa3ad"/><polygon points="76,40 82,14 56,34" fill="#9aa3ad"/>` +
    `<circle cx="50" cy="56" r="40" fill="#b6bec7"/>` +
    EYES(54) + `<path d="M50 62 l-4 5 h8 z" fill="#2a2230"/>` + SMILE +
    `<path d="M30 64 h-14" stroke="#7d8893" stroke-width="1.6"/><path d="M70 64 h14" stroke="#7d8893" stroke-width="1.6"/>` +
    `<path d="M28 64 q-8 4 0 12" stroke="#7d8893" stroke-width="1.6" fill="none"/>` +
    `<path d="M72 64 q8 4 0 12" stroke="#7d8893" stroke-width="1.6" fill="none"/>`
);

const frog = wrap(
  `<circle cx="34" cy="30" r="15" fill="#5bbf6a"/><circle cx="66" cy="30" r="15" fill="#5bbf6a"/>` +
    `<circle cx="34" cy="30" r="7" fill="#fff"/><circle cx="66" cy="30" r="7" fill="#fff"/>` +
    `<circle cx="34" cy="30" r="3.5" fill="#2a2230"/><circle cx="66" cy="30" r="3.5" fill="#2a2230"/>` +
    `<circle cx="50" cy="60" r="40" fill="#5bbf6a"/>` +
    `<path d="M34 72 Q50 84 66 72" stroke="#2a2230" stroke-width="3" fill="none" stroke-linecap="round"/>` +
    `<circle cx="50" cy="66" r="4" fill="#2a2230"/>`
);

const bee = wrap(
  `<ellipse cx="50" cy="26" rx="16" ry="12" fill="#fff" opacity="0.85"/>` +
    `<ellipse cx="50" cy="26" rx="9" ry="6" fill="#cfe9ff" opacity="0.95"/>` +
    `<circle cx="50" cy="58" r="38" fill="#f5c518"/>` +
    `<path d="M28 44 q22 16 44 0" stroke="#2a2230" stroke-width="6" fill="none"/>` +
    `<path d="M30 64 q20 12 40 0" stroke="#2a2230" stroke-width="6" fill="none"/>` +
    EYES(54) + SMILE +
    `<line x1="44" y1="14" x2="40" y2="4" stroke="#2a2230" stroke-width="2"/><line x1="56" y1="14" x2="60" y2="4" stroke="#2a2230" stroke-width="2"/>` +
    `<circle cx="40" cy="3" r="2.5" fill="#2a2230"/><circle cx="60" cy="3" r="2.5" fill="#2a2230"/>`
);

export const AVATARS = [
  { id: 'fuchs', nameDe: 'Fiete der Fuchs', namePl: 'Fiete lis', svg: fox },
  { id: 'eule', nameDe: 'Lotta die Eule', namePl: 'Lotta sowa', svg: owl },
  { id: 'igel', nameDe: 'Igel', namePl: 'Jeż', svg: hedgehog },
  { id: 'hase', nameDe: 'Hase', namePl: 'Zając', svg: rabbit },
  { id: 'baer', nameDe: 'Bär', namePl: 'Niedźwiedź', svg: bear },
  { id: 'katze', nameDe: 'Katze', namePl: 'Kot', svg: cat },
  { id: 'frosch', nameDe: 'Frosch', namePl: 'Żaba', svg: frog },
  { id: 'biene', nameDe: 'Biene', namePl: 'Pszczoła', svg: bee },
];

export function getAvatarSvg(id) {
  return (AVATARS.find((a) => a.id === id) || AVATARS[0]).svg;
}

export function getAvatarName(id, lang = 'pl') {
  const a = AVATARS.find((x) => x.id === id) || AVATARS[0];
  return lang === 'de' ? a.nameDe : a.namePl;
}
