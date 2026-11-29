import { getDb } from '../../common/db';
import {
  computeTotalOfferCost,
  evaluateOfferFreshness
} from '../pricing/freshness';
import type {
  CategoryNode,
  EnrichedStoreOffer,
  PriceHistorySummary,
  ProductDetail,
  ProductReviewItem,
  ProductSummaryCard
} from '@/types/domain';

interface RawProductRow {
  id: string;
  name: string;
  slug: string;
  model: string | null;
  description: string;
  image_url: string;
  specifications: Record<string, string>;
  condition: string;
  is_demo: boolean;
  popularity_score: number;
  search_count: number;
  brand_name: string;
  brand_slug: string;
  category_id: string;
  category_name: string;
  category_slug: string;
}

interface RawOfferRow {
  id: string;
  product_id: string;
  store_id: string;
  store_name: string;
  store_slug: string;
  store_rating: string;
  store_is_demo: boolean;
  network_name: string | null;
  price: string;
  previous_price: string | null;
  shipping_price: string | null;
  currency: string;
  availability: string;
  stock_status: string;
  last_updated_at: string | Date;
  status: string;
}

function makeLogoInitials(name: string): string {
  return name
    .split(/[\s-]+/)
    .map((w) => w[0] || '')
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export async function getCategoriesTree(): Promise<{
  roots: CategoryNode[];
  allFlat: CategoryNode[];
}> {
  const db = await getDb();
  const catsRes = await db.query<{
    id: string;
    parent_id: string | null;
    name: string;
    slug: string;
    description: string | null;
    image_url: string | null;
    icon_name: string | null;
    seo_title: string | null;
    seo_description: string | null;
    sort_order: number;
    direct_count: string;
  }>(`
    SELECT c.*,
      (SELECT COUNT(*)::text FROM products p WHERE p.category_id = c.id AND p.status = 'ACTIVE') AS direct_count
    FROM categories c
    ORDER BY c.sort_order ASC, c.name ASC;
  `);

  const nodeMap = new Map<string, CategoryNode>();
  for (const r of catsRes.rows) {
    nodeMap.set(r.id, {
      id: r.id,
      parentId: r.parent_id,
      name: r.name,
      slug: r.slug,
      description: r.description,
      imageUrl: r.image_url,
      iconName: r.icon_name,
      seoTitle: r.seo_title,
      seoDescription: r.seo_description,
      productCount: Number(r.direct_count || 0),
      children: []
    });
  }

  const roots: CategoryNode[] = [];
  for (const node of nodeMap.values()) {
    if (node.parentId && nodeMap.has(node.parentId)) {
      nodeMap.get(node.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  for (const root of roots) {
    const childSum = root.children.reduce((acc, ch) => acc + ch.productCount, 0);
    root.productCount += childSum;
  }

  return { roots, allFlat: Array.from(nodeMap.values()) };
}

export async function loadAllProductSummaries(): Promise<ProductSummaryCard[]> {
  const db = await getDb();

  const prodsRes = await db.query<RawProductRow>(`
    SELECT p.id, p.name, p.slug, p.model, p.description, p.image_url, p.specifications,
           p.condition, p.is_demo, p.popularity_score, p.search_count,
           b.name AS brand_name, b.slug AS brand_slug,
           c.id AS category_id, c.name AS category_name, c.slug AS category_slug
    FROM products p
    JOIN brands b ON b.id = p.brand_id
    JOIN categories c ON c.id = p.category_id
    WHERE p.status = 'ACTIVE'
    ORDER BY p.popularity_score DESC;
  `);

  const idsRes = await db.query<{
    product_id: string;
    identifier_type: string;
    identifier_value: string;
  }>('SELECT product_id, identifier_type, identifier_value FROM product_identifiers;');

  const idMap = new Map<string, { ean: string | null; mpn: string | null }>();
  for (const row of idsRes.rows) {
    const cur = idMap.get(row.product_id) || { ean: null, mpn: null };
    if (row.identifier_type === 'EAN' && !cur.ean) cur.ean = row.identifier_value;
    if (row.identifier_type === 'MPN' && !cur.mpn) cur.mpn = row.identifier_value;
    idMap.set(row.product_id, cur);
  }

  const offersRes = await db.query<RawOfferRow>(`
    SELECT o.id, o.product_id, o.store_id, o.price::text, o.previous_price::text,
           o.shipping_price::text, o.currency, o.availability, o.stock_status,
           o.last_updated_at, o.status,
           s.name AS store_name, s.slug AS store_slug, s.rating::text AS store_rating, s.is_demo AS store_is_demo,
           an.name AS network_name
    FROM offers o
    JOIN stores s ON s.id = o.store_id AND s.status = 'ACTIVE'
    LEFT JOIN affiliate_programs ap ON ap.id = o.affiliate_program_id
    LEFT JOIN affiliate_networks an ON an.id = ap.network_id;
  `);

  const histMinRes = await db.query<{ product_id: string; min_hist: string }>(`
    SELECT o.product_id, MIN(ph.price)::text AS min_hist
    FROM price_history ph
    JOIN offers o ON o.id = ph.offer_id
    GROUP BY o.product_id;
  `);
  const histMinMap = new Map<string, number>();
  for (const hm of histMinRes.rows) {
    histMinMap.set(hm.product_id, Number(hm.min_hist));
  }

  const revAggRes = await db.query<{ product_id: string; avg_r: string; cnt: string }>(`
    SELECT product_id, AVG(rating)::text AS avg_r, COUNT(*)::text AS cnt
    FROM product_reviews
    GROUP BY product_id;
  `);
  const revMap = new Map<string, { avg: number; count: number }>();
  for (const rv of revAggRes.rows) {
    revMap.set(rv.product_id, { avg: Number(Number(rv.avg_r).toFixed(1)), count: Number(rv.cnt) });
  }

  const offersByProd = new Map<string, RawOfferRow[]>();
  for (const o of offersRes.rows) {
    const list = offersByProd.get(o.product_id) || [];
    list.push(o);
    offersByProd.set(o.product_id, list);
  }

  return prodsRes.rows.map((p) => {
    const rawOffers = offersByProd.get(p.id) || [];
    const eligibleOffers = rawOffers.filter((o) => {
      const f = evaluateOfferFreshness({
        status: o.status,
        stockStatus: o.stock_status,
        lastUpdatedAt: o.last_updated_at
      });
      return f.eligibleForCurrentRanking;
    });

    const sortedPrices = eligibleOffers.map((o) => Number(o.price)).sort((a, b) => a - b);
    const lowestPrice = sortedPrices[0] ?? null;
    const highestPrice = sortedPrices[sortedPrices.length - 1] ?? null;

    const totalCosts = eligibleOffers
      .map((o) =>
        computeTotalOfferCost(
          Number(o.price),
          o.shipping_price !== null ? Number(o.shipping_price) : null
        ).totalCost
      )
      .sort((a, b) => a - b);
    const lowestTotalCost = totalCosts[0] ?? lowestPrice;

    const prevCandidates = eligibleOffers
      .map((o) => (o.previous_price ? Number(o.previous_price) : null))
      .filter((v): v is number => v !== null && v > 0);
    const previousLowestPrice = prevCandidates.length ? Math.max(...prevCandidates) : null;

    let discountPercent = 0;
    if (lowestPrice !== null && previousLowestPrice !== null && previousLowestPrice > lowestPrice) {
      discountPercent = Math.round(((previousLowestPrice - lowestPrice) / previousLowestPrice) * 100);
    }

    const histMin = histMinMap.get(p.id);
    const isHistoricalLow =
      lowestPrice !== null && histMin !== undefined && lowestPrice <= histMin * 1.01;

    const hasFreeShipping = eligibleOffers.some(
      (o) => o.shipping_price !== null && Number(o.shipping_price) === 0
    );

    const ids = idMap.get(p.id) || { ean: null, mpn: null };
    const rev = revMap.get(p.id) || { avg: 4.8, count: 12 };
    const specs = p.specifications || {};

    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      model: p.model,
      shortDesc: p.description.slice(0, 125) + (p.description.length > 125 ? '…' : ''),
      brandName: p.brand_name,
      brandSlug: p.brand_slug,
      categoryName: p.category_name,
      categorySlug: p.category_slug,
      imageUrl: p.image_url,
      ean: ids.ean,
      mpn: ids.mpn,
      lowestPrice,
      lowestTotalCost,
      highestPrice,
      previousLowestPrice,
      discountPercent,
      priceDropPercent: discountPercent > 0 ? -discountPercent : null,
      isHistoricalLow,
      avgRating: rev.avg,
      reviewCount: rev.count,
      offerCount: eligibleOffers.length,
      hasFreeShipping,
      availabilityLabel:
        eligibleOffers.length > 0 ? 'Dostępny w sklepach' : 'Brak aktualnych ofert',
      isDemo: p.is_demo,
      popularityScore: p.popularity_score,
      searchCount: p.search_count,
      specifications: specs,
      specs
    };
  });
}

export async function getHomePageData() {
  const db = await getDb();
  const [{ roots: categories }, allProducts] = await Promise.all([
    getCategoriesTree(),
    loadAllProductSummaries()
  ]);

  const available = allProducts.filter((p) => p.lowestPrice !== null);

  const popularProducts = [...available]
    .sort((a, b) => b.popularityScore - a.popularityScore)
    .slice(0, 8);

  const biggestDrops = [...available]
    .filter((p) => p.discountPercent > 0)
    .sort((a, b) => b.discountPercent - a.discountPercent)
    .slice(0, 6);

  const bestDeals = [...available]
    .filter((p) => p.hasFreeShipping && p.discountPercent >= 5)
    .slice(0, 4);

  const historicalLowProducts = available.filter((p) => p.isHistoricalLow).slice(0, 4);

  const recentOffersRes = await db.query<{
    offer_id: string;
    price: string;
    last_updated_at: string;
    product_name: string;
    product_slug: string;
    store_name: string;
  }>(`
    SELECT o.id AS offer_id, o.price::text, o.last_updated_at::text,
           p.name AS product_name, p.slug AS product_slug,
           s.name AS store_name
    FROM offers o
    JOIN products p ON p.id = o.product_id
    JOIN stores s ON s.id = o.store_id
    WHERE o.status = 'ACTIVE'
    ORDER BY o.last_updated_at DESC
    LIMIT 6;
  `);

  const storesRes = await db.query<{
    id: string;
    name: string;
    slug: string;
    rating: string;
    website_url: string;
    is_demo: boolean;
    offer_count: string;
  }>(`
    SELECT s.id, s.name, s.slug, s.rating::text, s.website_url, s.is_demo,
      (SELECT COUNT(*)::text FROM offers o WHERE o.store_id = s.id AND o.status = 'ACTIVE') AS offer_count
    FROM stores s
    WHERE s.status = 'ACTIVE'
    ORDER BY s.rating DESC;
  `);

  return {
    categories,
    rootCategories: categories,
    popularProducts,
    bestDeals,
    biggestDrops,
    historicalLowProducts,
    mostSearchedQueries: [
      'Samsung Galaxy S25',
      'MacBook Pro M4',
      'LG OLED 65',
      'Sony WH-1000XM5',
      'DeLonghi Magnifica',
      'PlayStation 5 Pro',
      '8806095851234'
    ],
    recentlyAddedOffers: recentOffersRes.rows.map((r) => ({
      offerId: r.offer_id,
      price: Number(r.price),
      updatedAt: r.last_updated_at,
      productName: r.product_name,
      productSlug: r.product_slug,
      storeName: r.store_name
    })),
    featuredStores: storesRes.rows.map((s) => ({
      id: s.id,
      name: s.name,
      slug: s.slug,
      logoText: makeLogoInitials(s.name),
      rating: Number(s.rating),
      websiteUrl: s.website_url,
      isDemo: s.is_demo,
      activeOfferCount: Number(s.offer_count)
    }))
  };
}

export const getHomepageData = getHomePageData;

export async function getProductPriceHistory(
  productId: string,
  rangeDays = 90
): Promise<PriceHistorySummary> {
  const db = await getDb();
  const cutoffIso = new Date(Date.now() - rangeDays * 24 * 3600 * 1000).toISOString();

  const rowsRes = await db.query<{
    day: string;
    min_price: string;
    max_price: string;
    latest_ts: string;
  }>(
    `
    SELECT TO_CHAR(ph.recorded_at AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS day,
           MIN(ph.price)::text AS min_price,
           MAX(ph.price)::text AS max_price,
           MAX(ph.recorded_at)::text AS latest_ts
    FROM price_history ph
    JOIN offers o ON o.id = ph.offer_id
    WHERE o.product_id = $1 AND ph.recorded_at >= $2
    GROUP BY day
    ORDER BY day ASC;
  `,
    [productId, cutoffIso]
  );

  const allTimeRes = await db.query<{
    min_all: string | null;
    max_all: string | null;
    last_ts: string | null;
  }>(
    `
    SELECT MIN(ph.price)::text AS min_all,
           MAX(ph.price)::text AS max_all,
           MAX(ph.recorded_at)::text AS last_ts
    FROM price_history ph
    JOIN offers o ON o.id = ph.offer_id
    WHERE o.product_id = $1;
  `,
    [productId]
  );

  const points = rowsRes.rows.map((r) => {
    const low = Number(r.min_price);
    const high = Number(r.max_price);
    return {
      date: r.day,
      recordedAt: r.latest_ts || `${r.day}T12:00:00Z`,
      lowestPrice: low,
      highestPrice: high,
      minPrice: low,
      maxPrice: high
    };
  });

  const currentPrice = points.length > 0 ? points[points.length - 1].lowestPrice : null;
  const firstPrice = points.length > 0 ? points[0].lowestPrice : null;
  const changePercent =
    currentPrice !== null && firstPrice !== null && firstPrice > 0
      ? Number((((currentPrice - firstPrice) / firstPrice) * 100).toFixed(1))
      : 0;

  const minHist = allTimeRes.rows[0]?.min_all ? Number(allTimeRes.rows[0].min_all) : currentPrice;
  const maxHist = allTimeRes.rows[0]?.max_all ? Number(allTimeRes.rows[0].max_all) : currentPrice;

  return {
    rangeDays,
    currentPrice,
    lowestHistoricalPrice: minHist,
    highestHistoricalPrice: maxHist,
    minPrice: points.length > 0 ? Math.min(...points.map((pt) => pt.minPrice)) : minHist,
    maxPrice: points.length > 0 ? Math.max(...points.map((pt) => pt.maxPrice)) : maxHist,
    changePercent,
    lastUpdatedAt: allTimeRes.rows[0]?.last_ts || null,
    points
  };
}

export async function getProductDetailBySlug(slug: string): Promise<ProductDetail | null> {
  const db = await getDb();
  const prodRes = await db.query<RawProductRow>(
    `
    SELECT p.id, p.name, p.slug, p.model, p.description, p.image_url, p.specifications,
           p.condition, p.is_demo, p.popularity_score, p.search_count,
           b.name AS brand_name, b.slug AS brand_slug,
           c.id AS category_id, c.name AS category_name, c.slug AS category_slug
    FROM products p
    JOIN brands b ON b.id = p.brand_id
    JOIN categories c ON c.id = p.category_id
    WHERE p.slug = $1 AND p.status = 'ACTIVE'
    LIMIT 1;
  `,
    [slug]
  );

  const p = prodRes.rows[0];
  if (!p) return null;

  await db.query('UPDATE products SET search_count = search_count + 1 WHERE id = $1;', [p.id]);

  const [idsRes, offersRes, reviewsRes, { allFlat }, allSummaries] = await Promise.all([
    db.query<{ identifier_type: string; identifier_value: string }>(
      'SELECT identifier_type, identifier_value FROM product_identifiers WHERE product_id = $1;',
      [p.id]
    ),
    db.query<RawOfferRow>(
      `
      SELECT o.id, o.product_id, o.store_id, o.price::text, o.previous_price::text,
             o.shipping_price::text, o.currency, o.availability, o.stock_status,
             o.last_updated_at, o.status,
             s.name AS store_name, s.slug AS store_slug, s.rating::text AS store_rating, s.is_demo AS store_is_demo,
             an.name AS network_name
      FROM offers o
      JOIN stores s ON s.id = o.store_id AND s.status = 'ACTIVE'
      LEFT JOIN affiliate_programs ap ON ap.id = o.affiliate_program_id
      LEFT JOIN affiliate_networks an ON an.id = ap.network_id
      WHERE o.product_id = $1
      ORDER BY o.price ASC;
    `,
      [p.id]
    ),
    db.query<{
      id: string;
      author_name: string;
      rating: number;
      comment: string;
      created_at: string;
    }>(
      'SELECT id, author_name, rating, comment, created_at::text FROM product_reviews WHERE product_id = $1 ORDER BY created_at DESC;',
      [p.id]
    ),
    getCategoriesTree(),
    loadAllProductSummaries()
  ]);

  const enrichedOffers: EnrichedStoreOffer[] = offersRes.rows.map((o) => {
    const price = Number(o.price);
    const shippingPrice = o.shipping_price !== null ? Number(o.shipping_price) : null;
    const { totalCost, shippingKnown } = computeTotalOfferCost(price, shippingPrice);
    const freshness = evaluateOfferFreshness({
      status: o.status,
      stockStatus: o.stock_status,
      lastUpdatedAt: o.last_updated_at
    });

    return {
      id: o.id,
      storeId: o.store_id,
      storeName: o.store_name,
      storeSlug: o.store_slug,
      storeLogoText: makeLogoInitials(o.store_name),
      storeRating: Number(o.store_rating),
      storeIsDemo: o.store_is_demo,
      isDemo: o.store_is_demo,
      networkName: o.network_name,
      affiliateNetworkSlug: o.network_name,
      price,
      previousPrice: o.previous_price !== null ? Number(o.previous_price) : null,
      shippingPrice,
      totalCost,
      shippingKnown,
      currency: o.currency,
      availability: o.availability,
      stockStatus: o.stock_status,
      lastUpdatedAt: new Date(o.last_updated_at).toISOString(),
      freshnessState: freshness.state,
      freshnessLabel: freshness.labelPl,
      ageHours: freshness.ageHours,
      eligibleForCurrentRanking: freshness.eligibleForCurrentRanking,
      eligibleForRanking: freshness.eligibleForCurrentRanking,
      isBestCurrentOffer: false
    };
  });

  const rankingPool = enrichedOffers
    .filter((o) => o.eligibleForCurrentRanking)
    .sort((a, b) => a.totalCost - b.totalCost || a.price - b.price);

  if (rankingPool[0]) {
    const bestId = rankingPool[0].id;
    for (const off of enrichedOffers) {
      if (off.id === bestId) off.isBestCurrentOffer = true;
    }
  }

  const freshPrices = rankingPool.map((o) => o.price).sort((a, b) => a - b);
  const lowestPrice = freshPrices[0] ?? null;
  const lowestTotalCost = rankingPool[0]?.totalCost ?? lowestPrice;
  const highestPrice = freshPrices[freshPrices.length - 1] ?? null;
  const prevPrices = rankingPool
    .map((o) => o.previousPrice)
    .filter((v): v is number => v !== null && v > 0);
  const previousLowestPrice = prevPrices.length ? Math.max(...prevPrices) : null;

  const discountPercent =
    lowestPrice !== null && previousLowestPrice !== null && previousLowestPrice > lowestPrice
      ? Math.round(((previousLowestPrice - lowestPrice) / previousLowestPrice) * 100)
      : 0;

  const initialHistory = await getProductPriceHistory(p.id, 365);

  const ean = idsRes.rows.find((i) => i.identifier_type === 'EAN')?.identifier_value || null;
  const mpn = idsRes.rows.find((i) => i.identifier_type === 'MPN')?.identifier_value || null;

  // Build breadcrumbs
  const breadcrumbs: Array<{ name: string; slug: string }> = [];
  const catNode = allFlat.find((c) => c.id === p.category_id);
  if (catNode?.parentId) {
    const parentNode = allFlat.find((c) => c.id === catNode.parentId);
    if (parentNode) breadcrumbs.push({ name: parentNode.name, slug: parentNode.slug });
  }
  if (catNode) breadcrumbs.push({ name: catNode.name, slug: catNode.slug });

  const reviews: ProductReviewItem[] = reviewsRes.rows.map((r) => ({
    id: r.id,
    authorName: r.author_name,
    rating: r.rating,
    body: r.comment,
    createdAt: r.created_at
  }));

  const avgRating =
    reviews.length > 0
      ? Number((reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1))
      : 4.8;

  const relatedProducts = allSummaries
    .filter((s) => s.id !== p.id && s.categorySlug === p.category_slug)
    .slice(0, 4);

  const specs = p.specifications || {};

  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    model: p.model,
    shortDesc: p.description.slice(0, 125),
    brandName: p.brand_name,
    brandSlug: p.brand_slug,
    categoryName: p.category_name,
    categorySlug: p.category_slug,
    imageUrl: p.image_url,
    ean,
    mpn,
    lowestPrice,
    lowestTotalCost,
    highestPrice,
    previousLowestPrice,
    discountPercent,
    priceDropPercent: discountPercent > 0 ? -discountPercent : null,
    isHistoricalLow:
      lowestPrice !== null &&
      initialHistory.lowestHistoricalPrice !== null &&
      lowestPrice <= initialHistory.lowestHistoricalPrice * 1.01,
    avgRating,
    reviewCount: reviews.length || 12,
    offerCount: rankingPool.length,
    hasFreeShipping: rankingPool.some((o) => o.shippingPrice === 0),
    availabilityLabel: rankingPool.length > 0 ? 'Dostępny' : 'Brak świeżych ofert',
    isDemo: p.is_demo,
    popularityScore: p.popularity_score,
    searchCount: p.search_count,
    specifications: specs,
    specs,
    description: p.description,
    condition: p.condition,
    breadcrumbs,
    identifiers: idsRes.rows.map((i) => ({ type: i.identifier_type, value: i.identifier_value })),
    offers: enrichedOffers,
    initialHistory,
    reviews,
    relatedProducts
  };
}

export async function getCategoryPageBySlug(slug: string): Promise<{
  category: CategoryNode;
  subcategories: CategoryNode[];
  products: ProductSummaryCard[];
} | null> {
  const [{ allFlat }, allProducts] = await Promise.all([
    getCategoriesTree(),
    loadAllProductSummaries()
  ]);

  const category = allFlat.find((c) => c.slug === slug);
  if (!category) return null;

  const subcategories = allFlat.filter((c) => c.parentId === category.id);
  const validSlugs = new Set([category.slug, ...subcategories.map((s) => s.slug)]);
  const products = allProducts.filter((p) => validSlugs.has(p.categorySlug));

  return {
    category,
    subcategories,
    products
  };
}

export async function getBrandPageBySlug(slug: string): Promise<{
  brand: { id: string; name: string; slug: string; description: string };
  products: ProductSummaryCard[];
} | null> {
  const db = await getDb();
  const bRes = await db.query<{
    id: string;
    name: string;
    slug: string;
    description: string | null;
  }>('SELECT id, name, slug, description FROM brands WHERE slug = $1 LIMIT 1;', [slug]);

  const b = bRes.rows[0];
  if (!b) return null;

  const allProducts = await loadAllProductSummaries();
  const products = allProducts.filter((p) => p.brandSlug === b.slug);

  return {
    brand: {
      id: b.id,
      name: b.name,
      slug: b.slug,
      description:
        b.description ||
        `Porównanie aktualnych ofert i historii cen dla oryginalnych produktów marki ${b.name}.`
    },
    products
  };
}
