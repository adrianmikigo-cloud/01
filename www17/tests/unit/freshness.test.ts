import { describe, it, expect } from 'vitest';
import {
  evaluateOfferFreshness,
  computeTotalOfferCost
} from '@backend/modules/pricing/freshness';

describe('Price Freshness & Total Cost Engine (CZĘŚĆ 6 & 12)', () => {
  const now = new Date('2026-11-29T12:00:00Z').getTime();

  it('marks offers updated within 6 hours as FRESH and eligible for ranking', () => {
    const res = evaluateOfferFreshness(
      { status: 'ACTIVE', stockStatus: 'AVAILABLE', lastUpdatedAt: '2026-11-29T09:30:00Z' },
      now
    );
    expect(res.state).toBe('FRESH');
    expect(res.eligibleForCurrentRanking).toBe(true);
  });

  it('marks offers >24h old as STALE and excludes them from current lowest price', () => {
    const res = evaluateOfferFreshness(
      { status: 'ACTIVE', stockStatus: 'AVAILABLE', lastUpdatedAt: '2026-11-27T10:00:00Z' },
      now
    );
    expect(res.state).toBe('STALE');
    expect(res.eligibleForCurrentRanking).toBe(false);
  });

  it('marks removed offers as REMOVED_FROM_SOURCE', () => {
    const res = evaluateOfferFreshness(
      { status: 'REMOVED', stockStatus: 'REMOVED_FROM_SOURCE', lastUpdatedAt: '2026-11-29T11:00:00Z' },
      now
    );
    expect(res.state).toBe('REMOVED_FROM_SOURCE');
    expect(res.eligibleForCurrentRanking).toBe(false);
  });

  it('computes total cost accurately with and without shipping price', () => {
    expect(computeTotalOfferCost(3649, 14.99)).toEqual({
      totalCost: 3663.99,
      shippingKnown: true
    });
    expect(computeTotalOfferCost(3649, null)).toEqual({
      totalCost: 3649,
      shippingKnown: false
    });
  });
});
