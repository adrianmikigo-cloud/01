import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { z } from 'zod';
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  verifySessionToken
} from '@backend/common/auth';
import { checkRateLimit } from '@backend/common/rateLimit';
import { authenticateUser, registerUser } from '@backend/modules/users/userService';

const authSchema = z.object({
  action: z.enum(['login', 'register', 'logout']),
  email: z.string().email().optional(),
  password: z.string().min(6).optional()
});

export async function GET() {
  const cookieStore = await cookies();
  const session = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  return NextResponse.json({ user: session });
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for') || 'local';
  const rl = checkRateLimit(`auth:${ip}`, { limit: 25, windowMs: 60_000 });
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Zbyt wiele prób logowania. Odczekaj minutę.' }, { status: 429 });
  }

  const body = await request.json().catch(() => ({}));
  const parsed = authSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Nieprawidłowe dane formularza.' }, { status: 400 });
  }

  const { action, email, password } = parsed.data;
  const cookieStore = await cookies();

  if (action === 'logout') {
    cookieStore.delete(SESSION_COOKIE_NAME);
    return NextResponse.json({ ok: true, user: null });
  }

  if (!email || !password) {
    return NextResponse.json({ error: 'Podaj adres e-mail i hasło.' }, { status: 400 });
  }

  try {
    const user =
      action === 'register'
        ? await registerUser(email, password)
        : await authenticateUser(email, password);

    if (!user) {
      return NextResponse.json({ error: 'Błędny adres e-mail lub hasło.' }, { status: 401 });
    }

    const token = createSessionToken({
      userId: user.id,
      email: user.email,
      role: user.role
    });

    cookieStore.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7
    });

    return NextResponse.json({ ok: true, user });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Błąd uwierzytelniania.' },
      { status: 400 }
    );
  }
}
