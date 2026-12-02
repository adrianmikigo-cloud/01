import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { one, run } from '../db/database.js';
import { validate } from '../middleware/validate.js';
import { loginSchema } from './schemas.js';
import { signToken, requireAuth } from '../middleware/auth.js';

const router = Router();
router.post('/login', validate(loginSchema), (req, res) => {
  const user = one('SELECT * FROM users WHERE email = ?', req.body.email.toLowerCase().trim());
  if (!user || !bcrypt.compareSync(req.body.password, user.password_hash)) {
    return res.status(401).json({ error: 'Nieprawidłowy e-mail lub hasło.' });
  }
  const token = signToken(user);
  res.cookie('lb_token', token, { httpOnly: true, sameSite: 'lax', maxAge: 12 * 3600 * 1000, secure: process.env.NODE_ENV === 'production' });
  res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
});
router.post('/logout', (req, res) => {
  res.clearCookie('lb_token');
  res.json({ ok: true });
});
router.get('/me', requireAuth, (req, res) => res.json({ user: req.user }));
router.post('/change-password', requireAuth, (req, res) => {
  const { current, next } = req.body || {};
  if (!next || String(next).length < 8) return res.status(400).json({ error: 'Nowe hasło musi mieć min. 8 znaków.' });
  const user = one('SELECT * FROM users WHERE id=?', req.user.id);
  if (!bcrypt.compareSync(String(current || ''), user.password_hash)) return res.status(400).json({ error: 'Obecne hasło jest nieprawidłowe.' });
  run('UPDATE users SET password_hash=? WHERE id=?', bcrypt.hashSync(String(next), 10), user.id);
  res.json({ ok: true });
});
export default router;
