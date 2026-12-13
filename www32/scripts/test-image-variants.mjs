import assert from 'node:assert/strict';
import { categoryTile, categorySlide, picture } from '../js/components/cards.js';

const image = {
  jpg: 'assets/images/jpg/starogard-rynek-ratusz.jpg',
  webp: 'assets/images/webp/starogard-rynek-ratusz.webp',
  avif: 'assets/images/avif/starogard-rynek-ratusz.avif',
};

const markup = picture(image, 'Rynek i ratusz', { eager: true, sizes: '100vw' });
assert.match(markup, /<picture>/);
assert.match(markup, /<source type="image\/avif" srcset="[^"]*assets\/thumbs\/images\/avif\/starogard-rynek-ratusz\.avif 512w/);
assert.match(markup, /<source type="image\/webp" srcset="[^"]*assets\/large\/images\/webp\/starogard-rynek-ratusz\.webp 1024w/);
assert.match(markup, /srcset="[^"]*assets\/thumbs\/images\/jpg\/starogard-rynek-ratusz\.jpg 512w, assets\/large\/images\/jpg\/starogard-rynek-ratusz\.jpg 1024w, assets\/images\/jpg\/starogard-rynek-ratusz\.jpg 1280w"/);
assert.match(markup, /sizes="100vw"/);
assert.match(markup, /loading="eager"/);
assert.match(markup, /fetchpriority="high"/);

const lazy = picture(image, 'Rynek i ratusz');
assert.match(lazy, /loading="lazy"/);
assert.doesNotMatch(lazy, /fetchpriority/);

// Zatwierdzone grafiki źródłowe są hostowane zewnętrznie i muszą zachować pełny URL,
// zamiast doklejać do niego prefiks zasobów GitHub Pages.
const remoteImage = picture({ jpg: 'https://kociewie24.eu/wp-content/uploads/approved.jpg' }, 'Plakat ze źródła');
assert.match(remoteImage, /src="https:\/\/kociewie24\.eu\/wp-content\/uploads\/approved\.jpg"/);
assert.match(remoteImage, /srcset="https:\/\/kociewie24\.eu\/wp-content\/uploads\/approved\.jpg 1280w"/);
assert.doesNotMatch(remoteImage, /\/01\/www32\/https:/);

// String path (jako w danych, gdy zdarzenie ma tylko pole jpg) też dostaje warianty.
const fromString = picture('assets/images/jpg/tczew-most-kociewie.jpg', 'Most w Tczewie');
assert.match(fromString, /assets\/thumbs\/images\/webp\/tczew-most-kociewie\.webp 512w/);
assert.match(fromString, /assets\/large\/images\/avif\/tczew-most-kociewie\.avif 1024w/);

// Opcja panorama dla fotografii wybiera kadr 16:9 z assets/panorama;
// src pozostaje zwykłym plikiem, więc brak kadru nie zostawia obrazka pustego.
const panorama = picture(image, 'Rynek i ratusz', { panorama: true });
assert.match(panorama, /<source type="image\/avif" srcset="[^"]*assets\/panorama\/images\/avif\/starogard-rynek-ratusz\.avif 1280w">/);
assert.match(panorama, /<source type="image\/webp" srcset="[^"]*assets\/panorama\/images\/webp\/starogard-rynek-ratusz\.webp 1280w">/);
// src i jpg srcset zostają zwykłymi wariantami — to awaryjna ścieżka,
// gdyby pliku kadru panoramicznego w danym formacie nie było.
assert.match(panorama, /src="[^"]*assets\/images\/jpg\/starogard-rynek-ratusz\.jpg"/);
assert.doesNotMatch(panorama, /srcset="[^"]*assets\/panorama\/images\/jpg/);

// Plakat nie ma kadru panoramicznego — nie wolno sugerować takiego pliku.
const poster = {
  jpg: 'assets/posters/jpg/owidz-jarmark-bozonarodzeniowy.jpg',
  webp: 'assets/posters/webp/owidz-jarmark-bozonarodzeniowy.webp',
  avif: 'assets/posters/avif/owidz-jarmark-bozonarodzeniowy.avif',
};
const posterMarkup = picture(poster, 'Plakat', { panorama: true });
assert.doesNotMatch(posterMarkup, /assets\/panorama/);
assert.match(posterMarkup, /assets\/thumbs\/posters\/jpg\/owidz-jarmark-bozonarodzeniowy\.jpg 512w/);

// Statyczne podstrony wydarzeń używają prefiksu ../.
globalThis.window = { __KOCIEWIE_ROOT__: '../' };
const subpage = picture(image, 'Rynek i ratusz');
assert.match(subpage, /srcset="\.\.\/assets\/thumbs\/images\/jpg\/starogard-rynek-ratusz\.jpg 512w/);
assert.match(subpage, /src="\.\.\/assets\/images\/jpg\/starogard-rynek-ratusz\.jpg"/);

// Okładki kategorii (keyframe panorama) — bez tekstu, etykieta pozostaje w HTML.
const category = {
  id: 'kultura',
  name: 'KULTURA',
  label: 'Kultura',
  icon: 'landmark',
  color: '#8b5cf6',
  cover: 'assets/covers/kultura/kultura-cover.webp',
};
const tile = categoryTile(category, 19);
assert.match(tile, /class="cat-tile"/);
assert.match(tile, /<span class="cat-tile__media" aria-hidden="true"><picture>/);
assert.match(tile, /<source type="image\/avif" srcset="[^"]*assets\/covers\/kultura\/kultura-cover\.avif">/);
assert.match(tile, /<img src="[^"]*assets\/covers\/kultura\/kultura-cover\.webp" alt=""/);
assert.match(tile, /aria-hidden="true"[^>]*><picture>/);
assert.doesNotMatch(tile, /assets\/covers\/kultura\/kultura-keyframe-label/);

// Bez pola cover użyty jest domyślny wzorzec ścieżki.
const fallback = categoryTile({ ...category, cover: undefined }, 0);
assert.match(fallback, /assets\/covers\/kultura\/kultura-cover\.webp/);

// Wariant slajdowy (sekcja „Popularne kategorie”): ten sam kadr, ale z napisem spalonym w obrazie.
const slide = categorySlide(category, 19);
assert.match(slide, /class="cat-slide"/);
assert.match(slide, /<span class="cat-slide__media" aria-hidden="true"><picture>/);
assert.match(slide, /assets\/covers\/kultura\/kultura-cover-label\.avif/);
assert.match(slide, /src="[^"]*assets\/covers\/kultura\/kultura-cover-label\.webp" alt=""/);
assert.match(slide, /aria-label="Kultura, 19 wydarzeń"/);
assert.doesNotMatch(slide, /cat-tile__media/);

// Bez pola cover także w wariancie slajdowym trafia się na właściwy wariant.
const slideFallback = categorySlide({ ...category, cover: undefined }, 0);
assert.match(slideFallback, /assets\/covers\/kultura\/kultura-cover-label\.webp/);

console.log('OK: picture() łączy miniatury, wersję większą i oryginał (srcset + sizes).');
console.log('OK: kafel kategorii zawiera okładkę keyframe z WebP/AVIF (bez tekstu w obrazie).');
