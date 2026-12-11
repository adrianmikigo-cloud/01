/**
 * KOCIEWIE LIVE — preferencje, ulubione i lokalne szkice wydarzeń.
 * Wszystko w localStorage (GitHub Pages nie ma backendu). Każdy zapis jest
 * odporny na tryb prywatny / zablokowane storage.
 */

export const LAYOUTS = [
  { id: 'event-premium', name: 'Event Premium', short: 'Premium', note: 'Kinowe hero i duża fotografia' },
  { id: 'modern-city', name: 'Modern City', short: 'City', note: 'Jasny przewodnik miejski' },
  { id: 'dark-nightlife', name: 'Dark Nightlife', short: 'Nightlife', note: 'Noc, neon, plakaty' },
  { id: 'editorial-magazine', name: 'Editorial Magazine', short: 'Magazine', note: 'Gazetowy masthead i asymetria' },
  { id: 'immersive-cinematic', name: 'Immersive Cinematic', short: 'Cinematic', note: 'Pełnoekranowe kadry' },
  { id: 'local-community', name: 'Local Community', short: 'Community', note: 'Ciepło i rodzinnie' },
  { id: 'minimal-pro', name: 'Minimal Pro', short: 'Minimal', note: 'Powietrze i cienkie linie' },
  { id: 'dynamic-discovery', name: 'Dynamic Discovery', short: 'Discovery', note: 'Platforma odkrywania' },
  { id: 'slider-showcase', name: 'Slider Showcase', short: 'Slider', note: 'Nowa strona główna ze sliderem i wyborem stylu' },
  { id: 'slider-center-stage', name: 'Slider Center Stage', short: 'Center', note: 'Wyśrodkowany slider z pięcioma kompozycjami' },
];

export const THEMES = [
  {
    id: 'midnight',
    name: 'Midnight',
    note: 'Czerń · grafit · elektryczny błękit',
    colors: ['#06070b', '#10131d', '#3d7bff', '#22d3ee'],
  },
  {
    id: 'sunset',
    name: 'Sunset',
    note: 'Koral · pomarańcz · granat',
    colors: ['#191531', '#241d44', '#ff6a3d', '#ffb26b'],
  },
  {
    id: 'forest',
    name: 'Forest',
    note: 'Zieleń · oliwka · piasek',
    colors: ['#0f231b', '#173126', '#a7ce6e', '#e2d3ac'],
  },
  {
    id: 'royal',
    name: 'Royal',
    note: 'Granat · fiolet · purpura',
    colors: ['#120f2d', '#1b1643', '#8b5cf6', '#c084fc'],
  },
  {
    id: 'light-premium',
    name: 'Light Premium',
    note: 'Biel · szary · elegancki błękit',
    colors: ['#f6f7f9', '#ffffff', '#1f5fbf', '#0e8fb8'],
  },
  {
    id: 'neon',
    name: 'Neon',
    note: 'Czerń · neonowa zieleń · purpura',
    colors: ['#050507', '#0c0d12', '#3dff8b', '#b026ff'],
  },
  {
    id: 'warm-editorial',
    name: 'Warm Editorial',
    note: 'Krem · beż · terakota',
    colors: ['#f8f1e6', '#fffaf1', '#c15330', '#8a6a3f'],
  },
];

export const DEFAULT_LAYOUT = 'slider-showcase';
export const DEFAULT_THEME = 'midnight';

const KEYS = {
  layout: 'kl_layout_v1',
  theme: 'kl_theme_v1',
  favorites: 'kl_favorites_v1',
  drafts: 'kl_drafts_v1',
  newsletter: 'kl_newsletter_v1',
  nearby: 'kl_nearby_v1',
  weekendPlan: 'kl_weekend_plan_v1',
  reminders: 'kl_reminders_v1',
  submissions: 'kl_event_submissions_v1',
};

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

const emit = (name, detail) => {
  try {
    window.dispatchEvent(new CustomEvent(name, { detail }));
  } catch {
    /* noop */
  }
};

export function getLayout() {
  const stored = read(KEYS.layout, DEFAULT_LAYOUT);
  return LAYOUTS.some((l) => l.id === stored) ? stored : DEFAULT_LAYOUT;
}

export function getTheme() {
  const stored = read(KEYS.theme, DEFAULT_THEME);
  return THEMES.some((t) => t.id === stored) ? stored : DEFAULT_THEME;
}

export function applyPreferences(layout = getLayout(), theme = getTheme()) {
  const root = document.documentElement;
  root.setAttribute('data-layout', layout);
  root.setAttribute('data-theme', theme);
  const themeMeta = THEMES.find((t) => t.id === theme);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta && themeMeta) meta.setAttribute('content', themeMeta.colors[0]);
}

export function setLayout(id) {
  const layout = LAYOUTS.some((l) => l.id === id) ? id : DEFAULT_LAYOUT;
  write(KEYS.layout, layout);
  applyPreferences(layout, getTheme());
  emit('kl:prefs', { layout, theme: getTheme() });
  return layout;
}

