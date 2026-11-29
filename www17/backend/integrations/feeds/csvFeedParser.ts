import type { RawFeedItem } from '../common/types';

function splitCsvLine(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

export function parseCsvFeed(csvString: string): RawFeedItem[] {
  const lines = csvString
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  const headerLine = lines[0];
  const delimiter = headerLine.includes(';') && !headerLine.includes(',') ? ';' : headerLine.split(';').length > headerLine.split(',').length ? ';' : ',';
  const headers = splitCsvLine(headerLine, delimiter).map((h) => h.toLowerCase().trim());

  const items: RawFeedItem[] = [];
  for (let idx = 1; idx < lines.length; idx += 1) {
    const values = splitCsvLine(lines[idx], delimiter);
    const row: Record<string, string> = {};
    headers.forEach((h, colIdx) => {
      row[h] = values[colIdx] ?? '';
    });

    items.push({
      externalId: row.id || row.external_id || row.aw_product_id || row.sku,
      title: row.title || row.name || row.product_name || row.nazwa,
      brand: row.brand || row.brand_name || row.producent || row.marka,
      model: row.model,
      ean: row.ean || row.gtin,
      mpn: row.mpn || row.kod_producenta,
      category: row.category || row.kategoria || row.merchant_category,
      price: row.price || row.search_price || row.cena,
      shippingPrice: row.shipping_price || row.delivery_cost || row.dostawa || null,
      currency: row.currency || row.waluta || 'PLN',
      availability: row.availability || row.dostepnosc || 'Dostępny',
      productUrl: row.product_url || row.url || row.merchant_deep_link,
      affiliateUrl: row.affiliate_url || row.aw_deep_link || row.product_url || row.url,
      imageUrl: row.image_url || row.merchant_image_url,
      condition: row.condition || row.stan
    });
  }

  return items;
}
