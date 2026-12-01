#!/usr/bin/env node
/**
 * ============================================================================
 *  sync-youtube.mjs — odświeżanie migawki danych kanału YouTube
 * ============================================================================
 *  Tryb A (bez klucza):  npm run sync
 *     → kanał RSS (feeds/videos.xml): 15 najnowszych publikacji z DOKŁADNYMI datami,
 *       liczbą wyświetleń i polubień. Pozostałe wpisy są zachowywane z istniejącej
 *       migawki (data/videos.json). Statystyki kanału — bez zmian.
 *  Tryb B (z kluczem):   YOUTUBE_API_KEY=*** npm run sync
 *     → YouTube Data API v3: statystyki kanału, pełna lista przesłanych filmów
 *       (do 300), daty, wyświetlenia, polubienia, czas trwania, klasyfikacja Shorts.
 *
 *  Wynik: data/videos.json (dane) + js/data/videosSnapshot.js (moduł importowany
 *  przez stronę jako fallback, gdy brak klucza API).
 * ============================================================================
 */

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import siteConfig from "../js/data/siteConfig.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const JSON_PATH = path.join(ROOT, "data", "videos.json");
const MODULE_PATH = path.join(ROOT, "js", "data", "videosSnapshot.js");
const API = "https://www.googleapis.com/youtube/v3";

const apiKey = (process.env.YOUTUBE_API_KEY || siteConfig.youtube?.apiKey || "").trim();
const yt = siteConfig.youtube;

async function main() {
  const base = await readBase();
  const result = apiKey ? await syncViaApi(base) : await syncViaRss(base);
  await write(result);
  console.log(`✔ Zapisano ${result.videos.length} publikacji (${result.shorts} Shorts) → data/videos.json + js/data/videosSnapshot.js`);
  console.log(`  Źródło: ${result.meta.source}`);
  if (!apiKey) {
    console.log("  ℹ Tryb RSS obejmuje 15 najnowszych publikacji; pełne dane (daty, czas trwania, statystyki kanału) → ustaw YOUTUBE_API_KEY.");
  }
}

/* ------------------------------------------------------------- Wejście */

async function readBase() {
  try {
    return JSON.parse(await fs.readFile(JSON_PATH, "utf8"));
  } catch {
    return { meta: {}, stats: {}, videos: [] };
  }
}

/* --------------------------------------------------------------- RSS */

async function syncViaRss(base) {
  const url = `https://www.youtube.com/feeds/videos.xml?channel_id=${yt.channelId}`;
  const xml = await fetchText(url);

  const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map((m) => parseRssEntry(m[1]));
  const byId = new Map((base.videos ?? []).map((v) => [v.id, v]));

  let updated = 0;
  let added = 0;
  for (const entry of entries) {
    const existing = byId.get(entry.id);
    if (existing) {
      byId.set(entry.id, {
        ...existing,
        title: entry.title,
        publishedAt: entry.publishedAt,
        publishedPrecision: "day",
        views: entry.views ?? existing.views,
        likes: entry.likes ?? existing.likes,
        url: existing.url ?? entry.url,
        aiDisclosure: existing.aiDisclosure ?? null,
      });
      updated += 1;
    } else {
      const isShort = yt.shortIds?.includes(entry.id) ?? false;
      byId.set(entry.id, {
        id: entry.id,
        title: entry.title,
        kind: isShort ? "short" : "video",
        publishedAt: entry.publishedAt,
        publishedPrecision: "day",
        views: entry.views,
        likes: entry.likes,
        duration: null,
        durationSeconds: null,
        url: isShort ? `https://www.youtube.com/shorts/${entry.id}` : `https://www.youtube.com/watch?v=${entry.id}`,
        isCollab: /&|\sx\s/i.test(entry.title.split(" - ")[0] ?? ""),
        aiDisclosure: null,
      });
      added += 1;
    }
  }

  const videos = [...byId.values()].sort((a, b) => String(b.publishedAt ?? "").localeCompare(String(a.publishedAt ?? "")));
  console.log(`  RSS: pobrano ${entries.length} wpisów • zaktualizowano ${updated} • dodano ${added}`);

  return {
    meta: {
      channelId: yt.channelId,
      channelTitle: base.meta?.channelTitle ?? yt.handle,
      handle: yt.handle,
      snapshotDate: today(),
      source: "Kanał RSS feeds/videos.xml (15 najnowszych) + poprzednia migawka",
      note: "Liczby wyświetleń: stan na snapshotDate. Starsze wpisy zachowują dane z poprzedniej migawki; dokładne daty i czas trwania dla wszystkich filmów wymaga klucza API (tryb B).",
    },
    stats: base.stats ?? { subscribers: siteConfig.stats.subscribers, views: siteConfig.stats.views, videos: siteConfig.stats.videos, joinedAt: siteConfig.stats.since },
    videos,
    shorts: videos.filter((v) => v.kind === "short").length,
  };
}

