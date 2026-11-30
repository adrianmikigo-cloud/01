import rawSnapshot from './seedSnapshot.json';
import { matchIncomingProduct, normalizeText } from '../backend/modules/matching/productMatcher';
import { parseXmlFeed } from '../backend/integrations/feeds/xmlFeedParser';
import { parseCsvFeed } from '../backend/integrations/feeds/csvFeedParser';
import { parseJsonFeed } from '../backend/integrations/feeds/jsonFeedParser';
import { validateAndNormalizeFeedItem } from '../backend/integrations/common/normalizer';
import { computeTotalOfferCost } from '../backend/modules/pricing/freshness';
import { navigateSpa } from './routerState';
import type {
  CategoryNode,
  ProductDetail,
  ProductSummaryCard,
  PriceHistorySummary
} from '../src/types/domain';

function editDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 2) return 3;
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;
  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }
  return dp[m][n];
}

function fixAssetUrl(url: string): string {
  if (url.startsWith('/images/')) {
    return `./public${url}`;
  }
  return url;
}

// Deep-clone & adjust asset paths for static subdirectory hosting (GitHub Pages /www17/)
const state = (() => {
  const cloned = JSON.parse(JSON.stringify(rawSnapshot)) as {
    tree: { roots: CategoryNode[]; allFlat: CategoryNode[] };
    home: Record<string, unknown>;
    summaries: ProductSummaryCard[];
    detailsBySlug: Record<string, ProductDetail>;
    historyBySlugAndDays: Record<string, Record<string, PriceHistorySummary>>;
    admin: Record<string, unknown>;
  };

  for (const s of cloned.summaries) {
    s.imageUrl = fixAssetUrl(s.imageUrl);
  }
  for (const det of Object.values(cloned.detailsBySlug)) {
    det.imageUrl = fixAssetUrl(det.imageUrl);
    for (const rel of det.relatedProducts) {
      rel.imageUrl = fixAssetUrl(rel.imageUrl);
    }
  }
  const homeLists = ['popularProducts', 'biggestDrops', 'bestDeals', 'historicalLowProducts'] as const;
  for (const key of homeLists) {
    const arr = (cloned.home[key] as ProductSummaryCard[] | undefined) || [];
    for (const item of arr) item.imageUrl = fixAssetUrl(item.imageUrl);
  }

  return {
    ...cloned,
    currentUser: null as { userId: string; email: string; role: 'USER' | 'ADMIN' } | null,
    favoriteIds: [] as string[],
    alerts: [] as Array<{
      id: string;
      email: string;
      productId: string;
      productName: string;
      productSlug: string;
      targetPrice: number;
      triggeredAt: string | null;
      createdAt: string;
    }>,
    clicksCount: 2
  };
})();

export function getSpaState() {
  return state;
}

function scoreQuery(p: ProductSummaryCard, rawQ: string): number {
  const q = normalizeText(rawQ);
  if (!q) return 1;
  if (p.ean && p.ean.toLowerCase() === q) return 200;
  if (p.mpn && normalizeText(p.mpn) === q) return 180;
  const hay = normalizeText(
    `${p.name} ${p.brandName} ${p.model || ''} ${p.categoryName} ${Object.values(p.specs).join(' ')}`
  );
  if (hay.includes(q)) return 100;
  const qTokens = q.split(/\s+/).filter(Boolean);
  const hTokens = hay.split(/\s+/).filter(Boolean);
  let hits = 0;
  for (const qt of qTokens) {
    if (hTokens.some((ht) => ht.includes(qt) || (qt.length >= 4 && editDistance(qt, ht) <= 2))) {
      hits += 1;
    }
  }
  return hits === qTokens.length && hits > 0 ? 60 + hits * 10 : 0;
}

