import { Router } from 'express';
import { all, one, run, getSetting, setSetting } from '../db/database.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { articleSchema, tiktokSchema, eventSchema, liveSchema, appearanceSchema } from './schemas.js';
import { articleDTO, ARTICLE_SELECT, slugify, parseJSON, nowSql, asBool } from '../utils/helpers.js';

const router = Router();
router.use(requireAuth);

router.get('/stats', (req, res) => {
  const count = (table, extra = '') => one(`SELECT COUNT(*) c FROM ${table} ${extra}`).c;
  const views = one('SELECT COALESCE(SUM(count),0) c FROM page_views').c;
  const top = all('SELECT path, SUM(count) views FROM page_views GROUP BY path ORDER BY views DESC LIMIT 8');
  const daily = all("SELECT day, SUM(count) views FROM page_views GROUP BY day ORDER BY day DESC LIMIT 14").reverse();
  const byCategory = all(`SELECT c.name, COUNT(a.id) value FROM categories c LEFT JOIN articles a ON a.category_id=c.id GROUP BY c.id ORDER BY value DESC`);
  res.json({
    counts: {
      articles: count('articles'), published: count('articles', "WHERE status='published'"),
      drafts: count('articles', "WHERE status='draft'"), scheduled: count('articles', "WHERE status='scheduled'"),
      videos: count('tiktok_videos'), events: count('events'), comments: count('comments', "WHERE status='pending'"),
      gallery: count('gallery'), library: count('library_items'), users: count('users')
    },
    views, top, daily, byCategory
  });
});

router.get('/articles', (req, res) => {
  const status = req.query.status;
  const rows = all(`${ARTICLE_SELECT} ${status ? 'WHERE a.status=?' : ''} ORDER BY a.updated_at DESC, a.id DESC`, ...(status ? [status] : []));
  res.json(rows.map(articleDTO));
});
router.get('/articles/:id', (req, res) => {
  const row = one(`${ARTICLE_SELECT} WHERE a.id=?`, req.params.id);
  if (!row) return res.status(404).json({ error: 'Nie znaleziono.' });
  res.json(articleDTO(row));
});
router.post('/articles', validate(articleSchema), (req, res) => {
  const b = req.body;
  let slug = b.slug ? slugify(b.slug) : slugify(b.title);
  if (one('SELECT id FROM articles WHERE slug=?', slug)) slug = `${slug}-${Date.now().toString(36)}`;
  const result = run(`INSERT INTO articles(slug,title,excerpt,content,cover,category_id,tags,status,featured,publish_at,author,is_demo)
    VALUES(?,?,?,?,?,?,?,?,?,?,?,0)`,
    slug, b.title, b.excerpt, b.content, b.cover, b.categoryId || null, JSON.stringify(b.tags),
    b.status, asBool(b.featured), b.publishAt || nowSql(), b.author);
  res.status(201).json(articleDTO(one(`${ARTICLE_SELECT} WHERE a.id=?`, result.lastInsertRowid)));
});
router.put('/articles/:id', validate(articleSchema), (req, res) => {
  const existing = one('SELECT id FROM articles WHERE id=?', req.params.id);
  if (!existing) return res.status(404).json({ error: 'Nie znaleziono.' });
  const b = req.body;
  run(`UPDATE articles SET title=?,excerpt=?,content=?,cover=?,category_id=?,tags=?,status=?,featured=?,publish_at=?,author=?,updated_at=datetime('now') WHERE id=?`,
    b.title, b.excerpt, b.content, b.cover, b.categoryId || null, JSON.stringify(b.tags), b.status, asBool(b.featured), b.publishAt || nowSql(), b.author, req.params.id);
  res.json(articleDTO(one(`${ARTICLE_SELECT} WHERE a.id=?`, req.params.id)));
});
router.delete('/articles/:id', (req, res) => {
  run('DELETE FROM articles WHERE id=?', req.params.id);
  res.json({ ok: true });
});

router.get('/categories', (req, res) => res.json(all('SELECT * FROM categories ORDER BY name')));
router.post('/categories', (req, res) => {
  const name = String(req.body?.name || '').trim();
  if (name.length < 2) return res.status(400).json({ error: 'Nazwa kategorii jest za krótka.' });
  const slug = slugify(req.body.slug || name);
  if (one('SELECT id FROM categories WHERE slug=?', slug)) return res.status(409).json({ error: 'Taka kategoria już istnieje.' });
  const result = run('INSERT INTO categories(slug,name,color) VALUES(?,?,?)', slug, name, String(req.body.color || '#e10600').slice(0, 20));
  res.status(201).json(one('SELECT * FROM categories WHERE id=?', result.lastInsertRowid));
});
router.delete('/categories/:id', requireAdmin, (req, res) => {
  run('DELETE FROM categories WHERE id=?', req.params.id);
  res.json({ ok: true });
});

router.get('/tiktok', (req, res) => res.json(all('SELECT * FROM tiktok_videos ORDER BY id DESC')));
router.post('/tiktok', validate(tiktokSchema), (req, res) => {
  const b = req.body;
  const result = run('INSERT INTO tiktok_videos(url,title,thumbnail,featured,is_demo) VALUES(?,?,?,?,0)', b.url, b.title, b.thumbnail || '', asBool(b.featured));
  res.status(201).json(one('SELECT * FROM tiktok_videos WHERE id=?', result.lastInsertRowid));
});
router.delete('/tiktok/:id', (req, res) => { run('DELETE FROM tiktok_videos WHERE id=?', req.params.id); res.json({ ok: true }); });

