import crypto from 'node:crypto';
import { getDb, type DatabaseClient } from '../common/db';
import { parseXmlFeed } from '../integrations/feeds/xmlFeedParser';
import { parseCsvFeed } from '../integrations/feeds/csvFeedParser';
import { parseJsonFeed } from '../integrations/feeds/jsonFeedParser';
import { validateAndNormalizeFeedItem } from '../integrations/common/normalizer';
import {
  matchIncomingProduct,
  normalizeText,
  type ExistingCatalogProduct
} from '../modules/matching/productMatcher';

export interface RunFeedImportInput {
  feedSourceId: string;
  storeId: string;
  format: 'XML' | 'CSV' | 'JSON';
  rawContent: string;
  force?: boolean;
  fullSnapshot?: boolean;
}

export interface FeedImportReport {
  importId: string;
  status: 'SUCCESS' | 'PARTIAL_ERRORS' | 'SKIPPED_UNCHANGED' | 'FAILED';
  importedCount: number;
  updatedCount: number;
  skippedCount: number;
  errorCount: number;
  manualReviewCount: number;
  removedOffersCount: number;
  triggeredAlertsCount: number;
  errors: string[];
}

function slugify(text: string): string {
  return normalizeText(text).replace(/\s+/g, '-').slice(0, 76);
}

async function loadCatalogForMatching(db: DatabaseClient): Promise<ExistingCatalogProduct[]> {
  const prods = await db.query<{
    id: string;
    name: string;
    model: string | null;
    condition: 'NEW' | 'REFURBISHED' | 'USED';
    brand_name: string;
  }>(`
    SELECT p.id, p.name, p.model, p.condition, b.name AS brand_name
    FROM products p
    JOIN brands b ON b.id = p.brand_id
    WHERE p.status = 'ACTIVE';
  `);

  const ids = await db.query<{
    product_id: string;
    identifier_type: string;
    identifier_value: string;
  }>('SELECT product_id, identifier_type, identifier_value FROM product_identifiers;');

  const idMap = new Map<string, { eans: string[]; mpns: string[] }>();
  for (const row of ids.rows) {
    const bucket = idMap.get(row.product_id) || { eans: [], mpns: [] };
    if (row.identifier_type === 'EAN' || row.identifier_type === 'GTIN') {
      bucket.eans.push(row.identifier_value);
    } else if (row.identifier_type === 'MPN') {
      bucket.mpns.push(row.identifier_value);
    }
    idMap.set(row.product_id, bucket);
  }

  return prods.rows.map((p) => ({
    id: p.id,
    name: p.name,
    brandName: p.brand_name,
    model: p.model,
    condition: p.condition,
    eans: idMap.get(p.id)?.eans || [],
    mpns: idMap.get(p.id)?.mpns || []
  }));
}