export function searchSpaProducts(params: URLSearchParams) {
  const q = params.get('q') || '';
  const catSlug = params.get('category') || '';
  const brandSlug = params.get('brand') || '';
  const minP = params.get('minPrice') ? Number(params.get('minPrice')) : undefined;
  const maxP = params.get('maxPrice') ? Number(params.get('maxPrice')) : undefined;
  const freeShip = params.get('freeShipping') === '1';
  const sort = params.get('sort') || (q ? 'relevance' : 'popularity');
  const page = Math.max(1, Number(params.get('page') || '1'));
  const pageSize = Math.max(1, Number(params.get('pageSize') || '9'));

  let matched = state.summaries
    .map((item) => ({ item, score: scoreQuery(item, q) }))
    .filter((x) => x.score > 0);

  if (catSlug) {
    const catNode = state.tree.allFlat.find((c) => c.slug === catSlug);
    const childSlugs = catNode
      ? state.tree.allFlat.filter((c) => c.parentId === catNode.id).map((c) => c.slug)
      : [];
    const allowed = new Set([catSlug, ...childSlugs]);
    matched = matched.filter((x) => allowed.has(x.item.categorySlug));
  }
  if (brandSlug) {
    matched = matched.filter((x) => x.item.brandSlug === brandSlug);
  }
  if (minP !== undefined && Number.isFinite(minP)) {
    matched = matched.filter((x) => (x.item.lowestPrice ?? 0) >= minP);
  }
  if (maxP !== undefined && Number.isFinite(maxP)) {
    matched = matched.filter((x) => (x.item.lowestPrice ?? 999999) <= maxP);
  }
  if (freeShip) {
    matched = matched.filter((x) => x.item.hasFreeShipping);
  }

  matched.sort((a, b) => {
    if (sort === 'price_asc') return (a.item.lowestPrice ?? 999999) - (b.item.lowestPrice ?? 999999);
    if (sort === 'price_desc') return (b.item.lowestPrice ?? 0) - (a.item.lowestPrice ?? 0);
    if (sort === 'biggest_drop') return b.item.discountPercent - a.item.discountPercent;
    if (sort === 'popularity') return b.item.popularityScore - a.item.popularityScore;
    return b.score - a.score || b.item.popularityScore - a.item.popularityScore;
  });

  const brandCounts = new Map<string, { name: string; slug: string; count: number }>();
  for (const m of matched) {
    const cur = brandCounts.get(m.item.brandSlug) || {
      name: m.item.brandName,
      slug: m.item.brandSlug,
      count: 0
    };
    cur.count += 1;
    brandCounts.set(m.item.brandSlug, cur);
  }

  const total = matched.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const slice = matched.slice((page - 1) * pageSize, page * pageSize).map((m) => m.item);

  return {
    items: slice,
    total,
    page,
    pageSize,
    totalPages,
    availableBrands: Array.from(brandCounts.values())
  };
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}

