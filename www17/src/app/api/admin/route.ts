import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@backend/common/auth';
import {
  createAdminCategory,
  createAdminStore,
  createSourceCategoryMapping,
  getAdminFullSnapshot,
  mergeDuplicateProducts,
  recordAdminAudit,
  resolveMatchQueueItem
} from '@backend/modules/admin/adminService';
import { fetchAwinProductFeed } from '@backend/integrations/affiliate/awinAdapter';
import { fetchWebePartnersFeed } from '@backend/integrations/affiliate/webepartnersAdapter';
import { fetchCeneoPartnerFeed } from '@backend/integrations/affiliate/ceneoAdapter';
import { enqueueAndProcessImportJob } from '@backend/queues/importQueue';
import { getDb } from '@backend/common/db';

async function requireAdminSession() {
  const cookieStore = await cookies();
  const session = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!session || session.role !== 'ADMIN') return null;
  return session;
}

export async function GET() {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json(
      { error: 'Brak uprawnień administratora. Zaloguj się na konto ADMIN.' },
      { status: 403 }
    );
  }

  const snapshot = await getAdminFullSnapshot();
  return NextResponse.json(snapshot);
}

const adminMutationSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('resolve_match'),
    queueId: z.string().min(2),
    decision: z.enum(['APPROVE', 'REJECT'])
  }),
  z.object({
    action: z.literal('merge_products'),
    primaryProductId: z.string().min(2),
    duplicateProductId: z.string().min(2)
  }),
  z.object({
    action: z.literal('archive_product'),
    productId: z.string().min(2)
  }),
  z.object({
    action: z.literal('create_store'),
    name: z.string().min(2),
    websiteUrl: z.string().url(),
    rating: z.number().min(1).max(5).optional()
  }),
  z.object({
    action: z.literal('create_category'),
    name: z.string().min(2),
    parentId: z.string().optional().nullable(),
    seoTitle: z.string().optional(),
    description: z.string().optional()
  }),
  z.object({
    action: z.literal('map_category'),
    sourceCategory: z.string().min(2),
    categoryId: z.string().min(2)
  }),
  z.object({
    action: z.literal('run_adapter_import'),
    adapter: z.enum(['awin', 'webepartners', 'ceneo']),
    allowDemoSandbox: z.boolean().default(true)
  }),
  z.object({
    action: z.literal('run_custom_feed_import'),
    storeId: z.string().min(2),
    format: z.enum(['XML', 'CSV', 'JSON']),
    rawContent: z.string().min(10)
  })
]);

export async function POST(request: NextRequest) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: 'Brak autoryzacji ADMIN.' }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));
  const parsed = adminMutationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Błędne parametry operacji administracyjnej.' }, { status: 400 });
  }

  const cmd = parsed.data;

  try {
    if (cmd.action === 'resolve_match') {
      await resolveMatchQueueItem(admin.userId, cmd.queueId, cmd.decision);
      return NextResponse.json({ ok: true });
    }

    if (cmd.action === 'merge_products') {
      await mergeDuplicateProducts(admin.userId, cmd.primaryProductId, cmd.duplicateProductId);
      return NextResponse.json({ ok: true });
    }

    if (cmd.action === 'archive_product') {
      const db = await getDb();
      await db.query("UPDATE products SET status = 'ARCHIVED', updated_at = NOW() WHERE id = $1;", [
        cmd.productId
      ]);
      await recordAdminAudit(admin.userId, 'ARCHIVE_PRODUCT', 'PRODUCT', cmd.productId);
      return NextResponse.json({ ok: true });
    }

    if (cmd.action === 'create_store') {
      const store = await createAdminStore(admin.userId, cmd);
      return NextResponse.json({ ok: true, store });
    }

    if (cmd.action === 'create_category') {
      const cat = await createAdminCategory(admin.userId, cmd);
      return NextResponse.json({ ok: true, category: cat });
    }

    if (cmd.action === 'map_category') {
      await createSourceCategoryMapping(admin.userId, cmd.sourceCategory, cmd.categoryId);
      return NextResponse.json({ ok: true });
    }

    if (cmd.action === 'run_adapter_import') {
      const fetched =
        cmd.adapter === 'awin'
          ? await fetchAwinProductFeed({ allowDemoSandbox: cmd.allowDemoSandbox })
          : cmd.adapter === 'webepartners'
            ? await fetchWebePartnersFeed({ allowDemoSandbox: cmd.allowDemoSandbox })
            : await fetchCeneoPartnerFeed({ allowDemoSandbox: cmd.allowDemoSandbox });

      if (fetched.mode === 'PENDING_AUTHORIZATION') {
        return NextResponse.json({
          ok: false,
          pendingAuth: true,
          message: fetched.message
        });
      }

      const feedSourceId =
        cmd.adapter === 'awin'
          ? 'feed-xml-elektro'
          : cmd.adapter === 'webepartners'
            ? 'feed-csv-technova'
            : 'feed-api-ceneo';
      const storeId =
        cmd.adapter === 'awin'
          ? 'str-elektropuls'
          : cmd.adapter === 'webepartners'
            ? 'str-technova'
            : 'str-fotokadr';

      const job = await enqueueAndProcessImportJob({
        feedSourceId,
        storeId,
        format: fetched.format,
        rawContent: fetched.rawContent,
        force: true
      });

      await recordAdminAudit(
        admin.userId,
        'RUN_ADAPTER_IMPORT',
        'FEED_SOURCE',
        feedSourceId,
        `${cmd.adapter} (${fetched.mode}): zaimportowano=${job.report?.importedCount ?? 0}, zaktualizowano=${job.report?.updatedCount ?? 0}`
      );

      return NextResponse.json({ ok: true, mode: fetched.mode, message: fetched.message, job });
    }

    if (cmd.action === 'run_custom_feed_import') {
      const job = await enqueueAndProcessImportJob({
        feedSourceId: 'feed-json-domo',
        storeId: cmd.storeId,
        format: cmd.format,
        rawContent: cmd.rawContent,
        force: true
      });

      await recordAdminAudit(
        admin.userId,
        'RUN_CUSTOM_FEED',
        'STORE',
        cmd.storeId,
        `Ręczny import ${cmd.format}: dodano=${job.report?.importedCount ?? 0}, zaktualizowano=${job.report?.updatedCount ?? 0}`
      );

      return NextResponse.json({ ok: true, job });
    }

    return NextResponse.json({ error: 'Nieobsługiwana akcja.' }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Błąd wykonania operacji.' },
      { status: 400 }
    );
  }
}