export async function executeFeedImportPipeline(
  input: RunFeedImportInput
): Promise<FeedImportReport> {
  const db = await getDb();
  const importId = `imp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const nowIso = new Date().toISOString();
  const contentHash = crypto.createHash('sha256').update(input.rawContent).digest('hex');

  // Check if feed content is identical to last successful import (avoid redundant reprocessing)
  const srcRes = await db.query<{ content_hash: string | null }>(
    'SELECT content_hash FROM feed_sources WHERE id = $1;',
    [input.feedSourceId]
  );

  if (!input.force && srcRes.rows[0]?.content_hash === contentHash) {
    await db.query('UPDATE feed_sources SET last_checked_at = $1 WHERE id = $2;', [
      nowIso,
      input.feedSourceId
    ]);
    await db.query(
      `INSERT INTO feed_imports (id, feed_source_id, started_at, finished_at, imported_count, updated_count, skipped_count, error_count, status, error_log)
       VALUES ($1, $2, $3, $3, 0, 0, 1, 0, 'SKIPPED_UNCHANGED', 'Suma kontrolna SHA-256 feedu bez zmian — pominięto duplikat.')`,
      [importId, input.feedSourceId, nowIso]
    );
    return {
      importId,
      status: 'SKIPPED_UNCHANGED',
      importedCount: 0,
      updatedCount: 0,
      skippedCount: 1,
      errorCount: 0,
      manualReviewCount: 0,
      removedOffersCount: 0,
      triggeredAlertsCount: 0,
      errors: []
    };
  }

  let rawItems;
  try {
    if (input.format === 'XML') rawItems = parseXmlFeed(input.rawContent);
    else if (input.format === 'CSV') rawItems = parseCsvFeed(input.rawContent);
    else rawItems = parseJsonFeed(input.rawContent);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Nieprawidłowy format pliku źródłowego.';
    await db.query(
      `INSERT INTO feed_imports (id, feed_source_id, started_at, finished_at, status, error_count, error_log)
       VALUES ($1, $2, $3, $3, 'FAILED', 1, $4);`,
      [importId, input.feedSourceId, nowIso, msg]
    );
    return {
      importId,
      status: 'FAILED',
      importedCount: 0,
      updatedCount: 0,
      skippedCount: 0,
      errorCount: 1,
      manualReviewCount: 0,
      removedOffersCount: 0,
      triggeredAlertsCount: 0,
      errors: [msg]
    };
  }

  const catalog = await loadCatalogForMatching(db);
  const catMappingsRes = await db.query<{ source_category: string; category_id: string }>(
    'SELECT source_category, category_id FROM category_source_mappings;'
  );
  const catMap = new Map(
    catMappingsRes.rows.map((r) => [r.source_category.toLowerCase(), r.category_id])
  );
  const allCatsRes = await db.query<{ id: string; name: string; slug: string }>(
    'SELECT id, name, slug FROM categories;'
  );

  let importedCount = 0;
  let updatedCount = 0;
  let skippedCount = 0;
  let errorCount = 0;
  let manualReviewCount = 0;
  let triggeredAlertsCount = 0;
  const errors: string[] = [];
  const seenExternalIds = new Set<string>();

  for (const raw of rawItems) {
    const validated = validateAndNormalizeFeedItem(raw);
    if (!validated.ok) {
      errorCount += 1;
      errors.push(validated.error);
      continue;
    }

    const item = validated.data;
    seenExternalIds.add(item.externalProductId);

    const decision = matchIncomingProduct(
      {
        title: item.title,
        brand: item.brand,
        model: item.model,
        ean: item.ean,
        mpn: item.mpn,
        condition: item.condition
      },
      catalog
    );

    if (decision.outcome === 'MANUAL_REVIEW') {
      manualReviewCount += 1;
      skippedCount += 1;
      await db.query(
        `INSERT INTO product_match_queue (
          id, store_id, external_product_id, raw_title, raw_brand, raw_ean, raw_mpn, raw_price,
          suggested_product_id, match_method, confidence, payload, status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::jsonb, 'PENDING');`,
        [
          `mq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          input.storeId,
          item.externalProductId,
          item.title,
          item.brand,
          item.ean,
          item.mpn,
          item.pricePln,
          decision.suggestedProductId,
          decision.method,
          decision.confidence,
          JSON.stringify({ reason: decision.reason, productUrl: item.productUrl })
        ]
      );
      continue;
    }

    let targetProductId = decision.productId;

    if (!targetProductId) {
      // Resolve brand
      const brandSlug = slugify(item.brand) || 'inna-marka';
      let brandRes = await db.query<{ id: string }>('SELECT id FROM brands WHERE slug = $1;', [
        brandSlug
      ]);
      let brandId = brandRes.rows[0]?.id;
      if (!brandId) {
        brandId = `brd-${brandSlug.slice(0, 24)}-${Math.random().toString(36).slice(2, 5)}`;
        await db.query('INSERT INTO brands (id, name, slug) VALUES ($1, $2, $3);', [
          brandId,
          item.brand,
          brandSlug
        ]);
      }

      // Resolve mapped category
      const srcLower = item.sourceCategory.toLowerCase();
      let categoryId = catMap.get(srcLower);
      if (!categoryId) {
        const directCat = allCatsRes.rows.find(
          (c) => c.name.toLowerCase() === srcLower || c.slug === slugify(item.sourceCategory)
        );
        categoryId = directCat?.id || 'cat-pozostale';
      }

      const prodId = `prd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const prodSlug = `${slugify(item.title)}-${Math.random().toString(36).slice(2, 5)}`;
      await db.query(
        `INSERT INTO products (
          id, name, slug, model, brand_id, description, category_id, image_url, condition, is_demo, status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, TRUE, 'ACTIVE');`,
        [
          prodId,
          item.title,
          prodSlug,
          item.model,
          brandId,
          `Produkt zaimportowany z feedu (${item.sourceCategory}) [DEMO].`,
          categoryId,
          item.imageUrl,
          item.condition
        ]
      );

      if (item.ean) {
        await db.query(
          `INSERT INTO product_identifiers (id, product_id, identifier_type, identifier_value)
           VALUES ($1, $2, 'EAN', $3) ON CONFLICT DO NOTHING;`,
          [`id-ean-${prodId}`, prodId, item.ean]
        );
      }
      if (item.mpn) {
        await db.query(
          `INSERT INTO product_identifiers (id, product_id, identifier_type, identifier_value)
           VALUES ($1, $2, 'MPN', $3) ON CONFLICT DO NOTHING;`,
          [`id-mpn-${prodId}`, prodId, item.mpn]
        );
      }

      targetProductId = prodId;
      catalog.push({
        id: prodId,
        name: item.title,
        brandName: item.brand,
        model: item.model,
        condition: item.condition,
        eans: item.ean ? [item.ean] : [],
        mpns: item.mpn ? [item.mpn] : []
      });
    }

    // Upsert Offer
    const existingOffer = await db.query<{ id: string; price: string }>(
      'SELECT id, price::text FROM offers WHERE store_id = $1 AND external_product_id = $2;',
      [input.storeId, item.externalProductId]
    );

    const offerStatus = item.stockStatus === 'OUT_OF_STOCK' ? 'UNAVAILABLE' : 'ACTIVE';

    if (existingOffer.rows[0]) {
      const offerId = existingOffer.rows[0].id;
      const oldPrice = Number(existingOffer.rows[0].price);
      const priceChanged = Math.abs(oldPrice - item.pricePln) >= 0.01;

      await db.query(
        `UPDATE offers SET
          product_id = $1,
          feed_source_id = $2,
          product_url = $3,
          affiliate_url = $4,
          previous_price = CASE WHEN $5::boolean THEN price ELSE previous_price END,
          price = $6,
          shipping_price = $7,
          availability = $8,
          stock_status = $9,
          match_method = $10,
          match_confidence = $11,
          fetched_at = $12,
          last_seen_at = $12,
          last_updated_at = $12,
          status = $13
         WHERE id = $14;`,
        [
          targetProductId,
          input.feedSourceId,
          item.productUrl,
          item.affiliateUrl,
          priceChanged,
          item.pricePln,
          item.shippingPrice,
          item.availability,
          item.stockStatus,
          decision.method,
          decision.confidence || 1.0,
          nowIso,
          offerStatus,
          offerId
        ]
      );
      updatedCount += 1;

      if (priceChanged) {
        await db.query(
          `INSERT INTO price_history (id, offer_id, price, shipping_price, currency, recorded_at)
           VALUES ($1, $2, $3, $4, 'PLN', $5);`,
          [
            `ph-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            offerId,
            item.pricePln,
            item.shippingPrice,
            nowIso
          ]
        );
      }
    } else {
      const offerId = `off-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      await db.query(
        `INSERT INTO offers (
          id, product_id, store_id, feed_source_id, external_product_id,
          product_url, affiliate_url, price, currency, shipping_price,
          availability, stock_status, match_method, match_confidence,
          fetched_at, last_seen_at, last_updated_at, status
        ) VALUES (
          $1, $2, $3, $4, $5,
          $6, $7, $8, 'PLN', $9,
          $10, $11, $12, $13,
          $14, $14, $14, $15
        );`,
        [
          offerId,
          targetProductId,
          input.storeId,
          input.feedSourceId,
          item.externalProductId,
          item.productUrl,
          item.affiliateUrl,
          item.pricePln,
          item.shippingPrice,
          item.availability,
          item.stockStatus,
          decision.method === 'NO_MATCH' ? 'NEW_PRODUCT' : decision.method,
          decision.confidence || 1.0,
          nowIso,
          offerStatus
        ]
      );
      importedCount += 1;

      await db.query(
        `INSERT INTO price_history (id, offer_id, price, shipping_price, currency, recorded_at)
         VALUES ($1, $2, $3, $4, 'PLN', $5);`,
        [
          `ph-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          offerId,
          item.pricePln,
          item.shippingPrice,
          nowIso
        ]
      );
    }

    // Trigger active PRICE_ALERTS when fresh price <= target_price
    if (offerStatus === 'ACTIVE') {
      const alertTrig = await db.query<{ id: string }>(
        `UPDATE price_alerts
         SET triggered_at = $1, is_active = FALSE
         WHERE product_id = $2 AND is_active = TRUE AND target_price >= $3
         RETURNING id;`,
        [nowIso, targetProductId, item.pricePln]
      );
      triggeredAlertsCount += alertTrig.rows.length;
    }
  }

  // Detect disappeared offers when processing a full feed snapshot (preserve price_history!)
  let removedOffersCount = 0;
  if (input.fullSnapshot && seenExternalIds.size > 0) {
    const existingForFeed = await db.query<{ id: string; external_product_id: string }>(
      `SELECT id, external_product_id FROM offers
       WHERE feed_source_id = $1 AND status != 'REMOVED';`,
      [input.feedSourceId]
    );
    for (const row of existingForFeed.rows) {
      if (!seenExternalIds.has(row.external_product_id)) {
        await db.query(
          `UPDATE offers SET status = 'REMOVED', stock_status = 'REMOVED_FROM_SOURCE', last_updated_at = $1 WHERE id = $2;`,
          [nowIso, row.id]
        );
        removedOffersCount += 1;
      }
    }
  }

  const finalStatus = errorCount > 0 ? 'PARTIAL_ERRORS' : 'SUCCESS';
  await db.query(
    `UPDATE feed_sources SET content_hash = $1, last_checked_at = $2, last_success_at = $2, status = 'ACTIVE' WHERE id = $3;`,
    [contentHash, nowIso, input.feedSourceId]
  );

  await db.query(
    `INSERT INTO feed_imports (
      id, feed_source_id, started_at, finished_at, imported_count, updated_count, skipped_count, error_count, status, error_log
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10);`,
    [
      importId,
      input.feedSourceId,
      nowIso,
      new Date().toISOString(),
      importedCount,
      updatedCount,
      skippedCount,
      errorCount,
      finalStatus,
      errors.length > 0 ? errors.join('\n') : null
    ]
  );

  return {
    importId,
    status: finalStatus,
    importedCount,
    updatedCount,
    skippedCount,
    errorCount,
    manualReviewCount,
    removedOffersCount,
    triggeredAlertsCount,
    errors
  };
}
