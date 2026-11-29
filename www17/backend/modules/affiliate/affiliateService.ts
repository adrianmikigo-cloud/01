import { getDb } from '../../common/db';

export type RedirectOutcome =
  | {
      ok: true;
      targetUrl: string;
      clickEventId: string;
      storeName: string;
      productName: string;
      productSlug: string;
      price: number;
      isDemoStore: boolean;
    }
  | {
      ok: false;
      httpStatus: 400 | 404 | 410;
      reason: string;
    };

const SAFE_OFFER_ID_REGEX = /^[a-zA-Z0-9_-]{3,64}$/;

// Central Affiliate Redirect Resolver (/go/{offerId}).
// NEVER accepts an external target URL from query parameters (100% immune to Open Redirect!).
export async function resolveAndRecordAffiliateClick(input: {
  offerId: string;
  userId?: string | null;
  sessionId: string;
  sourcePage: string;
  campaignId?: string | null;
}): Promise<RedirectOutcome> {
  if (!SAFE_OFFER_ID_REGEX.test(input.offerId)) {
    return {
      ok: false,
      httpStatus: 400,
      reason: 'Nieprawidłowy format identyfikatora oferty.'
    };
  }

  const db = await getDb();
  const res = await db.query<{
    id: string;
    affiliate_url: string;
    product_url: string;
    price: string;
    status: string;
    stock_status: string;
    store_name: string;
    store_status: string;
    store_is_demo: boolean;
    product_name: string;
    product_slug: string;
  }>(
    `
    SELECT o.id, o.affiliate_url, o.product_url, o.price::text, o.status, o.stock_status,
           s.name AS store_name, s.status AS store_status, s.is_demo AS store_is_demo,
           p.name AS product_name, p.slug AS product_slug
    FROM offers o
    JOIN stores s ON s.id = o.store_id
    JOIN products p ON p.id = o.product_id
    WHERE o.id = $1
    LIMIT 1;
  `,
    [input.offerId]
  );

  const offer = res.rows[0];
  if (!offer) {
    return {
      ok: false,
      httpStatus: 404,
      reason: 'Wybrana oferta nie istnieje w bazie PriceRadar.'
    };
  }

  if (
    offer.status !== 'ACTIVE' ||
    offer.store_status !== 'ACTIVE' ||
    offer.stock_status === 'OUT_OF_STOCK' ||
    offer.stock_status === 'REMOVED_FROM_SOURCE'
  ) {
    return {
      ok: false,
      httpStatus: 410,
      reason: 'Oferta wygasła lub sklep wstrzymał jej publikację.'
    };
  }

  const candidateUrl = offer.affiliate_url || offer.product_url;
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(candidateUrl);
  } catch {
    return {
      ok: false,
      httpStatus: 400,
      reason: 'Docelowy adres oferty w bazie jest niepoprawny.'
    };
  }

  if (parsedUrl.protocol !== 'https:') {
    return {
      ok: false,
      httpStatus: 400,
      reason: 'Ze względów bezpieczeństwa dozwolone są wyłącznie przekierowania HTTPS.'
    };
  }

  const clickEventId = `clk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const cleanSource = String(input.sourcePage || '/').slice(0, 180);
  const cleanCampaign = input.campaignId ? String(input.campaignId).slice(0, 64) : null;

  await db.query(
    `INSERT INTO click_events (id, offer_id, user_id, session_id, source_page, campaign_id)
     VALUES ($1, $2, $3, $4, $5, $6);`,
    [clickEventId, offer.id, input.userId || null, input.sessionId, cleanSource, cleanCampaign]
  );

  // Append click_event_id as subId parameter for affiliate conversion attribution
  parsedUrl.searchParams.set('pr_click_id', clickEventId);

  return {
    ok: true,
    targetUrl: parsedUrl.toString(),
    clickEventId,
    storeName: offer.store_name,
    productName: offer.product_name,
    productSlug: offer.product_slug,
    price: Number(offer.price),
    isDemoStore: offer.store_is_demo
  };
}

export async function getAffiliateAnalyticsReport() {
  const db = await getDb();

  const [clicksTotal, convByStatus, clicksByStore, revByNetwork, revByCategory] = await Promise.all([
    db.query<{ cnt: string }>('SELECT COUNT(*)::text AS cnt FROM click_events;'),
    db.query<{ status: string; cnt: string; sum_comm: string }>(`
      SELECT status, COUNT(*)::text AS cnt, COALESCE(SUM(commission), 0)::text AS sum_comm
      FROM conversions
      GROUP BY status;
    `),
    db.query<{ store_name: string; clicks: string }>(`
      SELECT s.name AS store_name, COUNT(ce.id)::text AS clicks
      FROM stores s
      LEFT JOIN offers o ON o.store_id = s.id
      LEFT JOIN click_events ce ON ce.offer_id = o.id
      GROUP BY s.id, s.name
      ORDER BY COUNT(ce.id) DESC;
    `),
    db.query<{ network_name: string; approved_pln: string; pending_pln: string }>(`
      SELECT an.name AS network_name,
             COALESCE(SUM(CASE WHEN c.status = 'APPROVED' THEN c.commission ELSE 0 END), 0)::text AS approved_pln,
             COALESCE(SUM(CASE WHEN c.status = 'PENDING' THEN c.commission ELSE 0 END), 0)::text AS pending_pln
      FROM affiliate_networks an
      LEFT JOIN conversions c ON c.affiliate_network_id = an.id
      GROUP BY an.id, an.name
      ORDER BY an.name ASC;
    `),
    db.query<{ category_name: string; approved_pln: string }>(`
      SELECT cat.name AS category_name,
             COALESCE(SUM(CASE WHEN c.status = 'APPROVED' THEN c.commission ELSE 0 END), 0)::text AS approved_pln
      FROM categories cat
      JOIN products p ON p.category_id = cat.id
      JOIN offers o ON o.product_id = p.id
      JOIN conversions c ON c.offer_id = o.id
      GROUP BY cat.id, cat.name
      ORDER BY SUM(c.commission) DESC;
    `)
  ]);

  let approvedCommission = 0;
  let pendingCommission = 0;
  let rejectedCount = 0;
  let totalConversions = 0;

  for (const row of convByStatus.rows) {
    const c = Number(row.cnt);
    const sum = Number(row.sum_comm);
    totalConversions += c;
    if (row.status === 'APPROVED') approvedCommission += sum;
    if (row.status === 'PENDING') pendingCommission += sum;
    if (row.status === 'REJECTED') rejectedCount += c;
  }

  return {
    totalClicks: Number(clicksTotal.rows[0]?.cnt || 0),
    totalConversions,
    approvedCommissionPln: Number(approvedCommission.toFixed(2)),
    pendingCommissionPln: Number(pendingCommission.toFixed(2)),
    rejectedTransactionsCount: rejectedCount,
    storePopularity: clicksByStore.rows.map((r) => ({
      storeName: r.store_name,
      clicks: Number(r.clicks)
    })),
    revenueByNetwork: revByNetwork.rows.map((r) => ({
      networkName: r.network_name,
      approvedPln: Number(r.approved_pln),
      pendingPln: Number(r.pending_pln)
    })),
    revenueByCategory: revByCategory.rows.map((r) => ({
      categoryName: r.category_name,
      approvedPln: Number(r.approved_pln)
    }))
  };
}
