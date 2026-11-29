import type { NormalizedFeedOffer, RawFeedItem } from './types';

const FX_TO_PLN: Record<'PLN' | 'EUR' | 'USD', number> = {
  PLN: 1,
  EUR: 4.28,
  USD: 3.96
};

export function parseMonetaryValue(raw: string | number | null | undefined): number | null {
  if (raw === null || raw === undefined || raw === '') return null;
  if (typeof raw === 'number') {
    return Number.isFinite(raw) && raw >= 0 ? Number(raw.toFixed(2)) : null;
  }
  const cleaned = String(raw)
    .replace(/\s+/g, '')
    .replace(/PLN|zł|EUR|USD/gi, '')
    .replace(',', '.');
  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return Number(parsed.toFixed(2));
}

export function normalizeCurrency(raw?: string): 'PLN' | 'EUR' | 'USD' {
  const upper = (raw || 'PLN').trim().toUpperCase();
  if (upper === 'EUR' || upper === '€') return 'EUR';
  if (upper === 'USD' || upper === '$') return 'USD';
  return 'PLN';
}

export function validateAndNormalizeFeedItem(
  raw: RawFeedItem
): { ok: true; data: NormalizedFeedOffer } | { ok: false; error: string } {
  const externalProductId = String(raw.externalId || '').trim();
  const title = String(raw.title || '').trim();
  if (!externalProductId || !title) {
    return { ok: false, error: 'Brak wymaganego pola externalId lub title w rekordzie feedu.' };
  }

  const price = parseMonetaryValue(raw.price);
  if (price === null || price <= 0) {
    return { ok: false, error: `Nieprawidłowa cena produktu (${raw.price}) dla ID=${externalProductId}.` };
  }

  const productUrl = String(raw.productUrl || '').trim();
  if (!/^https:\/\//i.test(productUrl)) {
    return { ok: false, error: `Niebezpieczny lub nieprawidłowy adres URL (${productUrl}) — wymagane https://.` };
  }

  const affiliateUrl =
    raw.affiliateUrl && /^https:\/\//i.test(String(raw.affiliateUrl).trim())
      ? String(raw.affiliateUrl).trim()
      : productUrl;

  const currency = normalizeCurrency(raw.currency);
  const pricePln = Number((price * FX_TO_PLN[currency]).toFixed(2));
  const shippingRaw = parseMonetaryValue(raw.shippingPrice);
  const shippingPrice =
    shippingRaw === null ? null : Number((shippingRaw * FX_TO_PLN[currency]).toFixed(2));

  const availRaw = String(raw.availability || 'in stock').toLowerCase();
  let stockStatus: 'AVAILABLE' | 'LOW_STOCK' | 'OUT_OF_STOCK' = 'AVAILABLE';
  if (/brak|out of stock|unavailable|0|niedost/i.test(availRaw)) {
    stockStatus = 'OUT_OF_STOCK';
  } else if (/ostatnie|low|3-7|kilka/i.test(availRaw)) {
    stockStatus = 'LOW_STOCK';
  }

  const condUpper = String(raw.condition || 'NEW').toUpperCase();
  const condition: 'NEW' | 'REFURBISHED' | 'USED' =
    condUpper === 'USED' || condUpper === 'REFURBISHED' ? condUpper : 'NEW';

  return {
    ok: true,
    data: {
      externalProductId,
      title,
      brand: String(raw.brand || 'Inna marka').trim(),
      model: raw.model ? String(raw.model).trim() : null,
      ean: raw.ean ? String(raw.ean).trim() : null,
      mpn: raw.mpn ? String(raw.mpn).trim() : null,
      sourceCategory: String(raw.category || 'Pozostałe kategorie').trim(),
      price,
      shippingPrice,
      currency,
      pricePln,
      availability: raw.availability ? String(raw.availability).trim() : 'Dostępny',
      stockStatus,
      productUrl,
      affiliateUrl,
      imageUrl: raw.imageUrl ? String(raw.imageUrl).trim() : '/images/products/smartphone-s25.jpg',
      condition
    }
  };
}
