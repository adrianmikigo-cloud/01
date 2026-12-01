/**
 * Serwis YouTube — jedno źródło danych dla wszystkich sekcji wideo.
 *
 * Tryby pracy:
 *  1. LIVE   — gdy `siteConfig.youtube.apiKey` jest ustawiony: YouTube Data API v3
 *              (statystyki kanału + playlista przesłanych filmów + szczegóły filmów).
 *  2. SNAPSHOT — bez klucza (lub gdy API zawiedzie): moduł js/data/videosSnapshot.js,
 *              odświeżany skryptem `npm run sync` (RSS — bez klucza; API — z kluczem).
 *
 * Zwracany kształt danych (identyczny w obu trybach):
 * {
 *   source: "api" | "snapshot",
 *   fetchedAt: ISO, snapshotDate: "RRRR-MM-DD",
 *   channel: { id, title, handle, avatarUrl, bannerUrl, joinedAt },
 *   stats:   { subscribers, views, videos, hiddenSubscriberCount },
 *   videos:  [{ id, title, kind: "video"|"short", publishedAt, publishedPrecision,
 *               views, likes, duration, durationSeconds, url, isCollab, aiDisclosure }],
 *   shorts:  [...podzbiór videos z kind === "short"]
 * }
 */

import siteConfig from "../data/siteConfig.js";
import { videosSnapshot } from "../data/videosSnapshot.js";
import { parseISODuration, secondsToLabel, youtubeWatchUrl } from "../utils/format.js";

const API_BASE = "https://www.googleapis.com/youtube/v3";

export function isLiveMode() {
  return Boolean(siteConfig?.youtube?.apiKey);
}

/** Główny punkt wejścia. Nigdy nie rzuca — w razie błędu zwraca snapshot. */
export async function loadChannelData({ signal } = {}) {
  if (isLiveMode()) {
    try {
      return await loadFromApi(signal);
    } catch (error) {
      console.warn("[PRECIZION] YouTube Data API niedostępne — używam migawki danych.", error);
    }
  }
  return fromSnapshot();
}

/* ------------------------------------------------------------ Snapshot */

function fromSnapshot() {
  const yt = siteConfig.youtube;
  const videos = (videosSnapshot.videos ?? []).map((v) => normalizeVideo(v, "snapshot"));
  return {
    source: "snapshot",
    fetchedAt: null,
    snapshotDate: videosSnapshot.meta?.snapshotDate ?? siteConfig.stats.snapshotDate,
    channel: {
      id: yt.channelId,
      title: videosSnapshot.meta?.channelTitle ?? yt.handle,
      handle: yt.handle,
      avatarUrl: yt.avatarUrl,
      bannerUrl: yt.bannerUrl,
      joinedAt: videosSnapshot.stats?.joinedAt ?? siteConfig.stats.since,
    },
    stats: {
      subscribers: videosSnapshot.stats?.subscribers ?? siteConfig.stats.subscribers,
      views: videosSnapshot.stats?.views ?? siteConfig.stats.views,
      videos: videosSnapshot.stats?.videos ?? siteConfig.stats.videos,
      hiddenSubscriberCount: false,
    },
    videos,
    shorts: videos.filter((v) => v.kind === "short"),
  };
}

/* ----------------------------------------------------------------- API */

