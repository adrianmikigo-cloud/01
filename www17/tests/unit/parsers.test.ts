import { describe, it, expect } from 'vitest';
import { parseXmlFeed } from '@backend/integrations/feeds/xmlFeedParser';
import { parseCsvFeed } from '@backend/integrations/feeds/csvFeedParser';
import { parseJsonFeed } from '@backend/integrations/feeds/jsonFeedParser';
import { validateAndNormalizeFeedItem } from '@backend/integrations/common/normalizer';

describe('Feed Parsers & Validator (XML, CSV, JSON)', () => {
  it('parses Ceneo/webePartners XML format accurately', () => {
    const xml = `<?xml version="1.0" encoding="utf-8"?>
      <offers>
        <o id="SKU-99" url="https://sklep.demo.pl/p/99" price="1299.00" avail="1">
          <cat>Audio</cat>
          <name>Słuchawki Testowe</name>
          <attrs>
            <a name="Producent">Sony</a>
            <a name="EAN">4548736143036</a>
            <a name="Koszt_dostawy">12.99</a>
          </attrs>
        </o>
      </offers>`;
    const items = parseXmlFeed(xml);
    expect(items).toHaveLength(1);
    const norm = validateAndNormalizeFeedItem(items[0]);
    expect(norm.ok).toBe(true);
    if (norm.ok) {
      expect(norm.data.pricePln).toBe(1299);
      expect(norm.data.shippingPrice).toBe(12.99);
      expect(norm.data.ean).toBe('4548736143036');
    }
  });

  it('parses semicolon CSV feed and rejects unsafe non-HTTPS URLs', () => {
    const csv = [
      'id;title;brand;price;url',
      '1;"Dobry Produkt";Sony;499,99;https://sklep.demo.pl/p/1',
      '2;"Zły URL";Sony;499,99;javascript:alert(1)'
    ].join('\n');
    const items = parseCsvFeed(csv);
    expect(items).toHaveLength(2);
    expect(validateAndNormalizeFeedItem(items[0]).ok).toBe(true);
    expect(validateAndNormalizeFeedItem(items[1]).ok).toBe(false);
  });

  it('parses JSON feed and converts EUR to PLN', () => {
    const json = JSON.stringify({
      offers: [
        {
          id: 'J-1',
          title: 'Monitor 4K',
          brand: 'LG',
          price: 100,
          currency: 'EUR',
          productUrl: 'https://sklep.demo.pl/p/j1'
        }
      ]
    });
    const items = parseJsonFeed(json);
    const norm = validateAndNormalizeFeedItem(items[0]);
    expect(norm.ok).toBe(true);
    if (norm.ok) {
      expect(norm.data.currency).toBe('EUR');
      expect(norm.data.pricePln).toBe(428);
    }
  });
});
