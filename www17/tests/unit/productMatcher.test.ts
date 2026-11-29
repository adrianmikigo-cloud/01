import { describe, it, expect } from 'vitest';
import {
  matchIncomingProduct,
  type ExistingCatalogProduct
} from '@backend/modules/matching/productMatcher';

const SAMPLE_CATALOG: ExistingCatalogProduct[] = [
  {
    id: 'prd-s25-256',
    name: 'Samsung Galaxy S25 5G 12/256GB Navy Titanium',
    brandName: 'Samsung',
    model: 'SM-S931B/DS',
    condition: 'NEW',
    eans: ['8806095851234'],
    mpns: ['SM-S931BZKDEUE']
  }
];

describe('5-Tier Product Matching Engine (CZĘŚĆ 9)', () => {
  it('auto-matches by exact EAN when condition is NEW and not a bundle', () => {
    const res = matchIncomingProduct(
      { title: 'Smartfon Samsung Galaxy S25 256GB', ean: '8806095851234' },
      SAMPLE_CATALOG
    );
    expect(res.outcome).toBe('AUTO_MATCHED');
    expect(res.method).toBe('EAN_EXACT');
    expect(res.productId).toBe('prd-s25-256');
  });

  it('routes bundles to MANUAL_REVIEW even when EAN matches', () => {
    const res = matchIncomingProduct(
      { title: 'Samsung Galaxy S25 256GB + Etui Zestaw Promocyjny', ean: '8806095851234' },
      SAMPLE_CATALOG
    );
    expect(res.outcome).toBe('MANUAL_REVIEW');
    expect(res.suggestedProductId).toBe('prd-s25-256');
  });

  it('prevents auto-merging conflicting storage capacities (512GB vs 256GB)', () => {
    const res = matchIncomingProduct(
      { title: 'Samsung Galaxy S25 5G 12/512GB Navy', brand: 'Samsung', model: 'SM-S931B/DS' },
      SAMPLE_CATALOG
    );
    expect(res.outcome).toBe('MANUAL_REVIEW');
  });

  it('creates a new product when completely unrelated', () => {
    const res = matchIncomingProduct(
      { title: ' Rower górski Kross Level 6.0 29 cali', brand: 'Kross', ean: '5901112223334' },
      SAMPLE_CATALOG
    );
    expect(res.outcome).toBe('CREATE_NEW');
  });
});
