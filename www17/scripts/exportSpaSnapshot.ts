import fs from 'node:fs';
import path from 'node:path';

process.env.PRICERADAR_TEST_MEMORY_DB = '1';

import {
  getCategoriesTree,
  getHomePageData,
  getProductDetailBySlug,
  getProductPriceHistory,
  loadAllProductSummaries
} from '../backend/modules/catalog/catalogService';
import { getAdminFullSnapshot } from '../backend/modules/admin/adminService';

async function main() {
  const [tree, home, summaries, admin] = await Promise.all([
    getCategoriesTree(),
    getHomePageData(),
    loadAllProductSummaries(),
    getAdminFullSnapshot()
  ]);

  const detailsBySlug: Record<string, unknown> = {};
  const historyBySlugAndDays: Record<string, Record<number, unknown>> = {};

  for (const s of summaries) {
    const det = await getProductDetailBySlug(s.slug);
    if (det) {
      detailsBySlug[s.slug] = det;
      historyBySlugAndDays[s.slug] = {};
      for (const d of [7, 30, 90, 180, 365]) {
        historyBySlugAndDays[s.slug][d] = await getProductPriceHistory(s.id, d);
      }
    }
  }

  const outDir = path.join(process.cwd(), 'spa');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(
    path.join(outDir, 'seedSnapshot.json'),
    JSON.stringify({ tree, home, summaries, detailsBySlug, historyBySlugAndDays, admin }, null, 2)
  );
  console.log(`Exported ${summaries.length} PostgreSQL 17 products to spa/seedSnapshot.json`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
