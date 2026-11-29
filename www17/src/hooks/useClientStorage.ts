'use client';

import { useState, useEffect, useCallback } from 'react';

const COMPARE_KEY = 'priceradar_compare_slugs';
const FAVORITES_LOCAL_KEY = 'priceradar_local_fav_ids';
const RECENT_KEY = 'priceradar_recent_slugs';

function readJsonArray(key: string): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useClientLists() {
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [localFavIds, setLocalFavIds] = useState<string[]>([]);
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);

  const syncFromStorage = useCallback(() => {
    setCompareSlugs(readJsonArray(COMPARE_KEY));
    setLocalFavIds(readJsonArray(FAVORITES_LOCAL_KEY));
    setRecentSlugs(readJsonArray(RECENT_KEY));
  }, []);

  useEffect(() => {
    syncFromStorage();
    const onCustom = () => syncFromStorage();
    window.addEventListener('priceradar-lists-updated', onCustom);
    window.addEventListener('storage', onCustom);
    return () => {
      window.removeEventListener('priceradar-lists-updated', onCustom);
      window.removeEventListener('storage', onCustom);
    };
  }, [syncFromStorage]);

  const toggleCompareSlug = useCallback((slug: string) => {
    const cur = readJsonArray(COMPARE_KEY);
    const next = cur.includes(slug)
      ? cur.filter((s) => s !== slug)
      : [...cur.slice(-3), slug]; // max 4 products side by side
    window.localStorage.setItem(COMPARE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event('priceradar-lists-updated'));
  }, []);

  const clearCompare = useCallback(() => {
    window.localStorage.setItem(COMPARE_KEY, '[]');
    window.dispatchEvent(new Event('priceradar-lists-updated'));
  }, []);

  const toggleLocalFavorite = useCallback((productId: string) => {
    const cur = readJsonArray(FAVORITES_LOCAL_KEY);
    const next = cur.includes(productId)
      ? cur.filter((id) => id !== productId)
      : [productId, ...cur];
    window.localStorage.setItem(FAVORITES_LOCAL_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event('priceradar-lists-updated'));
  }, []);

  const pushRecentSlug = useCallback((slug: string) => {
    const cur = readJsonArray(RECENT_KEY).filter((s) => s !== slug);
    const next = [slug, ...cur].slice(0, 8);
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event('priceradar-lists-updated'));
  }, []);

  return {
    compareSlugs,
    localFavIds,
    recentSlugs,
    toggleCompareSlug,
    clearCompare,
    toggleLocalFavorite,
    pushRecentSlug
  };
}
