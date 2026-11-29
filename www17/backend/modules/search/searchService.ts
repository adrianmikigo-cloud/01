import { getCategoriesTree, loadAllProductSummaries } from '../catalog/catalogService';
import { normalizeText } from '../matching/productMatcher';
import type { ProductSummaryCard } from '@/types/domain';

export interface SearchQueryInput {
  q?: string;
  categorySlug?: string;
  brandSlug?: string;
  minPrice?: number;
  maxPrice?: number;
  freeShippingOnly?: boolean;
  sort?: 'relevance' | 'price_asc' | 'price_desc' | 'popularity' | 'biggest_drop';
  page?: number;
  pageSize?: number;
}

export interface SearchResponse {
  items: ProductSummaryCard[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  availableBrands: Array<{ name: string; slug: string; count: number }>;
  didYouMean?: string | null;
}

const PHONETIC_SYNONYMS: Record<string, string> = {
  ajfon: 'apple macbook iphone',
  iphone: 'apple',
  samsng: 'samsung',
  galaksy: 'galaxy',
  sonny: 'sony',
  makbuk: 'macbook',
  ekspress: 'ekspres',
  telewizr: 'telewizor',
  sluchwki: 'sluchawki'
};

// Bounded Damerau-Levenshtein distance for typo tolerance (CZĘŚĆ 5)
export function editDistance(a: string, b: string): number {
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
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }
  return dp[m][n];
}

function scoreProductAgainstQuery(prod: ProductSummaryCard, rawQuery: string): number {
  const cleanQ = rawQuery.trim();
  if (!cleanQ) return 1;

  // Direct EAN / GTIN / MPN match (highest priority!)
  const upperId = cleanQ.replace(/[\s-]+/g, '').toUpperCase();
  if (prod.ean && prod.ean.replace(/[\s-]+/g, '').toUpperCase().includes(upperId)) {
    return 120;
  }
  if (prod.mpn && prod.mpn.replace(/[\s-]+/g, '').toUpperCase().includes(upperId)) {
    return 115;
  }

  const normQ = normalizeText(cleanQ);
  const queryTokens = normQ
    .split(' ')
    .filter(Boolean)
    .flatMap((tok) => (PHONETIC_SYNONYMS[tok] ? PHONETIC_SYNONYMS[tok].split(' ') : [tok]));

  const searchableText = normalizeText(
    [
      prod.name,
      prod.brandName,
      prod.model || '',
      prod.categoryName,
      Object.values(prod.specifications || {}).join(' ')
    ].join(' ')
  );
  const docWords = searchableText.split(' ').filter(Boolean);

  let totalScore = 0;
  for (const qTok of queryTokens) {
    if (searchableText.includes(qTok)) {
      totalScore += normalizeText(prod.name).includes(qTok) ? 28 : 16;
      continue;
    }

    // Typo tolerance on tokens >= 4 chars
    if (qTok.length >= 4) {
      const maxAllowedDist = qTok.length >= 6 ? 2 : 1;
      let bestWordDist = 99;
      for (const dw of docWords) {
        if (dw.length < 3) continue;
        const d = editDistance(qTok, dw);
        if (d < bestWordDist) bestWordDist = d;
        if (bestWordDist === 1) break;
      }
      if (bestWordDist <= maxAllowedDist) {
        totalScore += bestWordDist === 1 ? 14 : 8;
        continue;
      }
    }

    // Token completely unmatched -> penalize strongly so irrelevant items are excluded
    return 0;
  }

  return totalScore;
}

export async function searchCatalogProducts(input: SearchQueryInput): Promise<SearchResponse> {
  const [{ allFlat }, allProducts] = await Promise.all([
    getCategoriesTree(),
    loadAllProductSummaries()
  ]);

  // Resolve category + subcategory slugs if categorySlug provided
  let allowedCategorySlugs: Set<string> | null = null;
  if (input.categorySlug) {
    const targetCat = allFlat.find((c) => c.slug === input.categorySlug);
    if (targetCat) {
      allowedCategorySlugs = new Set([
        targetCat.slug,
        ...targetCat.children.map((ch) => ch.slug)
      ]);
    } else {
      allowedCategorySlugs = new Set([input.categorySlug]);
    }
  }

  const scored: Array<{ prod: ProductSummaryCard; score: number }> = [];

  for (const prod of allProducts) {
    if (allowedCategorySlugs && !allowedCategorySlugs.has(prod.categorySlug)) continue;
    if (input.brandSlug && prod.brandSlug !== input.brandSlug) continue;
    if (input.freeShippingOnly && !prod.hasFreeShipping) continue;
    if (input.minPrice !== undefined && (prod.lowestPrice === null || prod.lowestPrice < input.minPrice)) {
      continue;
    }
    if (input.maxPrice !== undefined && (prod.lowestPrice === null || prod.lowestPrice > input.maxPrice)) {
      continue;
    }

    const score = input.q ? scoreProductAgainstQuery(prod, input.q) : 1;
    if (score > 0) {
      scored.push({ prod, score });
    }
  }

  // Faceted brand counts across current query/category
  const brandCounts = new Map<string, { name: string; slug: string; count: number }>();
  for (const { prod } of scored) {
    const b = brandCounts.get(prod.brandSlug) || {
      name: prod.brandName,
      slug: prod.brandSlug,
      count: 0
    };
    b.count += 1;
    brandCounts.set(prod.brandSlug, b);
  }

  const sort = input.sort || (input.q ? 'relevance' : 'popularity');
  scored.sort((a, b) => {
    if (sort === 'price_asc') {
      return (a.prod.lowestPrice ?? 999999) - (b.prod.lowestPrice ?? 999999);
    }
    if (sort === 'price_desc') {
      return (b.prod.lowestPrice ?? 0) - (a.prod.lowestPrice ?? 0);
    }
    if (sort === 'biggest_drop') {
      return b.prod.discountPercent - a.prod.discountPercent;
    }
    if (sort === 'popularity') {
      return b.prod.popularityScore - a.prod.popularityScore;
    }
    return b.score - a.score || b.prod.popularityScore - a.prod.popularityScore;
  });

  const page = Math.max(1, input.page || 1);
  const pageSize = Math.min(24, Math.max(1, input.pageSize || 9));
  const total = scored.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const slice = scored.slice((page - 1) * pageSize, page * pageSize).map((s) => s.prod);

  return {
    items: slice,
    total,
    page,
    pageSize,
    totalPages,
    availableBrands: Array.from(brandCounts.values()).sort((a, b) => b.count - a.count)
  };
}

export async function getSearchAutocomplete(q: string) {
  const clean = q.trim();
  if (clean.length < 2) {
    return { products: [], categories: [] };
  }

  const [{ allFlat }, searchRes] = await Promise.all([
    getCategoriesTree(),
    searchCatalogProducts({ q: clean, pageSize: 5 })
  ]);

  const norm = normalizeText(clean);
  const matchedCategories = allFlat
    .filter((c) => normalizeText(c.name).includes(norm))
    .slice(0, 4)
    .map((c) => ({ name: c.name, slug: c.slug, productCount: c.productCount }));

  return {
    products: searchRes.items.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      brandName: p.brandName,
      lowestPrice: p.lowestPrice,
      offerCount: p.offerCount,
      imageUrl: p.imageUrl,
      ean: p.ean
    })),
    categories: matchedCategories
  };
}
