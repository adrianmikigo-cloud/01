export type OfferFreshnessState =
  | 'FRESH'
  | 'NEEDS_REFRESH'
  | 'STALE'
  | 'UNAVAILABLE'
  | 'REMOVED_FROM_SOURCE';

export interface FreshnessEvaluation {
  state: OfferFreshnessState;
  labelPl: string;
  ageHours: number;
  eligibleForCurrentRanking: boolean;
}

const SIX_HOURS_MS = 6 * 60 * 60 * 1000;
const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

export function evaluateOfferFreshness(
  input: {
    status: string;
    stockStatus: string;
    lastUpdatedAt: Date | string;
  },
  nowMs: number = Date.now()
): FreshnessEvaluation {
  const updatedMs = new Date(input.lastUpdatedAt).getTime();
  const ageHours = Math.max(0, Math.round(((nowMs - updatedMs) / 3_600_000) * 10) / 10);

  if (input.status === 'REMOVED' || input.stockStatus === 'REMOVED_FROM_SOURCE') {
    return {
      state: 'REMOVED_FROM_SOURCE',
      labelPl: 'Oferta usunięta ze źródła',
      ageHours,
      eligibleForCurrentRanking: false
    };
  }

  if (
    input.status === 'UNAVAILABLE' ||
    input.stockStatus === 'OUT_OF_STOCK' ||
    input.stockStatus === 'UNAVAILABLE'
  ) {
    return {
      state: 'UNAVAILABLE',
      labelPl: 'Oferta niedostępna',
      ageHours,
      eligibleForCurrentRanking: false
    };
  }

  const elapsedMs = nowMs - updatedMs;
  if (input.status === 'STALE' || elapsedMs > TWENTY_FOUR_HOURS_MS) {
    return {
      state: 'STALE',
      labelPl: 'Oferta nieaktualna (>24h)',
      ageHours,
      eligibleForCurrentRanking: false
    };
  }

  if (elapsedMs > SIX_HOURS_MS) {
    return {
      state: 'NEEDS_REFRESH',
      labelPl: 'Wymaga odświeżenia (6–24h)',
      ageHours,
      eligibleForCurrentRanking: true
    };
  }

  return {
    state: 'FRESH',
    labelPl: 'Świeża oferta (<6h)',
    ageHours,
    eligibleForCurrentRanking: true
  };
}

export function computeTotalOfferCost(price: number, shippingPrice: number | null | undefined): {
  totalCost: number;
  shippingKnown: boolean;
} {
  if (shippingPrice === null || shippingPrice === undefined || Number.isNaN(Number(shippingPrice))) {
    return { totalCost: Number(price.toFixed(2)), shippingKnown: false };
  }
  return {
    totalCost: Number((Number(price) + Number(shippingPrice)).toFixed(2)),
    shippingKnown: true
  };
}
