export interface RawFeedItem {
  externalId?: string;
  title?: string;
  brand?: string;
  model?: string;
  ean?: string;
  mpn?: string;
  category?: string;
  price?: string | number;
  shippingPrice?: string | number | null;
  currency?: string;
  availability?: string;
  productUrl?: string;
  affiliateUrl?: string;
  imageUrl?: string;
  condition?: string;
}

export interface NormalizedFeedOffer {
  externalProductId: string;
  title: string;
  brand: string;
  model: string | null;
  ean: string | null;
  mpn: string | null;
  sourceCategory: string;
  price: number;
  shippingPrice: number | null;
  currency: 'PLN' | 'EUR' | 'USD';
  pricePln: number;
  availability: string;
  stockStatus: 'AVAILABLE' | 'LOW_STOCK' | 'OUT_OF_STOCK';
  productUrl: string;
  affiliateUrl: string;
  imageUrl: string;
  condition: 'NEW' | 'REFURBISHED' | 'USED';
}

export interface AdapterFetchResult {
  adapterSlug: string;
  mode: 'LIVE_API' | 'DEMO_SANDBOX' | 'PENDING_AUTHORIZATION';
  rawContent: string;
  format: 'XML' | 'CSV' | 'JSON';
  message: string;
}
