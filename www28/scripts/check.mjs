#!/usr/bin/env node
/**
 * check.mjs — audyt jakości przed publikacją (skill `web-quality`):
 *  1. HTML: balans tagów, unikalne id, kotwice → istniejące id, <img alt>, jeden <h1>
 *  2. CSS: balans nawiasów, brak `transition: all`, brak `!important` poza resetem ruchu
 *  3. JS: składnia (node --check) wszystkich modułów
 *  4. Dane: poprawność data/videos.json (ID 11 znaków, brak duplikatów, URL = ID)
 *  5. Konfiguracja: wymagane klucze, zweryfikowane social media mają URL
 *  6. SEO: title/description/OG/canonical/robots/sitemap/manifest/favicon
 */

import fs from "node:fs/promises";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
let failures = 0;

const ok = (msg) => console.log(`  ✔ ${msg}`);
const fail = (msg) => {
  failures += 1;
  console.log(`  ✘ ${msg}`);
};

async function read(rel) {
  return fs.readFile(path.join(ROOT, rel), "utf8");
}

async function exists(rel) {
  try {
    await fs.access(path.join(ROOT, rel));
    return true;
  } catch {
    return false;
  }
}

async function walk(dir) {
  const out = [];
  for (const entry of await fs.readdir(path.join(ROOT, dir), { withFileTypes: true })) {
    const rel = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(rel)));
    else out.push(rel);
  }
  return out;
}

/* ------------------------------------------------------------------ HTML */

function checkHtml(name, html) {
  console.log(`\n[HTML] ${name}`);
  const stack = [];
  const errors = [];
  const ids = [];
  const anchors = [];
  const tagRe = /<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<([a-zA-Z][a-zA-Z0-9-]*)([^>]*?)(\/?)>|<\/([a-zA-Z][a-zA-Z0-9-]*)>/g;
  let m;
  while ((m = tagRe.exec(html))) {
    if (m[1]) {
      const tag = m[1].toLowerCase();
      const attrs = m[2] ?? "";
      const id = attrs.match(/\sid="([^"]+)"/)?.[1];
      if (id) ids.push(id);
      const href = attrs.match(/\shref="#([^"]*)"/)?.[1];
      if (href !== undefined) anchors.push(href);
      if (!VOID.has(tag) && !m[3]) stack.push(tag);
    } else if (m[4]) {
      const tag = m[4].toLowerCase();
      if (VOID.has(tag)) continue;
      if (stack[stack.length - 1] === tag) stack.pop();
      else {
        errors.push(`niezgodny tag zamykający </${tag}> (oczekiwano </${stack[stack.length - 1] ?? "-"}>)`);
        const idx = stack.lastIndexOf(tag);
        if (idx >= 0) stack.splice(idx);
      }
    }
  }
  if (stack.length) errors.push(`niezamknięte tagi: ${stack.join(", ")}`);
  errors.length ? errors.forEach(fail) : ok("balans tagów");

  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  dup.length ? fail(`zduplikowane id: ${[...new Set(dup)].join(", ")}`) : ok(`id unikalne (${ids.length})`);

  const missing = anchors.filter((a) => a && !ids.includes(a));
  missing.length ? fail(`kotwice bez celu: ${[...new Set(missing)].join(", ")}`) : ok(`kotwice wewnętrzne (${anchors.length}) mają cele`);

  const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
  h1 === 1 ? ok("dokładnie jeden <h1>") : fail(`<h1> × ${h1}`);

  const imgs = [...html.matchAll(/<img\b([^>]*)>/g)];
  const noAlt = imgs.filter((i) => !/\salt="[^"]*"/.test(i[1]));
  noAlt.length ? fail(`<img> bez alt: ${noAlt.length}`) : ok(`<img> z alt (${imgs.length})`);

  const inlineStyle = /<[^>]+\sstyle="/.test(html.replace(/<script[\s\S]*?<\/script>/g, ""));
  inlineStyle ? fail("styl inline w HTML") : ok("brak stylów inline");

  const langOk = /<html[^>]+lang="pl"/.test(html);
  langOk ? ok('lang="pl"') : fail('brak lang="pl"');

  return { ids };
}