router.get('/events', (req, res) => res.json(all('SELECT * FROM events ORDER BY date DESC')));
router.post('/events', validate(eventSchema), (req, res) => {
  const b = req.body;
  let slug = slugify(b.name);
  if (one('SELECT id FROM events WHERE slug=?', slug)) slug += `-${Date.now().toString(36)}`;
  const result = run(`INSERT INTO events(slug,name,organization,date,location,poster,description,status,archive_url,is_demo) VALUES(?,?,?,?,?,?,?,?,?,0)`,
    slug, b.name, b.organization, b.date, b.location, b.poster, b.description, b.status, b.archiveUrl || '');
  res.status(201).json(one('SELECT * FROM events WHERE id=?', result.lastInsertRowid));
});
router.delete('/events/:id', (req, res) => { run('DELETE FROM events WHERE id=?', req.params.id); res.json({ ok: true }); });

router.get('/lives', (req, res) => res.json(all('SELECT * FROM lives ORDER BY id DESC')));
router.post('/lives', validate(liveSchema), (req, res) => {
  const b = req.body;
  const result = run('INSERT INTO lives(title,platform,url,embed_url,status,starts_at,thumbnail,is_demo) VALUES(?,?,?,?,?,?,?,0)',
    b.title, b.platform, b.url || '', b.embedUrl || '', b.status, b.startsAt || null, b.thumbnail || '');
  res.status(201).json(one('SELECT * FROM lives WHERE id=?', result.lastInsertRowid));
});
router.delete('/lives/:id', (req, res) => { run('DELETE FROM lives WHERE id=?', req.params.id); res.json({ ok: true }); });

router.get('/gallery', (req, res) => res.json(all('SELECT * FROM gallery ORDER BY id DESC')));
router.delete('/gallery/:id', (req, res) => { run('DELETE FROM gallery WHERE id=?', req.params.id); res.json({ ok: true }); });

router.get('/comments', (req, res) => {
  const status = req.query.status || 'pending';
  res.json(all(`SELECT c.*, a.title articleTitle, a.slug articleSlug FROM comments c LEFT JOIN articles a ON a.id=c.article_id WHERE c.status=? ORDER BY c.id DESC LIMIT 200`, status));
});
router.patch('/comments/:id', (req, res) => {
  const status = req.body?.status;
  if (!['pending', 'approved', 'rejected'].includes(status)) return res.status(400).json({ error: 'Nieprawidłowy status.' });
  run('UPDATE comments SET status=? WHERE id=?', status, req.params.id);
  res.json({ ok: true });
});
router.delete('/comments/:id', (req, res) => { run('DELETE FROM comments WHERE id=?', req.params.id); res.json({ ok: true }); });

router.get('/users', requireAdmin, (req, res) => res.json(all('SELECT id,email,name,role,created_at FROM users ORDER BY id')));
router.post('/users', requireAdmin, async (req, res) => {
  const { default: bcrypt } = await import('bcryptjs');
  const { email, name, password, role } = req.body || {};
  if (!email || !String(email).includes('@')) return res.status(400).json({ error: 'Podaj poprawny e-mail.' });
  if (!password || String(password).length < 8) return res.status(400).json({ error: 'Hasło musi mieć min. 8 znaków.' });
  if (!['admin', 'editor'].includes(role)) return res.status(400).json({ error: 'Nieprawidłowa rola.' });
  try {
    const result = run('INSERT INTO users(email,password_hash,name,role) VALUES(?,?,?,?)',
      String(email).toLowerCase(), bcrypt.hashSync(String(password), 10), String(name || email).slice(0, 60), role);
    res.status(201).json(one('SELECT id,email,name,role,created_at FROM users WHERE id=?', result.lastInsertRowid));
  } catch {
    res.status(409).json({ error: 'Użytkownik z tym e-mailem już istnieje.' });
  }
});
router.delete('/users/:id', requireAdmin, (req, res) => {
  if (Number(req.params.id) === req.user.id) return res.status(400).json({ error: 'Nie możesz usunąć własnego konta.' });
  run('DELETE FROM users WHERE id=?', req.params.id);
  res.json({ ok: true });
});

router.get('/settings', (req, res) => {
  res.json({ appearance: getSetting('appearance', {}), social: getSetting('social', {}), seo: getSetting('seo', {}) });
});
router.put('/settings/appearance', validate(appearanceSchema), (req, res) => {
  const current = getSetting('appearance', {});
  const next = { ...current, ...req.body };
  setSetting('appearance', next);
  res.json(next);
});
router.put('/settings/social', (req, res) => {
  const allowed = ['tiktok', 'instagram', 'youtube', 'facebook'];
  const next = {};
  for (const key of allowed) next[key] = String(req.body?.[key] || '').slice(0, 300);
  setSetting('social', next);
  res.json(next);
});
router.put('/settings/seo', (req, res) => {
  const next = {
    title: String(req.body?.title || '').slice(0, 120),
    description: String(req.body?.description || '').slice(0, 300),
    ogImage: String(req.body?.ogImage || '').slice(0, 300)
  };
  setSetting('seo', next);
  res.json(next);
});

export default router;
