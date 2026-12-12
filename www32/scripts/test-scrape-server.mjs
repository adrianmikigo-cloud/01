import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

const port = 12000 + Math.floor(Math.random() * 30000);
const child = spawn(process.execPath, ['scrape-server.mjs'], { cwd: new URL('.', import.meta.url), env: { ...process.env, PORT: String(port) }, stdio: 'ignore' });
const base = `http://127.0.0.1:${port}`;
try {
  let ready = false;
  for (let i=0; i<50; i++) {
    try { const response = await fetch(`${base}/api/health`); if (response.ok) { ready = true; break; } } catch { /* start up */ }
    await delay(100);
  }
  assert.equal(ready, true, 'server starts');
  assert.equal((await (await fetch(`${base}/`)).text()).includes('<!DOCTYPE html>'), true, 'serves app shell');
  assert.deepEqual(await (await fetch(`${base}/api/health`)).json(), { ok: true, busy: false });
  const badOrigin = await fetch(`${base}/api/scrape`, { method:'POST', headers:{ origin:'https://not-the-panel.invalid', 'content-type':'application/json' }, body:JSON.stringify({ source:'all' }) });
  assert.equal(badOrigin.status, 403, 'rejects cross-origin scrape request');
  const invalid = await fetch(`${base}/api/scrape`, { method:'POST', headers:{ 'content-type':'application/json' }, body:'{}' });
  assert.equal(invalid.status, 400, 'validates scrape form fields');
  console.log('OK: moderation server static app, health endpoint, request validation and same-origin guard.');
} finally {
  child.kill('SIGTERM');
}
