export type FreshnessState =
  | 'FRESH'
  | 'NEEDS_REFRESH'
  | 'STALE'
  | 'UNAVAILABLE'
  | 'REMOVED_FROM_SOURCE';

export interface CategoryNode {
  id: string;
  parentId: string | null;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  iconName: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  productCount: number;
  children: CategoryNode[];
}

export interface ProductSummaryCard {
  id: string;
  name: string;
  slug: string;
  model: string | null;
  shortDesc: string;
  brandName: string;
  brandSlug: string;
  categoryName: string;
  categorySlug: string;
  imageUrl: string;
  ean: string | null;
  mpn: string | null;
  lowestPrice: number | null;
  lowestTotalCost: number | null;
  highestPrice: number | null;
  previousLowestPrice: number | null;
  discountPercent: number;
  priceDropPercent: number | null;
  isHistoricalLow: boolean;
  avgRating: number;
  reviewCount: number;
  offerCount: number;
  hasFreeShipping: boolean;
  availabilityLabel: string;
  isDemo: boolean;
  popularityScore: number;
  searchCount: number;
  specifications: Record<string, string>;
  specs: Record<string, string>;
}

export interface EnrichedStoreOffer {
  id: string;
  storeId: string;
  storeName: string;
  storeSlug: string;
  storeLogoText: string;
  storeRating: number;
  storeIsDemo: boolean;
  isDemo: boolean;
  networkName: string | null;
  affiliateNetworkSlug: string | null;
  price: number;
  previousPrice: number | null;
  shippingPrice: number | null;
  totalCost: number;
  shippingKnown: boolean;
  currency: string;
  availability: string;
  stockStatus: string;
  lastUpdatedAt: string;
  freshnessState: FreshnessState;
  freshnessLabel: string;
  ageHours: number;
  eligibleForCurrentRanking: boolean;
  eligibleForRanking: boolean;
  isBestCurrentOffer: boolean;
}

export type OfferRow = EnrichedStoreOffer;

export interface PriceHistorySeriesPoint {
  date: string;
  recordedAt: string;
  lowestPrice: number;
  highestPrice: number;
  minPrice: number;
  maxPrice: number;
}

export interface PriceHistorySummary {
  rangeDays: number;
  currentPrice: number | null;
  lowestHistoricalPrice: number | null;
  highestHistoricalPrice: number | null;
  minPrice: number | null;
  maxPrice: number | null;
  changePercent: number;
  lastUpdatedAt: string | null;
  points: PriceHistorySeriesPoint[];
}

export interface ProductReviewItem {
  id: string;
  authorName: string;
  rating: number;
  body: string;
  createdAt: string;
}

export interface ProductDetail extends ProductSummaryCard {
  description: string;
  condition: string;
  breadcrumbs: Array<{ name: string; slug: string }>;
  identifiers: Array<{ type: string; value: string }>;
  offers: EnrichedStoreOffer[];
  initialHistory: PriceHistorySummary;
  reviews: ProductReviewItem[];
  relatedProducts: ProductSummaryCard[];
}
