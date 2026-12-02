import { Router } from 'express';
import { all, one, run, getSetting } from '../db/database.js';
import { articleDTO, ARTICLE_SELECT, publishedWhere, parseJSON, hashIp } from '../utils/helpers.js';
import { validate } from '../middleware/validate.js';
import { commentSchema, pollVoteSchema, librarySchema, aiGenerateSchema } from './schemas.js';
import { generateAI, aiStatus } from '../services/ai.js';

const router = Router();
const pub = publishedWhere();

router.get('/bootstrap', (req, res) => {
  const settings = {
    appearance: getSetting('appearance', { layout: 'impact', theme: 'black-red' }),
    social: getSetting('social', {}),
    seo: getSetting('seo', {})
  };
  const live = one("SELECT * FROM lives WHERE status='live' ORDER BY id DESC LIMIT 1");
  res.json({
    settings,
    categories: all('SELECT * FROM categories ORDER BY name'),
    live: live || null,
    ai: aiStatus()
  });
});

router.get('/home', (req, res) => {
  const articles = all(`${ARTICLE_SELECT} WHERE ${pub} ORDER BY a.publish_at DESC, a.id DESC LIMIT 9`).map(articleDTO);
  const featured = all(`${ARTICLE_SELECT} WHERE ${pub} AND a.featured=1 ORDER BY a.publish_at DESC LIMIT 5`).map(articleDTO);
  const tiktok = all('SELECT * FROM tiktok_videos ORDER BY featured DESC, id DESC LIMIT 8');
  const events = all("SELECT * FROM events WHERE status != 'finished' ORDER BY date ASC LIMIT 4");
  const archive = all("SELECT * FROM events WHERE status='finished' ORDER BY date DESC LIMIT 3");
  const lives = all('SELECT * FROM lives ORDER BY CASE status WHEN \'live\' THEN 0 WHEN \'scheduled\' THEN 1 ELSE 2 END, starts_at LIMIT 6');
  const gallery = all('SELECT * FROM gallery ORDER BY id DESC LIMIT 8');
  const polls = all('SELECT * FROM polls WHERE active=1 ORDER BY id DESC LIMIT 3').map((p) => ({ ...p, options: parseJSON(p.options, []), votes: parseJSON(p.votes, []) }));
  res.json({ articles, featured, tiktok, events, archive, lives, gallery, polls });
});

router.get('/articles', (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(30, Math.max(1, Number(req.query.limit) || 9));
  const offset = (page - 1) * limit;
  const where = [pub];
  const params = [];
  if (req.query.category) { where.push('c.slug = ?'); params.push(String(req.query.category)); }
  if (req.query.tag) { where.push('a.tags LIKE ?'); params.push(`%"${String(req.query.tag).replace(/["%]/g, '')}"%`); }
  if (req.query.q) { where.push('(a.title LIKE ? OR a.excerpt LIKE ? OR a.content LIKE ?)'); const q = `%${String(req.query.q).slice(0, 80)}%`; params.push(q, q, q); }
  const whereSql = where.join(' AND ');
  const total = one(`SELECT COUNT(*) c FROM articles a LEFT JOIN categories c ON c.id=a.category_id WHERE ${whereSql}`, ...params).c;
  const rows = all(`${ARTICLE_SELECT} WHERE ${whereSql} ORDER BY a.publish_at DESC, a.id DESC LIMIT ? OFFSET ?`, ...params, limit, offset);
  res.json({ items: rows.map(articleDTO), page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) });
});

router.get('/articles/:slug', (req, res) => {
  const row = one(`${ARTICLE_SELECT} WHERE a.slug=? AND ${pub}`, req.params.slug);
  if (!row) return res.status(404).json({ error: 'Nie znaleziono artykułu.' });
  run('UPDATE articles SET views=views+1 WHERE id=?', row.id);
  const related = all(`${ARTICLE_SELECT} WHERE ${pub} AND a.id != ? AND a.category_id = ? ORDER BY a.publish_at DESC LIMIT 3`, row.id, row.category_id).map(articleDTO);
  const comments = all("SELECT id,author,body,created_at FROM comments WHERE article_id=? AND status='approved' ORDER BY id DESC LIMIT 50", row.id);
  res.json({ article: articleDTO({ ...row, views: row.views + 1 }), related, comments });
});

router.post('/articles/:slug/comments', (req, res, next) => {
  const article = one('SELECT id FROM articles WHERE slug=?', req.params.slug);
  if (!article) return res.status(404).json({ error: 'Nie znaleziono artykułu.' });
  if (req.body.website) return res.status(400).json({ error: 'Wykryto spam.' });
  next();
}, validate(commentSchema), (req, res) => {
  const article = one('SELECT id FROM articles WHERE slug=?', req.params.slug);
  run('INSERT INTO comments(article_id,author,body,status,ip_hash) VALUES(?,?,?,?,?)',
    article.id, req.body.author.trim(), req.body.body.trim(), 'pending', hashIp(req.ip));
  res.status(201).json({ ok: true, message: 'Komentarz trafił do moderacji. Dziękujemy!' });
});

router.get('/categories', (req, res) => {
  res.json(all(`SELECT c.*, COUNT(a.id) articleCount FROM categories c
    LEFT JOIN articles a ON a.category_id=c.id AND ${pub.replace(/a\./g, 'a.')} GROUP BY c.id ORDER BY c.name`));
});