export function setTheme(id) {
  const theme = THEMES.some((t) => t.id === id) ? id : DEFAULT_THEME;
  write(KEYS.theme, theme);
  applyPreferences(getLayout(), theme);
  emit('kl:prefs', { layout: getLayout(), theme });
  return theme;
}

export function resetPreferences() {
  write(KEYS.layout, DEFAULT_LAYOUT);
  write(KEYS.theme, DEFAULT_THEME);
  applyPreferences(DEFAULT_LAYOUT, DEFAULT_THEME);
  emit('kl:prefs', { layout: DEFAULT_LAYOUT, theme: DEFAULT_THEME });
}

export function isDefaultPreferences() {
  return getLayout() === DEFAULT_LAYOUT && getTheme() === DEFAULT_THEME;
}

/* — Ulubione — */
export function getFavorites() {
  const stored = read(KEYS.favorites, []);
  return Array.isArray(stored) ? stored.filter((id) => typeof id === 'string') : [];
}

function setFavorites(ids) {
  write(KEYS.favorites, [...new Set(ids)]);
  emit('kl:favorites', { ids: getFavorites() });
  return getFavorites();
}

export function isFavorite(id) {
  return getFavorites().includes(id);
}

export function toggleFavorite(id) {
  const favorites = getFavorites();
  const next = favorites.includes(id) ? favorites.filter((x) => x !== id) : [...favorites, id];
  return setFavorites(next);
}

export function getFavoriteCount() {
  return getFavorites().length;
}

/* — Szkice wydarzeń (panel administracyjny, wersja statyczna) — */
export function getDrafts() {
  const stored = read(KEYS.drafts, []);
  return Array.isArray(stored) ? stored : [];
}

export function saveDraft(draft) {
  const drafts = getDrafts();
  const index = drafts.findIndex((item) => item.slug === draft.slug);
  if (index >= 0) drafts[index] = draft;
  else drafts.push(draft);
  write(KEYS.drafts, drafts);
  emit('kl:drafts', { drafts });
  return drafts;
}

export function removeDraft(slug) {
  const drafts = getDrafts().filter((item) => item.slug !== slug);
  write(KEYS.drafts, drafts);
  emit('kl:drafts', { drafts });
  return drafts;
}

export function clearDrafts() {
  write(KEYS.drafts, []);
  emit('kl:drafts', { drafts: [] });
}

/* — Newsletter (zapis lokalny, bez backendu) — */
export function saveNewsletterEmail(email) {
  const stored = read(KEYS.newsletter, []);
  const list = Array.isArray(stored) ? stored : [];
  if (list.some((item) => item.email === email)) return list;
  list.push({ email, addedAt: new Date().toISOString() });
  write(KEYS.newsletter, list);
  return list;
}

export function getNewsletterEmails() {
  const stored = read(KEYS.newsletter, []);
  return Array.isArray(stored) ? stored : [];
}

/* — Ostatnia wybrana miejscowość (sekcja „blisko Ciebie”) — */
export function getNearbyLocation() {
  return read(KEYS.nearby, 'starogard-gdanski');
}

export function setNearbyLocation(locationId) {
  write(KEYS.nearby, locationId);
  emit('kl:nearby', { locationId });
}

/* — Plan weekendowy — */
export function getWeekendPlan() {
  const stored = read(KEYS.weekendPlan, []);
  return Array.isArray(stored) ? [...new Set(stored.filter((id) => typeof id === 'string'))] : [];
}

export function toggleWeekendPlan(id) {
  const plan = getWeekendPlan();
  const next = plan.includes(id) ? plan.filter((item) => item !== id) : [...plan, id];
  write(KEYS.weekendPlan, next);
  emit('kl:weekend-plan', { ids: next });
  return next;
}

export function clearWeekendPlan() {
  write(KEYS.weekendPlan, []);
  emit('kl:weekend-plan', { ids: [] });
}

/* — Przypomnienia w tej przeglądarce — */
export function getReminders() {
  const stored = read(KEYS.reminders, {});
  return stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
}

export function saveReminder(id, reminder) {
  const reminders = getReminders();
  reminders[id] = reminder;
  const saved = write(KEYS.reminders, reminders);
  emit('kl:reminders', { reminders });
  return saved;
}

export function removeReminder(id) {
  const reminders = getReminders();
  delete reminders[id];
  write(KEYS.reminders, reminders);
  emit('kl:reminders', { reminders });
  return reminders;
}

/* — Zgłoszenia wydarzeń oczekujące na wysłanie do redakcji — */
export function getSubmissions() {
  const stored = read(KEYS.submissions, []);
  return Array.isArray(stored) ? stored : [];
}

export function saveSubmission(submission) {
  const submissions = getSubmissions();
  submissions.unshift(submission);
  const saved = write(KEYS.submissions, submissions.slice(0, 50));
  emit('kl:submissions', { submissions: getSubmissions() });
  return saved;
}

export function removeSubmission(id) {
  const submissions = getSubmissions().filter((item) => item.id !== id);
  write(KEYS.submissions, submissions);
  emit('kl:submissions', { submissions });
  return submissions;
}

export const STORAGE_KEYS = KEYS;
