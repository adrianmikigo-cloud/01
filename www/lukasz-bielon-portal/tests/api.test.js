import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const PORT = 8123;
const BASE = `http://127.0.0.1:${PORT}`;
let proc;
let token;

before(async () => {
  const db = path.resolve('data/test.sqlite');
  for (const suffix of ['', '-wal', '-shm']) fs.rmSync(db + suffix, { force: true });
  proc = spawn(process.execPath, ['server/index.js'], {
    env: { ...process.env, PORT: String(PORT), DB_PATH: db, NODE_ENV: 'test', JWT_SECRET: 'test-secret-test-secret-test-secret' },
    stdio: 'pipe'
  });
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Server start timeout')), 10000);
    proc.stdout.on('data', (d) => { if (String(d).includes('API')) { clearTimeout(timer); resolve(); } });
    proc.stderr.on('data', (d) => process.stderr.write(d));
    proc.on('exit', (code) => reject(new Error(`Server exited ${code}`)));
  });
  await fetch(`${BASE}/api/bootstrap`);
  // utwórz dane przez seed na tej samej bazie — osobny proces nie jest potrzebny do testów auth
  const { migrate, run } = await import('../server/db/database.js');
  // Test process would open default DB; zamiast tego użyj endpointu przez tymczasowy seed env
  proc.kill();
  await new Promise((r) => proc.on('exit', r));
  const seed = spawn(process.execPath, ['server/db/seed.js'], { env: { ...process.env, DB_PATH: db }, stdio: 'inherit' });
  await new Promise((r) => seed.on('exit', r));
  proc = spawn(process.execPath, ['server/index.js'], { env: { ...process.env, PORT: String(PORT), DB_PATH: db, NODE_ENV: 'test', JWT_SECRET: 'test-secret-test-secret-test-secret' }, stdio: 'pipe' });
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Server restart timeout')), 10000);
    proc.stdout.on('data', (d) => { if (String(d).includes('API')) { clearTimeout(timer); resolve(); } });
  });
});
after(() => { proc?.kill(); });

const api = async (p, opts = {}) => {
  const res = await fetch(`${BASE}${p}`, { headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(opts.headers || {}) }, ...opts });
  const body = await res.json().catch(() => ({}));
  return { status: res.status, body };
};

test('bootstrap zwraca motyw, kategorie i AI', async () => {
  const { status, body } = await api('/api/bootstrap');
  assert.equal(status, 200);
  assert.ok(body.categories.length >= 9);
  assert.equal(body.settings.appearance.theme, 'black-red');
});

test('home zawiera newsy, tiktoki, wydarzenia, live, galerię i ankiety', async () => {
  const { status, body } = await api('/api/home');
  assert.equal(status, 200);
  for (const key of ['articles', 'tiktok', 'events', 'lives', 'gallery', 'polls']) assert.ok(body[key].length > 0, key);
});

test('lista artykułów filtruje kategorię i wyszukuje', async () => {
  const cat = await api('/api/articles?category=mma');
  assert.equal(cat.status, 200);
  assert.ok(cat.body.items.every((a) => a.category.slug === 'mma'));
  const search = await api('/api/articles?q=PRIME');
  assert.ok(search.body.total >= 1);
});

test('artykuł zwraca related i approved comments', async () => {
  const { body } = await api('/api/articles/witamy-na-nowym-portalu');
  assert.equal(body.article.slug, 'witamy-na-nowym-portalu');
  assert.ok(Array.isArray(body.related));
  assert.ok(body.comments.every((c) => c.status === undefined));
});

test('komentarz przechodzi walidację i trafia do moderacji', async () => {
  const bad = await api('/api/articles/witamy-na-nowym-portalu/comments', { method: 'POST', body: JSON.stringify({ author: 'A', body: 'x' }) });
  assert.equal(bad.status, 400);
  const ok = await api('/api/articles/witamy-na-nowym-portalu/comments', { method: 'POST', body: JSON.stringify({ author: 'Test', body: 'Komentarz testowy' }) });
  assert.equal(ok.status, 201);
});

test('głosowanie w ankiecie działa i waliduje opcję', async () => {
  const polls = await api('/api/polls');
  const id = polls.body[0].id;
  const before = polls.body[0].votes.reduce((a, b) => a + b, 0);
  const vote = await api(`/api/polls/${id}/vote`, { method: 'POST', body: JSON.stringify({ option: 1 }) });
  assert.equal(vote.status, 200);
  assert.equal(vote.body.votes.reduce((a, b) => a + b, 0), before + 1);
  const bad = await api(`/api/polls/${id}/vote`, { method: 'POST', body: JSON.stringify({ option: 99 }) });
  assert.equal(bad.status, 400);
});

