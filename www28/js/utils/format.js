/**
 * Formatowanie danych (PL) — liczby, daty, czas trwania, tytuły utworów.
 */

const NBSP = "\u00A0";

const numberFmt = new Intl.NumberFormat("pl-PL");
const dayFmt = new Intl.DateTimeFormat("pl-PL", { day: "numeric", month: "short", year: "numeric" });
const monthFmt = new Intl.DateTimeFormat("pl-PL", { month: "long", year: "numeric" });

/** 1222 → „1,2 tys.”, 6520 → „6,5 tys.”, 1200000 → „1,2 mln”, 80 → „80”. */
export function formatViews(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return null;
  if (n < 1000) return numberFmt.format(n);
  if (n < 10_000) return `${(n / 1000).toFixed(1).replace(".", ",").replace(",0", "")}${NBSP}tys.`;
  if (n < 1_000_000) return `${Math.round(n / 1000)}${NBSP}tys.`;
  return `${(n / 1_000_000).toFixed(1).replace(".", ",").replace(",0", "")}${NBSP}mln`;
}

/** 6520 → „6 520” (pełna liczba z separatorem). */
export function formatNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) ? numberFmt.format(n) : "—";
}

/**
 * Data publikacji. `precision` = "day" → „1 lis 2026”; "month" → „listopad 2026”.
 * Akceptuje ISO z czasem lub samą datę (RRRR-MM-DD / RRRR-MM).
 */
export function formatDate(value, precision = "day") {
  if (!value) return null;
  const text = String(value);
  if (precision === "month" || /^\d{4}-\d{2}$/.test(text)) {
    const [y, m] = text.split("-").map(Number);
    const d = new Date(Date.UTC(y, (m || 1) - 1, 1));
    return Number.isNaN(d.getTime()) ? null : monthFmt.format(d);
  }
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(text) ? `${text}T12:00:00Z` : text;
  const d = new Date(normalized);
  return Number.isNaN(d.getTime()) ? null : dayFmt.format(d);
}

/** Czas względny (do etykiety „x dni temu”) — używany tylko gdy znana dokładna data. */
export function timeAgo(value, now = new Date()) {
  if (!value) return null;
  const text = String(value);
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(text) ? `${text}T12:00:00Z` : text);
  if (Number.isNaN(d.getTime())) return null;
  const days = Math.floor((now.getTime() - d.getTime()) / 86_400_000);
  if (days <= 0) return "dzisiaj";
  if (days === 1) return "wczoraj";
  if (days < 7) return `${days} dni temu`;
  if (days < 31) return `${Math.floor(days / 7)} tyg. temu`;
  const months = Math.floor(days / 30.4);
  if (months < 12) return `${months} mies. temu`;
  return `${Math.floor(months / 12)} lat temu`;
}

/** ISO 8601 duration (PT3M10S) → sekundy. */
export function parseISODuration(iso) {
  if (!iso || typeof iso !== "string") return null;
  const m = iso.match(/P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return null;
  const [, d, h, mi, s] = m;
  return (Number(d) || 0) * 86_400 + (Number(h) || 0) * 3600 + (Number(mi) || 0) * 60 + (Number(s) || 0);
}

/** 190 → „3:10”. */
export function secondsToLabel(total) {
  const n = Number(total);
  if (!Number.isFinite(n) || n <= 0) return null;
  const h = Math.floor(n / 3600);
  const m = Math.floor((n % 3600) / 60);
  const s = Math.floor(n % 60);
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

/** „3:10” → 190. */
export function labelToSeconds(label) {
  if (!label) return null;
  const parts = String(label).split(":").map(Number);
  if (parts.some((p) => !Number.isFinite(p))) return null;
  return parts.reduce((acc, p) => acc * 60 + p, 0);
}

/**
 * „PRECIZION - Grawitacja” → { artist: "PRECIZION", title: "Grawitacja" }
 * „KATE&PRECIZION - adieu!”     → { artist: "KATE&PRECIZION", title: "adieu!" }
 */
export function splitTitle(fullTitle) {
  const raw = String(fullTitle ?? "").trim();
  const idx = raw.indexOf(" - ");
  if (idx === -1) return { artist: null, title: raw };
  return { artist: raw.slice(0, idx).trim(), title: raw.slice(idx + 3).trim() };
}

/** Miniatura YouTube wg jakości: mq (320×180), hq (480×360), sd (640×480), max (1280×720). */
export function youtubeThumb(videoId, quality = "hq") {
  return `https://i.ytimg.com/vi/${videoId}/${quality}default.jpg`;
}

/** Pionowa miniatura Shorts (9:16); przeglądarka spadnie do hqdefault przez onerror. */
export function youtubeShortThumb(videoId) {
  return `https://i.ytimg.com/vi/${videoId}/oardefault.jpg`;
}

export function youtubeWatchUrl(videoId, kind = "video") {
  return kind === "short" ? `https://www.youtube.com/shorts/${videoId}` : `https://www.youtube.com/watch?v=${videoId}`;
}

export function youtubeEmbedUrl(videoId, params = "") {
  return `https://www.youtube-nocookie.com/embed/${videoId}${params ? `?${params}` : ""}`;
}

/** Miesiąc i rok z daty ISO — do grupowania (np. „Listopad 2026”). */
export function monthKey(value) {
  if (!value) return null;
  return String(value).slice(0, 7);
}
