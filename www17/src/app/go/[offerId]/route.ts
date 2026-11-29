import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@backend/common/auth';
import { checkRateLimit } from '@backend/common/rateLimit';
import { resolveAndRecordAffiliateClick } from '@backend/modules/affiliate/affiliateService';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ offerId: string }> }
) {
  const { offerId } = await context.params;
  const ip = request.headers.get('x-forwarded-for') || 'local';
  const rl = checkRateLimit(`go:${ip}`, { limit: 90, windowMs: 60_000 });
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Przekroczono limit przekierowań. Spróbuj za chwilę.' }, { status: 429 });
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  const sourcePage = request.nextUrl.searchParams.get('src') || request.headers.get('referer') || '/';
  const campaignId = request.nextUrl.searchParams.get('cmp') || null;
  const sessionId = cookieStore.get('pr_anon_sid')?.value || `sid-${Date.now()}`;

  const outcome = await resolveAndRecordAffiliateClick({
    offerId,
    userId: session?.userId || null,
    sessionId,
    sourcePage,
    campaignId
  });

  if (!outcome.ok) {
    return NextResponse.json(
      { error: outcome.reason },
      { status: outcome.httpStatus, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  // If the offer points to a demonstrative *.demo.priceradar.pl domain (and raw=1 is not set),
  // redirect cleanly to our transparent Affiliate Handoff Inspection screen so browser previews never hit DNS errors.
  const isDemoDomain = outcome.targetUrl.includes('.demo.priceradar.pl');
  const forceExternal = request.nextUrl.searchParams.get('raw') === '1';

  if (isDemoDomain && !forceExternal) {
    const handoffUrl = new URL('/przekierowanie-demo', request.url);
    handoffUrl.searchParams.set('clickId', outcome.clickEventId);
    handoffUrl.searchParams.set('store', outcome.storeName);
    handoffUrl.searchParams.set('product', outcome.productName);
    handoffUrl.searchParams.set('slug', outcome.productSlug);
    handoffUrl.searchParams.set('price', String(outcome.price));
    handoffUrl.searchParams.set('dest', outcome.targetUrl);

    return NextResponse.redirect(handoffUrl, {
      status: 302,
      headers: {
        'Cache-Control': 'no-store',
        'Referrer-Policy': 'strict-origin-when-cross-origin'
      }
    });
  }

  return NextResponse.redirect(outcome.targetUrl, {
    status: 302,
    headers: {
      'Cache-Control': 'no-store',
      'Referrer-Policy': 'strict-origin-when-cross-origin'
    }
  });
}
