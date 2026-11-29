import { XMLParser } from 'fast-xml-parser';
import type { RawFeedItem } from '../common/types';

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  trimValues: true
});

function toArray<T>(val: T | T[] | undefined | null): T[] {
  if (!val) return [];
  return Array.isArray(val) ? val : [val];
}

// Supports Polish Ceneo/webePartners <offers><o ...> XML, Awin <prod> XML, and Google Merchant <item> RSS XML.
export function parseXmlFeed(xmlString: string): RawFeedItem[] {
  const doc = xmlParser.parse(xmlString);
  const results: RawFeedItem[] = [];

  // 1. Polish Ceneo / webePartners XML schema: <offers><o id="..." price="..." url="...">
  const ceneoOffers = toArray(doc?.offers?.o || doc?.offers?.group?.o);
  for (const o of ceneoOffers) {
    const attrsList = toArray(o?.attrs?.a);
    const attrMap: Record<string, string> = {};
    for (const a of attrsList) {
      const k = String(a?.['@_name'] || '').toLowerCase();
      if (k) attrMap[k] = String(a?.['#text'] ?? a ?? '').trim();
    }
    const mainImg = o?.imgs?.main?.['@_url'] || '';
    results.push({
      externalId: o?.['@_id'],
      title: o?.name?.['#text'] ?? o?.name,
      brand: attrMap.producent || attrMap.marka || attrMap.brand,
      model: attrMap.model || attrMap.kod_producenta,
      ean: attrMap.ean || attrMap.gtin,
      mpn: attrMap.kod_producenta || attrMap.mpn,
      category: o?.cat?.['#text'] ?? o?.cat,
      price: o?.['@_price'],
      shippingPrice: attrMap.koszt_dostawy ?? null,
      currency: 'PLN',
      availability: o?.['@_avail'] === '1' || Number(o?.['@_stock'] || 1) > 0 ? 'Dostępny' : 'Niedostępny',
      productUrl: o?.['@_url'],
      affiliateUrl: o?.['@_aff_url'] || o?.['@_url'],
      imageUrl: mainImg
    });
  }
  if (results.length > 0) return results;

  // 2. Awin XML Datafeed schema: <datafeed><prod id="..."> or <products><product>
  const awinProds = toArray(doc?.datafeed?.prod || doc?.products?.product);
  for (const p of awinProds) {
    results.push({
      externalId: p?.['@_id'] || p?.aw_product_id || p?.id,
      title: p?.text?.name || p?.product_name || p?.title,
      brand: p?.brand?.brand_name || p?.brand_name || p?.brand,
      model: p?.model_number || p?.model,
      ean: p?.ean || p?.gtin,
      mpn: p?.mpn,
      category: p?.cat?.aw_cat || p?.merchant_category || p?.category,
      price: p?.price?.buynow || p?.search_price || p?.price,
      shippingPrice: p?.price?.delivery ?? p?.delivery_cost ?? null,
      currency: p?.['@_currency'] || p?.currency || 'PLN',
      availability: p?.in_stock === '0' ? 'Niedostępny' : p?.availability || 'Dostępny',
      productUrl: p?.uri?.mLink || p?.merchant_deep_link || p?.url,
      affiliateUrl: p?.uri?.awTrack || p?.aw_deep_link || p?.affiliate_url || p?.url,
      imageUrl: p?.uri?.mImage || p?.merchant_image_url || p?.image_url
    });
  }
  if (results.length > 0) return results;

  // 3. Google Merchant RSS <rss><channel><item>
  const rssItems = toArray(doc?.rss?.channel?.item);
  for (const item of rssItems) {
    results.push({
      externalId: item?.['g:id'] || item?.id,
      title: item?.title,
      brand: item?.['g:brand'] || item?.brand,
      ean: item?.['g:gtin'] || item?.ean,
      mpn: item?.['g:mpn'] || item?.mpn,
      category: item?.['g:product_type'] || item?.category,
      price: item?.['g:price'] || item?.price,
      shippingPrice: item?.['g:shipping']?.['g:price'] ?? null,
      currency: 'PLN',
      availability: item?.['g:availability'] || 'in stock',
      productUrl: item?.link,
      affiliateUrl: item?.['g:ads_redirect'] || item?.link,
      imageUrl: item?.['g:image_link']
    });
  }

  return results;
}
