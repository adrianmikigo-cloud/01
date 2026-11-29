import { getDb } from '../../common/db';
import { getIntegrationCredentialsReport } from '../../config/env';
import { getAffiliateAnalyticsReport } from '../affiliate/affiliateService';
import { normalizeText } from '../matching/productMatcher';

export async function recordAdminAudit(
  adminId: string,
  action: string,
  entityType: string,
  entityId: string,
  details?: string
) {
  const db = await getDb();
  await db.query(
    `INSERT INTO admin_audit_logs (id, admin_id, action, entity_type, entity_id, details)
     VALUES ($1, $2, $3, $4, $5, $6);`,
    [
      `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      adminId,
      action,
      entityType,
      entityId,
      details || null
    ]
  );
}

export async function getAdminFullSnapshot() {
  const db = await getDb();

  const [
    countsRes,
    productsRes,
    storesRes,
    feedsRes,
    importsRes,
    matchQueueRes,
    categoriesRes,
    mappingsRes,
    usersRes,
    alertsRes,
    auditRes,
    reportsRes,
    affiliateStats
  ] = await Promise.all([
    db.query<{
      products: string;
      offers: string;
      stores: string;
      active_feeds: string;
      import_errors: string;
    }>(`
      SELECT
        (SELECT COUNT(*)::text FROM products WHERE status = 'ACTIVE') AS products,
        (SELECT COUNT(*)::text FROM offers WHERE status = 'ACTIVE') AS offers,
        (SELECT COUNT(*)::text FROM stores WHERE status = 'ACTIVE') AS stores,
        (SELECT COUNT(*)::text FROM feed_sources WHERE status = 'ACTIVE') AS active_feeds,
        (SELECT COALESCE(SUM(error_count), 0)::text FROM feed_imports) AS import_errors;
    `),
    db.query(`
      SELECT p.id, p.name, p.slug, p.model, p.status, p.is_demo,
             b.name AS brand_name, c.name AS category_name,
             (SELECT COUNT(*)::int FROM offers o WHERE o.product_id = p.id) AS offer_count
      FROM products p
      JOIN brands b ON b.id = p.brand_id
      JOIN categories c ON c.id = p.category_id
      ORDER BY p.created_at DESC;
    `),
    db.query(`
      SELECT s.*,
        (SELECT COUNT(*)::int FROM offers o WHERE o.store_id = s.id) AS offer_count
      FROM stores s
      ORDER BY s.created_at DESC;
    `),
    db.query(`
      SELECT fs.*, s.name AS store_name, an.name AS network_name
      FROM feed_sources fs
      JOIN stores s ON s.id = fs.store_id
      LEFT JOIN affiliate_networks an ON an.id = fs.network_id
      ORDER BY fs.name ASC;
    `),
    db.query(`
      SELECT fi.*, fs.name AS feed_name
      FROM feed_imports fi
      JOIN feed_sources fs ON fs.id = fi.feed_source_id
      ORDER BY fi.started_at DESC
      LIMIT 20;
    `),
    db.query(`
      SELECT mq.*, s.name AS store_name, p.name AS suggested_product_name
      FROM product_match_queue mq
      JOIN stores s ON s.id = mq.store_id
      LEFT JOIN products p ON p.id = mq.suggested_product_id
      WHERE mq.status = 'PENDING'
      ORDER BY mq.created_at DESC;
    `),
    db.query(`
      SELECT c.id, c.parent_id, c.name, c.slug, c.seo_title,
             p.name AS parent_name
      FROM categories c
      LEFT JOIN categories p ON p.id = c.parent_id
      ORDER BY c.sort_order ASC, c.name ASC;
    `),
    db.query(`
      SELECT csm.id, csm.source_category, c.name AS target_category_name
      FROM category_source_mappings csm
      JOIN categories c ON c.id = csm.category_id
      ORDER BY csm.source_category ASC;
    `),
    db.query(`
      SELECT id, email, role, created_at::text
      FROM users
      ORDER BY created_at DESC;
    `),
    db.query(`
      SELECT pa.id, pa.email, pa.target_price::text, pa.is_active, pa.triggered_at::text,
             p.name AS product_name
      FROM price_alerts pa
      JOIN products p ON p.id = pa.product_id
      ORDER BY pa.created_at DESC
      LIMIT 25;
    `),
    db.query(`
      SELECT a.id, a.action, a.entity_type, a.entity_id, a.details, a.created_at::text, u.email AS admin_email
      FROM admin_audit_logs a
      JOIN users u ON u.id = a.admin_id
      ORDER BY a.created_at DESC
      LIMIT 25;
    `),
    db.query(`
      SELECT r.id, r.reason, r.reporter_email, r.status, r.created_at::text, o.id AS offer_id, s.name AS store_name
      FROM offer_reports r
      JOIN offers o ON o.id = r.offer_id
      JOIN stores s ON s.id = o.store_id
      ORDER BY r.created_at DESC
      LIMIT 20;
    `),
    getAffiliateAnalyticsReport()
  ]);

  const c = countsRes.rows[0];

  return {
    dbDriver: db.driverName,
    kpis: {
      productsCount: Number(c?.products || 0),
      offersCount: Number(c?.offers || 0),
      storesCount: Number(c?.stores || 0),
      activeFeedsCount: Number(c?.active_feeds || 0),
      importErrorsCount: Number(c?.import_errors || 0),
      clicksCount: affiliateStats.totalClicks,
      conversionsCount: affiliateStats.totalConversions,
      approvedRevenuePln: affiliateStats.approvedCommissionPln
    },
    integrations: getIntegrationCredentialsReport(),
    affiliateStats,
    products: productsRes.rows,
    stores: storesRes.rows,
    feeds: feedsRes.rows,
    imports: importsRes.rows,
    matchQueue: matchQueueRes.rows,
    categories: categoriesRes.rows,
    categoryMappings: mappingsRes.rows,
    users: usersRes.rows,
    alerts: alertsRes.rows,
    offerReports: reportsRes.rows,
    auditLogs: auditRes.rows
  };
}

// Merge duplicate product B into primary product A (moves all offers & identifiers cleanly)
export async function mergeDuplicateProducts(
  adminId: string,
  primaryProductId: string,
  duplicateProductId: string
) {
  if (primaryProductId === duplicateProductId) {
    throw new Error('Wybierz dwa różne produkty do scalenia.');
  }
  const db = await getDb();
  await db.query('UPDATE offers SET product_id = $1 WHERE product_id = $2;', [
    primaryProductId,
    duplicateProductId
  ]);
  await db.query('UPDATE price_alerts SET product_id = $1 WHERE product_id = $2;', [
    primaryProductId,
    duplicateProductId
  ]);
  await db.query("UPDATE products SET status = 'ARCHIVED', updated_at = NOW() WHERE id = $1;", [
    duplicateProductId
  ]);
  await recordAdminAudit(
    adminId,
    'MERGE_PRODUCTS',
    'PRODUCT',
    primaryProductId,
    `Scalono zduplikowany produkt ${duplicateProductId} do ${primaryProductId}.`
  );
}

export async function resolveMatchQueueItem(
  adminId: string,
  queueId: string,
  decision: 'APPROVE' | 'REJECT'
) {
  const db = await getDb();
  const qRes = await db.query<{
    id: string;
    store_id: string;
    external_product_id: string;
    raw_title: string;
    raw_price: string;
    suggested_product_id: string | null;
  }>('SELECT * FROM product_match_queue WHERE id = $1 LIMIT 1;', [queueId]);

  const item = qRes.rows[0];
  if (!item) throw new Error('Nie znaleziono rekordu w kolejce dopasowań.');

  if (decision === 'APPROVE' && item.suggested_product_id) {
    const offerId = `off-mq-${Date.now()}`;
    const storeRes = await db.query<{ website_url: string }>(
      'SELECT website_url FROM stores WHERE id = $1;',
      [item.store_id]
    );
    const baseUrl = storeRes.rows[0]?.website_url || 'https://demo.priceradar.pl';
    const url = `${baseUrl}/p/${encodeURIComponent(item.external_product_id)}`;

    await db.query(
      `INSERT INTO offers (
        id, product_id, store_id, external_product_id, product_url, affiliate_url,
        price, currency, shipping_price, availability, stock_status, match_method, match_confidence, status
      ) VALUES ($1, $2, $3, $4, $5, $5, $6, 'PLN', 0, 'Zweryfikowano ręcznie', 'AVAILABLE', 'MANUAL_ADMIN', 1.0, 'ACTIVE')
      ON CONFLICT (store_id, external_product_id) DO UPDATE SET product_id = EXCLUDED.product_id, price = EXCLUDED.price, status = 'ACTIVE';`,
      [offerId, item.suggested_product_id, item.store_id, item.external_product_id, url, Number(item.raw_price)]
    );

    await db.query(
      `INSERT INTO price_history (id, offer_id, price, shipping_price, currency)
       SELECT $1, id, $2, 0, 'PLN' FROM offers WHERE store_id = $3 AND external_product_id = $4;`,
      [`ph-mq-${Date.now()}`, Number(item.raw_price), item.store_id, item.external_product_id]
    );
  }

  await db.query('UPDATE product_match_queue SET status = $1 WHERE id = $2;', [
    decision === 'APPROVE' ? 'APPROVED' : 'REJECTED',
    queueId
  ]);

  await recordAdminAudit(
    adminId,
    `MATCH_${decision}`,
    'MATCH_QUEUE',
    queueId,
    `${decision === 'APPROVE' ? 'Zatwierdzono' : 'Odrzucono'} sugestię dopasowania: ${item.raw_title}`
  );
}

export async function createAdminStore(
  adminId: string,
  input: { name: string; websiteUrl: string; rating?: number }
) {
  const db = await getDb();
  const slug = `${normalizeText(input.name).replace(/\s+/g, '-')}-${Math.random().toString(36).slice(2, 5)}`;
  const id = `str-${Date.now()}`;
  await db.query(
    `INSERT INTO stores (id, name, slug, website_url, rating, is_demo, status)
     VALUES ($1, $2, $3, $4, $5, TRUE, 'ACTIVE');`,
    [id, input.name.trim(), slug, input.websiteUrl.trim(), input.rating ?? 4.8]
  );
  await recordAdminAudit(adminId, 'CREATE_STORE', 'STORE', id, `Dodano sklep: ${input.name}`);
  return { id, slug };
}

export async function createAdminCategory(
  adminId: string,
  input: { name: string; parentId?: string | null; seoTitle?: string; description?: string }
) {
  const db = await getDb();
  const slug = normalizeText(input.name).replace(/\s+/g, '-');
  const id = `cat-${slug}-${Math.random().toString(36).slice(2, 5)}`;
  await db.query(
    `INSERT INTO categories (id, parent_id, name, slug, description, seo_title, sort_order)
     VALUES ($1, $2, $3, $4, $5, $6, 50);`,
    [
      id,
      input.parentId || null,
      input.name.trim(),
      slug,
      input.description || null,
      input.seoTitle || `${input.name.trim()} — Porównanie cen | PriceRadar.pl`
    ]
  );
  await recordAdminAudit(adminId, 'CREATE_CATEGORY', 'CATEGORY', id, `Dodano kategorię: ${input.name}`);
  return { id, slug };
}

export async function createSourceCategoryMapping(
  adminId: string,
  sourceCategory: string,
  categoryId: string
) {
  const db = await getDb();
  const id = `map-${Date.now()}`;
  await db.query(
    `INSERT INTO category_source_mappings (id, source_category, category_id)
     VALUES ($1, $2, $3)
     ON CONFLICT (source_category) DO UPDATE SET category_id = EXCLUDED.category_id;`,
    [id, sourceCategory.trim(), categoryId]
  );
  await recordAdminAudit(
    adminId,
    'UPSERT_CATEGORY_MAPPING',
    'CATEGORY_MAPPING',
    id,
    `${sourceCategory} -> ${categoryId}`
  );
}
