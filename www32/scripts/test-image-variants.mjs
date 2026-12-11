import assert from 'node:assert/strict';
import { picture } from '../js/components/cards.js';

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

// String path (jako w danych, gdy zdarzenie ma tylko pole jpg) też dostaje warianty.
const fromString = picture('assets/images/jpg/tczew-most-kociewie.jpg', 'Most w Tczewie');
assert.match(fromString, /assets\/thumbs\/images\/webp\/tczew-most-kociewie\.webp 512w/);
assert.match(fromString, /assets\/large\/images\/avif\/tczew-most-kociewie\.avif 1024w/);

// Statyczne podstrony wydarzeń używają prefiksu ../.
globalThis.window = { __KOCIEWIE_ROOT__: '../' };
const subpage = picture(image, 'Rynek i ratusz');
assert.match(subpage, /srcset="\.\.\/assets\/thumbs\/images\/jpg\/starogard-rynek-ratusz\.jpg 512w/);
assert.match(subpage, /src="\.\.\/assets\/images\/jpg\/starogard-rynek-ratusz\.jpg"/);

console.log('OK: picture() łączy miniatury, wersję większą i oryginał (srcset + sizes).');
