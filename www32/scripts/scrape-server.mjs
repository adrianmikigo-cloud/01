#!/usr/bin/env node
import { createServer } from 'node:http';
import { readFile, stat, unlink } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const inbox = path.join(root, 'data', 'scrape-inbox');
const port = Number(process.env.PORT || 4173);
const mime = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.json':'application/json; charset=utf-8', '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.webp':'image/webp', '.avif':'image/avif', '.ico':'image/x-icon', '.woff2':'font/woff2', '.webmanifest':'application/manifest+json' };
let busy = false;
const send = (res, status, data, type = 'application/json; charset=utf-8') => { res.writeHead(status, { 'content-type': type, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }); res.end(type.startsWith('application/json') ? JSON.stringify(data) : data); };

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    if (url.pathname.startsWith('/api/')) {
      const origin = req.headers.origin;
      const forwardedHost = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
      if (origin && new URL(origin).host !== forwardedHost) return send(res, 403, { error: 'Żądanie spoza tego panelu.' });
      if (url.pathname === '/api/health' && req.method === 'GET') return send(res, 200, { ok: true, busy });
      if (url.pathname === '/api/scrape' && req.method === 'POST') {
        if (busy) return send(res, 409, { error: 'Scraper już pracuje. Poczekaj na jego wynik.' });
        let raw = '';
        for await (const chunk of req) { raw += chunk; if (raw.length > 4096) return send(res, 413, { error: 'Żądanie przekracza limit.' }); }
        const input = JSON.parse(raw || '{}');
        const args = [];
        if (typeof input.event === 'string' && input.event.trim()) args.push('--event', input.event.trim());
        else if (typeof input.source === 'string' && /^[a-z0-9-]+$/.test(input.source)) { if (input.source !== 'all') args.push('--source', input.source); }
        else return send(res, 400, { error: 'Wybierz źródło albo podaj slug/link wydarzenia.' });
        busy = true;
        try {
          const output = path.join(inbox, 'latest.json');
          // Never return an old queue when the new Python process fails to start.
          await unlink(output).catch(error => { if (error.code !== 'ENOENT') throw error; });
          const code = await new Promise((resolve, reject) => {
            const child = spawn(process.env.SCRAPLING_PYTHON || 'python3', [path.join(root, 'scripts', 'scrapling_scraper.py'), ...args, '--out', output], { stdio: 'ignore' });
            child.once('error', reject);
            child.once('close', (exitCode) => resolve(exitCode ?? 1));
          });
          const result = JSON.parse(await readFile(output, 'utf8'));
          return send(res, code === 0 || result.candidates.length ? 200 : 502, { ...result, exitCode: code, inboxPath: 'data/scrape-inbox/latest.json' });
        } finally { busy = false; }
      }
      if (url.pathname.startsWith('/api/scrape-inbox/images/')) {
        const file = path.basename(url.pathname.slice('/api/scrape-inbox/images/'.length));
        if (!/^[a-z0-9-]+\.(?:jpg|png|webp|avif)$/.test(file)) return send(res, 400, { error: 'Nieprawidłowa nazwa pliku.' });
        const bytes = await readFile(path.join(inbox, 'images', file));
        res.writeHead(200, { 'content-type': mime[path.extname(file)], 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
        return res.end(bytes);
      }
      return send(res, 404, { error: 'Nie znaleziono endpointu.' });
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, { error: 'Metoda niedozwolona.' });
    let pathname = decodeURIComponent(url.pathname);
    if (pathname === '/') pathname = '/index.html';
    const target = path.resolve(root, `.${pathname}`);
    if (!target.startsWith(`${root}${path.sep}`) && target !== root) return send(res, 403, { error: 'Niedozwolona ścieżka.' });
    const info = await stat(target).catch(() => null);
    const file = info?.isDirectory() ? path.join(target, 'index.html') : target;
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': mime[path.extname(file)] || 'application/octet-stream', 'x-content-type-options': 'nosniff' });
    return req.method === 'HEAD' ? res.end() : res.end(body);
  } catch (error) {
    return send(res, 500, { error: error.message || 'Błąd serwera scrapera.' });
  }
});
server.listen(port, '0.0.0.0', () => console.log(`Kociewie Live — panel redakcyjny: http://0.0.0.0:${port}/#/moderacja`));
