/**
 * Pomocnicze funkcje konfiguracyjne — spójne odczyty z js/data/siteConfig.js.
 */

/** Mapa widoczności sekcji (id sekcji → boolean). */
export function sectionsEnabled(config) {
  const s = config.sections ?? {};
  // Klucze w obu konwencjach: nazwy ustawień (videos, gallery…) i id sekcji (filmy, galeria…)
  return {
    home: s.hero !== false,
    hero: s.hero !== false,
    stats: s.stats !== false,
    about: s.about !== false,
    "o-mnie": s.about !== false,
    videos: s.videos !== false,
    filmy: s.videos !== false,
    shorts: s.shorts !== false,
    gallery: s.gallery !== false,
    galeria: s.gallery !== false,
    projects: s.projects !== false,
    projekty: s.projects !== false,
    social: s.social !== false,
    contact: s.contact !== false,
    kontakt: s.contact !== false,
  };
}

/** Wyłącznie zweryfikowane i wypełnione profile społecznościowe. */
export function verifiedSocials(config) {
  return (config.social ?? []).filter((item) => item && item.verified === true && typeof item.url === "string" && /^https?:\/\//.test(item.url));
}

/** Nakłada kolory marki z konfiguracji na zmienne CSS (:root). */
export function applyBrandColors(config) {
  const colors = config?.brand?.colors;
  if (!colors) return;
  const root = document.documentElement;
  const map = {
    "--bg": colors.bg,
    "--bg-soft": colors.bgSoft,
    "--surface": colors.surface,
    "--surface-2": colors.surface2,
    "--line": colors.line,
    "--text": colors.text,
    "--text-muted": colors.textMuted,
    "--accent": colors.accent,
    "--accent-soft": colors.accentSoft,
    "--accent-glow": colors.accentGlow,
  };
  for (const [name, value] of Object.entries(map)) if (value) root.style.setProperty(name, value);
  if (config.brand.radius) root.style.setProperty("--radius", config.brand.radius);
  if (config.brand.radiusSm) root.style.setProperty("--radius-sm", config.brand.radiusSm);
  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor && colors.bg) themeColor.setAttribute("content", colors.bg);
}

/** Etykieta źródła danych wideo. */
export function sourceLabel(data, config) {
  if (!data) return "";
  if (data.source === "api") return "Dane na żywo · YouTube Data API v3";
  const date = data.snapshotDate ? formatDatePl(data.snapshotDate) : "";
  return date ? `Dane z YouTube · stan na ${date}` : "Dane z YouTube";
}

const MONTHS_GEN = ["stycznia", "lutego", "marca", "kwietnia", "maja", "czerwca", "lipca", "sierpnia", "września", "października", "listopada", "grudnia"];

/** „2026-12-01” → „1 grudnia 2026”. */
export function formatDatePl(iso) {
  if (!iso) return "";
  const [y, m, d] = String(iso).split("-").map(Number);
  if (!y || !m) return "";
  return d ? `${d} ${MONTHS_GEN[m - 1]} ${y}` : `${MONTHS_GEN[m - 1]} ${y}`;
}

/** Ikona dla pozycji social (id → nazwa ikony). */
export function socialIconName(id) {
  switch (id) {
    case "playlist":
      return "playlist";
    case "shorts":
      return "shorts";
    case "email":
      return "mail";
    default:
      return id;
  }
}
