import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const script = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
let cached = null;
let failWrite = false;
let failOpen = false;
let network = async () => new Response('{"events":{}}', {status:200});
const cache = {
  match: async () => cached?.clone(),
  put: async (_request, response) => { if(failWrite) throw new Error('quota'); cached = response.clone(); },
};
const caches = { open: async () => { if(failOpen) throw new Error('cache blocked'); return cache; }, match: async () => cached?.clone() };
const self = { registration: { scope:'https://example.test/www32/' }, addEventListener: () => {} };
const context = { self, caches, URL, Response, fetch: (...args) => network(...args) };
vm.createContext(context);vm.runInContext(script, context);
const request = new Request('https://example.test/www32/data/events.json');
const load = () => context.networkFirst(request, 'test-cache');

// An empty body must not poison the offline cache; a valid cached copy can be used.
cached = new Response('{"events":{"old":true}}');
network = async () => new Response('', {status:200});
assert.deepEqual(await (await load()).json(), {events:{old:true}});
assert.deepEqual(await cached.json(), {events:{old:true}}, 'bad network JSON did not overwrite cache');
cached = new Response('');
await assert.rejects(load(), /no valid cached data/, 'bad network and cached JSON must not be returned');

// Quota failures used to discard a valid network response and return corrupt cached data.
failWrite = true; cached = new Response('');
network = async () => new Response('{"events":{"new":true}}', {status:200});
assert.deepEqual(await (await load()).json(), {events:{new:true}}, 'valid network data survives a cache write failure');
failWrite = false; failOpen = true;
assert.deepEqual(await (await load()).json(), {events:{new:true}}, 'valid network data survives an unavailable cache');
failOpen = false;cached = new Response('{"events":{"offline":true}}');
network = async () => {throw new Error('offline')};
assert.deepEqual(await (await load()).json(), {events:{offline:true}}, 'valid offline JSON remains usable');
console.log('OK: service worker rejects empty JSON, preserves valid offline data and tolerates cache quota failures.');