export function installSpaApiAndRedirectInterceptor() {
  if (typeof window === 'undefined') return;
  const w = window as unknown as { __prSpaInstalled?: boolean };
  if (w.__prSpaInstalled) return;
  w.__prSpaInstalled = true;

  // Intercept affiliate /go/{offerId} clicks cleanly
  document.addEventListener('click', (ev) => {
    const anchor = (ev.target as HTMLElement | null)?.closest?.('a');
    if (!anchor) return;
    const rawHref = anchor.getAttribute('href') || '';
    if (rawHref.startsWith('/go/')) {
      ev.preventDefault();
      const [pathOnly] = rawHref.split('?');
      const offerId = pathOnly.replace('/go/', '');
      let foundOffer: ProductDetail['offers'][number] | null = null;
      let foundProd: ProductDetail | null = null;

      for (const det of Object.values(state.detailsBySlug)) {
        const off = det.offers.find((o) => o.id === offerId);
        if (off) {
          foundOffer = off;
          foundProd = det;
          break;
        }
      }

      if (!foundOffer || !foundProd) {
        navigateSpa('/');
        return;
      }

      state.clicksCount += 1;
      const kpis = (state.admin.kpis as Record<string, number>) || {};
      kpis.clicksCount = state.clicksCount;
      const aff = state.admin.affiliateStats as {
        totalClicks: number;
        storePopularity: Array<{ storeName: string; clicks: number }>;
      };
      aff.totalClicks = state.clicksCount;
      const storeRow = aff.storePopularity.find((s) => s.storeName === foundOffer!.storeName);
      if (storeRow) storeRow.clicks += 1;
      else aff.storePopularity.unshift({ storeName: foundOffer.storeName, clicks: 1 });

      const clickId = `clk-browser-${Date.now().toString(36)}`;
      const dest = `https://${foundOffer.storeSlug}.demo.priceradar.pl/oferta/${encodeURIComponent(foundOffer.id)}?pr_click_id=${clickId}`;
      const qs = new URLSearchParams({
        clickId,
        store: foundOffer.storeName,
        product: foundProd.name,
        slug: foundProd.slug,
        price: String(foundOffer.price),
        dest
      });
      navigateSpa(`/przekierowanie-demo?${qs.toString()}`);
    }
  });

  // Intercept /api/* requests for zero-backend browser execution on GitHub Pages
  const nativeFetch = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const urlStr = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
    if (!urlStr.startsWith('/api/')) {
      return nativeFetch(input, init);
    }

    const parsedUrl = new URL(urlStr, 'https://priceradar.local');
    const path = parsedUrl.pathname;
    const sp = parsedUrl.searchParams;
    const method = (init?.method || 'GET').toUpperCase();
    const bodyJson = init?.body ? JSON.parse(String(init.body)) : {};

    // 1. /api/search
    if (path === '/api/search') {
      if (sp.get('autocomplete') === '1') {
        const res = searchSpaProducts(new URLSearchParams({ q: sp.get('q') || '', pageSize: '5' }));
        const qNorm = normalizeText(sp.get('q') || '');
        const cats = state.tree.allFlat
          .filter((c) => normalizeText(c.name).includes(qNorm))
          .slice(0, 4);
        return jsonResponse({ products: res.items, categories: cats });
      }
      return jsonResponse(searchSpaProducts(sp));
    }

    // 2. /api/products/[slug]/history
    const histMatch = path.match(/^\/api\/products\/([^/]+)\/history$/);
    if (histMatch) {
      const slug = decodeURIComponent(histMatch[1]);
      const days = Number(sp.get('days') || '90');
      const byDays = state.historyBySlugAndDays[slug];
      if (!byDays) return jsonResponse({ error: 'Not found' }, 404);
      return jsonResponse(byDays[String(days)] || byDays['365']);
    }

    // 3. /api/auth
    if (path === '/api/auth') {
      if (method === 'GET') {
        return jsonResponse({ user: state.currentUser });
      }
      const { action, email, password } = bodyJson;
      if (action === 'logout') {
        state.currentUser = null;
        window.dispatchEvent(new Event('priceradar-spa-route'));
        return jsonResponse({ ok: true, user: null });
      }
      if (email === 'admin@priceradar.pl' && password === 'PriceRadarAdmin!2026') {
        state.currentUser = { userId: 'usr-admin-01', email, role: 'ADMIN' };
      } else if (action === 'register' || (email && password && password.length >= 6)) {
        state.currentUser = { userId: `usr-${Date.now()}`, email, role: 'USER' };
      } else {
        return jsonResponse({ error: 'Błędny e-mail lub hasło.' }, 401);
      }
      window.dispatchEvent(new Event('priceradar-spa-route'));
      return jsonResponse({ ok: true, user: state.currentUser });
    }

    // 4. /api/user/actions
    if (path === '/api/user/actions') {
      if (method === 'GET') {
        const emailFilter = sp.get('email') || state.currentUser?.email || '';
        const alerts = emailFilter
          ? state.alerts.filter((a) => a.email.toLowerCase() === emailFilter.toLowerCase())
          : state.alerts;
        return jsonResponse({
          authenticated: Boolean(state.currentUser),
          user: state.currentUser,
          favoriteIds: state.favoriteIds,
          alerts
        });
      }
      if (bodyJson.type === 'toggle_favorite') {
        const pid = String(bodyJson.productId);
        if (state.favoriteIds.includes(pid)) {
          state.favoriteIds = state.favoriteIds.filter((x) => x !== pid);
        } else {
          state.favoriteIds.push(pid);
        }
        return jsonResponse({ ok: true });
      }
      if (bodyJson.type === 'create_alert') {
        const prod = state.summaries.find((p) => p.id === bodyJson.productId);
        const now = new Date().toISOString();
        const alreadyTriggered =
          prod?.lowestPrice !== null &&
          prod?.lowestPrice !== undefined &&
          prod.lowestPrice <= Number(bodyJson.targetPrice);
        state.alerts.unshift({
          id: `alt-${Date.now()}`,
          email: String(bodyJson.email),
          productId: String(bodyJson.productId),
          productName: prod?.name || 'Produkt',
          productSlug: prod?.slug || '',
          targetPrice: Number(bodyJson.targetPrice),
          triggeredAt: alreadyTriggered ? now : null,
          createdAt: now
        });
        return jsonResponse({ ok: true });
      }
      return jsonResponse({ ok: true });
    }

    // 5. /api/admin
    if (path === '/api/admin') {
      if (!state.currentUser || state.currentUser.role !== 'ADMIN') {
        return jsonResponse({ error: 'Brak uprawnień ADMIN.' }, 403);
      }
      if (method === 'GET') {
        return jsonResponse(state.admin);
      }

      const auditLogs = state.admin.auditLogs as Array<Record<string, unknown>>;
      const addAudit = (act: string, ent: string, details: string) => {
        auditLogs.unshift({
          id: `aud-${Date.now()}`,
          action: act,
          entity_type: ent,
          entity_id: 'browser',
          details,
          created_at: new Date().toISOString()
        });
      };

      if (bodyJson.action === 'resolve_match') {
        const mq = state.admin.matchQueue as Array<Record<string, unknown>>;
        state.admin.matchQueue = mq.filter((m) => String(m.id) !== String(bodyJson.queueId));
        addAudit(`MATCH_${bodyJson.decision}`, 'MATCH_QUEUE', `Rozpatrzono pozycję ${bodyJson.queueId}`);
        return jsonResponse({ ok: true });
      }

      if (bodyJson.action === 'create_store') {
        const stores = state.admin.stores as Array<Record<string, unknown>>;
        stores.unshift({
          id: `str-${Date.now()}`,
          name: bodyJson.name,
          website_url: bodyJson.websiteUrl,
          rating: 4.9,
          offer_count: 0,
          status: 'ACTIVE'
        });
        (state.admin.kpis as Record<string, number>).storesCount = stores.length;
        addAudit('CREATE_STORE', 'STORE', `Dodano sklep: ${bodyJson.name}`);
        return jsonResponse({ ok: true });
      }

      if (bodyJson.action === 'create_category') {
        const slug = normalizeText(String(bodyJson.name)).replace(/\s+/g, '-');
        const newCat: CategoryNode = {
          id: `cat-${Date.now()}`,
          parentId: null,
          name: String(bodyJson.name),
          slug,
          description: `Dynamiczna kategoria ${bodyJson.name}`,
          imageUrl: null,
          iconName: null,
          seoTitle: `${bodyJson.name} — porównanie cen`,
          seoDescription: null,
          productCount: 0,
          children: []
        };
        state.tree.roots.push(newCat);
        state.tree.allFlat.push(newCat);
        (state.admin.categories as Array<Record<string, unknown>>).push({
          id: newCat.id,
          name: newCat.name,
          slug: newCat.slug
        });
        addAudit('CREATE_CATEGORY', 'CATEGORY', `Dodano kategorię: ${newCat.name}`);
        return jsonResponse({ ok: true });
      }

      if (bodyJson.action === 'map_category') {
        addAudit('MAP_CATEGORY', 'CATEGORY_MAPPING', `${bodyJson.sourceCategory} -> ${bodyJson.categoryId}`);
        return jsonResponse({ ok: true });
      }

      if (bodyJson.action === 'merge_products') {
        addAudit(
          'MERGE_PRODUCTS',
          'PRODUCT',
          `Scalono duplikat ${bodyJson.duplicateProductId} do ${bodyJson.primaryProductId}`
        );
        return jsonResponse({ ok: true });
      }

      if (bodyJson.action === 'run_adapter_import') {
        if (!bodyJson.allowDemoSandbox) {
          return jsonResponse({
            ok: false,
            pendingAuth: true,
            message: `Brak klucza API w zmiennych środowiskowych — sieć ${bodyJson.adapter} pozostaje w uczciwym statusie PENDING_AUTHORIZATION.`
          });
        }
        addAudit('RUN_ADAPTER_SANDBOX', 'FEED_SOURCE', `Zsynchronizowano testowy feed Sandbox [DEMO] dla ${bodyJson.adapter}.`);
        return jsonResponse({
          ok: true,
          message: `Zaimportowano testowy feed Sandbox [DEMO] dla adaptera ${bodyJson.adapter}.`
        });
      }

      if (bodyJson.action === 'run_custom_feed_import') {
        const fmt = String(bodyJson.format || 'XML');
        const raw = String(bodyJson.rawContent || '');
        const items =
          fmt === 'XML' ? parseXmlFeed(raw) : fmt === 'CSV' ? parseCsvFeed(raw) : parseJsonFeed(raw);
        let updated = 0;
        const catalogForMatcher = state.summaries.map((s) => ({
          id: s.id,
          name: s.name,
          brandName: s.brandName,
          model: s.model,
          condition: 'NEW',
          eans: s.ean ? [s.ean] : [],
          mpns: s.mpn ? [s.mpn] : []
        }));

        for (const rawItem of items) {
          const norm = validateAndNormalizeFeedItem(rawItem);
          if (!norm.ok) continue;
          const m = matchIncomingProduct(
            {
              title: norm.data.title,
              brand: norm.data.brand || undefined,
              ean: norm.data.ean || undefined,
              mpn: norm.data.mpn || undefined
            },
            catalogForMatcher
          );
          if (m.outcome === 'AUTO_MATCHED' && m.productId) {
            const summary = state.summaries.find((s) => s.id === m.productId);
            if (summary) {
              const det = state.detailsBySlug[summary.slug];
              const cost = computeTotalOfferCost(norm.data.pricePln, norm.data.shippingPrice);
              det.offers.unshift({
                id: `off-live-${Date.now()}`,
                storeId: 'str-elektropuls',
                storeName: 'ElektroPuls [Import Live]',
                storeSlug: 'elektropuls',
                storeLogoText: 'EP',
                storeRating: 4.9,
                storeIsDemo: true,
                isDemo: true,
                networkName: 'Import XML/CSV/JSON',
                affiliateNetworkSlug: 'XML/CSV/JSON',
                price: norm.data.pricePln,
                previousPrice: summary.lowestPrice,
                shippingPrice: norm.data.shippingPrice,
                totalCost: cost.totalCost,
                shippingKnown: cost.shippingKnown,
                currency: 'PLN',
                availability: 'Świeży import z feedu',
                stockStatus: 'AVAILABLE',
                lastUpdatedAt: new Date().toISOString(),
                freshnessState: 'FRESH',
                freshnessLabel: 'Aktualna (< 6h)',
                ageHours: 0,
                eligibleForCurrentRanking: true,
                eligibleForRanking: true,
                isBestCurrentOffer: true
              });
              if (summary.lowestPrice === null || norm.data.pricePln < summary.lowestPrice) {
                summary.lowestPrice = norm.data.pricePln;
                summary.lowestTotalCost = cost.totalCost;
                det.lowestPrice = norm.data.pricePln;
                det.lowestTotalCost = cost.totalCost;
              }
              // Trigger matching alerts!
              for (const al of state.alerts) {
                if (al.productId === summary.id && norm.data.pricePln <= al.targetPrice && !al.triggeredAt) {
                  al.triggeredAt = new Date().toISOString();
                }
              }
              updated += 1;
            }
          }
        }
        (state.admin.imports as Array<Record<string, unknown>>).unshift({
          id: `imp-${Date.now()}`,
          feed_name: `Ręczny import ${fmt}`,
          status: 'SUCCESS',
          imported_count: items.length,
          updated_count: updated,
          skipped_count: 0,
          started_at: new Date().toISOString()
        });
        addAudit('RUN_CUSTOM_FEED', 'FEED_IMPORTS', `Przetworzono ${items.length} rekordów ${fmt} (dopasowano=${updated}).`);
        return jsonResponse({
          ok: true,
          message: `Przetworzono ${items.length} pozycji (${fmt}) — zaktualizowano oferty i historię cen dla ${updated} produktów.`
        });
      }
    }

    return jsonResponse({ ok: true });
  };
}
