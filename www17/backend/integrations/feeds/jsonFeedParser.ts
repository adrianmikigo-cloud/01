import type { RawFeedItem } from '../common/types';

export function parseJsonFeed(jsonString: string): RawFeedItem[] {
  const parsed = JSON.parse(jsonString);
  const list: Record<string, unknown>[] = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed?.offers)
      ? parsed.offers
      : Array.isArray(parsed?.products)
        ? parsed.products
        : [];

  return list.map((entry) => ({
    externalId: String(entry.id ?? entry.externalId ?? ''),
    title: String(entry.title ?? entry.name ?? ''),
    brand: entry.brand ? String(entry.brand) : undefined,
    model: entry.model ? String(entry.model) : undefined,
    ean: entry.ean ? String(entry.ean) : undefined,
    mpn: entry.mpn ? String(entry.mpn) : undefined,
    category: entry.category ? String(entry.category) : undefined,
    price: entry.price as string | number | undefined,
    shippingPrice: (entry.shippingPrice ?? entry.shipping_price ?? null) as string | number | null,
    currency: entry.currency ? String(entry.currency) : 'PLN',
    availability: entry.availability ? String(entry.availability) : 'Dostępny',
    productUrl: String(entry.productUrl ?? entry.url ?? ''),
    affiliateUrl: entry.affiliateUrl ? String(entry.affiliateUrl) : undefined,
    imageUrl: entry.imageUrl ? String(entry.imageUrl) : undefined,
    condition: entry.condition ? String(entry.condition) : undefined
  }));
}