test('wydarzenie zawiera walki i fikcyjne wyniki oznaczone DEMO', async () => {
  const { body } = await api('/api/events/prime-demo-gala-03');
  assert.equal(body.event.is_demo, 1);
  assert.ok(body.fights.length >= 1);
  assert.ok(body.fights.every((f) => f.is_demo === 1));
});

test('quiz, tiktok, lives, gallery i search odpowiadają', async () => {
  for (const p of ['/api/quiz?limit=3', '/api/tiktok?filter=popular', '/api/lives', '/api/gallery', '/api/search?q=mma', '/api/categories']) {
    const { status } = await api(p);
    assert.equal(status, 200, p);
  }
  const quiz = await api('/api/quiz?limit=3');
  assert.equal(quiz.body.length, 3);
  assert.ok(Array.isArray(quiz.body[0].answers));
});

test('generatory AI działają lokalnie bez klucza', async () => {
  const tools = ['tiktok-title', 'description', 'facebook-post', 'quote', 'poll', 'quiz', 'news', 'script', 'live-ideas'];
  for (const tool of tools) {
    const { status, body } = await api('/api/ai/generate', { method: 'POST', body: JSON.stringify({ tool, topic: 'testowy temat MMA' }) });
    assert.equal(status, 200, tool);
    assert.equal(body.source, 'local-demo');
  }
});

test('biblioteka zapisuje i usuwa', async () => {
  const created = await api('/api/library', { method: 'POST', body: JSON.stringify({ type: 'meme', title: 'Test', payload: { a: 1 } }) });
  assert.equal(created.status, 201);
  const list = await api('/api/library');
  assert.ok(list.body.some((x) => x.id === created.body.id));
  const del = await api(`/api/library/${created.body.id}`, { method: 'DELETE' });
  assert.equal(del.status, 200);
});

test('logowanie odrzuca złe hasło i akceptuje admina', async () => {
  const bad = await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ email: 'admin@lukaszbielon.pl', password: 'zlehaslo' }) });
  assert.equal(bad.status, 401);
  const ok = await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ email: 'admin@lukaszbielon.pl', password: 'ZmienMnie123!' }) });
  assert.equal(ok.status, 200);
  token = ok.body.token;
  assert.equal(ok.body.user.role, 'admin');
});

test('panel admina: stats, CRUD newsów, moderacja, ustawienia', async () => {
  const stats = await api('/api/admin/stats');
  assert.equal(stats.status, 200);
  assert.ok(stats.body.counts.articles > 0);
  const created = await api('/api/admin/articles', { method: 'POST', body: JSON.stringify({ title: 'Testowy news integracyjny', excerpt: 'Lead', content: '<p>Treść</p>', status: 'draft', tags: ['test'], featured: false, categoryId: 1 }) });
  assert.equal(created.status, 201);
  const id = created.body.id;
  const updated = await api(`/api/admin/articles/${id}`, { method: 'PUT', body: JSON.stringify({ ...created.body, title: 'Testowy news integracyjny — edycja', status: 'scheduled', publishAt: '2027-01-01 12:00:00', categoryId: 1, tags: ['test'] }) });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.status, 'scheduled');
  const comments = await api('/api/admin/comments?status=pending');
  assert.equal(comments.status, 200);
  if (comments.body[0]) {
    const mod = await api(`/api/admin/comments/${comments.body[0].id}`, { method: 'PATCH', body: JSON.stringify({ status: 'approved' }) });
    assert.equal(mod.status, 200);
  }
  const appearance = await api('/api/admin/settings/appearance', { method: 'PUT', body: JSON.stringify({ layout: 'neon-grid', theme: 'purple-black' }) });
  assert.equal(appearance.status, 200);
  assert.equal(appearance.body.layout, 'neon-grid');
  const del = await api(`/api/admin/articles/${id}`, { method: 'DELETE' });
  assert.equal(del.status, 200);
});

test('endpointy bez tokena są chronione', async () => {
  const old = token; token = null;
  const res = await api('/api/admin/stats');
  assert.equal(res.status, 401);
  token = old;
});

test('sitemap i robots działają', async () => {
  const sm = await fetch(`${BASE}/sitemap.xml`);
  assert.equal(sm.status, 200);
  const xml = await sm.text();
  assert.match(xml, /<urlset/);
  const robots = await fetch(`${BASE}/robots.txt`);
  assert.match(await robots.text(), /Sitemap:/);
});
