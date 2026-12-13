import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { parseHTML } from 'linkedom';

const root = new URL('../', import.meta.url);
const page = await readFile(new URL('event-review.html', root), 'utf8');
const names = ['source-event-media-review.json','source-event-text-review.json','source-event-media.json','events.json','thumbnail-places.json'];
const bodies = Object.fromEntries(await Promise.all(names.map(async name => [name, JSON.parse(await readFile(new URL(`data/${name}`, root), 'utf8'))])));
const code = page.slice(page.indexOf('<script>') + 8, page.indexOf('</script>', page.indexOf('<script>')));
const badName = 'source-event-media-review.json';
async function run(failures) {
  const { document, window } = parseHTML(page);
  const saved = '{"example":{"sourceUrl":"https://example.test/","text":"Moje poprawki","selectedImages":[]}}';
  const memory = new Map([['kociewie.event-review.v1', saved]]);
  const localStorage = { getItem: key => memory.get(key) ?? null, setItem: (key, value) => memory.set(key, value) };
  const counts = {};
  const urls = [];
  const fetch = async (url, options) => {
    const name = String(url).split('/').at(-1).split('?')[0];
    assert.ok(names.includes(name), `unexpected request ${url}`);
    assert.equal(options.cache, 'no-store');
    counts[name] = (counts[name] || 0) + 1; urls.push(String(url));
    return { ok: true, json: async () => {
      if (name === badName && counts[name] <= failures) throw new SyntaxError('unexpected end of JSON input');
      return structuredClone(bodies[name]);
    }};
  };
  vm.runInNewContext(code, { document, window, localStorage, fetch, URL, Blob, Date, Set, Map, Promise, console });
  await new Promise(resolve => setTimeout(resolve, 150));
  assert.equal(memory.get('kociewie.event-review.v1'), saved, 'loading must not erase local work');
  return { document, window, memory, saved, counts, urls };
}
let test = await run(1);
assert.equal(test.counts[badName], 2, 'automatically retries an empty JSON response');
assert.ok(test.urls.some(url => url.includes(`${badName}?review-retry=`)), 'retry bypasses the original URL cache');
assert.ok(test.document.querySelectorAll('.event').length, 'page renders after retry');
assert.ok(test.document.querySelector('#status').hidden, 'error is cleared after success');

test = await run(3);
assert.equal(test.counts[badName], 3, 'retries are bounded');
assert.match(test.document.querySelector('#status').textContent, /source-event-media-review\.json/, 'the error identifies the failed file');
assert.match(test.document.querySelector('#status').textContent, /lokalne wybory nie zostały usunięte/);
const button = test.document.querySelector('#status button');
assert.ok(button, 'offers a manual retry');
button.dispatchEvent(new test.window.Event('click'));
await new Promise(resolve => setTimeout(resolve, 150));
assert.ok(test.document.querySelectorAll('.event').length, 'manual retry recovers when the server works');
assert.equal(test.memory.get('kociewie.event-review.v1'), test.saved, 'manual retry preserves local work');
console.log('OK: empty JSON retry, named failure, safe manual retry and local work preservation.');
