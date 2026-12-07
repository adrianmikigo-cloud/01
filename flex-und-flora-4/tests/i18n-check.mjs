// CI gate for the trilingual UI dictionary (js/core/i18n.js).
//  - every dictionary entry must carry exactly 3 values (pl, de, en), all non-empty
//  - every key used via t()/tl()/data-i18n* across the app must exist in the dictionary
//  - report (warn) about dictionary keys that are never used
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

import { getDict } from '../js/core/i18n.js';

const root2 = root;
const dict = getDict();
const dictKeys = new Map(Object.entries(dict));
if (dictKeys.size < 100) {
  console.error(`[i18n-check] suspiciously few dictionary keys: ${dictKeys.size}`);
  process.exit(1);
}
void root2;

// ——— 2. validate 3-language completeness ———
let bad = 0;
for (const [key, value] of dictKeys) {
  if (!Array.isArray(value) || value.length !== 3) {
    console.error(`[i18n-check] key "${key}" must have exactly 3 values (pl, de, en)`);
    bad++;
    continue;
  }
  for (let i = 0; i < 3; i++) {
    const v = value[i];
    const okStr = typeof v === 'string' && v.trim().length > 0;
    const okList = Array.isArray(v) && v.length > 0 && v.every((x) => typeof x === 'string' && x.trim());
    if (!okStr && !okList) {
      console.error(`[i18n-check] key "${key}" has empty value at index ${i}`);
      bad++;
    }
  }
}

// ——— 3. collect used keys across the app ———
const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(js|mjs|html)$/.test(e.name)) files.push(p);
  }
})(root);

const used = new Map(); // key -> file
for (const file of files) {
  if (file.endsWith(path.join('tests', 'i18n-check.mjs'))) continue;
  const src = fs.readFileSync(file, 'utf8');
  // direct calls / data-i18n attributes …
  const re =
    /\bt\(\s*'([a-zA-Z0-9._-]+)'|\btl\(\s*'([a-zA-Z0-9._-]+)'|data-i18n(?:-html|-title|-aria|-placeholder)?="([a-zA-Z0-9._-]+)"/g;
  let mm;
  while ((mm = re.exec(src)) !== null) {
    const key = mm[1] || mm[2] || mm[3];
    if (key && key.includes('.') && !used.has(key)) used.set(key, path.relative(root, file));
  }
  // … and keys passed through ternaries/variables (prefix-namespaced only).
  // Dictionary definitions themselves ("  'key': [ … ]") must not count as usage.
  const srcNoDict = src.split('\n').filter((l) => !/^ {2}'[a-zA-Z0-9._-]+':/.test(l)).join('\n');
  const reAny = /'((?:common|shell|nav|doc|toast|modal|home|heft|quiz|lesen|texte|mathe|fiszki|port|store|tts)\.[A-Za-z0-9._-]+)'/g;
  while ((mm = reAny.exec(srcNoDict)) !== null) {
    if (!used.has(mm[1])) used.set(mm[1], path.relative(root, file));
  }
}

let missing = 0;
for (const [key, file] of used) {
  if (!dictKeys.has(key)) {
    console.error(`[i18n-check] missing dictionary key "${key}" (used in ${file})`);
    missing++;
  }
}

const unused = [...dictKeys.keys()].filter((k) => !used.has(k));
if (unused.length) {
  console.warn(`[i18n-check] warning: ${unused.length} unused dictionary keys: ${unused.join(', ')}`);
}

console.log(
  `[i18n-check] ${dictKeys.size} dictionary keys, ${used.size} used, ` +
    `${missing} missing, ${bad} malformed · PL/DE/EN complete: ${bad === 0 && missing === 0 ? 'YES' : 'NO'}`
);
process.exit(bad || missing ? 1 : 0);