async function loadFromApi(signal) {
  const yt = siteConfig.youtube;

  const channel = await api("channels", {
    part: "snippet,statistics,brandingSettings,contentDetails",
    id: yt.channelId,
  });
  const ch = channel.items?.[0];
  if (!ch) throw new Error("Kanał nie znaleziono");

  const uploadsPlaylistId =
    ch.contentDetails?.relatedPlaylists?.uploads ?? `UU${yt.channelId.replace(/^UC/, "")}`;

  const ids = await fetchAllUploadIds(uploadsPlaylistId, signal);
  const rawVideos = ids.length ? await fetchVideoDetails(ids, signal) : [];

  const videos = rawVideos
    .map((v) => normalizeVideo(v, "api"))
    .sort((a, b) => String(b.publishedAt ?? "").localeCompare(String(a.publishedAt ?? "")));

  const stats = {
    subscribers: Number(ch.statistics?.subscriberCount ?? 0),
    views: Number(ch.statistics?.viewCount ?? 0),
    videos: Number(ch.statistics?.videoCount ?? videos.length),
    hiddenSubscriberCount: Boolean(ch.statistics?.hiddenSubscriberCount),
  };

  return {
    source: "api",
    fetchedAt: new Date().toISOString(),
    snapshotDate: new Date().toISOString().slice(0, 10),
    channel: {
      id: ch.id,
      title: ch.snippet?.title ?? yt.handle,
      handle: yt.handle,
      avatarUrl: ch.snippet?.thumbnails?.medium?.url ?? yt.avatarUrl,
      bannerUrl: ch.brandingSettings?.image?.bannerExternalUrl ?? yt.bannerUrl,
      joinedAt: ch.snippet?.publishedAt ?? null,
    },
    stats,
    videos,
    shorts: videos.filter((v) => v.kind === "short"),
  };
}

async function api(path, params) {
  const url = new URL(`${API_BASE}/${path}`);
  url.searchParams.set("key", siteConfig.youtube.apiKey);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);
  signal?.addEventListener("abort", () => controller.abort(), { once: true });

  try {
    const res = await fetch(url.toString(), { signal: controller.signal });
    if (!res.ok) throw new Error(`YouTube API ${path}: HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchAllUploadIds(playlistId, signal) {
  const ids = [];
  let pageToken = "";
  let pages = 0;
  do {
    const data = await api("playlistItems", {
      part: "contentDetails",
      playlistId,
      maxResults: "50",
      ...(pageToken ? { pageToken } : {}),
    });
    for (const item of data.items ?? []) ids.push(item.contentDetails?.videoId);
    pageToken = data.nextPageToken ?? "";
    pages += 1;
  } while (pageToken && pages < 6); // max 300 filmów
  return ids.filter(Boolean);
}

async function fetchVideoDetails(ids, signal) {
  const out = [];
  for (let i = 0; i < ids.length; i += 50) {
    const chunk = ids.slice(i, i + 50);
    const data = await api("videos", {
      part: "snippet,statistics,contentDetails",
      id: chunk.join(","),
      maxResults: "50",
    });
    for (const item of data.items ?? []) out.push(item);
    if (signal?.aborted) break;
  }
  return out;
}

/* --------------------------------------------------------- Normalizacja */

function normalizeVideo(raw, mode) {
  const yt = siteConfig.youtube;
  const id = raw.id ?? (typeof raw.contentDetails?.videoId === "string" ? raw.contentDetails.videoId : undefined);
  if (!id) return null;

  let kind = raw.kind;
  let durationSeconds = raw.durationSeconds ?? null;
  let duration = raw.duration ?? null;

  if (mode === "api") {
    durationSeconds = parseISODuration(raw.contentDetails?.duration);
    duration = secondsToLabel(durationSeconds);
    kind = yt.shortIds?.includes(id) || (durationSeconds !== null && durationSeconds <= (yt.shortMaxSeconds ?? 65)) ? "short" : "video";
  } else {
    kind ??= "video";
  }

  const title = raw.title ?? raw.snippet?.title ?? "";
  const publishedAt = mode === "api" ? (raw.snippet?.publishedAt ?? null) : (raw.publishedAt ?? null);

  return {
    id,
    title,
    kind,
    publishedAt,
    publishedPrecision: mode === "api" ? "day" : (raw.publishedPrecision ?? (publishedAt && publishedAt.length === 7 ? "month" : "day")),
    views: numOrNull(raw.views ?? raw.statistics?.viewCount),
    likes: numOrNull(raw.likes ?? raw.statistics?.likeCount),
    duration,
    durationSeconds,
    url: raw.url ?? youtubeWatchUrl(id, kind),
    isCollab: Boolean(raw.isCollab) || /&|\sx\s/i.test(title.split(" - ")[0] ?? ""),
    aiDisclosure: mode === "api" ? null : (raw.aiDisclosure ?? null),
  };
}

function numOrNull(value) {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}