function parseRssEntry(block) {
  const pick = (re) => block.match(re)?.[1] ?? null;
  const id = pick(/<yt:videoId>([^<]+)<\/yt:videoId>/);
  const title = decode(pick(/<title>([^<]*)<\/title>/) ?? "");
  const publishedAt = pick(/<published>([^<]+)<\/published>/) ?? pick(/<updated>([^<]+)<\/updated>/);
  const views = Number(pick(/<media:statistics views="(\d+)"/) ?? NaN);
  const likes = Number(pick(/<media:starRating count="(\d+)"/) ?? NaN);
  return {
    id,
    title,
    publishedAt,
    views: Number.isFinite(views) ? views : null,
    likes: Number.isFinite(likes) ? likes : null,
    url: `https://www.youtube.com/watch?v=${id}`,
  };
}

function decode(s) {
  return s
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&apos;", "'");
}

/* --------------------------------------------------------------- API */

async function syncViaApi(base) {
  const channel = await api("channels", { part: "snippet,statistics,brandingSettings,contentDetails", id: yt.channelId });
  const ch = channel.items?.[0];
  if (!ch) throw new Error(`Kanał ${yt.channelId} nie istnieje lub klucz API nie ma dostępu.`);

  const uploads = ch.contentDetails?.relatedPlaylists?.uploads ?? `UU${yt.channelId.replace(/^UC/, "")}`;
  const ids = [];
  let pageToken = "";
  do {
    const page = await api("playlistItems", { part: "contentDetails", playlistId: uploads, maxResults: "50", ...(pageToken ? { pageToken } : {}) });
    for (const item of page.items ?? []) if (item.contentDetails?.videoId) ids.push(item.contentDetails.videoId);
    pageToken = page.nextPageToken ?? "";
  } while (pageToken && ids.length < 300);

  const details = new Map();
  for (let i = 0; i < ids.length; i += 50) {
    const chunk = ids.slice(i, i + 50);
    const data = await api("videos", { part: "snippet,statistics,contentDetails", id: chunk.join(","), maxResults: "50" });
    for (const item of data.items ?? []) details.set(item.id, item);
  }

  const oldById = new Map((base.videos ?? []).map((v) => [v.id, v]));
  const videos = [];
  for (const id of ids) {
    const d = details.get(id);
    if (!d) continue; // film prywatny/usunięty
    const seconds = parseISODuration(d.contentDetails?.duration);
    const isShort = yt.shortIds?.includes(id) || (seconds !== null && seconds <= (yt.shortMaxSeconds ?? 65));
    const title = d.snippet?.title ?? "";
    videos.push({
      id,
      title,
      kind: isShort ? "short" : "video",
      publishedAt: d.snippet?.publishedAt ?? null,
      publishedPrecision: "day",
      views: toNum(d.statistics?.viewCount),
      likes: toNum(d.statistics?.likeCount),
      duration: secondsToLabel(seconds),
      durationSeconds: seconds,
      url: isShort ? `https://www.youtube.com/shorts/${id}` : `https://www.youtube.com/watch?v=${id}`,
      isCollab: /&|\sx\s/i.test(title.split(" - ")[0] ?? ""),
      aiDisclosure: oldById.get(id)?.aiDisclosure ?? null,
    });
  }
  videos.sort((a, b) => String(b.publishedAt ?? "").localeCompare(String(a.publishedAt ?? "")));

  const stats = {
    subscribers: toNum(ch.statistics?.subscriberCount) ?? base.stats?.subscribers ?? null,
    views: toNum(ch.statistics?.viewCount) ?? base.stats?.views ?? null,
    videos: toNum(ch.statistics?.videoCount) ?? videos.length,
    hiddenSubscriberCount: Boolean(ch.statistics?.hiddenSubscriberCount),
    joinedAt: ch.snippet?.publishedAt ?? base.stats?.joinedAt ?? null,
  };

  console.log(`  API: kanał „${ch.snippet?.title}” • ${videos.length} filmów • subskrybenci: ${stats.subscribers ?? "ukryte"}`);

  return {
    meta: {
      channelId: ch.id,
      channelTitle: ch.snippet?.title,
      handle: yt.handle,
      avatarUrl: ch.snippet?.thumbnails?.medium?.url ?? yt.avatarUrl,
      bannerUrl: ch.brandingSettings?.image?.bannerExternalUrl ?? yt.bannerUrl,
      snapshotDate: today(),
      source: "YouTube Data API v3 (channels → playlistItems → videos)",
      note: "Liczby wyświetleń i daty: stan na snapshotDate.",
    },
    stats,
    videos,
    shorts: videos.filter((v) => v.kind === "short").length,
  };
}

