import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@backend/common/auth';
import {
  createPriceAlert,
  getUserAlerts,
  getUserFavorites,
  reportIncorrectOffer,
  subscribeNewsletter,
  toggleUserFavorite
} from '@backend/modules/users/userService';
import { loadAllProductSummaries } from '@backend/modules/catalog/catalogService';

const actionSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('toggle_favorite'),
    productId: z.string().min(2)
  }),
  z.object({
    type: z.literal('create_alert'),
    productId: z.string().min(2),
    email: z.string().email(),
    targetPrice: z.number().positive()
  }),
  z.object({
    type: z.literal('report_offer'),
    offerId: z.string().min(2),
    reason: z.string().min(4).max(500),
    reporterEmail: z.string().email().optional().or(z.literal(''))
  }),
  z.object({
    type: z.literal('newsletter'),
    email: z.string().email()
  })
]);

export async function GET(request: NextRequest) {
  const cookieStore = await cookies();
  const session = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  const emailParam = request.nextUrl.searchParams.get('email') || session?.email || null;

  const [favoriteIds, alerts, allProds] = await Promise.all([
    session ? getUserFavorites(session.userId) : Promise.resolve([] as string[]),
    getUserAlerts(session?.userId || null, emailParam),
    loadAllProductSummaries()
  ]);

  const favoriteProducts = allProds.filter((p) => favoriteIds.includes(p.id));

  return NextResponse.json({
    authenticated: Boolean(session),
    user: session,
    favoriteIds,
    favoriteProducts,
    alerts
  });
}

export async function POST(request: NextRequest) {
  const cookieStore = await cookies();
  const session = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  const body = await request.json().catch(() => ({}));
  const parsed = actionSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Sprawdź poprawność wypełnionych pól.' },
      { status: 400 }
    );
  }

  const data = parsed.data;

  if (data.type === 'toggle_favorite') {
    if (!session) {
      return NextResponse.json(
        { error: 'Zaloguj się lub użyj konta DEMO, aby synchronizować ulubione w bazie.' },
        { status: 401 }
      );
    }
    const favored = await toggleUserFavorite(session.userId, data.productId);
    return NextResponse.json({ ok: true, favored });
  }

  if (data.type === 'create_alert') {
    const alert = await createPriceAlert({
      userId: session?.userId || null,
      email: data.email,
      productId: data.productId,
      targetPrice: data.targetPrice
    });
    return NextResponse.json({ ok: true, alertId: alert.id });
  }

  if (data.type === 'report_offer') {
    await reportIncorrectOffer({
      offerId: data.offerId,
      reason: data.reason,
      reporterEmail: data.reporterEmail || undefined
    });
    return NextResponse.json({ ok: true });
  }

  if (data.type === 'newsletter') {
    await subscribeNewsletter(data.email);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: 'Nieznana operacja.' }, { status: 400 });
}
