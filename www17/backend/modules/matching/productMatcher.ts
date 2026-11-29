export interface ExistingCatalogProduct {
  id: string;
  name: string;
  brandName: string;
  model: string | null;
  condition: 'NEW' | 'REFURBISHED' | 'USED';
  eans: string[];
  mpns: string[];
}

export interface IncomingFeedProduct {
  title: string;
  brand?: string | null;
  model?: string | null;
  ean?: string | null;
  mpn?: string | null;
  condition?: 'NEW' | 'REFURBISHED' | 'USED';
}

export interface MatchDecision {
  outcome: 'AUTO_MATCHED' | 'MANUAL_REVIEW' | 'CREATE_NEW';
  productId: string | null;
  suggestedProductId: string | null;
  method:
    | 'EAN_EXACT'
    | 'MPN_EXACT'
    | 'BRAND_MODEL'
    | 'NAME_PARAMETERS'
    | 'CONDITION_OR_BUNDLE_GUARD'
    | 'TEXT_SUGGESTION'
    | 'NO_MATCH';
  confidence: number;
  reason: string;
}

const BUNDLE_REGEX = /\b(zestaw|bundle|pakiet|multipack|2-pack|3-pack|\+\s*etui|\+\s*folia|gratis)\b/i;
const USED_REGEX = /\b(używany|uzywany|outlet|powystawowy|odnowiony|refurbished|zwrot)\b/i;
const CAPACITY_REGEX = /\b(\d{2,4}\s?(?:gb|tb|ml|l|cali|mm|ah))\b/gi;

export function normalizeText(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ł/g, 'l')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function cleanIdentifier(val?: string | null): string {
  if (!val) return '';
  return String(val).replace(/[^a-zA-Z0-9-]/g, '').toUpperCase();
}

function extractCapacityTokens(text: string): string[] {
  const matches = text.toLowerCase().match(CAPACITY_REGEX) || [];
  return matches.map((m) => m.replace(/\s+/g, '')).sort();
}

function capacitiesConflict(titleA: string, titleB: string): boolean {
  const capA = extractCapacityTokens(titleA);
  const capB = extractCapacityTokens(titleB);
  if (capA.length === 0 || capB.length === 0) return false;
  return capA.some((token) => !capB.includes(token));
}

function detectEffectiveCondition(item: IncomingFeedProduct): 'NEW' | 'REFURBISHED' | 'USED' {
  if (item.condition && item.condition !== 'NEW') return item.condition;
  if (USED_REGEX.test(item.title)) return 'USED';
  return 'NEW';
}

function tokenJaccardSimilarity(a: string, b: string): number {
  const setA = new Set(normalizeText(a).split(' ').filter((w) => w.length > 1));
  const setB = new Set(normalizeText(b).split(' ').filter((w) => w.length > 1));
  if (setA.size === 0 || setB.size === 0) return 0;
  let intersection = 0;
  for (const tok of setA) {
    if (setB.has(tok)) intersection += 1;
  }
  return intersection / (setA.size + setB.size - intersection);
}

