import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config.js';
import { one } from '../db/database.js';

export function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '12h' });
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : req.cookies?.lb_token;
  if (!token) return res.status(401).json({ error: 'Wymagane logowanie.' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = one('SELECT id,email,name,role FROM users WHERE id=?', payload.sub);
    if (!user) return res.status(401).json({ error: 'Konto nie istnieje.' });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: 'Sesja wygasła. Zaloguj się ponownie.' });
  }
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') return res.status(403).json({ error: 'Brak uprawnień administratora.' });
  next();
}
