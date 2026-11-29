import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@backend/common/db';
import { getProductPriceHistory } from '@backend/modules/catalog/catalogService';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const daysRaw = Number(request.nextUrl.searchParams.get('days') || '90');
  const allowed = [7, 30, 90, 180, 365];
  const rangeDays = allowed.includes(daysRaw) ? daysRaw : 90;

  const db = await getDb();
  const prod = await db.query<{ id: string }>('SELECT id FROM products WHERE slug = $1 LIMIT 1;', [
    slug
  ]);
  if (!prod.rows[0]) {
    return NextResponse.json({ error: 'Produkt nie został znaleziony.' }, { status: 404 });
  }

  const summary = await getProductPriceHistory(prod.rows[0].id, rangeDays);
  return NextResponse.json(summary);
}