export function matchIncomingProduct(
  incoming: IncomingFeedProduct,
  catalog: ExistingCatalogProduct[]
): MatchDecision {
  const isBundle = BUNDLE_REGEX.test(incoming.title);
  const incomingCondition = detectEffectiveCondition(incoming);
  const ean = cleanIdentifier(incoming.ean).replace(/-/g, '');
  const mpn = cleanIdentifier(incoming.mpn);

  // 1. Tier 1: EAN / GTIN Exact Match
  if (ean && ean.length >= 8) {
    const byEan = catalog.find((p) =>
      p.eans.some((e) => cleanIdentifier(e).replace(/-/g, '') === ean)
    );
    if (byEan) {
      if (isBundle || byEan.condition !== incomingCondition) {
        return {
          outcome: 'MANUAL_REVIEW',
          productId: null,
          suggestedProductId: byEan.id,
          method: 'CONDITION_OR_BUNDLE_GUARD',
          confidence: 0.72,
          reason: isBundle
            ? 'Zgodny kod EAN, lecz tytuł wskazuje na zestaw/pakiet — skierowano do ręcznej weryfikacji.'
            : 'Zgodny kod EAN, lecz wykryto inny stan produktu (Outlet/Używany vs Nowy).'
        };
      }
      return {
        outcome: 'AUTO_MATCHED',
        productId: byEan.id,
        suggestedProductId: byEan.id,
        method: 'EAN_EXACT',
        confidence: 1.0,
        reason: `Dokładna zgodność kodu EAN/GTIN (${ean}).`
      };
    }
  }

  // 2. Tier 2: MPN Manufacturer Part Number Match
  if (mpn && mpn.length >= 4) {
    const byMpn = catalog.find((p) => p.mpns.some((m) => cleanIdentifier(m) === mpn));
    if (byMpn) {
      if (isBundle || byMpn.condition !== incomingCondition || capacitiesConflict(incoming.title, byMpn.name)) {
        return {
          outcome: 'MANUAL_REVIEW',
          productId: null,
          suggestedProductId: byMpn.id,
          method: 'CONDITION_OR_BUNDLE_GUARD',
          confidence: 0.7,
          reason: 'Zgodny kod MPN, ale wykryto różnicę wariantu/zestawu/stanu — wymaga akceptacji.'
        };
      }
      return {
        outcome: 'AUTO_MATCHED',
        productId: byMpn.id,
        suggestedProductId: byMpn.id,
        method: 'MPN_EXACT',
        confidence: 0.97,
        reason: `Dokładna zgodność kodu producenta MPN (${mpn}).`
      };
    }
  }

  // 3. Tier 3: Brand + Model + Non-Conflicting Variant
  const normBrand = normalizeText(incoming.brand || '');
  const normModel = normalizeText(incoming.model || '');
  if (normBrand && normModel && normModel.length >= 3) {
    const byBrandModel = catalog.find((p) => {
      if (normalizeText(p.brandName) !== normBrand) return false;
      const catModel = normalizeText(p.model || '');
      return catModel === normModel || normalizeText(p.name).includes(normModel);
    });

    if (byBrandModel) {
      if (
        isBundle ||
        byBrandModel.condition !== incomingCondition ||
        capacitiesConflict(incoming.title, byBrandModel.name)
      ) {
        return {
          outcome: 'MANUAL_REVIEW',
          productId: null,
          suggestedProductId: byBrandModel.id,
          method: 'TEXT_SUGGESTION',
          confidence: 0.68,
          reason: 'Zgodna marka i model, lecz niezgodna pojemność/wariant lub zestaw — do weryfikacji.'
        };
      }
      return {
        outcome: 'AUTO_MATCHED',
        productId: byBrandModel.id,
        suggestedProductId: byBrandModel.id,
        method: 'BRAND_MODEL',
        confidence: 0.91,
        reason: 'Zgodność marki, modelu i kluczowych wariantów.'
      };
    }
  }

  // 4 & 5. Tier 4 (Name + Parameters >= 0.82) vs Tier 5 (Suggestion 0.45..0.81 -> Manual Review)
  let bestCandidate: ExistingCatalogProduct | null = null;
  let bestScore = 0;

  for (const prod of catalog) {
    const score = tokenJaccardSimilarity(incoming.title, prod.name);
    if (score > bestScore) {
      bestScore = score;
      bestCandidate = prod;
    }
  }

  if (bestCandidate && bestScore >= 0.82) {
    if (!isBundle && bestCandidate.condition === incomingCondition && !capacitiesConflict(incoming.title, bestCandidate.name)) {
      return {
        outcome: 'AUTO_MATCHED',
        productId: bestCandidate.id,
        suggestedProductId: bestCandidate.id,
        method: 'NAME_PARAMETERS',
        confidence: Number(Math.min(0.89, bestScore).toFixed(3)),
        reason: 'Wysoka zgodność pełnej nazwy i parametrów wariantowych.'
      };
    }
  }

  if (bestCandidate && bestScore >= 0.42) {
    return {
      outcome: 'MANUAL_REVIEW',
      productId: null,
      suggestedProductId: bestCandidate.id,
      method: 'TEXT_SUGGESTION',
      confidence: Number(bestScore.toFixed(3)),
      reason: 'Częściowe podobieństwo tekstowe — wstrzymano auto-łączenie do weryfikacji administratora.'
    };
  }

  return {
    outcome: 'CREATE_NEW',
    productId: null,
    suggestedProductId: null,
    method: 'NO_MATCH',
    confidence: 0,
    reason: 'Brak odpowiednika w katalogu — utworzenie nowej karty produktu.'
  };
}