router.get('/tiktok', (req, res) => {
  const filter = req.query.filter === 'popular' ? 'views DESC' : req.query.filter === 'best' ? 'likes DESC' : 'id DESC';
  res.json(all(`SELECT * FROM tiktok_videos ORDER BY ${filter} LIMIT 30`));
});

router.get('/events', (req, res) => {
  const status = req.query.status;
  const where = status ? 'WHERE status=?' : '';
  const rows = all(`SELECT * FROM events ${where} ORDER BY date DESC`, ...(status ? [status] : []));
  res.json(rows);
});

router.get('/events/:slug', (req, res) => {
  const event = one('SELECT * FROM events WHERE slug=?', req.params.slug);
  if (!event) return res.status(404).json({ error: 'Nie znaleziono wydarzenia.' });
  const fights = all('SELECT * FROM fights WHERE event_id=? ORDER BY id', event.id);
  const gallery = all("SELECT * FROM gallery WHERE tags LIKE ? LIMIT 6", `%${event.organization.toLowerCase()}%`);
  res.json({ event, fights, gallery });
});

router.get('/fighters', (req, res) => res.json(all('SELECT * FROM fighters ORDER BY id')));
router.get('/lives', (req, res) => res.json(all("SELECT * FROM lives ORDER BY CASE status WHEN 'live' THEN 0 WHEN 'scheduled' THEN 1 ELSE 2 END, starts_at")));
router.get('/gallery', (req, res) => {
  const type = req.query.type;
  res.json(all(`SELECT * FROM gallery ${type ? 'WHERE type=?' : ''} ORDER BY id DESC`, ...(type ? [type] : [])));
});
router.get('/polls', (req, res) => {
  res.json(all('SELECT * FROM polls WHERE active=1 ORDER BY id DESC').map((p) => ({ ...p, options: parseJSON(p.options, []), votes: parseJSON(p.votes, []) })));
});
router.post('/polls/:id/vote', validate(pollVoteSchema), (req, res) => {
  const poll = one('SELECT * FROM polls WHERE id=? AND active=1', req.params.id);
  if (!poll) return res.status(404).json({ error: 'Ankieta jest nieaktywna.' });
  const options = parseJSON(poll.options, []);
  const votes = parseJSON(poll.votes, options.map(() => 0));
  if (req.body.option >= options.length) return res.status(400).json({ error: 'Nie ma takiej odpowiedzi.' });
  votes[req.body.option] = (votes[req.body.option] || 0) + 1;
  run('UPDATE polls SET votes=? WHERE id=?', JSON.stringify(votes), poll.id);
  res.json({ ok: true, votes });
});
router.get('/quiz', (req, res) => {
  const limit = Math.min(20, Number(req.query.limit) || 10);
  res.json(all('SELECT * FROM quiz_questions ORDER BY RANDOM() LIMIT ?', limit).map((q) => ({ ...q, answers: parseJSON(q.answers, []) })));
});
router.get('/search', (req, res) => {
  const q = String(req.query.q || '').trim();
  if (q.length < 2) return res.json({ articles: [], events: [], videos: [] });
  const like = `%${q.slice(0, 80)}%`;
  res.json({
    articles: all(`${ARTICLE_SELECT} WHERE ${pub} AND (a.title LIKE ? OR a.excerpt LIKE ?) ORDER BY a.publish_at DESC LIMIT 8`, like, like).map(articleDTO),
    events: all('SELECT slug,name,organization,date,poster FROM events WHERE name LIKE ? OR organization LIKE ? LIMIT 5', like, like),
    videos: all('SELECT id,title,thumbnail,url FROM tiktok_videos WHERE title LIKE ? LIMIT 5', like)
  });
});
router.get('/library', (req, res) => {
  res.json(all('SELECT * FROM library_items ORDER BY id DESC LIMIT 100').map((i) => ({ ...i, payload: parseJSON(i.payload, {}) })));
});
router.post('/library', validate(librarySchema), (req, res) => {
  const count = one('SELECT COUNT(*) c FROM library_items').c;
  if (count > 500) return res.status(429).json({ error: 'Biblioteka DEMO jest pełna. Usuń stare pozycje.' });
  const result = run('INSERT INTO library_items(type,title,payload) VALUES(?,?,?)', req.body.type, req.body.title, JSON.stringify(req.body.payload));
  res.status(201).json({ id: Number(result.lastInsertRowid), ok: true });
});
router.delete('/library/:id', (req, res) => {
  run('DELETE FROM library_items WHERE id=?', req.params.id);
  res.json({ ok: true });
});
router.get('/ai/status', (req, res) => res.json(aiStatus()));
router.post('/ai/generate', validate(aiGenerateSchema), async (req, res) => {
  try {
    const result = await generateAI(req.body);
    res.json(result);
  } catch (error) {
    res.status(502).json({ error: error.message });
  }
});
router.post('/track', (req, res) => {
  const path = String(req.body?.path || '/').slice(0, 200);
  if (!/^\/[a-z0-9\-/_?=&%.]*$/i.test(path)) return res.json({ ok: false });
  run(`INSERT INTO page_views(path,day,count) VALUES(?,?,1)
       ON CONFLICT(path,day) DO UPDATE SET count=count+1`, path, new Date().toISOString().slice(0, 10));
  res.json({ ok: true });
});

export default router;