async function api(pathname, params) {
  const url = new URL(`${API}/${pathname}`);
  url.searchParams.set("key", apiKey);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url, { signal: AbortSignal.timeout(12_000) });
  if (!res.ok) throw new Error(`YouTube API ${pathname}: HTTP ${res.status} ${(await res.text()).slice(0, 200)}`);
  return res.json();
}

/* ------------------------------------------------------------ Pomocnicze */

async function fetchText(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(12_000), headers: { "user-agent": "Mozilla/5.0 (compatible; precizion2026-sync/1.0)" } });
  if (!res.ok) throw new Error(`GET ${url} → HTTP ${res.status}`);
  return res.text();
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function toNum(v) {
  if (v === undefined || v === null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function parseISODuration(iso) {
  if (!iso) return null;
  const m = iso.match(/P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return null;
  const [, d, h, mi, s] = m;
  return (Number(d) || 0) * 86_400 + (Number(h) || 0) * 3600 + (Number(mi) || 0) * 60 + (Number(s) || 0);
}

function secondsToLabel(total) {
  if (total === null || total === undefined) return null;
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = Math.floor(total % 60);
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

async function write(result) {
  const { shorts, ...data } = result;
  await fs.mkdir(path.dirname(JSON_PATH), { recursive: true });
  await fs.writeFile(JSON_PATH, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  const header = `/**
 * MIGAWKA DANYCH YOUTUBE (generowana przez scripts/sync-youtube.mjs — nie edytuj ręcznie).
 * Źródło: ${data.meta.source}; stan na ${data.meta.snapshotDate}.
 * Odśwież:  npm run sync            (RSS, bez klucza)
 *           YOUTUBE_API_KEY=... npm run sync   (Data API v3, pełne dane)
 */
`;
  await fs.writeFile(MODULE_PATH, `${header}export const videosSnapshot = ${JSON.stringify(data, null, 2)};\n\nexport default videosSnapshot;\n`, "utf8");
}

main().catch((error) => {
  console.error("✖ Synchronizacja nie powiodła się:", error.message);
  process.exitCode = 1;
});