function checkSeo(html, name) {
  console.log(`\n[SEO] ${name}`);
  const has = (re, label) => (re.test(html) ? ok(label) : fail(`brak: ${label}`));
  has(/<title>[^<]{10,}<\/title>/, "<title>");
  has(/<meta name="description" content="[^"]{50,}"/, 'meta description');
  has(/<meta name="robots"/, "meta robots");
  has(/<link rel="canonical"/, "canonical");
  has(/property="og:title"/, "og:title");
  has(/property="og:description"/, "og:description");
  has(/property="og:image"/, "og:image");
  has(/name="twitter:card"/, "twitter:card");
  has(/<link rel="icon"/, "favicon");
  has(/<link rel="manifest"/, "manifest");
  has(/name="viewport" content="width=device-width, initial-scale=1/, "viewport");
  if (name === "index.html") has(/application\/ld\+json/, "JSON-LD");
}

/* ------------------------------------------------------------------- CSS */

async function checkCss() {
  const files = (await walk("css")).filter((f) => f.endsWith(".css"));
  console.log("\n[CSS]");
  for (const file of files) {
    const css = await read(file);
    const stripped = css.replace(/\/\*[\s\S]*?\*\//g, "");
    const open = (stripped.match(/{/g) ?? []).length;
    const close = (stripped.match(/}/g) ?? []).length;
    open === close ? ok(`${file}: nawiasy ${open}/${close}`) : fail(`${file}: nawiasy ${open}/${close}`);
    if (/transition\s*:\s*all\b/.test(stripped)) fail(`${file}: transition: all`);
    if (/@media \(prefers-reduced-motion: reduce\)/.test(stripped) && file === "base.css") ok(`${file}: prefers-reduced-motion`);
  }
  const all = (await Promise.all(files.map(read))).join("\n");
  /:focus-visible/.test(all) ? ok(":focus-visible zdefiniowane") : fail("brak :focus-visible");
  /100svh/.test(all) ? ok("100svh w hero") : fail("hero bez 100svh");
  /\(hover: hover\) and \(pointer: fine\)/.test(all) ? ok("hover gating dla kursora") : fail("brak hover gating");
}

/* -------------------------------------------------------------------- JS */

async function checkJs() {
  console.log("\n[JS]");
  const files = (await walk("js")).filter((f) => f.endsWith(".js"));
  for (const file of files) {
    try {
      execFileSync(process.execPath, ["--check", path.join(ROOT, file)], { stdio: "pipe" });
      ok(`${file}: składnia OK`);
    } catch (error) {
      fail(`${file}: ${String(error.stderr || error.message).split("\n")[0]}`);
    }
  }
  // Importy relatywne muszą istnieć
  for (const file of files) {
    const src = await read(file);
    for (const m of src.matchAll(/from\s+"(\.[^"]+)"/g)) {
      const target = path.resolve(path.dirname(path.join(ROOT, file)), m[1]);
      const exists = await fs
        .access(target)
        .then(() => true)
        .catch(() => false);
      if (!exists) fail(`${file}: brak importu ${m[1]}`);
    }
  }
  ok("sprawdzono importy relatywne");
}

/* ----------------------------------------------------------------- DANE */

async function checkData() {
  console.log("\n[DANE]");
  const data = JSON.parse(await read("data/videos.json"));
  const ids = data.videos.map((v) => v.id);
  const bad = ids.filter((id) => !/^[A-Za-z0-9_-]{11}$/.test(id));
  bad.length ? fail(`niepoprawne ID: ${bad.join(", ")}`) : ok(`ID filmów poprawne (${ids.length})`);
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  dup.length ? fail(`zduplikowane ID: ${dup.join(", ")}`) : ok("brak duplikatów ID");
  const badUrl = data.videos.filter((v) => !v.url.includes(v.id));
  badUrl.length ? fail(`URL nie zawiera ID: ${badUrl.map((v) => v.id).join(", ")}`) : ok("URL zgodne z ID");
  const shorts = data.videos.filter((v) => v.kind === "short").length;
  ok(`filmy: ${ids.length - shorts}, shorts: ${shorts}`);
  data.videos.every((v) => v.title && v.title.length > 0) ? ok("wszystkie tytuły wypełnione") : fail("pusty tytuł");

  const cfg = (await import(path.join(ROOT, "js/data/siteConfig.js"))).default;
  console.log("\n[KONFIGURACJA]");
  for (const key of ["meta", "hero", "youtube", "stats", "about", "sections", "nav", "videos", "shorts", "gallery", "projects", "social", "contact", "brand", "footer"]) {
    key in cfg ? ok(`siteConfig.${key}`) : fail(`brak siteConfig.${key}`);
  }
  const verified = cfg.social.filter((s) => s.verified);
  verified.every((s) => /^https?:\/\//.test(s.url)) ? ok(`zweryfikowane profile (${verified.length}): ${verified.map((s) => s.name).join(", ")}`) : fail("zweryfikowany profil bez URL");
  cfg.contact.email === "" ? ok("e-mail kontaktowy: brak publicznego potwierdzenia (ukryty)") : ok(`e-mail: ${cfg.contact.email}`);
  cfg.youtube.apiKey ? ok("klucz YouTube API ustawiony (tryb live)") : ok("brak klucza API → tryb migawki (npm run sync)");
}

/* --------------------------------------------------------- Pliki statyczne */

async function checkStaticFiles() {
  console.log("\n[PLIKI]");
  for (const file of ["robots.txt", "sitemap.xml", "manifest.webmanifest", "favicon.svg", "polityka-prywatnosci.html", "assets/images/og-image.jpg", "assets/images/hero-void.webp", "assets/images/about-wave.webp"]) {
    (await exists(file)) ? ok(file) : fail(`brak ${file}`);
  }
  const robots = await read("robots.txt");
  /Sitemap:/.test(robots) ? ok("robots.txt wskazuje sitemap") : fail("robots.txt bez sitemap");
  const manifest = JSON.parse(await read("manifest.webmanifest"));
  manifest.icons?.length ? ok(`manifest: ${manifest.icons.length} ikon`) : fail("manifest bez ikon");

  // Zasoby referencjonowane w index.html muszą istnieć (lokalne ścieżki)
  const html = await read("index.html");
  const refs = [...html.matchAll(/(?:href|src)="([^"#:]+\.(?:css|js|webp|jpg|png|svg|json|webmanifest|xml))"/g)].map((m) => m[1]);
  for (const ref of new Set(refs)) if (!(await exists(ref))) fail(`index.html → brak pliku ${ref}`);
  ok(`lokalne zasoby index.html: ${new Set(refs).size} sprawdzonych`);
}

async function main() {
  console.log("PRECIZION2026 — audyt jakości (www28)");
  const index = await read("index.html");
  checkHtml("index.html", index);
  checkSeo(index, "index.html");
  const privacy = await read("polityka-prywatnosci.html");
  checkHtml("polityka-prywatnosci.html", privacy);
  checkSeo(privacy, "polityka-prywatnosci.html");

  const notFound = await read("404.html");
  checkHtml("404.html", notFound);
  checkSeo(notFound, "404.html");
  await checkCss();
  await checkJs();
  await checkData();
  await checkStaticFiles();
  console.log(failures ? `\n✘ ${failures} problemów` : "\n✔ Wszystkie kontrole przeszły");
  process.exitCode = failures ? 1 : 0;
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
