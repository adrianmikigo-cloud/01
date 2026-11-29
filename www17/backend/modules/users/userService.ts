import { getDb } from '../../common/db';
import { hashPassword, verifyPassword } from '../../common/auth';

export async function authenticateUser(email: string, password: string) {
  const db = await getDb();
  const cleanEmail = email.trim().toLowerCase();
  const res = await db.query<{
    id: string;
    email: string;
    password_hash: string;
    role: 'USER' | 'ADMIN';
  }>('SELECT id, email, password_hash, role FROM users WHERE LOWER(email) = $1 LIMIT 1;', [
    cleanEmail
  ]);

  const user = res.rows[0];
  if (!user || !verifyPassword(password, user.password_hash)) {
    return null;
  }

  return { id: user.id, email: user.email, role: user.role };
}

export async function registerUser(email: string, password: string) {
  const db = await getDb();
  const cleanEmail = email.trim().toLowerCase();
  const exists = await db.query<{ id: string }>(
    'SELECT id FROM users WHERE LOWER(email) = $1 LIMIT 1;',
    [cleanEmail]
  );
  if (exists.rows[0]) {
    throw new Error('Konto z tym adresem e-mail już istnieje.');
  }

  const userId = `usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const hash = hashPassword(password);
  await db.query(
    "INSERT INTO users (id, email, password_hash, role) VALUES ($1, $2, $3, 'USER');",
    [userId, cleanEmail, hash]
  );

  return { id: userId, email: cleanEmail, role: 'USER' as const };
}

export async function getUserFavorites(userId: string) {
  const db = await getDb();
  const res = await db.query<{ product_id: string }>(
    'SELECT product_id FROM favorites WHERE user_id = $1 ORDER BY created_at DESC;',
    [userId]
  );
  return res.rows.map((r) => r.product_id);
}

export async function toggleUserFavorite(userId: string, productId: string): Promise<boolean> {
  const db = await getDb();
  const exists = await db.query<{ id: string }>(
    'SELECT id FROM favorites WHERE user_id = $1 AND product_id = $2;',
    [userId, productId]
  );

  if (exists.rows[0]) {
    await db.query('DELETE FROM favorites WHERE id = $1;', [exists.rows[0].id]);
    return false;
  }

  await db.query('INSERT INTO favorites (id, user_id, product_id) VALUES ($1, $2, $3);', [
    `fav-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    userId,
    productId
  ]);
  return true;
}

export async function createPriceAlert(input: {
  userId?: string | null;
  email: string;
  productId: string;
  targetPrice: number;
}) {
  const db = await getDb();
  const alertId = `alt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  await db.query(
    `INSERT INTO price_alerts (id, user_id, email, product_id, target_price, is_active)
     VALUES ($1, $2, $3, $4, $5, TRUE);`,
    [alertId, input.userId || null, input.email.trim().toLowerCase(), input.productId, input.targetPrice]
  );
  return { id: alertId };
}

export async function getUserAlerts(userId?: string | null, email?: string | null) {
  const db = await getDb();
  if (!userId && !email) return [];
  const res = await db.query<{
    id: string;
    email: string;
    product_id: string;
    product_name: string;
    product_slug: string;
    target_price: string;
    is_active: boolean;
    triggered_at: string | null;
    created_at: string;
  }>(
    `
    SELECT pa.id, pa.email, pa.product_id, pa.target_price::text, pa.is_active,
           pa.triggered_at::text, pa.created_at::text,
           p.name AS product_name, p.slug AS product_slug
    FROM price_alerts pa
    JOIN products p ON p.id = pa.product_id
    WHERE ($1::text IS NOT NULL AND pa.user_id = $1)
       OR ($2::text IS NOT NULL AND LOWER(pa.email) = LOWER($2))
    ORDER BY pa.created_at DESC;
  `,
    [userId || null, email || null]
  );
  return res.rows.map((r) => ({
    id: r.id,
    email: r.email,
    productId: r.product_id,
    productName: r.product_name,
    productSlug: r.product_slug,
    targetPrice: Number(r.target_price),
    isActive: r.is_active,
    triggeredAt: r.triggered_at,
    createdAt: r.created_at
  }));
}

export async function reportIncorrectOffer(input: {
  offerId: string;
  reason: string;
  reporterEmail?: string;
}) {
  const db = await getDb();
  const id = `rep-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  await db.query(
    'INSERT INTO offer_reports (id, offer_id, reason, reporter_email) VALUES ($1, $2, $3, $4);',
    [id, input.offerId, input.reason.trim().slice(0, 500), input.reporterEmail || null]
  );
  return { id };
}

export async function subscribeNewsletter(email: string) {
  const db = await getDb();
  await db.query(
    'INSERT INTO newsletter_subscribers (id, email) VALUES ($1, $2) ON CONFLICT (email) DO NOTHING;',
    [`sub-${Date.now()}`, email.trim().toLowerCase()]
  );
}
