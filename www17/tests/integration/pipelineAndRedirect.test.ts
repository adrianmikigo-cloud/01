import { describe, it, expect, beforeAll } from 'vitest';

process.env.PRICERADAR_TEST_MEMORY_DB = '1';

import { resetDbForTests } from '@backend/common/db';
import { getProductDetailBySlug, getCategoriesTree } from '@backend/modules/catalog/catalogService';
import { searchCatalogProducts } from '@backend/modules/search/searchService';
import { resolveAndRecordAffiliateClick, getAffiliateAnalyticsReport } from '@backend/modules/affiliate/affiliateService';
import { createPriceAlert, getUserAlerts } from '@backend/modules/users/userService';
import { fetchAwinProductFeed } from '@backend/integrations/affiliate/awinAdapter';
import { enqueueAndProcessImportJob } from '@backend/queues/importQueue';

describe('End-to-End PostgreSQL Catalog, Search, Feed Import, Alerts & Affiliate Redirector', () => {
  beforeAll(async () => {
    await resetDbForTests();
  });

  it('loads 17 dynamic root categories + subcategories from PostgreSQL', async () => {
    const { roots, allFlat } = await getCategoriesTree();
    expect(roots.length).toBeGreaterThanOrEqual(17);
    expect(allFlat.length).toBeGreaterThanOrEqual(24);
  });

  it('excludes STALE (>24h) offers from current lowest price on /produkt/samsung-galaxy-s25-256gb', async () => {
    const detail = await getProductDetailBySlug('samsung-galaxy-s25-256gb');
    expect(detail).not.toBeNull();
    // Stale offer is 3599 PLN (>30h old); fresh lowest offer is 3649 PLN!
    expect(detail!.lowestPrice).toBe(3649);
    expect(detail!.initialHistory.points.length).toBeGreaterThanOrEqual(8);
  });

  it('handles typo-tolerant search and EAN search accurately', async () => {
    const typoRes = await searchCatalogProducts({ q: 'samsng galaksy s25' });
    expect(typoRes.items.some((i) => i.slug === 'samsung-galaxy-s25-256gb')).toBe(true);

    const eanRes = await searchCatalogProducts({ q: '8806095851234' });
    expect(eanRes.items[0]?.slug).toBe('samsung-galaxy-s25-256gb');
  });

  it('keeps Awin adapter in honest PENDING_AUTHORIZATION without API keys, and imports DEMO sandbox feed + triggers price alert', async () => {
    const pending = await fetchAwinProductFeed({ allowDemoSandbox: false });
    expect(pending.mode).toBe('PENDING_AUTHORIZATION');

    await createPriceAlert({
      email: 'tester@demo.pl',
      productId: 'prd-s25-256',
      targetPrice: 3635
    });

    const sandbox = await fetchAwinProductFeed({ allowDemoSandbox: true });
    expect(sandbox.mode).toBe('DEMO_SANDBOX');

    const job = await enqueueAndProcessImportJob({
      feedSourceId: 'feed-xml-elektro',
      storeId: 'str-elektropuls',
      format: 'XML',
      rawContent: sandbox.rawContent,
      force: true
    });

    expect(job.status).toBe('COMPLETED');
    expect(job.report?.updatedCount).toBeGreaterThanOrEqual(2);
    expect(job.report?.triggeredAlertsCount).toBeGreaterThanOrEqual(1);

    const alerts = await getUserAlerts(null, 'tester@demo.pl');
    expect(alerts[0]?.triggeredAt).not.toBeNull();
  });

  it('records CLICK_EVENTS on valid /go/{offerId} and blocks invalid/malicious IDs (anti-open-redirect)', async () => {
    const malicious = await resolveAndRecordAffiliateClick({
      offerId: 'https://evil.example.com',
      sessionId: 'sess-1',
      sourcePage: '/produkt/samsung-galaxy-s25-256gb'
    });
    expect(malicious.ok).toBe(false);
    if (!malicious.ok) expect(malicious.httpStatus).toBe(400);

    const valid = await resolveAndRecordAffiliateClick({
      offerId: 'off-001',
      sessionId: 'sess-1',
      sourcePage: '/produkt/samsung-galaxy-s25-256gb'
    });
    expect(valid.ok).toBe(true);
    if (valid.ok) {
      expect(valid.targetUrl).toContain('pr_click_id=');
    }

    const report = await getAffiliateAnalyticsReport();
    expect(report.totalClicks).toBeGreaterThanOrEqual(1);
  });
});
